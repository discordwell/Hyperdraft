// Serves the built site under a subpath, as a static host would (SPEC §12:
// the build works from any subpath). Used by playwright.config.ts.

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const SUBPATH = "/play/yard-noir/";
const root = resolve(fileURLToPath(new URL("../dist", import.meta.url)));
const port = Number(process.argv[2] ?? 4318);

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
 * YARD_E2E_SKIN=A runs the specs in skin A (README "Skins": both skins draw the same screens through the same
 * components): a page opened without `?skin=` is sent to the same address with it, so a spec's own `?skin=` still wins.
 */
const SKIN = process.env["YARD_E2E_SKIN"];

createServer((req, res) => {
  const url = new URL(req.url ?? "/", "http://x");
  if (!url.pathname.startsWith(SUBPATH)) {
    res.writeHead(404).end("outside the subpath");
    return;
  }
  const rel = decodeURIComponent(url.pathname.slice(SUBPATH.length)) || "index.html";
  if (SKIN !== undefined && rel === "index.html" && !url.searchParams.has("skin")) {
    url.searchParams.set("skin", SKIN);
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
}).listen(port, "127.0.0.1", () => console.log(`serving ${root} at http://127.0.0.1:${port}${SUBPATH}`));
