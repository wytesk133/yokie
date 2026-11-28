import type { Accessor } from "solid-js";
import { env } from "virtual:solid-env/client";
import { useHead } from "@solidjs/web";

export function usePageTitle(title: Accessor<string>) {
  useHead({
    tag: "title",
    props: {
      children: () => `${title()} - ${env.VITE_APP_NAME}`,
    },
  });
}
