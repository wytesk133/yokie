import { ThemeToggleButton } from "./theme_toggle_button";
import { env } from "virtual:solid-env/client";

export function TopBar() {
  return (
    <div>
      <p>{env.VITE_APP_NAME}</p>
      <ThemeToggleButton />
    </div>
  );
}
