import { defineConfig } from "vite";

export default defineConfig({
  // Both pages also work under /<repository>/ on GitHub Pages.
  base: "./",
  build: {
    outDir: "docs",
    chunkSizeWarningLimit: 850,
    rollupOptions: { input: ["index.html", "process.html"] },
  },
});
