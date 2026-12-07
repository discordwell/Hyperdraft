// Serves the built site under a subpath, as a static host would (SPEC §12: the build works from any subpath). The
// graphics loop's runners start it in their own process; e2e/serve.ts starts it for Playwright's webServer.

import type { Server } from "node:http";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const SUBPATH = "/play/yard-noir/";
const dist = resolve(fileURLToPath(new URL("../dist", import.meta.url)));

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

/**
 * Serves dist/ on `port`. `skin` (YARD_E2E_SKIN) sends a page opened without `?skin=` to the same address with it, so
 * every page draws that skin and a spec's own `?skin=` still wins (README "Skins"). `dir` serves another build (the
 * resize capture's before and after, gfx/resize-capture.ts).
 */
export function serve(port: number, skin = process.env["YARD_E2E_SKIN"], dir?: string): Promise<{ readonly url: string; close(): void }> {
  const root = dir === undefined ? dist : resolve(dir);
  const server: Server = createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://x");
    // Chromium's new headless mode asks a host for its icon as a browser does (the headless shell never did); the site
    // has none, and a 404 is a console error every spec counts.
    if (url.pathname === "/favicon.ico") {
      res.writeHead(204).end();
      return;
    }
    // A run's record (BRIEF 5.13; src/shared/session/runlog.ts): taken and dropped, as a static host with the run log
    // handler would take it, so a played run's POST is no failed load (tools/play-server keeps them).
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
    if (skin !== undefined && rel === "index.html" && !url.searchParams.has("skin")) {
      url.searchParams.set("skin", skin);
      res.writeHead(302, { location: `${url.pathname}${url.search}` }).end();
      return;
    }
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
