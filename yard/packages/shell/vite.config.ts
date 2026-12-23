// The shell's build (docs/yard/harness/X5-shell.md): one game a build, named by YARD_GAME (`pnpm client:build --game
// <id>` sets it), whose manifest's `client` is a module the shell draws. The page imports that module as
// `virtual:yard-game` and nothing else names the game. Output: dist/<id>/ (or YARD_BUILD_INTO, bin/build.ts `buildClient`), every URL relative, so the build serves from
// any path (`/roguelike/<id>/`).
import { execFileSync } from "node:child_process";
import { join, resolve } from "node:path";
import type { Plugin } from "vite";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import type { Manifest } from "../core/node/manifest.ts";
import { readManifest } from "../core/node/manifest.ts";
import { hasPlan, shellModule, termsFile, termsModule } from "./bin/build.ts";
import type { HomeFile, IconInks } from "./node/icons.ts";
import { homeScreenFiles, homeScreenTags } from "./node/icons.ts";
import { yardChecks } from "./node/checks.ts";
import { earlyTitle, withEarlyTitle } from "./node/early.ts";
import { withWaitingPage } from "./node/waiting.ts";
import { yardPack } from "./node/pack.ts";
import type { Copies } from "./node/pictures.ts";
import { picturesCache, yardPictures } from "./node/pictures.ts";
import { yardTerms } from "./node/terms.ts";
import type { BuildFile } from "./src/app/build.ts";
import { BUILD_FILE } from "./src/app/build.ts";
import type { SentTable } from "./src/art/sent.ts";
import type { SkinSet } from "./src/game.ts";

const YARD = join(import.meta.dirname, "../..");
const game = shellModule(process.env["YARD_GAME"]);
// The manifest's title and hook, for a client that takes its words from its manifest (the client template does).
const manifest = readManifest(game.id);

/** `virtual:yard-game` is the game's client module. */
function yardGame(module: string): Plugin {
  return { name: "yard-game", enforce: "pre", resolveId: (id) => (id === "virtual:yard-game" ? module : null) };
}

/**
 * The commit the build is made from, written beside the page as `build.json` (src/app/build.ts reads it as the page
 * starts), never into the bundle: the bundle's hashes, so the page and the build's id (loops/facts.ts `buildId`), are
 * then of the source alone, and two builds of one source have one id whatever the commit or the tree's state. With the
 * commit in the bundle, every commit and every tracked change anywhere under yard/ made a new id (the HG check saw two
 * ids for one source: one build of a dirty tree, one of a clean), and a gate after any merge made its records again.
 * Beside it the page's first script, by which a page left open finds a newer build at its address (src/app/newest.ts).
 */
function buildFile(commit: string | null): Plugin {
  return {
    name: "yard-build-file",
    generateBundle(_, bundle) {
      const page = Object.values(bundle).find((f) => f.type === "chunk" && f.isEntry)?.fileName ?? null;
      this.emitFile({ type: "asset", fileName: BUILD_FILE, source: `${JSON.stringify({ commit, page } satisfies BuildFile)}\n` });
    },
  };
}

/**
 * What a phone's home screen takes of the game (node/icons.ts; the YARD kit, DESIGN 1.1): the web manifest and the icons,
 * drawn at build time from the game's first skin's colours and its title, written beside the page (and served by the
 * dev server), and the tags that name them in the page's head. Added after Vite reads the page's own URLs, so it never
 * looks for the files in the tree. The page asks for nothing that is not there: a 404 is a console error, which the
 * checks count.
 */
function homeScreen(m: Manifest): Plugin {
  let made: Promise<{ readonly inks: IconInks; readonly files: readonly HomeFile[]; readonly tags: ReturnType<typeof homeScreenTags> }> | null = null;
  const make = () =>
    (made ??= (async () => {
      const { loadShellClient } = await import("./node/load.ts");
      const client = (await loadShellClient(m)) as unknown as { readonly skin: SkinSet };
      const t = client.skin.skins[0].tokens;
      const inks: IconInks = { ground: t.ground, paper: t.paper, onPaper: t.onPaper, hot: t.hot.fill };
      return { inks, files: homeScreenFiles(m.title, inks), tags: homeScreenTags(m.title, inks.ground) };
    })());
  return {
    name: "yard-home-screen",
    transformIndexHtml: {
      order: "post",
      handler: async (html) => {
        const { inks, tags } = await make();
        // Until the script has come the page shows the game's name (node/waiting.ts).
        return { html: withWaitingPage(html, m.title, inks), tags: tags.map((t) => ({ tag: t.tag, attrs: { ...t.attrs }, injectTo: "head" as const })) };
      },
    },
    async generateBundle() {
      for (const f of (await make()).files) this.emitFile({ type: "asset", fileName: f.name, source: f.bytes });
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const name = (req.url ?? "").split("?")[0]!.split("/").pop() ?? "";
        void make().then(({ files }) => {
          const f = files.find((x) => x.name === name);
          if (f === undefined) return next();
          res.setHeader("content-type", name.endsWith(".png") ? "image/png" : "application/manifest+json");
          res.end(typeof f.bytes === "string" ? f.bytes : Buffer.from(f.bytes));
        }, next);
      });
    },
  };
}

