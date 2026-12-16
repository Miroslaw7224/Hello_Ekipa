import path from "path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": path.resolve(import.meta.dirname, ".") } },
  oxc: { jsx: { runtime: "automatic" } },
  test: {
    environment: "jsdom",
    clearMocks: true,
    passWithNoTests: true,
    exclude: ["**/node_modules/**", "**/tests/e2e/**"],
  },
});
