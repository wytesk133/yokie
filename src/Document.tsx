import type { ParentProps } from "solid-js";
import { Title } from "@solidjs/meta";
import { HydrationScript } from "@solidjs/web";
import { env } from "virtual:solid-env/client";

export default function Document(props: ParentProps) {
  return (
    <html lang="en">
      <head>
        <Title>{env.VITE_APP_NAME}</Title>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <script
          textContent={`
            (function () {
              const theme = localStorage.getItem("theme");
              if (theme === "light" || theme === "dark") {
                document.documentElement.setAttribute("data-theme", theme);
              }
            })();
        `}
        />
        <HydrationScript />
      </head>
      <body>{props.children}</body>
    </html>
  );
}