/**
 * The game's title in its built page, drawn before the script has come (node/early.ts). A client whose title draws only
 * in a browser has the waiting page alone, and the build says so. Not on the dev server, whose page is its source's.
 * `copies`: a painting's file in the page is its copy's (node/pictures.ts).
 */
function titleFirst(m: Manifest, copies: Copies): Plugin {
  return {
    name: "yard-title-first",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler: async (html, { bundle = {} }) => {
        const files = new Map(Object.values(bundle).flatMap((f) => (f.type === "asset" ? f.originalFileNames.map((from) => [resolve(import.meta.dirname, from), `./${f.fileName}`] as const) : [])));
        const sent = new Map(await Promise.all([...copies].map(async ([painting, copy]) => [painting, await copy] as const)));
        const urlOf = (address: string): string | null => {
          const file = address.replace(/^\/@fs/, "").replace(/\?.*$/, "");
          return files.get(sent.get(file) ?? file) ?? null;
        };
        const title = await earlyTitle(m, { planned: hasPlan(m), records: !["", "off"].includes(process.env["VITE_YARD_RUNLOG"] ?? "runlog"), urlOf });
        if ("none" in title) {
          console.warn(`${m.id} opens on its waiting page, for its title was not drawn in Node: ${title.none}`);
          return html;
        }
        return withEarlyTitle(html, title, urlOf);
      },
    },
  };
}

/** The game's own rows of how large its pictures are sent (game.ts `GameClient.sent`). */
async function sentBy(m: Manifest): Promise<SentTable> {
  const { loadShellClient } = await import("./node/load.ts");
  return ((await loadShellClient(m)) as unknown as { readonly sent?: SentTable }).sent ?? {};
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

/**
 * React, pixi and three each in a file of its own, named by what is in it, so that a new build of a game sends again only
 * what changed: on the owner's line, 60 to 90 KB a second, they are three seconds and more of a game's scripts
 * (2026-12-22). The page's own are asked for at once, side by side (Vite writes a `modulepreload` for each).
 * `entriesAware`: what only a part fetched later draws with stays with that part (pixi's renderers, one of which a
 * browser runs), and what is too small for a request of its own goes with its neighbour.
 */
const library = (name: string, test: RegExp) => ({ name, test, entriesAware: true, entriesAwareMergeThreshold: 8_000 });
const LIBRARIES = [
  // Vite's own fetching of a later part, which pixi uses too: apart, or the page's first script asks pixi's file for it.
  { name: "later", test: /vite[\\/]preload-helper/, priority: 1 },
  { name: "react", test: /[\\/]node_modules[\\/](?:react|react-dom|scheduler)[\\/]/ },
  library("pixi", /[\\/]node_modules[\\/]pixi\.js[\\/]/),
  library("three", /[\\/]node_modules[\\/]three[\\/]/),
];
/** A library's file goes by the library's name alone: Vite's own names say which of the page's scripts ask for it. */
const plainName = (chunk: { readonly name: string }): string => `assets/${chunk.name.split("~")[0]}-[hash].js`;

/** A pack hands out its rules' examples, which the text game and the tests play: its page takes none, and their files do nothing by themselves (the bundler cannot tell, and kept them: 8 KB). */
const EXAMPLES = [{ test: /[\\/]games[\\/][^\\/]+[\\/]examples[\\/]/, sideEffects: false }];

const copies: Copies = new Map();

export default defineConfig({
  base: "./",
  plugins: [yardGame(game.module), yardPack(game.module, manifest), yardChecks(game.module), yardTerms(await termsFile(manifest), () => termsModule(manifest)), yardPictures(() => sentBy(manifest), picturesCache(import.meta.dirname), copies), react(), buildFile(COMMIT), homeScreen(manifest), titleFirst(manifest, copies)],
  define: {
    "import.meta.env.VITE_YARD_GAME": JSON.stringify(game.id),
    "import.meta.env.VITE_YARD_TITLE": JSON.stringify(manifest.title),
    "import.meta.env.VITE_YARD_HOOK": JSON.stringify(manifest.hook ?? null),
    // The new-run page offers the game's named tunings only while its manifest says it is in tuning (`inTuning`).
    "import.meta.env.VITE_YARD_IN_TUNING": JSON.stringify(manifest.inTuning === true),
    // The page a run is planned from stands beside this one (bin/build.ts `writePlan`): the title and the wiki lead to it.
    "import.meta.env.VITE_YARD_PLANNED": JSON.stringify(hasPlan(manifest)),
  },
  // The game's client is outside this package: one copy of each of these, from here, whoever imports them.
  resolve: { dedupe: ["react", "react-dom", "pixi.js", "three"] },
  server: { port: 4318, strictPort: true, fs: { allow: [YARD] } },
  preview: { port: 4318, strictPort: true },
  build: { outDir: process.env["YARD_BUILD_INTO"] ?? `dist/${game.id}`, emptyOutDir: true, target: "es2023", sourcemap: true, chunkSizeWarningLimit: 2000, rolldownOptions: { treeshake: { moduleSideEffects: EXAMPLES }, output: { chunkFileNames: plainName, codeSplitting: { groups: LIBRARIES } } } },
});
