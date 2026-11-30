import { Buffer } from "node:buffer";
import { and, eq } from "drizzle-orm";
import { createPublicKey, verify } from "node:crypto";
import { db } from "./database";
import { env } from "virtual:solid-env/server";
import { paths } from "../router";
import { redirect } from "@solidjs/web";
import { setSession } from "./session";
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
  credentialId: string;
  userId: string;
  publicKey: string;
  publicKeyAlgorithm: number;
}

export async function loginChallenge(): Promise<PublicKeyCredentialRequestOptionsJSON> {
  "use server";
  const challenge = new Uint8Array(16);
  crypto.getRandomValues(challenge);
  await db().insert(userAuthChallenges).values({ challenge });
  return {
    challenge: toBase64Url(challenge),
    rpId: env.WEBAUTHN_RP_ID,
  };
}

export async function loginVerify(payload: LoginVerifyPayload): Promise<boolean> {
  "use server";

  const rawClientData = fromBase64Url(payload.clientDataJSON);
  const clientData = JSON.parse(new TextDecoder().decode(rawClientData)) as ClientDataJson;
  if (clientData.type !== "webauthn.get") return false;
  if (new URL(clientData.origin).hostname !== env.WEBAUTHN_RP_ID) return false;
  const challenge = fromBase64Url(clientData.challenge);

  const authChallenge = await db().query.userAuthChallenges.findFirst({
    where: { challenge: { eq: challenge } },
  });
  if (!authChallenge) return false;
  await db().delete(userAuthChallenges).where(eq(userAuthChallenges.challenge, challenge));

  const userId = fromBase64Url(payload.userId);
  const credential = await db().query.userCredentials.findFirst({
    where: { userId: { eq: userId }, credentialId: { eq: fromBase64Url(payload.credentialId) } },
  });
  if (!credential) return false;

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
    await setSession({ userUuid: userId.toHex() });
    return redirect(paths.home());
  }
  return false;
}

export async function registerChallenge({
  rawUserName,
}: RegisterChallengePayload): Promise<PublicKeyCredentialCreationOptionsJSON | null> {
  "use server";

  if (!env.ADMIN_REGISTRATION) return null;

  const challenge = new Uint8Array(16);
  crypto.getRandomValues(challenge);
  const userId = new Uint8Array(16);
  crypto.getRandomValues(userId);

  const sanitizedUserName = v.parse(
    v.pipe(
      v.string(),
      v.trim(),
      v.nonEmpty(),
      v.maxLength(MAX_USER_NAME_LENGTH),
      v.regex(/^[A-Za-z ]+$/),
    ),
    rawUserName,
  );

  await db()
    .insert(users)
    .values({ uuid: userId, name: sanitizedUserName, isAdmin: env.ADMIN_REGISTRATION });
  await db().insert(userAuthChallenges).values({ challenge, userId });

  return {
    authenticatorSelection: { residentKey: "required" },
    challenge: toBase64Url(challenge),
    pubKeyCredParams: [{ type: "public-key", alg: -7 }],
    rp: { id: env.WEBAUTHN_RP_ID, name: env.WEBAUTHN_RP_NAME },
    user: { id: toBase64Url(userId), name: sanitizedUserName, displayName: sanitizedUserName },
  };
}

function isSupportedPublicKeyAlgorithm(alg: number) {
  return alg === -7; // ES256
}

export async function registerVerify(payload: RegisterVerifyPayload): Promise<boolean> {
  "use server";

  if (!env.ADMIN_REGISTRATION) return false;
  if (!isSupportedPublicKeyAlgorithm(payload.publicKeyAlgorithm)) return false;

  const challenge = fromBase64Url(payload.challenge);
  const userId = fromBase64Url(payload.userId);
  const authChallenge = await db().query.userAuthChallenges.findFirst({
    where: {
      challenge: { eq: challenge },
      userId: { eq: userId },
    },
  });
  if (!authChallenge) return false;
  await db()
    .delete(userAuthChallenges)
    .where(and(eq(userAuthChallenges.challenge, challenge), eq(userAuthChallenges.userId, userId)));

  await db()
    .insert(userCredentials)
    .values({
      userId,
      credentialId: fromBase64Url(payload.credentialId),
      type: "es256",
      payload: fromBase64Url(payload.publicKey),
    });

  await setSession({ userUuid: userId.toHex() });
  return redirect(paths.home());
}
