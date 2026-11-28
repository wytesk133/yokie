import { createCookie } from "@remix-run/cookie";
import { env } from "virtual:solid-env/server";
import { getRequestEvent, redirect, type RequestEvent, type ResponseStub } from "@solidjs/web";
import { paths } from "../router";
import { query } from "@solidjs/router";

interface SessionData {
  userId: number;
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

async function setSession(data: SessionData): Promise<void> {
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

export interface User {
  id: number;
  name: string;
}

const getUserCacheKey = "user";
const requireUserCacheKey = "requireUser";
const skipLoginCacheKey = "skipLogin";

export const getCurrentUser = query(async (): Promise<User | null> => {
  "use server";
  const session = await getSession();
  if (!session) return null;
  return {
    id: 1,
    name: "Wyte",
  } as User;
}, getUserCacheKey);

export const requireUser = query(async (): Promise<User> => {
  "use server";
  const user = await getCurrentUser();
  if (!user) return redirect(paths.login);
  return user;
}, requireUserCacheKey);

export const maybeSkipLogin = query(async (destination: string): Promise<boolean> => {
  "use server";
  const user = await getCurrentUser();
  if (user) return redirect(destination);
  return false;
}, skipLoginCacheKey);

export async function handleLogin(): Promise<void> {
  "use server";
  await setSession({ userId: 1 });
  return redirect(paths());
}

export async function handleLogout(): Promise<void> {
  "use server";
  await clearSession();
  return redirect(paths());
}
