// Fills `public/art/<skin>/` and writes the catalog (SPEC §10). Run by
// `pnpm client:art`, and before every dev server and build.
//
// 1. Writes src/shared/assets/catalog.gen.ts and catalog.keys.json from
//    content: every key, file name and stand-in. Deterministic, so committed.
// 2. Copies the skin's stand-ins from art-runs/yard-noir/style/<skin>/locked/
//    (and its recolour/ folder) into public/art/<skin>/standin/.
// 3. Copies real art from the art pipeline's output folder, flat names such
//    as char.augie.boot.png (YARD_ART_OUT, default art-runs/yard-noir/final/<skin>/),
//    preferring WebP over PNG.
// 4. Writes public/art/<skin>/status.json: which files exist, read from disk.
//
// art-runs/ is not in git, so a fresh clone gets an empty status and every
// image is drawn in code until the art is synced.

import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { noir } from "@yard/content-noir";
import type { ArtStatus } from "../src/shared/assets/catalog.ts";
import { buildCatalog, catalogSource } from "../src/shared/assets/catalog.ts";
import { skin } from "../src/shared/theme/skin-a.ts";

const here = dirname(fileURLToPath(import.meta.url));
const client = resolve(here, "..");
const repo = resolve(client, "../../..");
const skinId = skin.id;
const locked = join(repo, "art-runs/yard-noir/style", skinId, "locked");
const finalArt = process.env["YARD_ART_OUT"] ?? join(repo, "art-runs/yard-noir/final", skinId);
const out = join(client, "public/art", skinId);

function writeIfChanged(path: string, text: string): boolean {
  if (existsSync(path) && readFileSync(path, "utf8") === text) return false;
  writeFileSync(path, text);
  return true;
}

const rows = buildCatalog(noir.content);
const gen = join(client, "src/shared/assets/catalog.gen.ts");
const keys = join(client, "src/shared/assets/catalog.keys.json");
const wroteGen = writeIfChanged(gen, catalogSource(rows));
writeIfChanged(keys, `${JSON.stringify(rows.map((r) => ({ key: r.key, file: r.file, kind: r.kind, contentId: r.contentId, facing: r.facing })), null, 1)}\n`);

mkdirSync(join(out, "standin"), { recursive: true });
const standins: Record<string, string> = {};
for (const dir of [locked, join(locked, "recolour")]) {
  if (!existsSync(dir)) continue;
  for (const f of readdirSync(dir)) {
    if (!f.endsWith(".png") && !f.endsWith(".webp")) continue;
    const name = f.replace(/\.(png|webp)$/, "");
    if (standins[name]?.endsWith(".webp")) continue;
    copyFileSync(join(dir, f), join(out, "standin", f));
    standins[name] = f;
  }
}

const real: Record<string, string> = {};
const wanted = new Set(rows.map((r) => r.file));
if (existsSync(finalArt)) {
  for (const f of readdirSync(finalArt)) {
    const m = /^(.*)\.(png|webp)$/.exec(f);
    if (m === null || !wanted.has(m[1]!)) continue;
    if (real[m[1]!]?.endsWith(".webp")) continue;
    copyFileSync(join(finalArt, f), join(out, f));
    real[m[1]!] = f;
  }
}

const status: ArtStatus = { skin: skinId, real, standins };
writeFileSync(join(out, "status.json"), `${JSON.stringify(status, null, 1)}\n`);
const counts = { real: Object.keys(real).length, standin: rows.filter((r) => real[r.file] === undefined && r.standin !== null && standins[r.standin] !== undefined).length };
console.log(`art ${skinId}: ${rows.length} keys, ${counts.real} real, ${counts.standin} on stand-ins, ${rows.length - counts.real - counts.standin} drawn${wroteGen ? "; catalog.gen.ts updated" : ""}`);
