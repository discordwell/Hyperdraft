// The shell's build (docs/yard/harness/X5-shell.md): one game a build, named by YARD_GAME (`pnpm client:build --game
// <id>` sets it), whose manifest's `client` is a module the shell draws. The page imports that module as
// `virtual:yard-game` and nothing else names the game. Output: dist/<id>/ (or YARD_BUILD_INTO, bin/build.ts `buildClient`), every URL relative, so the build serves from
// any path (`/roguelike/<id>/`).
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { brotliCompressSync } from "node:zlib";
import type { Plugin } from "vite";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import type { Manifest } from "../core/node/manifest.ts";
import { readManifest } from "../core/node/manifest.ts";
import { hasPlan, shellModule, termsFile, termsModule } from "./bin/build.ts";
import { buildFile } from "./node/build-file.ts";
import type { FromClient } from "./node/home-screen.ts";
import { homeScreen } from "./node/home-screen.ts";
import { addressOf } from "./node/link.ts";
import { yardChecks } from "./node/checks.ts";
import { cutOf, plainName } from "./node/cut.ts";
import { firstFilesOf } from "./node/first-files.ts";
import { earlyTitle, fileOf, scriptOf, withEarlyTitle, withFaces, withStart } from "./node/early.ts";
import { yardFigures } from "./node/figures.ts";
import { yardPack } from "./node/pack.ts";
import type { Copies } from "./node/pictures.ts";
import { runWith, yardMade } from "./node/made.ts";
import { picturesCache, yardPictures } from "./node/pictures.ts";
import { runShows, yardSmall } from "./node/small.ts";
import { yardTerms } from "./node/terms.ts";
import { workerFiles } from "./node/worker-files.ts";
import { kbIn, weighsFirstPage } from "./node/weigh.ts";
import type { SentTable } from "./src/art/sent.ts";
import type { ArtTable, SkinSet } from "./src/game.ts";
import { namespaceOf } from "./src/game.ts";

const YARD = join(import.meta.dirname, "../..");
const game = shellModule(process.env["YARD_GAME"]);
// The manifest's title and hook, for a client that takes its words from its manifest (the client template does).
const manifest = readManifest(game.id);

/** `virtual:yard-game` is the game's client module. */
function yardGame(module: string): Plugin {
  return { name: "yard-game", enforce: "pre", resolveId: (id) => (id === "virtual:yard-game" ? module : null) };
}

/** What the icons and the waiting page are drawn in, the game's first skin's colours and its letters, and its hero where he is a picture. */
async function iconInks(m: Manifest): Promise<FromClient> {
  const { loadShellClient } = await import("./node/load.ts");
  const { skin, art } = (await loadShellClient(m)) as unknown as { readonly skin: SkinSet; readonly art: ArtTable };
  const { tokens: t, fonts } = skin.skins[0];
  // A game whose pages are paper writes on them in its ink: its name in its paper's own colour was not to be seen.
  const paged = t.paper === t.ground;
  return { ground: t.ground, paper: paged ? t.onPaper : t.paper, onPaper: paged ? t.paper : t.onPaper, hot: paged ? t.focus : t.hot.fill, letters: fonts.faces.display, hero: art.figure("hero", "idle") };
}

/**
 * The game's title in its built page, drawn before the script has come (node/early.ts). A client whose title draws only
 * in a browser has the waiting page alone, and that is the last thing its build says (a game's lead, 2026-12-23: it was
 * said half way, and two builds went up so). Not on the dev server, whose page is its source's.
 * `copies`: a painting's file in the page is its copy's (node/pictures.ts). `shows` is given the files of the pictures it draws, for what it weighs.
 */
