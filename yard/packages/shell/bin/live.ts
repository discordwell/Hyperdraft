// The page of a game as its files stand, for `pnpm yard play --live`: Vite's dev server on the shell's own config, so a
// saved file is in the browser within a second or two. Beside the page it answers what a build puts there: the run log's
// address (tools/play-server/handler.ts) and the wiki's files (`wiki/ask.json`, `wiki/entries.json`, made again after a
// change). The page gets one script more, src/app/live.ts, which takes an open run over a reload, and says over the page
// what the compiler says of the files: a browser runs a file with a type error in it, and Vite is silent about it.
//
//   node packages/shell/bin/live.ts --game <id> [--port 4840] [--host 127.0.0.1] [--logs DIR]     from yard/

import { execFile } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs, promisify } from "node:util";
import type { Plugin, ViteDevServer } from "vite";
import { createServer } from "vite";
import { removeDir, tempDir } from "../../tmp/src/index.ts";
import { runlogHandler } from "../../../tools/play-server/handler.ts";
import { DEFAULT_LOGS } from "../../../tools/play-server/serve.ts";
import { typeErrors } from "../node/type-errors.ts";

const YARD = fileURLToPath(new URL("../../../", import.meta.url));
const SHELL = join(YARD, "packages/shell");
const PAGE = fileURLToPath(new URL("../src/app/live.ts", import.meta.url));
/** The message src/app/live.ts hears: the type error the files have now, or "". */
const TYPES = "yard:types";

const { values: o } = parseArgs({ options: { game: { type: "string" }, port: { type: "string", default: "4840" }, host: { type: "string", default: "127.0.0.1" }, logs: { type: "string", default: DEFAULT_LOGS } } });
if (o.game === undefined) throw new Error("live.ts: --game <id> names the game");
const id = o.game;
const folder = join(YARD, "games", id);

/** The wiki's files, and what makes each and where it puts it. */
const WIKI_FILES: Readonly<Record<string, readonly [bin: string, at: string]>> = { ask: ["packages/wiki/bin/ask.ts", "wiki/ask.json"], entries: ["packages/wiki/bin/entries.ts", "entries.json"] };

/** One of the wiki's files, made by a process of its own: this one would hold the pack it first read. */
async function wikiFile(name: string): Promise<string> {
  const [bin, at] = WIKI_FILES[name]!;
  // As the build (packages/wiki/bin/entries.ts `entriesText`): a game has the second once it says its own part of it.
  if (name === "entries" && !existsSync(join(folder, "wiki/entries.ts"))) throw new Error(`${id} has no wiki/entries.ts`);
  const dir = tempDir("yard-live");
  try {
    await promisify(execFile)(process.execPath, [bin, "--game", id, "--out", dir], { cwd: YARD });
    return readFileSync(join(dir, at), "utf8");
  } finally {
    removeDir(dir);
  }
}

/** Reads the types after a save, one reading at a time, and tells the log and the page what changed in the answer. */
function typesAfterSaves(server: ViteDevServer): () => void {
  let said = "";
  let reading = false;
  let again = false;
  const tell = (): void => server.ws.send({ type: "custom", event: TYPES, data: said });
  server.ws.on("connection", () => said !== "" && tell());
  const read = async (): Promise<void> => {
    if (reading) return void (again = true);
    reading = true;
    do {
      again = false;
      const now = await typeErrors(YARD, id);
      if (now === said) continue;
      said = now;
      console.log(now === "" ? "types: clean again" : now);
      tell();
    } while (again);
    reading = false;
  };
  return () => void read();
}

function live(): Plugin {
  return {
    name: "yard-live",
    transformIndexHtml: () => [{ tag: "script", attrs: { type: "module", src: `/@fs${PAGE}` }, injectTo: "head-prepend" }],
    // Every change of the page's own modules is a whole reload. A module swapped in place that throws leaves the old page
    // standing with a word in the console only; a page loaded again says what is wrong with it.
    hotUpdate({ modules }) {
      if (this.environment.name === "client" && modules.length > 0) this.environment.hot.send({ type: "full-reload" });
      return [];
    },
    configureServer(server: ViteDevServer) {
      const runlog = runlogHandler(o.logs);
      const made = new Map<string, Promise<string>>();
      server.middlewares.use((req, res, next) => {
        void (async () => {
          if (await runlog(req, res)) return;
          const name = (req.url ?? "").match(/^\/wiki\/(ask|entries)\.json(\?|$)/)?.[1];
          if (name === undefined) return next();
          if (!made.has(name)) made.set(name, wikiFile(name));
          const words = await made.get(name)!.catch(() => null);
          if (words === null) made.delete(name);
          res.writeHead(words === null ? 404 : 200, { "content-type": "application/json" }).end(words ?? "");
        })().catch(next);
      });
      // The manifest and the wiki are no modules of the page, so Vite watches neither.
      server.watcher.add(folder);
      const types = typesAfterSaves(server);
      types();
      server.watcher.on("change", (file) => {
        made.clear();
        if (/\.tsx?$/.test(file)) types();
        if (!file.startsWith(`${folder}/`)) return;
        if (basename(file) === "game.json") void server.restart();
        else if (file.startsWith(join(folder, "wiki/"))) server.ws.send({ type: "full-reload" });
      });
    },
  };
}

process.env["YARD_GAME"] = id;
const server = await createServer({
  root: SHELL,
  configFile: join(SHELL, "vite.config.ts"),
  // One folder a game: two servers on one cache undo each other's work.
  cacheDir: join(SHELL, "node_modules/.vite", `live-${id}`),
  plugins: [live()],
  server: { port: Number(o.port), strictPort: true, host: o.host, ...(o.host === "127.0.0.1" || o.host === "localhost" ? {} : { allowedHosts: true as const }) },
});
await server.listen();
await server.warmupRequest("/src/main.tsx");
const at = server.httpServer!.address();
console.log(`play server: http://${o.host}:${typeof at === "object" && at !== null ? at.port : o.port}/ shows ${id} as its files stand; run logs to ${o.logs}`);
