/**
 * Shared tsdown build for library packages: one ESM bundle + bundled .d.ts from
 * src/index.ts. dependencies and peerDependencies stay external (tsdown default).
 * platform "neutral" keeps output free of Node- or browser-only assumptions, so the
 * same build works in apps/web (browser + server) and services/api (Node).
 * @type {import("tsdown").UserConfig}
 */
const config = {
  entry: ["src/index.ts"],
  format: ["esm"],
  platform: "neutral",
  target: "es2023",
  dts: true,
  sourcemap: true,
  clean: true,
};

export default config;