function titleFirst(m: Manifest, copies: Copies, shows: string[]): Plugin {
  let put = (_name: string, _source: string | Uint8Array): string => "";
  return {
    name: "yard-title-first",
    enforce: "pre",
    apply: "build",
    generateBundle() {
      put = (name, source) => this.getFileName(this.emitFile({ type: "asset", name, source }));
    },
    transformIndexHtml: {
      order: "post",
      handler: async (html, { bundle = {} }) => {
        const files = new Map(Object.values(bundle).flatMap((f) => (f.type === "asset" ? f.originalFileNames.map((from) => [resolve(import.meta.dirname, from), `./${f.fileName}`] as const) : [])));
        const sent = new Map(await Promise.all([...copies].map(async ([painting, copy]) => [painting, await copy] as const)));
        const urlOf = (address: string): string | null => {
          const file = fileOf(address);
          return files.get(sent.get(file) ?? file) ?? null;
        };
        const kbOf = kbIn(bundle);
        const title = await earlyTitle(m, { planned: hasPlan(m), records: !["", "off"].includes(process.env["VITE_YARD_RUNLOG"] ?? "runlog"), urlOf, kbOf });
        const besides = firstFilesOf(bundle, title.named);
        if (besides.lost.length > 0) process.once("exit", () => console.warn(`${m.id} names files its first page needs (firstFiles) that its build has not: ${besides.lost.join(", ")}`));
        if ("none" in title) {
          process.once("exit", () => console.warn(`${m.id} opens on its waiting page, for its title was not drawn in Node: ${title.none}`));
          return withStart(withFaces(html, title.faces, urlOf), await scriptOf(namespaceOf(m.id)), [], kbOf, besides.files);
        }
        // The opening story is a file of its own, which the title asks for once it stands.
        const { story } = title, code = story?.code ?? "", src = story === null ? null : `./${put("story.js", code)}`;
        const kb = brotliCompressSync(code).length / 1024;
        if (story !== null) console.log(`${m.id}'s opening story stands before the script: ${story.said}, ${kb.toFixed(1)} KB.`);
        shows.push(...title.shows.flatMap((address) => urlOf(address)?.replace(/^\.\//, "") ?? []));
        const script = await title.scriptWith(src === null ? null : { src, kb: Math.ceil(kb), first: story!.first }, title.sounds === null ? null : `./${put("press.wav", title.sounds.file)}`);
        return withEarlyTitle(html, { ...title, script }, urlOf, kbOf, besides.files);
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

/** A pack hands out its rules' examples, which the text game and the tests play: its page takes none, and their files do nothing by themselves (the bundler cannot tell, and kept them: 8 KB). */
const EXAMPLES = [{ test: /[\\/]games[\\/][^\\/]+[\\/]examples[\\/]/, sideEffects: false }];

const copies: Copies = new Map();
const titleShows: string[] = [];

/** A small picture is a file of its own too, asked for as it is shown: written into the script it came before the title (38 heads of foes, 80 KB of it). */
const ownFile = (file: string): false | undefined => (file.endsWith(".webp") ? false : undefined);

export default defineConfig({
  base: "./",
  plugins: [yardGame(game.module), yardPack(game.module, manifest), yardChecks(game.module), yardMade(game.module, runWith(game.module, manifest)), yardTerms(await termsFile(manifest), () => termsModule(manifest)), yardPictures(() => sentBy(manifest), picturesCache(import.meta.dirname), copies), yardSmall(picturesCache(import.meta.dirname), () => runShows(manifest, copies)), yardFigures(join(picturesCache(import.meta.dirname), "figures")), react(), buildFile(COMMIT), homeScreen(manifest, () => iconInks(manifest), addressOf(game.id, process.env["VITE_YARD_HOME"])), titleFirst(manifest, copies, titleShows), weighsFirstPage(YARD, join(YARD, "games", game.id, "first-page.json"), titleShows)],
  define: {
    "import.meta.env.VITE_YARD_GAME": JSON.stringify(game.id),
    "import.meta.env.VITE_YARD_TITLE": JSON.stringify(manifest.title),
    "import.meta.env.VITE_YARD_HOOK": JSON.stringify(manifest.hook ?? null),
    // The new-run page offers the game's named tunings only while its manifest says it is in tuning (`inTuning`).
    "import.meta.env.VITE_YARD_IN_TUNING": JSON.stringify(manifest.inTuning === true),
    // The page a run is planned from stands beside this one (bin/build.ts `writePlan`): the title and the wiki lead to it.
    "import.meta.env.VITE_YARD_PLANNED": JSON.stringify(hasPlan(manifest)),
    // It has the wiki's frame, whose dress is this one file: the panel the frame takes the place of stays out of the build (src/wiki/Layer.tsx).
    "import.meta.env.VITE_YARD_FRAMED": JSON.stringify(existsSync(join(YARD, "games", game.id, "client", "skin-wiki.tsx"))),
  },
  // The game's client is outside this package: one copy of each of these, from here, whoever imports them.
  resolve: { dedupe: ["react", "react-dom", "pixi.js", "three"] },
  server: { port: 4318, strictPort: true, fs: { allow: [YARD] } },
  preview: { port: 4318, strictPort: true },
  // A game's workers: the pack the page plays, and for one that looks back at a lost fight (src/lookback) the strong player's tables.
  worker: { plugins: () => [yardPack(game.module, manifest), workerFiles(YARD, game.id)], rolldownOptions: { treeshake: { moduleSideEffects: EXAMPLES } } },
  build: { outDir: process.env["YARD_BUILD_INTO"] ?? `dist/${game.id}`, emptyOutDir: true, target: "es2023", sourcemap: true, chunkSizeWarningLimit: 2000, chunkImportMap: true, assetsInlineLimit: ownFile, rolldownOptions: { treeshake: { moduleSideEffects: EXAMPLES }, output: { chunkFileNames: plainName, codeSplitting: cutOf(YARD) } } },
});
