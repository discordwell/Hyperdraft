// The client is a static site: `base: "./"` makes every asset URL relative, so
// the build works from any subpath (SPEC §12). The core runs in the page.
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "./",
  plugins: [react()],
  server: { port: 4317, strictPort: true },
  preview: { port: 4317, strictPort: true },
  build: { outDir: "dist", target: "es2023", sourcemap: true, chunkSizeWarningLimit: 2000 },
});
