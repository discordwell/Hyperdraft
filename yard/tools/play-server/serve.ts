// The local play copy's server (BRIEF 5.13): serves a built client folder and takes the client's run logs.
//
//   node tools/play-server/serve.ts --dir <built client> [--game <id>] [--logs <folder>] [--port 4840] [--host 127.0.0.1]
//
// GET / is the game itself when there is nothing to choose, and the play page when the game has two variants or more:
// every variant side by side (BUILD.md V1; the owner, 2026-12-06, BRIEF 5.11: "let me play both the loose and the extra
// loose ones"), each a link to the game under it. The owner, 2026-12-09 (BRIEF 5.21), on a page that held one link
// marked "draft, not measured": "Excess \"unmeasured\" a whole selection screen at the beginning": so a game with one
// way to play opens straight into it, and no link carries a mark. A game not in tuning (its manifest's `inTuning`; BRIEF
// 5.19: one tuning on screen) opens its default variant straight in too, whatever it holds: its other variants are the
// harness's, reachable by address (`?variant=`), and a page of workshop names before the game is one choice too many
// (the second game's slice, 2026-12-09). The game is --game, else the one --dir's build names (`gameOfDir`), else the
// first game; a game the shell draws lists its engine's variants (the X5 check,
// 2026-12-08: the page listed the first game's variants for any build it served). GET serves files under --dir (index.html for a folder, the game itself at
// /index.html); POST <any path>/runlog appends the chunk's lines to <logs>/<runId>.jsonl (handler.ts), each run's
// header naming its variant. Logs go to a folder outside git unless --logs names one. Read them with
// `pnpm sim:runlog <logs>`. The game's name and variants come from its manifest and pack, or from a play copy's own
// `play.json`; no client code is imported (a client imports art a checkout may not hold).

import type { Server } from "node:http";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import { homedir } from "node:os";
import { extname, join, normalize, resolve } from "node:path";
import { basename, dirname } from "node:path";
import type { Game } from "../../packages/core/src/index.ts";
import { DEFAULT_GAME, variantsOf } from "../../packages/core/src/index.ts";
import { gameIds, packUrl, readManifest } from "../../packages/core/node/manifest.ts";
import { runlogHandler } from "./handler.ts";

/** Where run logs go when --logs names no folder: outside any checkout, so a public repository never holds them. */
export const DEFAULT_LOGS = join(homedir(), ".yard", "runlogs");

const esc = (t: string): string => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** A game as its play page lists it: its name as a player knows it, and its variants (none: the game as it is). */
export type PlayGame = {
  readonly name: string;
  readonly variants: readonly { readonly name: string; readonly title: string; readonly about: string | null; readonly isDefault?: boolean }[];
  /** Its manifest says it is in tuning: its variants are offered side by side. */
  readonly inTuning?: boolean;
};

/**
 * The game `id` as its play page lists it: its title from its manifest, its variants from its pack, which a client's
 * engine plays as they are (the shell's template and every game's client take `variantsOf` of the pack). No client code
 * is imported: a game's client imports its art, which a checkout's cones may not hold (the second game's first stop,
 * 2026-12-11, ask T8-play-sparse: the server failed to start from the trunk's checkout for want of the art manifest).
 */
export async function playGameOf(id: string): Promise<PlayGame> {
  const m = readManifest(id);
  const pack = (await import(packUrl(m))) as Readonly<Record<string, Game>>;
  return { name: m.title, inTuning: m.inTuning === true, variants: variantsOf(pack[m.pack.export]!).map((v) => ({ name: v.name, title: v.title, about: v.about, isDefault: v.isDefault })) };
}

/** What a play copy's folder says it holds (`play.json`, written as the copy was built), or null for a build with none. */
export const PLAY_FILE = "play.json";
export function copyGameOf(dir: string): PlayGame | null {
  try {
    const x = JSON.parse(readFileSync(join(resolve(dir), PLAY_FILE), "utf8")) as PlayGame;
    return typeof x.name === "string" && Array.isArray(x.variants) ? x : null;
  } catch {
    return null;
  }
}

