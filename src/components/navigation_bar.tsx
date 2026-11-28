import { Show, createMemo } from "solid-js";
import { getCurrentUser, handleLogout } from "../server/session";

export function NavigationBar() {
  const currentUser = createMemo(() => getCurrentUser());

  return (
    <Show when={currentUser()}>
      {(user) => (
        <p>
          Logged in as {user().name}.<button onClick={() => handleLogout()}>Sign out</button>
        </p>
      )}
    </Show>
  );
}
