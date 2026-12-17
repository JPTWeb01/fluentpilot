import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    // apps/mobile pins an older React (Expo SDK) that npm hoists to the repo
    // root; force every import here onto apps/web's own React so hoisted deps
    // (react-query, zustand, ...) don't load a second copy.
    dedupe: ["react", "react-dom"],
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: "./src/test/setup.ts",
    // Run hoisted React-dependent libs through Vite so resolve.dedupe applies
    // (Vitest otherwise loads them via Node, which finds the root React copy).
    server: { deps: { inline: ["zustand", "@tanstack/react-query"] } },
  },
});
