// Fills `public/art/<style>/` and writes the catalog (SPEC §10). Run by
// `pnpm client:art`, and before every dev server and build. The style is the
// skin's `art` (style B since the owner chose it, 2026-12-03).
//
// 1. Writes src/shared/assets/catalog.gen.ts from content: every key, file
//    name and stand-in. Deterministic, so committed. The list of images to
//    make, with their prompts, is `pnpm art:catalog` (tools/art/catalog.ts).
// 2. Copies the style's stand-ins from art-runs/yard-noir/style/<style>/locked/
//    (and its recolour/ folder) into public/art/<style>/standin/.
// 3. Copies real art from the finals folder, flat names such as
//    char.augie.boot.webp, preferring WebP over PNG, and its manifest.json
//    (`pnpm art:finals`: each character's height, canvas, baseline and anchor,
//    and which backgrounds rain). The folder is YARD_ART_OUT, else
//    art-runs/yard-noir/final/<style>/; when that is missing or holds no image,
//    art-runs/yard-noir/final/<style>-standin/ (finals made from a stopped run's
//    raw images). Nothing is marked for mirroring. Each goes in no larger than it
//    is ever drawn, and the page's two small tables are made from them (pictures.ts).
// 4. Writes public/art/<style>/status.json: which files exist, read from disk,
//    and which finals folder they came from. Files a previous sync copied that
//    this one did not are removed, so the folder matches its status.
//
// art-runs/ is not in git, so a fresh clone gets an empty status and every
// image is drawn in code until the art is synced.

import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { noir } from "@yard/content-noir";
import type { ArtStatus } from "../src/shared/assets/catalog.ts";
import { buildCatalog, catalogSource, parseManifest } from "../src/shared/assets/catalog.ts";
import { skin } from "../src/shared/theme/skin.ts";
import { lazyPress, placePictures, writeTables } from "./pictures.ts";

const here = dirname(fileURLToPath(import.meta.url));
const client = resolve(here, "..");
const repo = resolve(client, "../../..");
const style = skin.art;
const locked = join(repo, "art-runs/yard-noir/style", style, "locked");
const out = join(client, "public/art", style);
const IMAGE = /^(.*)\.(png|webp)$/;

function writeIfChanged(path: string, text: string): boolean {
  if (existsSync(path) && readFileSync(path, "utf8") === text) return false;
  writeFileSync(path, text);
  return true;
}

/** The finals folder: YARD_ART_OUT or final/<style>/, else final/<style>-standin/ when the first has no image. */
function finalsDir(): string | null {
  const hasImages = (d: string) => existsSync(d) && readdirSync(d).some((f) => IMAGE.test(f));
  const first = process.env["YARD_ART_OUT"] ?? join(repo, "art-runs/yard-noir/final", style);
  const standin = join(repo, "art-runs/yard-noir/final", `${style}-standin`);
  for (const d of [first, standin]) if (hasImages(d)) return d;
  return null;
}

const rows = buildCatalog(noir.content);
const gen = join(client, "src/shared/assets/catalog.gen.ts");
const wroteGen = writeIfChanged(gen, catalogSource(rows));

mkdirSync(join(out, "standin"), { recursive: true });
const standins: Record<string, string> = {};
for (const dir of [locked, join(locked, "recolour")]) {
  if (!existsSync(dir)) continue;
  for (const f of readdirSync(dir)) {
    const m = IMAGE.exec(f);
    if (m === null || standins[m[1]!]?.endsWith(".webp")) continue;
    copyFileSync(join(dir, f), join(out, "standin", f));
    standins[m[1]!] = f;
  }
}

const finals = finalsDir();
const real: Record<string, string> = {};
// Every pose the finals' manifest lists for a painting the catalog draws, row or not: Augie's poses painted facing left
// ("lips.left"; resolve.ts leftFacing, screen-core-asks item 7), and the poses art top-up 4 added (a contact frame, Augie's
// guard and stagger, a fall; resolve.ts morePoses). Each is drawn only where its file is on disk. Nothing is mirrored.
const listedPoses = (() => {
  const at = finals === null ? null : join(finals, "manifest.json");
  if (at === null || !existsSync(at)) return [];
  const m = parseManifest(JSON.parse(readFileSync(at, "utf8")));
  const drawn = new Set(rows.filter((r) => r.kind === "char").map((r) => r.file.split(".")[1]!));
  return [...drawn].flatMap((id) => (m?.characters[id]?.poses ?? []).map((p) => `char.${id}.${p}`));
})();
const wanted = new Set([...rows.map((r) => r.file), ...listedPoses]);
let pictures = "";
if (finals !== null) {
  const found = new Map<string, string>();
  for (const f of readdirSync(finals).sort((a, b) => (a.endsWith(".webp") ? -1 : 0) - (b.endsWith(".webp") ? -1 : 0))) {
    const m = IMAGE.exec(f);
    if (m === null || !wanted.has(m[1]!) || found.has(m[1]!)) continue;
    found.set(m[1]!, f);
  }
  const list = [...found].map(([stem, file]) => ({ stem, file }));
  const { press, close } = lazyPress();
  const placed = await placePictures(finals, list, out, join(client, "node_modules/.cache/yard-art"), press);
  const tables = await writeTables(finals, list, join(client, "src/shared/assets"), press);
  await close();
  Object.assign(real, placed.files);
  pictures = `; ${placed.said}${tables === "" ? "" : `; ${tables}`}`;
}
const manifestFrom = finals === null ? null : join(finals, "manifest.json");
const manifestOk = manifestFrom !== null && existsSync(manifestFrom) && parseManifest(JSON.parse(readFileSync(manifestFrom, "utf8"))) !== null;
if (manifestOk) copyFileSync(manifestFrom, join(out, "manifest.json"));

// Converge: drop what an earlier sync copied from another source.
const keep = new Set([...Object.values(real), "status.json", "standin", ...(manifestOk ? ["manifest.json"] : [])]);
for (const f of readdirSync(out)) if (!keep.has(f)) rmSync(join(out, f), { recursive: true });
const keepStandin = new Set(Object.values(standins));
for (const f of readdirSync(join(out, "standin"))) if (!keepStandin.has(f)) rmSync(join(out, "standin", f));

const status: ArtStatus = { style, source: finals === null ? null : relative(repo, finals), real, standins };
writeFileSync(join(out, "status.json"), `${JSON.stringify(status, null, 1)}\n`);
const counts = { real: Object.keys(real).length, standin: rows.filter((r) => real[r.file] === undefined && r.standin !== null && standins[r.standin] !== undefined).length };
console.log(
  `art ${style}: ${rows.length} keys, ${counts.real} real from ${status.source ?? "nowhere"}${manifestOk ? " with its manifest" : ", no manifest"}, ${counts.standin} on stand-ins, ${rows.length - counts.real - counts.standin} drawn${wroteGen ? "; catalog.gen.ts updated" : ""}${pictures}`,
);
