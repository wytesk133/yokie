import { createCookie } from "@remix-run/cookie";
import { env } from "virtual:solid-env/server";
import { getRequestEvent, type RequestEvent, type ResponseStub } from "@solidjs/web";
import * as v from "valibot";

interface SessionData {
  userId: number;
  expiry?: number;
}

const SessionDataSchema = v.object({
  userId: v.number(),
  expiry: v.number(),
}) as v.GenericSchema<SessionData>;

const maxAge = 60 * 60 * 24 * 365; // 1 year in seconds

const sessionCookie = createCookie("session", {
  secrets: env.SESSION_SECRET.split(","),
  httpOnly: true,
  secure: true,
  sameSite: "Lax",
  maxAge,
});

function event(): RequestEvent & { response: ResponseStub } {
  const event = getRequestEvent();
  if (!event) throw new Error("Missing request event");
  return event as RequestEvent & { response: ResponseStub };
}

async function getSession(): Promise<SessionData | null> {
  const verifiedCookie = await sessionCookie.parse(event().request.headers.get("cookie"));
  if (!verifiedCookie) return null;

  try {
    const parsedJson = JSON.parse(verifiedCookie) as SessionData;
    const validationResult = v.safeParse(SessionDataSchema, parsedJson);
    if (!validationResult.success) {
      return null;
    }
    const validData = validationResult.output;
    const expiry = validData.expiry;
    if (!expiry) return null;
    return Date.now() < expiry ? validData : null;
  } catch {
    return null;
  }
}

export async function setSession(data: SessionData): Promise<void> {
  const expiry = Date.now() + maxAge * 1000;
  const sessionData = { ...data, expiry } as SessionData;
  event().response.headers.append(
    "set-cookie",
    await sessionCookie.serialize(JSON.stringify(sessionData)),
  );
}

export async function clearSession(): Promise<void> {
  event().response.headers.append("set-cookie", await sessionCookie.serialize("", { maxAge: 0 }));
}

export async function getCurrentUserId(): Promise<number | null> {
  "use server";
  const session = await getSession();
  if (!session) return null;
  return session.userId;
}
