import { defineConfig } from "eslint/config";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";
import base from "./base.js";

/** Base + React hooks rules and browser globals. For React component libraries. */
export default defineConfig(base, reactHooks.configs.flat.recommended, {
  languageOptions: { globals: globals.browser },
});
