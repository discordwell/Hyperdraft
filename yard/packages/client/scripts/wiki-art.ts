// Fills the wiki's pictures in the built client (dist/wiki/, copied there by the vite build). The wiki names each
// picture by its catalog key (`<img data-art="card/haymaker">`) and never a file; this resolves every key exactly as the
// game does (src/shared/assets/resolve.ts: real art, else its parent's, else the skin's stand-in, else the drawing made
// in code), so the wiki shows what the game shows, from the same files of the build (carry.ts) by a relative path. A
// drawing is written beside the wiki as an SVG file, with the names of the paintings that would take its place where the
// build carries none (wiki-paint.js). Run by `pnpm client:build` after vite; the hosted site serves the same files.

import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { noir } from "@yard/content-noir";
import { CAST_AS } from "../src/assets/cast.ts";
import { hashed } from "../src/shared/assets/carried.ts";
import { namesOf } from "../src/shared/assets/catalog.ts";
import { middleOf } from "../src/shared/assets/middles.ts";
import "../src/shared/assets/drawings.ts";
import { artBase, artStatus, catalogRow, initAssets, isReal, resolveAsset } from "../src/shared/assets/resolve.ts";
import { skin } from "../src/shared/theme/skin.ts";
import { carried } from "./carry.ts";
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

const { hashes } = carried(join(client, "public"));
/** Where the build has the file public/ has at `path`. */
const built = (path: string): string => (hashes[path] === undefined ? path : hashed(path, hashes[path]));

/** A picture's words after its source: the first painting that would take a drawing's place, where the build has one, takes it here. */
function shown(key: string, file: string): { readonly file: string; readonly more: string } {
  const more = paintOf(key);
  const names = / data-paint="([^"]*)"/.exec(more)?.[1]?.split(" ") ?? [];
  const name = names.find((n) => artStatus().real[n] !== undefined);
  if (name === undefined) return { file, more };
  // Only the last name is the figure a missing portrait is cut from.
  return { file: built(`${artBase()}${artStatus().real[name]!}`), more: name === names.at(-1) ? more.replace(/ data-paint="[^"]*"/, "") : "" };
}

/** Each key's file, relative to dist/ (the client's page), or null for a key with nothing to show. */
const resolved = new Map<string, string | null>();
const counts = { real: 0, standin: 0, drawn: 0, none: 0 };
function fileOf(key: string): string | null {
  const hit = resolved.get(key);
  if (hit !== undefined) return hit;
  // Somebody of the new fights is shown as his own painting has him, whoever's body he still fights in.
  const own = key.replace(/^(?:char\/(\w+)\/idle|person\/(\w+))$/, "own/$1$2");
  const at = own !== key && isReal(own) ? own : key;
  const r = catalogRow(at) === null ? null : resolveAsset(at, catalogRow(at)!.act ?? 1);
  let file: string | null = null;
  if (r === null || r.url === null) counts.none++;
  else if (r.url.startsWith("data:")) {
    file = `wiki/drawn/${key.replace(/[^\w-]+/g, ".")}.svg`;
    mkdirSync(join(dist, "wiki/drawn"), { recursive: true });
    writeFileSync(join(dist, file), decodeURIComponent(r.url.slice(r.url.indexOf(",") + 1)));
    counts.drawn++;
  } else {
    file = built(r.url);
    counts[r.status === "real" ? "real" : "standin"]++;
  }
  resolved.set(key, file);
  return file;
}

/** Of an enemy whose kind is several people, each in a painting of his own, everybody but the one his page's picture shows. */
const others = new Map<string, Set<string>>();
for (const c of Object.values(noir.content.cases))
  for (const e of [c.enemies, ...c.waves.map((w) => w.enemies)].flat()) {
    const him = e.cast?.cast === "fixed" ? CAST_AS[e.cast.name] : undefined;
    for (const who of [...(him === undefined ? [] : [him]), ...namesOf(e.enemy)])
      if (who !== namesOf(e.enemy)[0] && isReal(`own/${who}`)) others.set(e.enemy, (others.get(e.enemy) ?? new Set()).add(who));
  }

copyFileSync(join(client, "scripts/wiki-paint.js"), join(wiki, "assets/paint.js"));

let pages = 0;
for (const page of htmlFiles(wiki)) {
  const html = readFileSync(page, "utf8");
  if (!html.includes("data-art=")) continue;
  const up = `${relative(dirname(page), dist).split("\\").join("/")}/`;
  const filled = html
    .replace(/(<span class="pic pic-figure[^"]*">)<img data-art="char\/(\w+)\/idle"([^>]*>)<\/span>/g, (all, frame: string, id: string, rest: string) => {
      const more = [...(others.get(id) ?? [])].map((who) => `${frame}<img data-art="own/${who}"${rest}</span>`);
      // In the one picture's place: under each other beside the facts, and beside each other on a phone.
      return more.length === 0 ? all : `<span style="display:grid;gap:12px;align-content:start;grid-template-columns:repeat(auto-fit,minmax(140px,1fr))">${all}${more.join("")}</span>`;
    })
    .replace(/<img data-art="([^"]+)"/g, (all, key: string) => {
      const file = fileOf(key);
      if (file === null) return all;
      const s = shown(key, file);
      const at = middleOf(key);
      return `<img src="${up}${s.file}" data-art="${key}"${at === null ? "" : ` style="object-position:${at}"`}${s.more}`;
    })
    .replace("</body>", `<script src="${up}wiki/assets/paint.js" data-art="${up}art/${skin.art}/"></script>\n</body>`);
  writeFileSync(page, filled);
  pages++;
}
console.log(`wiki-art: ${resolved.size} pictures on ${pages} pages: ${counts.real} real, ${counts.standin} stand-ins, ${counts.drawn} drawn, ${counts.none} with nothing to show`);
