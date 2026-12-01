import { env } from "virtual:solid-env/client";

export function TopBar() {
  return (
    <div>
      <p>{env.VITE_APP_NAME}</p>
    </div>
  );
}