/**
 * The game a folder serves when no --game names one: the game its build names beside its page (a shell build's
 * `save-format.json` names its manifest's id, bin/build.ts `writeSaveFormat`), else a folder `.../shell/dist/<id>`, else
 * the first game, whose own build names none. Regression (HL, 2026-12-10): a copy of a shell build in a folder of any
 * other name was served as the first game, and the banner said "opens Her Mark".
 */
export function gameOfDir(dir: string): string {
  const named = namedGame(resolve(dir));
  if (named !== null) {
    if (!gameIds().includes(named)) throw new Error(`${join(resolve(dir), "save-format.json")} names game '${named}', which is not in this checkout; the games are ${gameIds().join(", ")}`);
    return named;
  }
  const id = basename(resolve(dir));
  return basename(dirname(resolve(dir))) === "dist" && basename(dirname(dirname(resolve(dir)))) === "shell" && gameIds().includes(id) ? id : DEFAULT_GAME;
}

/** The game id a build's `save-format.json` names, or null: no file, or one that names none. */
function namedGame(root: string): string | null {
  try {
    const game = (JSON.parse(readFileSync(join(root, "save-format.json"), "utf8")) as { readonly game?: unknown } | null)?.game;
    return typeof game === "string" && game !== "" ? game : null;
  } catch {
    return null;
  }
}

/**
 * Where `/` goes when the game leaves nothing to choose: the game itself, with no variant, one, or a game not in tuning
 * (its default variant). Null: the play page is shown.
 */
export function straightIn(game: PlayGame): string | null {
  if (game.variants.length === 0) return "index.html";
  if (game.variants.length === 1) return `index.html?variant=${encodeURIComponent(game.variants[0]!.name)}`;
  if (game.inTuning !== true) return `index.html?variant=${encodeURIComponent((game.variants.find((v) => v.isDefault === true) ?? game.variants[0]!).name)}`;
  return null;
}

/** The play page: the game's variants side by side, each a link to the game under it; a game with none links to itself. */
export function playPage(game: PlayGame): string {
  const name = game.name;
  const card = (href: string, v: { readonly name: string; readonly title: string; readonly about: string | null }) => `    <a class="v" href="${href}" data-variant="${esc(v.name)}">
      <span class="t">${esc(v.title)}</span>${v.about === null ? "" : `\n      <span class="a">${esc(v.about)}</span>`}
    </a>`;
  const cards = (game.variants.length === 0 ? [card("index.html", { name: "", title: name, about: null })] : game.variants.map((v) => card(`index.html?variant=${encodeURIComponent(v.name)}`, v))).join("\n");
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(name)}: play</title>
  <style>
    :root { color-scheme: dark; }
    body { margin: 0; min-height: 100vh; background: #111; color: #eee; font: 18px/1.4 Georgia, serif; display: grid; place-items: center; }
    main { padding: 32px 16px; max-width: 960px; }
    h1 { font: 400 48px/1 "League Gothic", Impact, sans-serif; letter-spacing: .04em; margin: 0 0 24px; color: #f07b1f; }
    .row { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; }
    .v { display: flex; flex-direction: column; gap: 10px; padding: 20px; border: 2px solid #eee; color: inherit; text-decoration: none; }
    .v:hover, .v:focus { border-color: #f07b1f; outline: none; }
    .t { font: 400 34px/1 "League Gothic", Impact, sans-serif; letter-spacing: .04em; text-transform: uppercase; }
    .a { font-style: italic; }
  </style>
</head>
<body>
  <main>
    <h1>${esc(name)}</h1>
    <div class="row">
${cards}
    </div>
  </main>
</body>
</html>
`;
}

const TYPES: Readonly<Record<string, string>> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".wav": "audio/wav",
  ".webm": "audio/webm",
  ".m4a": "audio/mp4",
  ".ogg": "audio/ogg",
  ".mp3": "audio/mpeg",
  ".md": "text/markdown; charset=utf-8",
  ".map": "application/json",
  ".txt": "text/plain; charset=utf-8",
};

export type PlayServerOptions = {
  readonly dir: string;
  readonly logs: string;
  readonly port: number;
  readonly host: string;
  /** The game the play page lists (playGameOf); default: what a play copy's folder says, else the one --dir is a build
   * of (gameOfDir). */
  readonly game?: PlayGame;
};

/** Starts the server; `close` stops it. */
export async function startPlayServer(o: PlayServerOptions): Promise<{ readonly url: string; readonly server: Server; close(): Promise<void> }> {
  const root = resolve(o.dir);
  const game = o.game ?? copyGameOf(o.dir) ?? (await playGameOf(gameOfDir(o.dir)));
  // The name a player knows the game by is its build's own title when the page has one (the first game's is Her Mark,
  // its manifest's working title Four Dollars), else the manifest's (a shell game's page is titled as it runs).
  const titled = /<title>([^<]*)<\/title>/.exec(await readFile(join(root, "index.html"), "utf8").catch(() => ""))?.[1]?.trim() ?? "";
  const page = playPage(titled === "" ? game : { ...game, name: titled });
  const direct = straightIn(game);
  const runlog = runlogHandler(resolve(o.logs));
  const server = createServer((req, res) => {
    void (async () => {
      if (await runlog(req, res)) return;
      if (req.method !== "GET" && req.method !== "HEAD") {
        res.writeHead(405, { allow: "GET, HEAD, POST" }).end();
        return;
      }
      const url = new URL(req.url ?? "/", "http://x");
      if (url.pathname === "/favicon.ico") {
        res.writeHead(204).end();
        return;
      }
      // One variant: its own address. None: the game's page is served at `/` itself (below), so no address changes.
      if (url.pathname === "/" && direct !== null && direct !== "index.html") {
        res.writeHead(302, { location: direct }).end();
        return;
      }
      if (url.pathname === "/" && direct === null) {
        res.writeHead(200, { "content-type": TYPES[".html"]! }).end(req.method === "HEAD" ? undefined : page);
        return;
      }
      let file = normalize(join(root, decodeURIComponent(url.pathname)));
      if (file !== root && !file.startsWith(root + "/")) {
        res.writeHead(403).end();
        return;
      }
      try {
        if ((await stat(file)).isDirectory()) file = join(file, "index.html");
        const body = await readFile(file);
        res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(req.method === "HEAD" ? undefined : body);
      } catch {
        res.writeHead(404).end("not found");
      }
    })().catch(() => {
      if (!res.headersSent) res.writeHead(500).end();
    });
  });
  return new Promise((done, fail) => {
    server.once("error", fail);
    server.listen(o.port, o.host, () => {
      const a = server.address();
      const port = typeof a === "object" && a !== null ? a.port : o.port;
      done({ url: `http://${o.host}:${port}/`, server, close: () => new Promise((d) => server.close(() => d())) });
    });
  });
}

