import path from "node:path";
import { fileURLToPath } from "node:url";
import swc from "unplugin-swc";
import { defineConfig } from "vitest/config";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    include: ["tests/**/*.e2e-spec.ts"],
    fileParallelism: false,
  },
  resolve: {
    alias: [
      {
        find: /^src\/(.*)/,
        replacement: path.resolve(rootDir, "src/$1"),
      },
      {
        find: /^(\.{1,2}\/.+)\.js$/,
        replacement: "$1",
      },
    ],
  },
  plugins: [
    swc.vite({
      module: { type: "es6" },
    }),
  ],
  oxc: false,
});
