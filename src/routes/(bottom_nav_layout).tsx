import { BottomBar } from "../components/bottom_bar";
import type { RouteSectionProps } from "@solidjs/router";
import { Show, createMemo } from "solid-js";
import { requireUser } from "../server/client_session";

export default function BottomNavLayout(props: RouteSectionProps) {
  const currentUser = createMemo(() => requireUser());

  return (
    <Show when={currentUser()}>
      <main>{props.children}</main>
      <nav>
        <BottomBar />
      </nav>
    </Show>
  );
}
