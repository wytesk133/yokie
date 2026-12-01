import { createMemo } from "solid-js";
import { requireUser, handleLogout } from "../../server/client_session";
import { usePageTitle } from "../../components/page_title";

export default function MePage() {
  usePageTitle(() => "Me");
  const currentUser = createMemo(() => requireUser());

  return (
    <div>
      <p>Logged in as {currentUser().name}.</p>
      <p>
        <button onClick={() => handleLogout()}>Sign out</button>
      </p>
    </div>
  );
}
