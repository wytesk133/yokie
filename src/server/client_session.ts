import { clearSession, getSession } from "./session";
import { db } from "./database";
import { redirect } from "@solidjs/web";
import { paths } from "../router";
import { query } from "@solidjs/router";

interface UserVisibleInfo {
  name: string;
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
