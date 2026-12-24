// The client is a static site: `base: "./"` makes every asset URL relative, so
// the build works from any subpath (SPEC §12). The core runs in the page.
//
// The settings link to `wiki/index.html` beside the page, so the build
// copies the wiki (`pnpm wiki:build` writes packages/wiki/dist) to dist/wiki.
import { execFile, execFileSync } from "node:child_process";
import { cpSync, existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Plugin, Rollup } from "vite";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { runlogHandler } from "../../tools/play-server/handler.ts";
// The shell's home-screen files and the file that names the build, taken whole: nothing of the shell's app (DESIGN 1.1; unit hermark-phone).
import { buildFile } from "../shell/node/build-file.ts";
import type { HomeFile } from "../shell/node/icons.ts";
import { homeScreenFiles, homeScreenTags } from "../shell/node/icons.ts";
import { withWaitingPage } from "../shell/node/waiting.ts";
import { carriesItsFiles } from "./scripts/carry.ts";
import { cuts } from "./scripts/cuts.ts";
import { firstScripts, weighsFirstScene } from "./scripts/first-scene.ts";
import { bodyOutlines, madeBodies } from "./scripts/made-bodies.ts";
import { firstAgain } from "./src/run/first-again.ts";
import { titleWaits } from "./src/run/waiting.ts";
import { skin } from "./src/shared/theme/skin.ts";

const WIKI = fileURLToPath(new URL("../wiki/dist", import.meta.url));
const OUT = fileURLToPath(new URL("dist", import.meta.url));
const PUBLIC = fileURLToPath(new URL("public", import.meta.url));

/** The wiki's files beside the page, by name: what makes each, and where that puts it under the folder it is given. */
const WIKI_FILES = {
  ask: { bin: fileURLToPath(new URL("../wiki/bin/ask.ts", import.meta.url)), under: "" },
  entries: { bin: fileURLToPath(new URL("../wiki/bin/entries.ts", import.meta.url)), under: "/wiki" },
} as const;
type WikiFile = keyof typeof WIKI_FILES;
const making = (name: WikiFile, dir: string): string[] => [WIKI_FILES[name].bin, "--game", "four-dollars", "--out", `${dir}${WIKI_FILES[name].under}`];

/** The game's wiki beside the page: the files its pages in the game are read from, and its own site where it is built. */
function wikiBesideThePage(): Plugin {
  return {
    name: "yard-wiki",
    apply: "build",
    closeBundle() {
      execFileSync(process.execPath, making("ask", OUT), { stdio: "inherit" });
      // As the shell's build has it (packages/wiki/bin/entries.ts `writeEntries`): a page without this file still shows its wiki.
      try {
        execFileSync(process.execPath, making("entries", OUT), { stdio: "inherit" });
      } catch (e) {
        console.warn(`The wiki has no entries.json: ${e instanceof Error ? e.message : String(e)}`);
      }
      if (!existsSync(`${WIKI}/index.html`)) {
        console.warn("The wiki is not built (pnpm wiki:build), so the settings' link to it has no page to open.");
        return;
      }
      cpSync(WIKI, `${OUT}/wiki`, { recursive: true });
    },
  };
}

/** The dev server makes the files the wiki's pages in the game are read from as each is asked for. */
function wikiInDev(): Plugin {
  return {
    name: "yard-wiki-dev",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const name = /\/wiki\/(ask|entries)\.json$/.exec((req.url ?? "").split("?")[0]!)?.[1] as WikiFile | undefined;
        if (name === undefined) return next();
        const dir = fileURLToPath(new URL(".wiki", import.meta.url));
        execFile(process.execPath, making(name, dir), (err) => {
          if (err !== null) return next(err);
          res.setHeader("content-type", "application/json");
          res.end(readFileSync(`${dir}/wiki/${name}.json`));
        });
      });
    },
  };
}

/**
 * The commit the build is made from, with "-dirty" when the game's tracked files have changes: a run's record names it
 * (BRIEF 5.13, @yard/protocol Build) so a reader knows which build replays the run. `VITE_YARD_COMMIT` overrides it;
 * null outside a git checkout.
 */
function buildCommit(): string | null {
  const given = process.env["VITE_YARD_COMMIT"];
  if (given !== undefined && given !== "") return given;
  const yard = fileURLToPath(new URL("../..", import.meta.url));
  try {
    const head = execFileSync("git", ["rev-parse", "--short=8", "HEAD"], { cwd: yard, encoding: "utf8" }).trim();
    const dirty = execFileSync("git", ["status", "--porcelain", "--untracked-files=no", "--", "."], { cwd: yard, encoding: "utf8" }).trim() !== "";
    return dirty ? `${head}-dirty` : head;
  } catch {
    return null;
  }
}

/** The page's head says which commit it is (run/variant.ts `BUILD_COMMIT`). */
const saysItsCommit = (commit: string | null): Plugin => ({
  name: "yard-says-its-commit",
  transformIndexHtml: () => (commit === null ? [] : [{ tag: "meta", attrs: { name: "build", content: commit }, injectTo: "head" }]),
});

/** The dev server takes the client's run logs as the play server does (tools/play-server), into packages/client/.runlog. */
function runlogInDev(): Plugin {
  return {
    name: "yard-runlog",
    apply: "serve",
    configureServer(server) {
      const handle = runlogHandler(fileURLToPath(new URL(".runlog", import.meta.url)));
      server.middlewares.use((req, res, next) => {
        handle(req, res)
          .then((done) => (done ? undefined : next()))
          .catch(next);
      });
    },
  };
}

