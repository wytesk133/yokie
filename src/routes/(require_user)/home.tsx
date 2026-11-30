import { createMemo } from "solid-js";
import { requireUser } from "../../server/session";
import { usePageTitle } from "../../components/page_title";

export default function HomePage() {
  usePageTitle(() => "Home");
  const currentUser = createMemo(() => requireUser());

  return <h1>Yo, {currentUser().name[0]}!</h1>;
}
