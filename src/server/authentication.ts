import { Buffer } from "node:buffer";
import { and, eq } from "drizzle-orm";
import { createPublicKey, verify } from "node:crypto";
import { db } from "./database";
import { env } from "virtual:solid-env/server";
import { paths } from "../router";
import { redirect } from "@solidjs/web";
import { setSession } from "./cookie";
import { users, userAuthChallenges, userCredentials } from "../database/schema";
import * as v from "valibot";

function toBase64Url(uint8Array: Uint8Array): string {
  return uint8Array.toBase64({ alphabet: "base64url", omitPadding: true });
}

function fromBase64Url(base64url: string): Uint8Array {
  return Uint8Array.fromBase64(base64url, { alphabet: "base64url" });
}

async function sha256(payload: Uint8Array): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", payload.slice()));
}

export const MAX_USER_NAME_LENGTH = 67;

const UserNameSchema = v.pipe(
  v.string(),
  v.trim(),
  v.nonEmpty(),
  v.maxLength(MAX_USER_NAME_LENGTH),
  v.regex(/^[A-Za-z ]+$/),
);

interface ClientDataJson {
  challenge: string;
  origin: string;
  type: string;
}

interface LoginVerifyPayload {
  credentialId: string;
  userId: string;
  authenticatorData: string;
  clientDataJSON: string;
  signature: string;
}

interface RegisterChallengePayload {
  rawUserName: string;
}

interface RegisterVerifyPayload {
  challenge: string;
  rawUserName: string;
  credentialId: string;
  userId: string;
  publicKey: string;
  publicKeyAlgorithm: number;
}

export async function loginChallenge(): Promise<PublicKeyCredentialRequestOptionsJSON | null> {
  "use server";
  try {
    const challenge = new Uint8Array(16);
    crypto.getRandomValues(challenge);
    await db().insert(userAuthChallenges).values({ challenge });

    return {
      challenge: toBase64Url(challenge),
      rpId: env.WEBAUTHN_RP_ID,
    };
  } catch (err) {
    console.log(err);
    return null;
  }
}

export async function loginVerify(payload: LoginVerifyPayload): Promise<number> {
  "use server";

  const rawClientData = fromBase64Url(payload.clientDataJSON);
  const clientData = JSON.parse(new TextDecoder().decode(rawClientData)) as ClientDataJson;

  const deleted = await db()
    .delete(userAuthChallenges)
    .where(eq(userAuthChallenges.challenge, fromBase64Url(clientData.challenge)))
    .returning();
  if (deleted.length !== 1) return 1;

  if (clientData.type !== "webauthn.get") return 2;
  if (new URL(clientData.origin).hostname !== env.WEBAUTHN_RP_ID) return 3;

  const userId = fromBase64Url(payload.userId);
  const credential = await db().query.userCredentials.findFirst({
    where: {
      userId: { eq: userId },
      credentialId: { eq: fromBase64Url(payload.credentialId) },
    },
  });
  if (!credential) return 4;

  const key = createPublicKey({ key: credential.payload, format: "der", type: "spki" });
  const authenticatorData = fromBase64Url(payload.authenticatorData);
  const rpIdHash = await sha256(new TextEncoder().encode(env.WEBAUTHN_RP_ID));
  if (
    authenticatorData.subarray(0, 32).every((val, i) => val === rpIdHash[i]) &&
    (authenticatorData[32] & 1) === 1 && // user present
    verify(
      "sha256",
      Buffer.concat([authenticatorData, await sha256(rawClientData)]),
      key,
      fromBase64Url(payload.signature),
    )
  ) {
    const user = await db().query.users.findFirst({ where: { uuid: { eq: userId } } });
    if (!user) return 5;
    await setSession({ userId: user.id });
    return redirect(paths.home());
  }
  return 6;
}

export async function registerChallenge({
  rawUserName,
}: RegisterChallengePayload): Promise<PublicKeyCredentialCreationOptionsJSON | null> {
  "use server";
  try {
    const sanitizedUserName = v.parse(UserNameSchema, rawUserName);

    const challenge = new Uint8Array(16);
    crypto.getRandomValues(challenge);
    const userUuid = new Uint8Array(16);
    crypto.getRandomValues(userUuid);
    await db().insert(userAuthChallenges).values({ challenge, userUuid });

    return {
      authenticatorSelection: { residentKey: "required" },
      challenge: toBase64Url(challenge),
      pubKeyCredParams: [{ type: "public-key", alg: -7 }],
      rp: { id: env.WEBAUTHN_RP_ID, name: env.WEBAUTHN_RP_NAME },
      user: { id: toBase64Url(userUuid), name: sanitizedUserName, displayName: sanitizedUserName },
    };
  } catch (err) {
    console.log(err);
    return null;
  }
}

function isSupportedPublicKeyAlgorithm(alg: number) {
  return alg === -7; // ES256
}

export async function registerVerify(payload: RegisterVerifyPayload): Promise<number> {
  "use server";
  const userId = fromBase64Url(payload.userId);
  const deleted = await db()
    .delete(userAuthChallenges)
    .where(
      and(
        eq(userAuthChallenges.challenge, fromBase64Url(payload.challenge)),
        eq(userAuthChallenges.userUuid, userId),
      ),
    )
    .returning();
  if (deleted.length !== 1) return 1;

  if (!isSupportedPublicKeyAlgorithm(payload.publicKeyAlgorithm)) return 2;

  const sanitizedUserName = v.parse(UserNameSchema, payload.rawUserName);

  const result = await db()
    .insert(users)
    .values({ uuid: userId, name: sanitizedUserName, isAdmin: env.ADMIN_REGISTRATION })
    .returning();
  if (result.length !== 1) return 3;

  await db()
    .insert(userCredentials)
    .values({
      userId,
      credentialId: fromBase64Url(payload.credentialId),
      type: "es256",
      payload: fromBase64Url(payload.publicKey),
    });

  await setSession({ userId: result[0].id });
  return redirect(paths.home());
}
