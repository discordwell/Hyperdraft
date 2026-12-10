// The shell's build (docs/yard/harness/X5-shell.md): one game a build, named by YARD_GAME (`pnpm client:build --game
// <id>` sets it), whose manifest's `client` is a module the shell draws. The page imports that module as
// `virtual:yard-game` and nothing else names the game. Output: dist/<id>/, every URL relative, so the build serves from
// any path (`/roguelike/<id>/`).
import { execFileSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import type { Plugin } from "vite";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { readManifest } from "../core/node/manifest.ts";
import { shellModule } from "./bin/build.ts";
import type { BuildFile } from "./src/app/build.ts";
import { BUILD_FILE } from "./src/app/build.ts";

const YARD = join(import.meta.dirname, "../..");
const game = shellModule(process.env["YARD_GAME"]);
// The manifest's title and hook, for a client that takes its words from its manifest (the client template does).
const manifest = readManifest(game.id);

/** `virtual:yard-game` is the game's client module. */
function yardGame(module: string): Plugin {
  return { name: "yard-game", enforce: "pre", resolveId: (id) => (id === "virtual:yard-game" ? module : null) };
}

/**
 * The client plays the manifest's pack: a module of the client's folder that imports `../content/index.ts` (the client
 * template's one way to its game's pack) gets the module the manifest's `pack` names. For a game whose client is its
 * own copy of the template the two are one file; a fixture game drawn by the template itself (the map's,
 * games/stub-map) plays its own pack, so the page and the harness's tools, which load the pack by the manifest, play
 * one game.
 */
function yardPack(clientModule: string, packModule: string): Plugin {
  const dir = dirname(clientModule);
  const own = resolve(dir, "../content/index.ts");
  return {
    name: "yard-pack",
    enforce: "pre",
    resolveId: (id, importer) => (importer !== undefined && importer.startsWith(`${dir}/`) && resolve(dirname(importer), id) === own ? packModule : null),
  };
}

/**
 * The commit the build is made from, written beside the page as `build.json` (src/app/build.ts reads it as the page
 * starts), never into the bundle: the bundle's hashes, so the page and the build's id (loops/facts.ts `buildId`), are
 * then of the source alone, and two builds of one source have one id whatever the commit or the tree's state. With the
 * commit in the bundle, every commit and every tracked change anywhere under yard/ made a new id (the HG check saw two
 * ids for one source: one build of a dirty tree, one of a clean), and a gate after any merge made its records again.
 */
function buildFile(commit: string | null): Plugin {
  return {
    name: "yard-build-file",
    generateBundle() {
      this.emitFile({ type: "asset", fileName: BUILD_FILE, source: `${JSON.stringify({ commit } satisfies BuildFile)}\n` });
    },
  };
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

// Read once, then out of the environment: Vite puts every VITE_ variable of the environment into `import.meta.env`, and a
// client that reads that object whole (the client template does) would carry the commit the site's build sets
// (scripts/roguelike/build-yard.sh) in its bundle again.
const COMMIT = buildCommit();
delete process.env["VITE_YARD_COMMIT"];

export default defineConfig({
  base: "./",
  plugins: [yardGame(game.module), yardPack(game.module, join(manifest.root, manifest.pack.module)), react(), buildFile(COMMIT)],
  define: {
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
