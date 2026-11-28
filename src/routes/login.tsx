import { Show, createMemo } from "solid-js";
import { handleLogin } from "../server/session";
import { maybeSkipLogin } from "../server/session";
import { paths } from "../router";
import { usePageTitle } from "../components/page_title";

export default function LoginPage() {
  usePageTitle(() => "Sign In");
  const shouldSkipLogin = createMemo(() => maybeSkipLogin(paths()));

  return (
    <Show when={shouldSkipLogin() === false}>
      <button onClick={() => handleLogin()}>Sign in</button>
    </Show>
  );
}
