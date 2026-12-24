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

/** What each kind of file is said to be. */
export const TYPES: Readonly<Record<string, string>> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".glb": "model/gltf-binary",
  ".wasm": "application/wasm",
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
  // The page's manifest (vite.config.ts `homeScreen`), as a host must serve it for a phone to add the game to its home
  // screen: served as bytes before the YARD kit, which both engines read anyway.
  ".webmanifest": "application/manifest+json",
};

/**
 * How long a browser may keep a file, as the site says it: a file named by what is in it for a year, anything else asked for
 * anew each time. Without it no check opened a page the way somebody does who comes back, and a title that answered nothing
 * after a reload was live in six games (2026-12-24; input/again.touch.spec.ts).
 */
export const keeps = (rel: string): string => (rel.startsWith("assets/") ? "public, max-age=31536000, immutable" : "no-cache");

/** Serves the build in `dir` on `port` under SUBPATH. `takes`: who is given each run's record as the page sends it, and answers with the site's status. */
export function serve(port: number, dir: string, takes?: (body: string) => Promise<number>): Promise<{ readonly url: string; close(): void }> {
  const root = resolve(dir);
  const server: Server = createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://x");
    // Chromium's new headless mode asks a host for its icon; the site has none, and a 404 is a console error.
    if (url.pathname === "/favicon.ico") {
      res.writeHead(204).end();
      return;
    }
    // A run's record (BRIEF 5.13): taken as a static host with the run log handler would take it, and dropped where nobody asks for it.
    if (req.method === "POST" && url.pathname.endsWith("/runlog")) {
      const sent: Buffer[] = [];
      req.on("data", (d: Buffer) => sent.push(d));
      req.on("end", () => void (takes === undefined ? Promise.resolve(204) : takes(Buffer.concat(sent).toString())).then((status) => res.writeHead(status).end(), () => res.writeHead(500).end()));
      return;
    }
    if (!url.pathname.startsWith(SUBPATH)) {
      res.writeHead(404).end("outside the subpath");
      return;
    }
    // A folder answers with its index, as the site does (the wiki's own address ends in a slash).
    const rel = decodeURIComponent(url.pathname.slice(SUBPATH.length)).replace(/(^|\/)$/, "$1index.html");
    const file = normalize(join(root, rel));
    if (!file.startsWith(root)) {
      res.writeHead(403).end();
      return;
    }
    readFile(file)
      .then((body) => res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream", "cache-control": keeps(rel) }).end(body))
      .catch(() => res.writeHead(404).end("not found"));
  });
  // Port 0 takes a free one; a port another program holds is named, never read as a red spec (ask T7-input-port: a play
  // server another session left on 4838 failed the contract spec with "address already in use").
  return new Promise((done, fail) => {
    server.once("error", (e: NodeJS.ErrnoException) => fail(e.code === "EADDRINUSE" ? new Error(`port ${port} is taken by another program on this machine: set YARD_GFX_PORT to a free one, or stop that server`) : e));
    server.listen(port, "127.0.0.1", () => {
      const at = server.address();
      const bound = typeof at === "object" && at !== null ? at.port : port;
      done({ url: `http://127.0.0.1:${bound}${SUBPATH}`, close: () => server.close() });
    });
  });
}

// `node gfx/serve.ts <port> <dir>`: the input specs' web server.
if (import.meta.main) {
  const [port, dir] = process.argv.slice(2);
  if (port === undefined || dir === undefined) throw new Error("usage: node gfx/serve.ts <port> <dir>");
  await serve(Number(port), dir);
}
