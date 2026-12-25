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
//    the one art/paintings.json names, else art-runs/yard-noir/final/<style>/,
//    else final/<style>-standin/ (finals made from a stopped run's raw images).
//    With none of them on disk, as where the site builds, art/paintings.json
//    names every painting by its content and each is fetched (paintings.ts).
//    Nothing is marked for mirroring. Each goes in no larger than it
//    is ever drawn, and the page's two small tables are made from them (pictures.ts).
// 4. Writes public/art/<style>/status.json: which files exist, read from disk,
//    and which finals folder they came from. Files a previous sync copied that
//    this one did not are removed, so the folder matches its status.
//
// Where a painting art/paintings.json names cannot be had, the status is empty: the page then asks the server which
// pictures it has (carry.ts), and draws in code what it has not.

import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { noir } from "@yard/content-noir";
import type { ArtStatus } from "../src/shared/assets/catalog.ts";
import { FACE_NAME, SMALL_NAME } from "../src/shared/assets/carried.ts";
import { skin } from "../src/shared/theme/skin.ts";
import { writeArrived } from "./arrived.ts";
import { writeHeld } from "./held.ts";
import type { Named, Paintings } from "./paintings.ts";
import { artCache, paintingsByContent, plainFiles, plainName, pointerOf, readPaintings, sha } from "./paintings.ts";
import type { Picture } from "./pictures.ts";
import { lazyPress, placePictures, writeTables } from "./pictures.ts";

const here = dirname(fileURLToPath(import.meta.url));
const client = resolve(here, "..");
const repo = resolve(client, "../../..");
const style = skin.art;
const locked = join(repo, "art-runs/yard-noir/style", style, "locked");
const out = join(client, "public/art", style);
const IMAGE = /^(.*)\.(png|webp)$/;
/** The paintings by their content, and the art folder's manifest as they were frozen with it. */
const LIST = join(client, "art/paintings.json");
const MANIFEST = join(client, "art/manifest.json");
/** The paintings no art server has, by their content (paintings.ts). */
const PLAIN = join(client, "art/plain");
const list = readPaintings(LIST);

function writeIfChanged(path: string, text: string): boolean {
  if (existsSync(path) && readFileSync(path, "utf8") === text) return false;
  writeFileSync(path, text);
  return true;
}

/** The finals folder: YARD_ART_OUT, else the first with an image in it of the list's own, final/<style>/ and final/<style>-standin/. */
function finalsDir(): string | null {
  const hasImages = (d: string) => existsSync(d) && readdirSync(d).some((f) => IMAGE.test(f));
  const given = process.env["YARD_ART_OUT"];
  const own = given !== undefined ? [given] : [...(list === null ? [] : [join(repo, list.folder)]), join(repo, "art-runs/yard-noir/final", style)];
  return [...own, join(repo, "art-runs/yard-noir/final", `${style}-standin`)].find(hasImages) ?? null;
}

/** The list as committed: a painting a line. */
const listText = (p: Paintings): string => `{\n "folder": ${JSON.stringify(p.folder)},\n "files": {\n${Object.entries(p.files).map(([f, n]) => `  ${JSON.stringify(f)}: ${JSON.stringify(n)}`).join(",\n")}\n }\n}\n`;

// Who is painted and who has a body is on disk before the catalog, which says who wears whose, is loaded.
const finals = finalsDir();
const wroteHeld = writeHeld(finals);
const wroteArrived = await writeArrived(finals);
const { buildCatalog, catalogSource, parseManifest } = await import("../src/shared/assets/catalog.ts");
const { HEADS } = await import("../src/shared/assets/heads.ts");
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

const manifestFrom = finals === null ? MANIFEST : join(finals, "manifest.json");
const manifest = existsSync(manifestFrom) ? parseManifest(JSON.parse(readFileSync(manifestFrom, "utf8"))) : null;
// Every pose the finals' manifest lists for a painting the catalog draws, row or not: Augie's poses painted facing left
// ("lips.left"; resolve.ts leftFacing, screen-core-asks item 7), and the poses art top-up 4 added (a contact frame, Augie's
// guard and stagger, a fall; resolve.ts morePoses). Each is drawn only where its file is on disk. Nothing is mirrored.
const drawn = new Set(rows.filter((r) => r.kind === "char").map((r) => r.file.split(".")[1]!));
const wanted = new Set([...rows.map((r) => r.file), ...[...drawn].flatMap((id) => (manifest?.characters[id]?.poses ?? []).map((p) => `char.${id}.${p}`))]);

