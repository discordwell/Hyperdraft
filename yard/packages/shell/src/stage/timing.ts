// How long each beat holds the replay, in ms at Normal speed, by weight and motion level. The replay lays a cue by its
// beats (timeline.ts); the stage moves the same beats inside these windows, so a heavy blow holds as long as the stage
// takes to land it. Mapped over the shell's beat kinds, so a new kind fails to compile until it has a timing.

import type { Beat, BeatKind, MotionLevel, Speed } from "../game.ts";
import { melee } from "./beats.ts";
import { ACT_LEAD, defeatMs, hitStop, windowPause } from "./weight.ts";

/**
 * `dur`: how long the beat's motion runs. `gap`: how long until the next cue may start (less than `dur` overlaps it).
 */
export type Timing = { readonly dur: number; readonly gap: number };

export type TimingCtx = {
  readonly level: MotionLevel;
  /**
   * How long an attacker steps out to reach its victim before its wind-up, in ms at Normal, as the stage measures it
   * from where the figures stand (`Replayer.setReach`); 0 with no stage.
   */
  readonly reach: (who: string, at: string) => number;
};

const fixed = (ms: number): Timing => ({ dur: ms, gap: ms });

/** An attacker's walk back after its attack's last hit: the next cue waits for it. */
export const RETURN_MS = 150;

/** A status's stamp: it slams on in 120, holds 220 and drops to the plate in 120; the next cue may start after 180. */
export const STAMP = { land: 120, hold: 220, drop: 120, gap: 180 } as const;

type BeatOf<K extends BeatKind> = Extract<Beat, { readonly beat: K }>;

/**
 * Each beat's window. At off (reduced motion) nothing is weighted: every wind-up is a man's, every pause `hitStop`,
 * every fall 400, and nobody steps out, so a turn takes as long as it did before the weight classes.
 */
export const beatTimings: { readonly [K in BeatKind]: (b: BeatOf<K>, c: TimingCtx) => Timing } = {
  // The light moves with whatever comes next.
  turn: () => ({ dur: 120, gap: 0 }),
  // The wind-up, and a step out first where the blow cannot reach: the first hit's cue lands as it ends.
  attack: (b, c) => {
    if (b.hits <= 0) return fixed(100);
    if (c.level === "off") return fixed(ACT_LEAD.medium);
    const first = b.at[0];
    const step = melee(b.swing) && first !== undefined ? Math.max(0, c.reach(b.who, first)) : 0;
    return fixed(ACT_LEAD[b.weight] + step);
  },
  hit: (b, c) => fixed(220 + (c.level === "off" ? hitStop(b.amount) : windowPause(b.amount, b.by))),
  guard: () => fixed(180),
  heal: () => fixed(300),
  status: () => ({ dur: STAMP.land + STAMP.hold + STAMP.drop, gap: STAMP.gap }),
  arrive: () => fixed(350),
  defeat: (b, c) => fixed(defeatMs(b.how, c.level === "off" ? null : b.weight)),
  // A pose shows at least half a second; what it does may start as it comes on.
  pose: () => ({ dur: 500, gap: 140 }),
  // Cards fly overlapping, one every 90 ms.
  card: () => ({ dur: 200, gap: 90 }),
  cut: () => fixed(300),
  hold: (b) => fixed(Math.max(0, b.ms)),
};

export function beatTiming(b: Beat, c: TimingCtx): Timing {
  return (beatTimings[b.beat] as (b: Beat, c: TimingCtx) => Timing)(b, c);
}

/**
 * The beats of one cue start together: the cue lasts as long as its longest beat and holds the next as long as its
 * longest gap.
 */
export function cueTiming(beats: readonly Beat[], c: TimingCtx): Timing {
  let dur = 0;
  let gap = 0;
  for (const b of beats) {
    const t = beatTiming(b, c);
    dur = Math.max(dur, t.dur);
    gap = Math.max(gap, t.gap);
  }
  return { dur, gap };
}

/** Replay speed: Fast halves every duration; Instant folds each replay at once. */
export const speedFactor: { readonly [S in Speed]: number } = { normal: 1, fast: 0.5, instant: 0 };

/** A skip's first press plays the rest at this many times speed. */
export const SKIP_RATE = 4;
