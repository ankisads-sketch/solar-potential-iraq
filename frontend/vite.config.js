import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
  preview: {
    port: 4173,
  },
  test: {
    environment: "jsdom",
    setupFiles: "./src/test/setup.js",
    include: ["tests/**/*.{test,spec}.jsx"],
    exclude: ["tests/e2e.spec.js"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      include: ["src/utils/**/*.js", "src/components/**/*.jsx", "src/hooks/**/*.js"],
    },
  },
});
