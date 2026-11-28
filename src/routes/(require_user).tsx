import type { RouteSectionProps } from "@solidjs/router";
import { NavigationBar } from "../components/navigation_bar";
import { Show, createMemo } from "solid-js";
import { getCurrentUser } from "../server/session";

export default function RequireUser(props: RouteSectionProps) {
  const currentUser = createMemo(() => getCurrentUser());

  return (
    <>
      <NavigationBar />
      <Show when={currentUser()}>{props.children}</Show>
    </>
  );
}
