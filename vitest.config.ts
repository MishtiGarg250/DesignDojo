import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/unit/**/*.test.ts", "packages/challenge-parser/tests/**/*.test.ts"],
    globals: false,
    coverage: {
      provider: "v8",
      include: ["src/domain/**/*.ts"],
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
