import { defineConfig } from "oxlint";
import solid from "eslint-plugin-solid/configs/v2-strict";

export default defineConfig({
  jsPlugins: ["eslint-plugin-solid"],
  settings: solid.settings,
  rules: solid.rules,
});
