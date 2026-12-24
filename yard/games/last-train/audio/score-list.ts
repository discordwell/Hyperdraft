// The pieces of music built here (build.ts) and what the page has to know of them (beds.ts). Data only: the page reads it,
// and the scores themselves (score.ts) are the build's.

import { BEAT } from "./roll.ts";

/** The rate the music is written at and played at. Nothing in it is bright. */
export const SCORE_RATE = 24_000;
/** How much of a piece's end stands before its start in its file, and of its start after its end, s: an encoder that begins a little late still closes the loop. */
export const PRE = 0.25;

export type ScoreId = "fight" | "fire" | "boss" | "fire-boss" | "boss-late";
/** `file`: its built file's name. Fire is one piece and lies on two. `joints`: its length in joints of the rail, in fours. `lufs`: its loudness as built; a layer stands under what it lies on. `begins`: the joints it may begin on, one fight after another. */
export type Score = { readonly id: ScoreId; readonly file: string; readonly joints: number; readonly lufs: number; readonly begins?: readonly number[] };

/** How many joints a phrase of a fight's music is (score.ts `FIGHT`): seven of them, each played by others than the one before. */
const PHRASE = 16;

export const SCORES: readonly Score[] = [
  // Each fight takes it up three phrases on from the last: a fight is over in a minute, and they all opened with the first two.
  { id: "fight", file: "fight", joints: 112, lufs: -20, begins: [0, 3, 6, 2, 5, 1, 4].map((n) => n * PHRASE) },
  { id: "fire", file: "fire", joints: 48, lufs: -26 },
  { id: "fire-boss", file: "fire", joints: 48, lufs: -26 },
  { id: "boss", file: "boss", joints: 96, lufs: -19 },
  { id: "boss-late", file: "boss-late", joints: 48, lufs: -23 },
];

export const secondsOf = (s: Pick<Score, "joints">): number => s.joints * BEAT;

/**
 * A run won: the track itself, slower, as a tape let run down: its bars 9 to 24, which close on themselves, at so much of
 * its speed that it stands a fourth lower. The track is 64 bars of `bar` s.
 */
const [BAR_S, FROM, BARS, SPEED] = [8 / 3, 8, 16, 2 ** (-5 / 12)];
export const WON = { id: "won", lufs: -20, speed: SPEED, from: FROM * BAR_S, long: BARS * BAR_S, seconds: (BARS * BAR_S) / SPEED } as const;

/**
 * What a slow line has of the track until its first fight is all there (client/audio.ts): its bars 1 to 16 as they are,
 * which close on themselves as its bars 56 and 57 do, in a ninth of its bytes. `kbit`: of each format, thousands of bits a second.
 */
export const OPENS = { id: "opens", lufs: -18.6, seconds: 16 * BAR_S, kbit: { webm: 48, m4a: 64 } } as const;