/**
 * What a phone's home screen takes of the game (the YARD kit, DESIGN 1.1): its web manifest and its icons, drawn at
 * build time from the skin's colours and the title's initial (the shell's node/icons.ts), written beside the page and
 * named in its head. No picture is kept in the tree. The dev server serves the same files.
 */
function homeScreen(): Plugin {
  const c = skin.color;
  const title = skin.title.name;
  const inks = { ground: c.ground, paper: c.paper, onPaper: c.onPaper, hot: c.hot.fill };
  const files: readonly HomeFile[] = homeScreenFiles(title, inks);
  const tags = homeScreenTags(title, c.ground);
  return {
    name: "yard-home-screen",
    transformIndexHtml: {
      order: "post",
      // Until the script has come the page is the title already (src/run/waiting.ts).
      handler: (html) => ({ html: withWaitingPage(html, title, inks, titleWaits), tags: tags.map((t) => ({ tag: t.tag, attrs: { ...t.attrs }, injectTo: "head" as const })) }),
    },
    generateBundle() {
      for (const f of files) this.emitFile({ type: "asset", fileName: f.name, source: f.bytes });
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const name = (req.url ?? "").split("?")[0]!.split("/").pop() ?? "";
        const f = files.find((x) => x.name === name);
        if (f === undefined) return next();
        res.setHeader("content-type", name.endsWith(".png") ? "image/png" : "application/manifest+json");
        res.end(typeof f.bytes === "string" ? f.bytes : Buffer.from(f.bytes));
      });
    },
  };
}

/** The face the title is set in, asked for beside the first script: the title waits for both, and a stylesheet names a face only to text on the page. */
function titleFace(): Plugin {
  return {
    name: "yard-title-face",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler: (_html, ctx) => {
        const face = Object.keys(ctx.bundle ?? {}).find((f) => /league-gothic-400-normal[^/]*\.woff2$/.test(f));
        if (face === undefined) throw new Error("the build has no League Gothic for the title");
        return [{ tag: "link", attrs: { rel: "preload", as: "font", type: "font/woff2", crossorigin: "", href: `./${face}` }, injectTo: "head" as const }];
      },
    },
  };
}

/** The page asks again for its first script and sheet when they fail (src/run/first-again.ts): it listens before either is asked for. */
function firstFiles(): Plugin {
  return { name: "yard-first-again", apply: "build", transformIndexHtml: { order: "post", handler: (html) => html.replace("</title>", () => `</title>\n    <script>${firstAgain}</script>`) } };
}

/**
 * Tells the first script where what comes after it is (src/main.tsx `ahead`): the game's own scripts, and the place a first
 * run opens on. And the other scripts a run's first scene waits for, which a tab left open on an older build has ready
 * before a run begins on this one (the shell's src/app/newest.ts `bring`).
 */
function comesNext(): Plugin {
  return {
    name: "yard-comes-next",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler: (_html, ctx) => {
        const bundle = ctx.bundle ?? {};
        const after = (come: readonly Rollup.OutputChunk[], here: readonly Rollup.OutputChunk[]) => come.filter((c) => !here.includes(c)).map((c) => c.fileName);
        const [title, game, scene] = [firstScripts(bundle, "title"), firstScripts(bundle, "game"), firstScripts(bundle)];
        const place = carries.picture(carries.opens()[0]!);
        const named = [...after(game, title).map((f) => ["game", f] as const), ["place", place] as const, ...after(scene, game).map((f) => ["scene", f] as const)];
        return named.flatMap(([name, file]) => (file == null ? [] : [{ tag: "meta", attrs: { name, content: `./${file}` }, injectTo: "head" as const }]));
      },
    },
  };
}

/** The dev server has no build to cut the page's tables: the bodies and their outlines go in whole (src/shared/assets/known.ts). */
const inDev = async (): Promise<Record<string, string>> => ({ __BODIES__: JSON.stringify(madeBodies()), __OUTLINES__: JSON.stringify(await bodyOutlines()) });

const carries = carriesItsFiles(PUBLIC, OUT);
const COMMIT = buildCommit();
// Vite writes every such name of the environment into each script that reads one of them.
delete process.env["VITE_YARD_COMMIT"];
const files = cuts();

export default defineConfig(async ({ command }) => ({
  base: "./",
  plugins: [react(), files, carries, wikiBesideThePage(), wikiInDev(), runlogInDev(), homeScreen(), titleFace(), firstFiles(), comesNext(), saysItsCommit(COMMIT), buildFile(COMMIT), weighsFirstScene(PUBLIC, carries.opens)],
  define: command === "serve" ? await inDev() : {},
  server: { port: 4317, strictPort: true },
  preview: { port: 4317, strictPort: true },
  build: {
    rolldownOptions: {
      // The rules, the content and the protocol are plain modules: one a script does not use goes with the part that does.
      treeshake: { moduleSideEffects: [{ test: /packages\/(core|content-noir|mechanics|protocol|wiki)\/src\/|games\/four-dollars\/wiki\//, sideEffects: false }] },
      // One name more that a file hands out letters none of the others anew.
      output: { minifyInternalExports: false, codeSplitting: { groups: [{ name: files.fileOf, debugName: "cuts", includeDependenciesRecursively: false }] } },
    },
    // A file's name is of its own bytes alone (scripts/cuts.ts).
    chunkImportMap: true,
    outDir: "dist",
    target: "es2023",
    sourcemap: true,
    chunkSizeWarningLimit: 2000,
  },
}));