/** The paintings wanted: the folder's files, or by their content where there is no folder or it holds LFS pointers; null when any is out of reach. */
async function paintings(cache: string): Promise<{ readonly list: readonly Picture[]; readonly said: string } | null> {
  const names = finals === null ? Object.keys(list?.files ?? {}) : readdirSync(finals);
  const found = new Map<string, string>();
  for (const f of names.sort((a, b) => (a.endsWith(".webp") ? -1 : 0) - (b.endsWith(".webp") ? -1 : 0))) {
    const m = IMAGE.exec(f);
    if (m !== null && wanted.has(m[1]!) && !found.has(m[1]!)) found.set(m[1]!, f);
  }
  const away = new Map<string, Named>();
  for (const f of found.values()) {
    const n = finals === null ? list!.files[f]! : pointerOf(readFileSync(join(finals, f)));
    if (n !== null) away.set(f, n);
  }
  const by = away.size === 0 ? null : await paintingsByContent([...away.values()], cache, PLAIN);
  if (by !== null && by.missing.length > 0) {
    console.error(`!! art: ${by.missing.length} of ${found.size} paintings could not be had, so THIS BUILD CARRIES NO PICTURES: the page asks its server for them, as before. Build again when the art server answers.`);
    return null;
  }
  return { list: [...found].map(([stem, file]) => ({ stem, file, at: by?.at.get(away.get(file)?.[0] ?? "") ?? join(finals!, file) })), said: by === null ? "" : `, ${away.size} of them by their content (${by.fetched} fetched)` };
}

const cache = artCache(client);
const got = finals === null && list === null ? null : await paintings(cache);
const real: Record<string, string> = {};
let made: Readonly<Record<string, string>> = {};
let pictures = "";
if (got !== null) {
  const { press, close } = lazyPress();
  const placed = await placePictures(got.list, out, cache, HEADS, press);
  const tables = await writeTables(got.list, join(client, "src/shared/assets"), press);
  await close();
  Object.assign(real, placed.files);
  made = placed.made;
  pictures = `${got.said}; ${placed.said}${tables === "" ? "" : `; ${tables}`}`;
  // The folder the list names is on disk: the list says what is in it now.
  if (finals !== null && list !== null && relative(repo, finals) === list.folder) {
    const files: Record<string, Named> = {};
    const plain = plainFiles(finals);
    const twice = new Set<string>();
    mkdirSync(PLAIN, { recursive: true });
    for (const p of [...got.list].sort((a, b) => (a.file < b.file ? -1 : 1))) {
      const bytes = readFileSync(p.at);
      const id = sha(bytes);
      files[p.file] = [id, bytes.length];
      if (!plain.has(p.file)) continue;
      twice.add(plainName(id));
      if (!existsSync(join(PLAIN, plainName(id)))) writeFileSync(join(PLAIN, plainName(id)), bytes);
    }
    for (const f of readdirSync(PLAIN)) if (!twice.has(f)) rmSync(join(PLAIN, f));
    if (writeIfChanged(LIST, listText({ folder: list.folder, files })) ) pictures += "; art/paintings.json updated";
    if (manifest !== null) writeIfChanged(MANIFEST, readFileSync(manifestFrom, "utf8"));
  }
}
const manifestOk = got !== null && manifest !== null;
if (manifestOk) copyFileSync(manifestFrom, join(out, "manifest.json"));

// Converge: drop what an earlier sync copied from another source.
const keep = new Set([...Object.values(real), "status.json", "standin", ...(manifestOk ? ["manifest.json"] : [])]);
for (const f of readdirSync(out)) if (!keep.has(f)) rmSync(join(out, f), { recursive: true });
const keepStandin = new Set(Object.values(standins));
for (const f of readdirSync(join(out, "standin"))) if (!keepStandin.has(f)) rmSync(join(out, "standin", f));

const status: ArtStatus = { style, source: got === null ? null : finals === null ? list!.folder : relative(repo, finals), real, standins, made };
writeFileSync(join(out, "status.json"), `${JSON.stringify(status, null, 1)}\n`);
const counts = { real: Object.keys(real).filter((f) => ![SMALL_NAME, FACE_NAME].some((n) => f.endsWith(`.${n}`))).length, standin: rows.filter((r) => real[r.file] === undefined && r.standin !== null && standins[r.standin] !== undefined).length };
console.log(
  `art ${style}: ${rows.length} keys, ${counts.real} real from ${status.source ?? "nowhere"}${manifestOk ? " with its manifest" : ", no manifest"}, ${counts.standin} on stand-ins, ${rows.length - counts.real - counts.standin} drawn${wroteGen ? "; catalog.gen.ts updated" : ""}${wroteArrived ? "; arrived.gen.ts updated" : ""}${wroteHeld ? "; held.gen.ts updated" : ""}${pictures}`,
);
