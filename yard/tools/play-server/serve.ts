// The local play copy's server (BRIEF 5.13): serves a built client folder and takes the client's run logs.
//
//   node tools/play-server/serve.ts --dir <built client> --logs <folder> [--port 4840] [--host 127.0.0.1]
//
// GET serves files under --dir (index.html for a folder); POST <any path>/runlog appends the chunk's lines to
// <logs>/<runId>.jsonl (handler.ts). Read them with `pnpm sim:runlog <logs>`.

import type { Server } from "node:http";
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { runlogHandler } from "./handler.ts";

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

export type PlayServerOptions = { readonly dir: string; readonly logs: string; readonly port: number; readonly host: string };

/** Starts the server; `close` stops it. */
export function startPlayServer(o: PlayServerOptions): Promise<{ readonly url: string; readonly server: Server; close(): Promise<void> }> {
  const root = resolve(o.dir);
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

function parseArgs(argv: readonly string[]): PlayServerOptions {
  let dir: string | null = null;
  let logs: string | null = null;
  let port = 4840;
  let host = "127.0.0.1";
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const v = argv[++i];
    if (v === undefined) throw new Error(`${a} needs a value`);
    if (a === "--dir") dir = v;
    else if (a === "--logs") logs = v;
    else if (a === "--port") port = Number(v);
    else if (a === "--host") host = v;
    else throw new Error(`unknown argument ${a}; usage: serve.ts --dir <built client> --logs <folder> [--port 4840] [--host 127.0.0.1]`);
  }
  if (dir === null || logs === null) throw new Error("usage: serve.ts --dir <built client> --logs <folder> [--port 4840] [--host 127.0.0.1]");
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error("--port takes a port number");
  return { dir, logs, port, host };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const o = parseArgs(process.argv.slice(2));
  const s = await startPlayServer(o);
  console.log(`play server: ${s.url} serves ${resolve(o.dir)}; run logs to ${resolve(o.logs)}`);
}
