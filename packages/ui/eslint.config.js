import config from "@stellaros/config/eslint/react";
import { defineConfig } from "eslint/config";

export default defineConfig(config, {
  languageOptions: { parserOptions: { tsconfigRootDir: import.meta.dirname } },
});
