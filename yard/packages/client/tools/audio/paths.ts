// Where the audio tools read and write, and the index of what is on disk
// (src/audio/files.ts): render-sfx.ts and music.ts both rewrite it, so the
// engine never asks for a file that is not there.

import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { AudioIndex, BedFormat, SfxFormat } from "../../src/audio/files.ts";
import { AUDIO_MANIFEST } from "../../src/audio/manifest.gen.ts";
import { PATCHES } from "./patches.ts";

export const CLIENT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
export const PUBLIC_AUDIO = join(CLIENT, "public/audio");
export const SFX_DIR = join(PUBLIC_AUDIO, "sfx");
export const MUSIC_DIR = join(PUBLIC_AUDIO, "music");
export const INDEX_FILE = join(PUBLIC_AUDIO, "index.json");
export const CREDITS_FILE = join(PUBLIC_AUDIO, "CREDITS.md");
export const MANIFEST_FILE = join(CLIENT, "src/audio/manifest.gen.ts");
/** Downloads are kept here, outside the site, so a rebuild needs no network. */
export const CACHE_DIR = join(CLIENT, "node_modules/.cache/yard-audio");

const FORMATS: readonly BedFormat[] = ["webm", "m4a"];

/** Scans the disk for every rendered effect and every bed in the manifest, and writes public/audio/index.json. */
export function writeIndex(manifest = AUDIO_MANIFEST): AudioIndex {
  const sfx: Record<string, number> = {};
  for (const [id, p] of Object.entries(PATCHES)) {
    let n = 0;
    while (n < p.variants && existsSync(join(SFX_DIR, `${id}.${n}.wav`))) n++;
    if (n > 0) sfx[id] = n;
  }
  const all = (as: SfxFormat) => Object.entries(sfx).every(([id, n]) => Array.from({ length: n }, (_, v) => v).every((v) => existsSync(join(SFX_DIR, `${id}.${v}.${as}`))));
  const beds: Record<string, BedFormat[]> = {};
  for (const f of manifest) {
    const have = FORMATS.filter((x) => existsSync(join(MUSIC_DIR, `${f.file}.${x}`)));
    if (have.length > 0) beds[f.id] = have;
  }
  const index: AudioIndex = { sfx, sfxAs: all("flac") ? ["flac", "wav"] : ["wav"], beds };
  mkdirSync(PUBLIC_AUDIO, { recursive: true });
  writeFileSync(INDEX_FILE, `${JSON.stringify(index, null, 1)}\n`);
  return index;
}
