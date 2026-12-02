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
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
        <link
          href="https://fonts.googleapis.com/css2?family=Kanit:ital,wght@1,600;1,800&family=Luckiest+Guy&family=Sarabun:wght@300;400;600&display=swap"
          rel="stylesheet"
        />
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
