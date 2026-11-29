import { defineConfig } from "vite";
import { fileRoutes } from "filesystem-routing/vite";
import solid from "@solidjs/vite-plugin";

export default defineConfig({
  plugins: [solid({ start: true, ssr: true, serverFunctions: true }), fileRoutes()],
  ssr: { noExternal: true },
});
