import { fileURLToPath, URL } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";
import { assetManifestPlugin, configSlicesPlugin } from "./vite.config";

export default defineConfig({
  plugins: [react(), configSlicesPlugin(), assetManifestPlugin()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "jsdom",
    include: ["tests/**/*.test.{ts,tsx}"],
    clearMocks: true,
    setupFiles: ["tests/setup.ts"],
  },
});
