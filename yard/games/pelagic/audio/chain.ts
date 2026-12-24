// How a run of events is heard. One card can set off two hundred, some spread over seconds, some told in one instant. The
// conductor takes each event's cue as it lands and answers with the one sound to start now, or none:
//
//   climb   an event within a breath of the last goes one rung up its own ladder; past the top, drops with no octave of
//           their own (`spray`) go on up the same scale without end and without getting shrill;
//   gather  from the 12th event the water rises in waves, one on the back of the last and each as big as the chain is long
//           (`wash.1` to `wash.5`), and the drops thin out into it. Events told in one instant are heard as a scale in one
//           breath (`run.1` on), since the shell starts a sound now or never;
//   thin    small sounds keep a gap between them and a few voices at a time, so a long chain never rattles or piles up.
//           What is heavy is always heard.
//
// It holds the time of what it started and nothing of the game's.

import type { Cue, One, PelagicSound } from "./cues.ts";
import { RUNGS, isLadder, rungOf } from "./cues.ts";

/** Milliseconds: a chain is over after this long with nothing; events closer than `INSTANT` are told as one moment. */
export const BREATH = 900;
const INSTANT = 28;
/** The least time between two small sounds, by how high the water has risen: its size, 0 for none. */
const GAP = [58, 84, 110, 160, 160, 160] as const;
/** A one-off does not start again within this. */
const AGAIN = 130;
/** Voices at a time: the small sounds', and all but the heavy ones'. */
export const SMALL_MOST = 6;
export const ALL_MOST = 10;

/** How many events a chain has had when its waves reach the next size. */
export const WASH_AT = [12, 24, 48, 96, 160] as const;
const RUN_AT = [4, 8, 16, 32] as const;
const RUNS = ["run.1", "run.2", "run.3", "run.4"] as const satisfies readonly PelagicSound[];
const WASHES = ["wash.1", "wash.2", "wash.3", "wash.4", "wash.5"] as const satisfies readonly PelagicSound[];
const SPRAYS = ["spray.0", "spray.1", "spray.2", "spray.3", "spray.4"] as const satisfies readonly PelagicSound[];

/** What is heard whatever else sounds. */
const HEAVY: ReadonlySet<Cue> = new Set<One>([
  "strike.heavy", "blow.heavy", "hit.heavy", "vent.big", "guard.heavy", "guard.dies", "maren.light", "maren.heavy", "ink.small", "ink.mid", "ink.big", "cloud.flash", "cloud.ghost", "cloud.scald", "cloud.plain",
  "stage.circles", "stage.hunts", "stage.frenzy", "second", "boss.sword", "boss.mad", "boss.dark", "boss.closes", "fight.start", "fight.won", "run.won", "run.lost", "act.down",
]);
/** What she sets going herself: a chain starts from it, and it is no link of one. */
const STARTS: ReadonlySet<Cue> = new Set<One>(["card.play", "act", "ink.small", "ink.mid", "ink.big", "turn.start", "turn.hunt", "fight.start"]);

/**
 * A conductor on a clock in ms. `lengthOf`: how long a sound is heard for, in ms. The answer for each cue, in the order
 * they land: the sound to start now, or null.
 */
export function conductor(now: () => number, lengthOf: (id: PelagicSound) => number): (cue: Cue) => PelagicSound | null {
  /** Events of this chain, the drops heard past its ladders' top, its water's size and when the next wave may come. */
  let count = 0;
  let sprays = 0;
  let size = 0;
  let nextWave = 0;
  /** Of the chain's events, those the present instant holds, and the runs it has had. */
  let together = 0;
  let runs = 0;
  let last = Number.NEGATIVE_INFINITY;
  let lastSmall = Number.NEGATIVE_INFINITY;
  let voices: { readonly small: boolean; readonly until: number }[] = [];
  const started = new Map<PelagicSound, number>();

  return (cue) => {
    const at = now();
    const starts = STARTS.has(cue);
    if (starts || at - last > BREATH) {
      count = 0;
      size = 0;
      together = 0;
      // A new chain is heard from its first drop, whatever still rings.
      voices = voices.filter((v) => !v.small);
    }
    if (at - last >= INSTANT) together = 0;
    if (together === 0) runs = 0;
    last = at;
    if (!starts) {
      count++;
      together++;
    }
    voices = voices.filter((v) => v.until > at);

    const start = (id: PelagicSound, small: boolean): PelagicSound => {
      voices.push({ small, until: at + lengthOf(id) });
      started.set(id, at);
      return id;
    };

    if (HEAVY.has(cue)) return at - (started.get(cue as One) ?? Number.NEGATIVE_INFINITY) < AGAIN ? null : start(cue as One, false);
    const grown = size < WASH_AT.length && count >= WASH_AT[size]!;
    if (grown || (size > 0 && at >= nextWave)) {
      if (grown) size++;
      const wave = WASHES[size - 1]!;
      nextWave = at + lengthOf(wave);
      return start(wave, false);
    }
    if (runs < RUNS.length && together >= RUN_AT[runs]!) return start(RUNS[runs++]!, false);
    if (voices.length >= ALL_MOST) return null;
    if (!isLadder(cue)) return at - (started.get(cue) ?? Number.NEGATIVE_INFINITY) < AGAIN ? null : start(cue, false);
    // The first three are heard however close they fall; after them a small sound waits its turn, and one that cannot is
    // counted and not heard, so the scale goes up the faster.
    if (count > 3 && at - lastSmall < GAP[size]!) return null;
    if (voices.filter((v) => v.small).length >= SMALL_MOST) return null;
    lastSmall = at;
    const rung = RUNGS[count - 1];
    return start(rung !== undefined ? rungOf(cue, rung) : SPRAYS[sprays++ % SPRAYS.length]!, true);
  };
}
