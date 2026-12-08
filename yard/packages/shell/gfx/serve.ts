// Serves a built page under a subpath, as a static host would (the build's URLs are relative, so it works from any
// path, `/roguelike/<id>/` on the site). The graphics loop's runners start it in their own process; the input specs'
// config starts it as Playwright's web server (`node gfx/serve.ts <port> <dir>`). Copied from the first game's client
// (packages/client/gfx/serve.ts), which serves its own dist/ alone.

import type { Server } from "node:http";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";

/** Where a page is served: any path; this one names no game. */
export const SUBPATH = "/play/yard/";

const TYPES: Readonly<Record<string, string>> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".png": "image/png",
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
};

/** Serves the build in `dir` on `port` under SUBPATH. */
export function serve(port: number, dir: string): Promise<{ readonly url: string; close(): void }> {
  const root = resolve(dir);
  const server: Server = createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://x");
    // Chromium's new headless mode asks a host for its icon; the site has none, and a 404 is a console error.
    if (url.pathname === "/favicon.ico") {
      res.writeHead(204).end();
      return;
    }
    // A run's record (BRIEF 5.13): taken and dropped, as a static host with the run log handler would take it.
    if (req.method === "POST" && url.pathname.endsWith("/runlog")) {
      req.resume();
      req.on("end", () => res.writeHead(204).end());
      return;
    }
    if (!url.pathname.startsWith(SUBPATH)) {
      res.writeHead(404).end("outside the subpath");
      return;
    }
    const rel = decodeURIComponent(url.pathname.slice(SUBPATH.length)) || "index.html";
    const file = normalize(join(root, rel));
    if (!file.startsWith(root)) {
      res.writeHead(403).end();
      return;
    }
    readFile(file)
      .then((body) => res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(body))
      .catch(() => res.writeHead(404).end("not found"));
  });
  return new Promise((done, fail) => {
    server.once("error", fail);
    server.listen(port, "127.0.0.1", () => done({ url: `http://127.0.0.1:${port}${SUBPATH}`, close: () => server.close() }));
  });
}

// `node gfx/serve.ts <port> <dir>`: the input specs' web server.
if (import.meta.url === `file://${process.argv[1]}`) {
  const [port, dir] = process.argv.slice(2);
  if (port === undefined || dir === undefined) throw new Error("usage: node gfx/serve.ts <port> <dir>");
  await serve(Number(port), dir);
}
