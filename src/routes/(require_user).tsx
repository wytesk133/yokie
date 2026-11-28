import type { RouteSectionProps } from "@solidjs/router";
import { NavigationBar } from "../components/navigation_bar";
import { Show, createMemo } from "solid-js";
import { requireUser } from "../server/session";

export default function RequireUser(props: RouteSectionProps) {
  const currentUser = createMemo(() => requireUser());

  return (
    <Show when={currentUser()}>
      <NavigationBar />
      {props.children}
    </Show>
  );
}
