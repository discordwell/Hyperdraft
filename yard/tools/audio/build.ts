// `node tools/audio/build.ts --game <id> [--offline] [<bed id> ...]` (from yard/): builds a game's music, the beds its
// audio table names (yard/games/<id>/audio/table.ts), with the first game's bed tools
// (packages/client/tools/audio/music.ts). For each bed it reads the bed's own page and refuses it unless the page states
// the pinned licence, title, author and file; downloads the file into the table's cache unless the copy there has the
// pinned sha256, and refuses a download without it; masters it to its bus's loudness under the true-peak ceiling (the
// table's targets); encodes `<bedDir>/<file>.webm` and `.m4a`; and refuses a build whose length is not the pinned one.
// `--offline` reads no page and builds from the cache alone, where the pinned hash still holds the file to its first
// verified download. It writes nothing but the cache and the built beds, and no file it writes holds a date.
//
// A table names this build in its `bedBuild` (`bedBuildOf`), so whatever needs a game's music and has none builds it.

import { basename, join, resolve } from "node:path";
import { ManifestError, gameArg, readManifest, withoutGame } from "../../packages/core/node/manifest.ts";
import type { Cut, Source } from "../../packages/client/tools/audio/music.ts";
import { encodeBed, fetchPinned, masterBed, opened, readPage } from "../../packages/client/tools/audio/music.ts";
import type { AudioTable, Bed } from "./report.ts";
import { loadAudio } from "./report.ts";

/** A bed this builds: the report's facts, the page that lists its file, how the file is cut, and its channels. */
export type PinnedBed = Bed & { readonly bus: "music" | "ambience"; readonly page: Source; readonly cut: Cut; readonly channels: 1 | 2 };

const isPinned = (b: Bed): b is PinnedBed => "page" in b && "cut" in b && "channels" in b;

/** A download's file name in a cache: the bed's id and the file's own name. */
export const sourceFileOf = (b: Pick<Bed, "id" | "source">): string => `${b.id}--${decodeURIComponent(basename(b.source))}`;

/** What a game's table gives as its `bedBuild`: this tool, from its cache alone and with the network. */
export const bedBuildOf = (game: string): NonNullable<AudioTable["bedBuild"]> => {
  const online = ["node", "tools/audio/build.ts", "--game", game];
  return { offline: [...online, "--offline"], online };
};

/** A built bed's length may differ from its pinned one by this much, seconds: the WebM's own tolerance in music.ts. */
const SECONDS_SLACK = 0.05;

/** Builds one bed of a table; returns its line, or throws with the reason it is refused. */
export async function buildBed(t: Pick<AudioTable, "targets" | "bedDir" | "sourceDir" | "sourceFile">, b: PinnedBed, offline: boolean): Promise<string> {
  if (t.bedDir === null || t.sourceDir === null) throw new Error(`${b.id}: the table names no folder to build it in`);
  let declaredBytes: number | null = null;
  let declaredSeconds: number | null = null;
  if (!offline) {
    const facts = await readPage(b.page);
    if (facts.licence !== b.licence) throw new Error(`${b.id}: the page states ${facts.licence}, not ${b.licence}`);
    if (facts.title !== b.title || facts.author !== b.author) throw new Error(`${b.id}: the page names "${facts.title}" by ${facts.author}, pinned "${b.title}" by ${b.author}`);
    if (facts.url !== b.source) throw new Error(`${b.id}: the page lists ${facts.url}, pinned ${b.source}`);
    ({ declaredBytes, declaredSeconds } = facts);
  }
  const path = join(t.sourceDir, t.sourceFile(b));
  await fetchPinned(b.source, path, b.sha256, declaredBytes, b.id);
  const lufs = t.targets.bedLufs[b.bus];
  if (lufs === undefined) throw new Error(`${b.id}: the table has no loudness for the bus ${b.bus}`);
  const audio = opened(path, b.page, b.id);
  try {
    const { pcm, trim } = masterBed(audio.path, b.channels, b.cut, lufs, t.targets.truePeak, declaredSeconds, b.id);
    const m = encodeBed(pcm, b.channels, b.bus, join(t.bedDir, b.file), b.id);
    if (Math.abs(m.seconds - b.seconds) > SECONDS_SLACK) throw new Error(`${b.id}: built ${m.seconds} s, pinned ${b.seconds} s`);
    return `${b.id}: "${b.title}" by ${b.author}, ${b.licence}; ${trim}; ${m.lufs} LUFS, ${m.truePeak} dBTP, ${m.seconds} s`;
  } finally {
    audio.done();
  }
}

async function main(argv: readonly string[]): Promise<number> {
  const m = readManifest(gameArg(argv));
  const rest = withoutGame(argv);
  const t = await loadAudio(m);
  if (t === null) throw new ManifestError(`${m.id} has no audio table (yard/games/${m.id}/audio/table.ts)`);
  const beds = t.beds.filter(isPinned);
  if (beds.length < t.beds.length) throw new ManifestError(`${m.id}'s music is built with its client, not here`);
  const only = rest.filter((a) => !a.startsWith("--"));
  const unknown = only.filter((a) => !beds.some((b) => b.id === a));
  if (unknown.length > 0) throw new ManifestError(`no bed ${unknown.join(", ")}: ${m.id}'s are ${beds.map((b) => b.id).join(", ")}`);
  let failed = 0;
  for (const b of beds.filter((x) => only.length === 0 || only.includes(x.id))) {
    try {
      console.log(await buildBed(t, b, rest.includes("--offline")));
    } catch (e) {
      failed++;
      console.error(`refused: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  return failed === 0 ? 0 : 1;
}

if (process.argv[1] !== undefined && resolve(process.argv[1]) === resolve(import.meta.filename))
  main(process.argv.slice(2)).then(
    (code) => (process.exitCode = code),
    (e: unknown) => {
      if (!(e instanceof ManifestError)) throw e;
      console.error(e.message);
      process.exitCode = 2;
    },
  );
