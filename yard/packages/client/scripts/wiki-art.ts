// Fills the wiki's pictures in the built client (dist/wiki/, copied there by the vite build). The wiki names each
// picture by its catalog key (`<img data-art="card/haymaker">`) and never a file; this resolves every key exactly as the
// game does (src/shared/assets/resolve.ts: real art, else its parent's, else the skin's stand-in, else the drawing made
// in code), so the wiki shows what the game shows, from the game's own art folder by a relative path. A drawing is
// written beside the wiki as an SVG file, with the names of the paintings that would take its place (wiki-paint.js), since
// the hosted site's art folder is only there when it runs. Run by `pnpm client:build` after vite; the hosted site serves the same files.

import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { noir } from "@yard/content-noir";
import { catalogRow, initAssets, resolveAsset } from "../src/shared/assets/resolve.ts";
import { skin } from "../src/shared/theme/skin.ts";
import { paintOf } from "./paint-names.ts";

const client = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(client, "dist");
const wiki = join(dist, "wiki");
const art = join(client, "public/art", skin.art);

function readJson(file: string): unknown {
  return existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as unknown) : null;
}

function htmlFiles(dir: string): string[] {
  const out: string[] = [];
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) out.push(...htmlFiles(p));
    else if (f.endsWith(".html")) out.push(p);
  }
  return out;
}

if (!existsSync(join(wiki, "index.html"))) {
  console.warn("wiki-art: no wiki in dist (pnpm wiki:build, then build the client), so no pictures to fill.");
  process.exit(0);
}

await initAssets(
  noir.content,
  async () => readJson(join(art, "status.json")) as never,
  async () => readJson(join(art, "manifest.json")),
);

/** Each key's file, relative to dist/ (the client's page), or null for a key with nothing to show. */
const resolved = new Map<string, string | null>();
const counts = { real: 0, standin: 0, drawn: 0, none: 0 };
function fileOf(key: string): string | null {
  const hit = resolved.get(key);
  if (hit !== undefined) return hit;
  const r = catalogRow(key) === null ? null : resolveAsset(key, catalogRow(key)!.act ?? 1);
  let file: string | null = null;
  if (r === null || r.url === null) counts.none++;
  else if (r.url.startsWith("data:")) {
    file = `wiki/drawn/${key.replace(/[^\w-]+/g, ".")}.svg`;
    mkdirSync(join(dist, "wiki/drawn"), { recursive: true });
    writeFileSync(join(dist, file), decodeURIComponent(r.url.slice(r.url.indexOf(",") + 1)));
    counts.drawn++;
  } else {
    file = r.url;
    counts[r.status === "real" ? "real" : "standin"]++;
  }
  resolved.set(key, file);
  return file;
}

copyFileSync(join(client, "scripts/wiki-paint.js"), join(wiki, "assets/paint.js"));

let pages = 0;
for (const page of htmlFiles(wiki)) {
  const html = readFileSync(page, "utf8");
  if (!html.includes("data-art=")) continue;
  const up = `${relative(dirname(page), dist).split("\\").join("/")}/`;
  const filled = html
    .replace(/<img data-art="([^"]+)"/g, (all, key: string) => {
      const file = fileOf(key);
      return file === null ? all : `<img src="${up}${file}" data-art="${key}"${paintOf(key)}`;
    })
    .replace("</body>", `<script src="${up}wiki/assets/paint.js" data-art="${up}art/${skin.art}/"></script>\n</body>`);
  writeFileSync(page, filled);
  pages++;
}
console.log(`wiki-art: ${resolved.size} pictures on ${pages} pages: ${counts.real} real, ${counts.standin} stand-ins, ${counts.drawn} drawn, ${counts.none} with nothing to show`);
