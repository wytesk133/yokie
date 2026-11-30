import type { RouteSectionProps } from "@solidjs/router";
import { Show, createMemo } from "solid-js";
import { requireUser } from "../server/session";

export default function RequireUser(props: RouteSectionProps) {
  const currentUser = createMemo(() => requireUser());

  return <Show when={currentUser()}>{props.children}</Show>;
}
