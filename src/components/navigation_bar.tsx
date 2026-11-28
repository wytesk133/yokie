import { Show, createMemo } from "solid-js";
import { getCurrentUser, handleLogout } from "../server/session";
import { paths } from "../router";

export function NavigationBar() {
  const currentUser = createMemo(() => getCurrentUser());

  return (
    <Show
      when={currentUser()}
      fallback={
        <p>
          <a href={paths.login}>Sign in</a>
        </p>
      }
    >
      {(user) => (
        <p>
          Logged in as {user().name}.<button onClick={() => handleLogout()}>Sign out</button>
        </p>
      )}
    </Show>
  );
}
