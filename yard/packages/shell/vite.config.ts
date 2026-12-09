// The shell's build (docs/yard/harness/X5-shell.md): one game a build, named by YARD_GAME (`pnpm client:build --game
// <id>` sets it), whose manifest's `client` is a module the shell draws. The page imports that module as
// `virtual:yard-game` and nothing else names the game. Output: dist/<id>/, every URL relative, so the build serves from
// any path (`/roguelike/<id>/`).
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import type { Plugin } from "vite";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { readManifest } from "../core/node/manifest.ts";
import { shellModule } from "./bin/build.ts";

const YARD = join(import.meta.dirname, "../..");
const game = shellModule(process.env["YARD_GAME"]);
// The manifest's title and hook, for a client that takes its words from its manifest (the client template does).
const manifest = readManifest(game.id);

/** `virtual:yard-game` is the game's client module. */
function yardGame(module: string): Plugin {
  return { name: "yard-game", enforce: "pre", resolveId: (id) => (id === "virtual:yard-game" ? module : null) };
}

/** The commit the build is made from, "-dirty" with changes under yard/ (a run's record names it); null outside git. */
function buildCommit(): string | null {
  const given = process.env["VITE_YARD_COMMIT"];
  if (given !== undefined && given !== "") return given;
  try {
    const head = execFileSync("git", ["rev-parse", "--short=8", "HEAD"], { cwd: YARD, encoding: "utf8" }).trim();
    const dirty = execFileSync("git", ["status", "--porcelain", "--untracked-files=no", "--", "."], { cwd: YARD, encoding: "utf8" }).trim() !== "";
    return dirty ? `${head}-dirty` : head;
  } catch {
    return null;
  }
}

export default defineConfig({
  base: "./",
  plugins: [yardGame(game.module), react()],
  define: {
    "import.meta.env.VITE_YARD_COMMIT": JSON.stringify(buildCommit()),
    "import.meta.env.VITE_YARD_GAME": JSON.stringify(game.id),
    "import.meta.env.VITE_YARD_TITLE": JSON.stringify(manifest.title),
    "import.meta.env.VITE_YARD_HOOK": JSON.stringify(manifest.hook ?? null),
    // The new-run page offers the game's named tunings only while its manifest says it is in tuning (`inTuning`).
    "import.meta.env.VITE_YARD_IN_TUNING": JSON.stringify(manifest.inTuning === true),
  },
  // The game's client is outside this package: one copy of each of these, from here, whoever imports them.
  resolve: { dedupe: ["react", "react-dom", "pixi.js"] },
  server: { port: 4318, strictPort: true, fs: { allow: [YARD] } },
  preview: { port: 4318, strictPort: true },
  build: { outDir: `dist/${game.id}`, emptyOutDir: true, target: "es2023", sourcemap: true, chunkSizeWarningLimit: 2000 },
});
