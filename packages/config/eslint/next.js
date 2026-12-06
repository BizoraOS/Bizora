import nextPlugin from "@next/eslint-plugin-next";
import { defineConfig } from "eslint/config";
import react from "./react.js";

/** React preset + Next.js core-web-vitals rules. For Next.js apps. */
export default defineConfig(react, nextPlugin.configs["core-web-vitals"]);
