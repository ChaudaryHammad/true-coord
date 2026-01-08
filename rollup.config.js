import resolve from "@rollup/plugin-node-resolve";
import json from "@rollup/plugin-json";

export default {
  input: "src/index.js",
  output: [
    {
      file: "dist/index.mjs",
      format: "esm",
      exports: "named",
    },
    {
      file: "dist/index.cjs",
      format: "cjs",
      exports: "named",
    },
  ],
  plugins: [
    resolve(),
    json({
      compact: true,
    }),
  ],
  external: [],
};
