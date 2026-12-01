import { clearSession, getCurrentUserId } from "./cookie";
import { db } from "./database";
import { redirect } from "@solidjs/web";
import { paths } from "../router";
import { query } from "@solidjs/router";

interface UserVisibleInfo {
  name: string;
}

const getUserCacheKey = "getUser";
const requireUserCacheKey = "requireUser";
const skipLoginCacheKey = "skipLogin";

export const getCurrentUser = query(async (): Promise<UserVisibleInfo | null> => {
  "use server";
  const userId = await getCurrentUserId();
  if (!userId) return null;
  const user = await db().query.users.findFirst({
    columns: { name: true },
    where: { id: { eq: userId } },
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
