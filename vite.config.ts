import { defineConfig } from "vite";
import { fileRoutes } from "filesystem-routing/vite";
import solid from "@solidjs/vite-plugin";

export default defineConfig({
  css: { modules: { localsConvention: "camelCaseOnly" } },
  plugins: [solid({ start: true, ssr: true, serverFunctions: true }), fileRoutes({ types: true })],
  // Required for Cloudflare deployment
  ssr: { noExternal: true },
});
