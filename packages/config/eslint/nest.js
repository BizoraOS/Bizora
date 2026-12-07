import { defineConfig } from "eslint/config";
import globals from "globals";
import base from "./base.js";

/** Base + Node globals, allowing decorated empty classes (Nest modules). For NestJS services. */
export default defineConfig(base, {
  languageOptions: { globals: globals.node },
  rules: {
    "@typescript-eslint/no-extraneous-class": [
      "error",
      { allowWithDecorator: true },
    ],
    // Nest declares option bags (e.g. NestApplicationOptions) as classes but
    // expects plain object literals, so this rule misfires on idiomatic Nest code.
    "@typescript-eslint/no-unsafe-class-instance-assignment": "off",
  },
});
