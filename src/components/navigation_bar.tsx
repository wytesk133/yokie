import { Show, createMemo } from "solid-js";
import { env } from "virtual:solid-env/client";
import { getCurrentUser, handleLogout } from "../server/session";

export function NavigationBar() {
  const currentUser = createMemo(() => getCurrentUser());

  return (
    <nav>
      <p>{env.VITE_APP_NAME}</p>
      <Show when={currentUser()}>
        {(user) => (
          <>
            <p>Logged in as {user().name}.</p>
            <button onClick={() => handleLogout()}>Sign out</button>
          </>
        )}
      </Show>
    </nav>
  );
}