/** What the server prints as it starts: where, the game it opens or lists by name, the folder, and where logs go. */
export function banner(game: PlayGame, url: string, dir: string, logs: string): string {
  return `play server: ${url} ${straightIn(game) === null ? `lists ${game.name}: ${game.variants.map((v) => v.title).join(" and ")}` : `opens ${game.name}`}, serves ${resolve(dir)}; run logs to ${resolve(logs)}`;
}

function parseArgs(argv: readonly string[]): PlayServerOptions & { readonly gameId: string | null } {
  let dir: string | null = null;
  let gameId: string | null = null;
  let logs: string = DEFAULT_LOGS;
  let port = 4840;
  let host = "127.0.0.1";
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const v = argv[++i];
    if (v === undefined) throw new Error(`${a} needs a value`);
    if (a === "--dir") dir = v;
    else if (a === "--logs") logs = v;
    else if (a === "--game") gameId = v;
    else if (a === "--port") port = Number(v);
    else if (a === "--host") host = v;
    else throw new Error(`unknown argument ${a}; usage: serve.ts --dir <built client> [--game <id>] [--logs <folder>] [--port 4840] [--host 127.0.0.1]`);
  }
  if (dir === null) throw new Error("usage: serve.ts --dir <built client> [--game <id>] [--logs <folder>] [--port 4840] [--host 127.0.0.1]");
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error("--port takes a port number");
  return { dir, logs, port, host, gameId };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const o = parseArgs(process.argv.slice(2));
  const game = o.gameId === null ? (copyGameOf(o.dir) ?? (await playGameOf(gameOfDir(o.dir)))) : await playGameOf(o.gameId);
  const s = await startPlayServer({ ...o, game });
  console.log(banner(game, s.url, o.dir, o.logs));
}
