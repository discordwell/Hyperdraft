// `node games/delve/audio/build.ts [--offline] [<bed id> ...]`: builds delve's beds (beds.ts) with the shared bed tools
// (packages/client/tools/audio/music.ts). For each bed it reads the bed's own page and refuses it unless the page states
// CC0 and names the pinned title and author; downloads the file into cache/ unless the copy there has the pinned sha256,
// and refuses a download without it; masters it to the music bus's loudness under the true-peak ceiling (the shared
// skin's audio targets); encodes built/<id>.webm and built/<id>.m4a; and refuses a build whose length is not the pinned
// one. `--offline` reads no page and builds from cache/ alone, where the pinned hash still holds the file to its first
// verified download. It writes nothing but cache/ and built/ (both ignored by git), and no file it writes holds a date.

import { join } from "node:path";
import { encodeBed, fetchPinned, masterBed, readPage } from "../../../packages/client/tools/audio/music.ts";
import { skin } from "../../../packages/client/src/shared/theme/skin.ts";
import type { DelveBed } from "./beds.ts";
import { BEDS } from "./beds.ts";
import { BED_DIR, SOURCE_DIR, sourceFile } from "./table.ts";

/** A built bed's length may differ from its pinned one by this much, seconds: the WebM's own tolerance in music.ts. */
const SECONDS_SLACK = 0.05;

/** Builds one bed; returns its line, or throws with the reason it is refused. */
export async function buildBed(b: DelveBed, offline: boolean): Promise<string> {
  let declaredBytes: number | null = null;
  if (!offline) {
    const facts = await readPage(b.page);
    if (facts.licence !== b.licence) throw new Error(`${b.id}: the page states ${facts.licence}, not ${b.licence}`);
    if (facts.title !== b.title || facts.author !== b.author) throw new Error(`${b.id}: the page names "${facts.title}" by ${facts.author}, pinned "${b.title}" by ${b.author}`);
    if (facts.url !== b.source) throw new Error(`${b.id}: the page lists ${facts.url}, pinned ${b.source}`);
    declaredBytes = facts.declaredBytes;
  }
  const path = join(SOURCE_DIR, sourceFile(b));
  await fetchPinned(b.source, path, b.sha256, declaredBytes, b.id);
  const { pcm, trim } = masterBed(path, b.channels, b.cut, skin.audio.musicLufs, skin.audio.truePeak, null, b.id);
  const m = encodeBed(pcm, b.channels, b.bus, join(BED_DIR, b.file), b.id);
  if (Math.abs(m.seconds - b.seconds) > SECONDS_SLACK) throw new Error(`${b.id}: built ${m.seconds} s, pinned ${b.seconds} s`);
  return `${b.id}: "${b.title}" by ${b.author}, ${b.licence}; ${trim}; ${m.lufs} LUFS, ${m.truePeak} dBTP, ${m.seconds} s`;
}

async function main(argv: readonly string[]): Promise<number> {
  const offline = argv.includes("--offline");
  const only = argv.filter((a) => !a.startsWith("--"));
  const unknown = only.filter((a) => !BEDS.some((b) => b.id === a));
  if (unknown.length > 0) throw new Error(`no bed ${unknown.join(", ")}: the beds are ${BEDS.map((b) => b.id).join(", ")}`);
  let failed = 0;
  for (const b of BEDS.filter((x) => only.length === 0 || only.includes(x.id))) {
    try {
      console.log(await buildBed(b, offline));
    } catch (e) {
      failed++;
      console.error(`refused: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  return failed === 0 ? 0 : 1;
}

if (import.meta.main) process.exitCode = await main(process.argv.slice(2));
