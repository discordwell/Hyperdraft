// What plays under a page, as the page plays it: the train rolling, drawn there (roll.ts); the track (track.ts), a file
// the page streams; and the music built from score.ts and from the track (build.ts), each a small file that is fetched
// whole and laid into a loop, so that a layer of it is in step with what it lies on to the sample. All built files are
// ignored by git: a checkout that has not built them has the train and no music.

import { quiet } from "../../../packages/shell/src/art/coming.ts";
import type { AudioBed } from "../../../packages/shell/src/game.ts";
import { BEAT, ROLL } from "./roll.ts";
import type { ScoreId } from "./score-list.ts";
import { OPENS, PRE, SCORES, SCORE_RATE, WON, secondsOf } from "./score-list.ts";
import { TRACK } from "./track.ts";

/** Four joints of the rail: every piece is told in them, and a layer comes in on one. */
const FOUR = 4 * BEAT;

/** What a piece lies on, and on which multiple of so many seconds of that it begins (game.ts `AudioBed`). */
const OVER: Readonly<Record<ScoreId, readonly [on: BedName, enters: number]>> = {
  fight: ["roll.near", BEAT],
  boss: ["roll.near", BEAT],
  fire: ["fight", FOUR],
  "fire-boss": ["boss", FOUR],
  "boss-late": ["boss", FOUR],
};

/** Which formats a browser reads, asked once: the first of a piece's files it does is fetched. */
const TYPES = { webm: 'audio/webm; codecs="opus"', m4a: 'audio/mp4; codecs="mp4a.40.2"' } as const;

/** The longest a piece waits for the page's pictures, ms. */
const WAITS_MS = 20_000;

/** The one of a bed's files that this browser plays. */
export function playedOf(files: readonly string[]): string {
  const probe = document.createElement("audio");
  return files.find((f) => probe.canPlayType(f.includes(".webm") ? TYPES.webm : TYPES.m4a) !== "") ?? files[0]!;
}

/** A piece from its file: fetched once the page waits for no picture, and played from where it begins in the file. */
const fromFile = (files: readonly string[]) => async (ctx: BaseAudioContext): Promise<void> => {
  const url = playedOf(files);
  await Promise.race([quiet(), new Promise((go) => setTimeout(go, WAITS_MS))]);
  const got = await fetch(url);
  if (!got.ok) throw new Error(`${url}: ${got.status}`);
  const src = ctx.createBufferSource();
  src.buffer = await ctx.decodeAudioData(await got.arrayBuffer());
  src.connect(ctx.destination);
  src.start(0, PRE);
};

export type BedName = keyof typeof ROLL | typeof TRACK | ScoreId | typeof WON.id | typeof OPENS.id;

/** The beds there are here. `built`: the built files' addresses, by path. `first`: resolves once what the track's first bars give the line to on a first visit is here. */
export function bedsHere(built: Readonly<Record<string, string>>, first?: () => Promise<void>): Readonly<Partial<Record<BedName, AudioBed>>> {
  const filesOf = (file: string): readonly string[] => [".webm", ".m4a"].flatMap((ext) => Object.entries(built).flatMap(([path, url]) => (path.endsWith(`/${file}${ext}`) ? [url] : [])));
  const out: Partial<Record<BedName, AudioBed>> = { ...ROLL };
  // The track goes on where it was: she comes back to the chart every few minutes, and it never got past its first bars.
  const [track, opens] = [filesOf(TRACK), filesOf(OPENS.id)];
  if (track.length > 0) out[TRACK] = { files: track, goesOn: true };
  // Regressions (a first visit filmed on the owner's line, 2026-12-24): it went as the first fight opened, whose own music came
  // 12 s later; and it came after every picture of the opening and of the cab, so that for 27 s there was no music.
  if (opens.length > 0) out[OPENS.id] = { files: opens, goesOn: true, stays: true, ...(first && { after: first }) };
  for (const s of SCORES) {
    const files = filesOf(s.file);
    const [layerOf, enters] = OVER[s.id];
    if (files.length > 0) out[s.id] = { seconds: secondsOf(s), rate: SCORE_RATE, layerOf, enters, ...(s.begins === undefined ? {} : { begins: s.begins.map((j) => j * BEAT) }), draw: fromFile(files) };
  }
  const won = filesOf(WON.id);
  if (won.length > 0) out[WON.id] = { seconds: WON.seconds, rate: SCORE_RATE, draw: fromFile(won) };
  return out;
}
