import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    "core/index": "src/core/index.ts",
    "client/index": "src/client/index.ts",
    "fetch/index": "src/fetch/index.ts",
    "express/index": "src/express/index.ts",
  },
  format: ["esm"],
  dts: true,
  clean: true,
  splitting: false,
  sourcemap: true,
  external: [
    "@stellar/stellar-sdk",
    "express",
  ],
});
