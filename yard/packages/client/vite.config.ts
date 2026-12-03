// The client is a static site: `base: "./"` makes every asset URL relative, so
// the build works from any subpath (SPEC §12). The core runs in the page.
//
// The title's WIKI button opens `wiki/index.html` beside the page, so the build
// copies the wiki (`pnpm wiki:build` writes packages/wiki/dist) to dist/wiki.
import { cpSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const WIKI = fileURLToPath(new URL("../wiki/dist", import.meta.url));
const OUT = fileURLToPath(new URL("dist", import.meta.url));

function wikiBesideThePage(): Plugin {
  return {
    name: "yard-wiki",
    apply: "build",
    closeBundle() {
      if (!existsSync(`${WIKI}/index.html`)) {
        console.warn("The wiki is not built (pnpm wiki:build), so the title's WIKI button has no page to open.");
        return;
      }
      cpSync(WIKI, `${OUT}/wiki`, { recursive: true });
    },
  };
}

export default defineConfig({
  base: "./",
  plugins: [react(), wikiBesideThePage()],
  server: { port: 4317, strictPort: true },
  preview: { port: 4317, strictPort: true },
  build: { outDir: "dist", target: "es2023", sourcemap: true, chunkSizeWarningLimit: 2000 },
});
