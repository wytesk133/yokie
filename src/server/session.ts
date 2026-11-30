import { createCookie } from "@remix-run/cookie";
import { db } from "./database";
import { env } from "virtual:solid-env/server";
import { getRequestEvent, redirect, type RequestEvent, type ResponseStub } from "@solidjs/web";
import { paths } from "../router";
import { query } from "@solidjs/router";

interface SessionData {
  userUuid: string;
  expiry?: number;
}

interface UserVisibleInfo {
  name: string;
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

async function getSession(): Promise<SessionData | null> {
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
  "use server";
  const expiry = Date.now() + maxAge * 1000;
  const sessionData = { ...data, expiry } as SessionData;
  event().response.headers.append(
    "set-cookie",
    await sessionCookie.serialize(JSON.stringify(sessionData)),
  );
}

async function clearSession(): Promise<void> {
  event().response.headers.append("set-cookie", await sessionCookie.serialize("", { maxAge: 0 }));
}

const getUserCacheKey = "user";
const requireUserCacheKey = "requireUser";
const skipLoginCacheKey = "skipLogin";

export const getCurrentUser = query(async (): Promise<UserVisibleInfo | null> => {
  "use server";
  const session = await getSession();
  if (!session) return null;
  const user = await db().query.users.findFirst({
    where: { uuid: { eq: Uint8Array.fromHex(session.userUuid) } },
  });
  if (!user) return null;
  return { name: user.name };
}, getUserCacheKey);

export const requireUser = query(async (): Promise<UserVisibleInfo> => {
  "use server";
  const user = await getCurrentUser();
  return user ? user : redirect(paths());
}, requireUserCacheKey);

export const maybeSkipLogin = query(async (): Promise<boolean> => {
  "use server";
  const user = await getCurrentUser();
  return user ? redirect(paths.home()) : false;
}, skipLoginCacheKey);

export async function handleLogout(): Promise<void> {
  "use server";
  await clearSession();
  return redirect(paths());
}
