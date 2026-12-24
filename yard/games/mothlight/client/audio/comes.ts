// An act's keeper comes: the sea holds its breath, one bell sounds from under it, and the water lets go of something
// large (skin/rise.ts). The keeper's own voice is heard over it, and its music begins with the cards. What a run is
// offered comes up the same way, and small (rising.ts).

import type { AudioSound, SoundAsk } from "../../../../packages/shell/src/game.ts";
import { CATCHES_AT, COMES, onRising } from "../rising.ts";
import { bell, bubble, flame, fx, glass, hz, room, semitones, slosh, thud, warmth } from "./kit.ts";

export const COMING = {
  "keeper.bell": fx("effects", 2180, -3, 1, (s) =>
    room(s, 2.0, 900, -3, (d) => {
      bell(d, 0, hz("D3"), 2.6, 0.9, 3.5);
      thud(d, 0, 66, 0.9, 0.35);
      warmth(d, 0.03, hz("D2"), 0.05, 2.0, 0.4);
    }),
  ),
  "keeper.rises": fx("effects", 2200, -3, 1, (s) =>
    room(s, 1.6, 1200, -7, (d) => {
      for (let i = 0; i < 12; i++) bubble(d, i * 0.03 * d.between(0.7, 1.3), d.between(150, 420), 0.16);
      thud(d, 0.05, 60, 1.0, 0.8);
      slosh(d, 0.08, 1.0, 260, 1150, 1.4, 6);
      // What it brought up with it runs off it again.
      slosh(d, 0.75, 1.2, 1300, 420, 0.7, 12);
    }),
  ),
  // One thing the size of a hand: the water opens over it, and runs off it again.
  "ware.up": fx("effects", 1250, -9, 3, (s) =>
    room(s, 1.2, 2200, -10, (d) => {
      for (let i = 0; i < 4; i++) bubble(d, i * 0.035 * d.between(0.7, 1.3), d.between(420, 900), 0.2);
      slosh(d, 0.07, 0.42, 520, 1500, 0.8, 4);
      slosh(d, 0.4, 0.6, 2300, 900, 0.26, 7);
    }),
  ),
  // Its fire takes: a note of the glass it stands in.
  "ware.lit": fx("effects", 1500, -10, 1, (s) =>
    room(s, 1.6, 2800, -8, (d) => {
      flame(d, 0, 0.42, 130, 0.45);
      glass(d, 0.05, hz("A4"), 1.1, 0.6);
    }),
  ),
} satisfies Record<string, AudioSound>;

/** The notes they catch on along the row, over the A: a fourth, an octave, and the fourth over that. */
const ROW = [0, 5, 12, 17] as const;
/** What is heard of the one at `n` in the row as the page brings it. */
export function heardRising(n: number, burns: boolean): readonly SoundAsk[] {
  const at = COMES.first + n * COMES.next;
  return [{ sound: "ware.up", rate: 1 + 0.06 * (n % 3), after: at, real: true }, ...(burns ? [{ sound: "ware.lit", rate: semitones(ROW[Math.min(n, ROW.length - 1)]!), after: at + COMES.up * CATCHES_AT, real: true } as const] : [])];
}
/** From now on they are heard (game.ts `GameAudio.byItself`). */
export const hearsRising = (play: (a: SoundAsk) => void): void => onRising((n, burns) => heardRising(n, burns).forEach(play));
