import { createCookie } from "@remix-run/cookie";
import { env } from "virtual:solid-env/server";
import { getRequestEvent, type RequestEvent, type ResponseStub } from "@solidjs/web";

interface SessionData {
  userUuid: string;
  expiry?: number;
}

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

export async function getSession(): Promise<SessionData | null> {
  const raw = await sessionCookie.parse(event().request.headers.get("cookie"));
  if (!raw) return null;

  try {
    const data = JSON.parse(raw) as SessionData;
    const expiry = data.expiry;
    if (!expiry) return null;
    return Date.now() < expiry ? data : null;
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
