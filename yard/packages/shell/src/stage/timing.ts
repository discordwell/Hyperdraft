// How long each beat holds the replay, in ms at Normal speed, by weight and motion level. The replay lays a cue by its
// beats (timeline.ts); the stage moves the same beats inside these windows, so a heavy blow holds as long as the stage
// takes to land it. Mapped over the shell's beat kinds, so a new kind fails to compile until it has a timing.

import type { Beat, BeatKind, FallHow, MotionLevel, OwnMove, Speed } from "../game.ts";
import { melee } from "./beats.ts";
import { ACT_LEAD, blowPause, defeatMs, windowPause } from "./weight.ts";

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
  /**
   * How long a figure's going runs from its defeat beat's start until it is gone, in ms at Normal, as the stage runs it
   * (`Replayer.setGoing`): `kill` is the pause of the blow its fall lands on, or null. Absent or null with no stage.
   */
  readonly going?: (who: string, how: FallHow, kill: number | null) => number | null;
  /** How long a card played out of the hand flies to where it acts, in ms at Normal (`Replayer.setPlays`); absent or 0 for one that does not. */
  readonly plays?: (uid: number) => number;
  /** What every length is multiplied by once laid (`speedFactor`, never 0), for a hold of the page's own time. Absent: 1. */
  readonly factor?: number;
};

const fixed = (ms: number): Timing => ({ dur: ms, gap: ms });
const ownMove = (by: OwnMove): Timing => ({ dur: by.ms, gap: by.waits ?? by.ms });

/** An attacker's walk back after its attack's last hit: the next cue waits for it. */
export const RETURN_MS = 150;

/** A card played, from where it acts to its pile (fx/fx.ts). */
export const HOME_MS = 200;

/** How long a figure's own move runs that a pose names no time for, where the figure strikes nothing in it. */
export const MOVE_MS = 700;

/** One stepping out of a way on another's body (director.ts `stepOut`): coming out into the opening, and its two blinks there. */
export const DOORWAY = { out: 220, blinks: 420 } as const;
/** One that will get up again goes over (`fall`) and lies there: long enough to be seen down. */
export const GOES_DOWN = { fall: 320, lies: 300 } as const;

/** One that fell getting up where it lies, ending in the stamp of its feet. */
export const GETS_UP_MS = 640;

/** A status's stamp: it slams on in 120, holds 220 and drops to the plate in 120; the next cue may start after 180. `off`: one that goes down, which has no stamp. */
export const STAMP = { land: 120, hold: 220, drop: 120, gap: 180, off: 80 } as const;

/** What a scratch's window is beside its pause (game.ts Beat "hit" `light`), where any other hit's is 220. */
export const LIGHT_WINDOW = 150;

/** What crosses over from one figure to another: a stamp's way, and pieces', each so long after the one before. */
export const CROSSES = { stamp: 200, piece: 260, apart: 40 } as const;

type BeatOf<K extends BeatKind> = Extract<Beat, { readonly beat: K }>;

/**
 * How long a number stands to be read with motion off: one fixation of the eye, 240 ms, and 60 ms more for each digit
 * past the first ("6" 240, "12" 300, "120" 360). The maintainer's ruling on ask T7-off-pace (2026-12-09): with motion
 * off a turn's replay is brisker, not only stiller: no wind-up lead and no hit stop, and each hold only as long as its
 * number needs to be read.
 */
export const READ_MS = 240;
const READ_DIGIT_MS = 60;

/**
 * How far apart two changes stay at off where the first number is read on under the second (Beat "under"): nothing leads
 * the eye from one to the other there, so nearer together they are taken for one.
 */
export const APART_MS = 200;

/** How long the number `n` stands to be read at off (`READ_MS`). */
export function readMs(n: number): number {
  return READ_MS + READ_DIGIT_MS * (String(Math.abs(Math.round(n))).length - 1);
}

/**
 * Each beat's window, at light and lively by the figure's weight. At off (reduced motion) nothing moves, so nothing
 * waits for a move: no wind-up, no step out, no hit stop, no fall, no walk home (timeline.ts); a beat that shows a
 * number (a hit's, Block's, a heal's, a status's count, a figure come in with its health) holds as long as that number
 * takes to read (`readMs`), and one that shows none (the light moving, a pose, a card's flight, a fall, a cut) holds
 * nothing. A game's own hold is the game's: its cue table reads the level (game.ts `CueTable.beats`).
 *
 * At off, a hit of 6 holds 240 ms where it held 220 + 76; a man's blow had a 100 ms lead; a stamp 460 and 180 to the
 * next; an arrival 350; a fall 400; a pose 500 and 140 to the next; a card 200 and 90; a cut 300.
 */
export const beatTimings: { readonly [K in BeatKind]: (b: BeatOf<K>, c: TimingCtx) => Timing } = {
  // The light moves with whatever comes next.
  turn: (_b, c) => (c.level === "off" ? fixed(0) : { dur: 120, gap: 0 }),
  // The wind-up, and a step out first where the blow cannot reach: the first hit's cue lands as it ends.
  attack: (b, c) => {
    if (c.level === "off") return fixed(0);
    if (b.hits <= 0) return fixed((b.raises ?? 0) + 100);
    const first = b.at[0];
    const step = melee(b.swing) && first !== undefined && b.there !== true && b.stays !== true ? Math.max(0, c.reach(b.who, first)) : 0;
    return fixed((b.raises ?? 0) + ACT_LEAD[b.weight] + step + (b.swing === "shot" ? (b.flies ?? 0) : 0));
  },
  hit: (b, c) => {
    if (c.level === "off") return fixed(readMs(b.blocked ? 0 : b.amount));
    const dur = (b.light === true ? LIGHT_WINDOW : 220) + (b.pause ?? windowPause(b.amount, b.by, b.force));
    return { dur, gap: b.next ?? dur };
  },
  guard: (b, c) => fixed(c.level === "off" ? readMs(b.amount) : 180),
  heal: (b, c) => fixed(c.level === "off" ? readMs(b.amount) : 300),
  // One that goes down or off stamps nothing: its plate changes and the turn goes on.
  status: (b, c) => (c.level === "off" ? fixed(readMs(b.delta)) : b.delta <= 0 ? fixed(STAMP.off) : b.ms !== undefined ? fixed(b.ms) : b.pieces !== undefined ? { dur: CROSSES.piece + CROSSES.apart * (b.pieces - 1), gap: STAMP.gap } : { dur: (b.by === undefined ? STAMP.land : CROSSES.stamp) + STAMP.hold + STAMP.drop, gap: b.by === undefined ? STAMP.gap : CROSSES.stamp }),
  arrive: (b, c) => (c.level !== "off" && b.by !== undefined ? ownMove(b.by) : fixed(c.level === "off" ? READ_MS : b.from === "floor" ? GETS_UP_MS : b.out === undefined ? 350 : 350 + DOORWAY.out + ("laid" in b.out ? 0 : DOORWAY.blinks))),
  defeat: (b, c) => (c.level !== "off" && b.by !== undefined ? ownMove(b.by) : fixed(b.how === "down" ? (c.level === "off" ? READ_MS : GOES_DOWN.fall + GOES_DOWN.lies) : c.level === "off" ? 0 : defeatMs(b.how, b.weight))),
  // A pose shows at least half a second, unless its own move is shorter; what it does may start as it comes on.
  pose: (b, c) => {
    if (c.level === "off") return fixed(0);
    const from = b.after ?? 0;
    return b.quick === true ? { dur: from + 140, gap: from } : { dur: from + Math.min(500, b.ms ?? 500), gap: from + 140 };
  },
  // It is off its feet beside whatever comes next.
  trips: () => fixed(0),
  // It eases over beside whatever comes next.
  turned: () => fixed(0),
  // Cards fly overlapping, one every 90 ms; those of a whole hand, twice as close.
  card: (b, c) => (c.level === "off" ? fixed(0) : { dur: b.ms ?? (b.quick === true ? 160 : 200), gap: b.gap ?? (b.quick === true ? 45 : 90) }),
  cut: (b, c) => fixed(c.level === "off" || b.same === true ? 0 : 300),
  hold: (b, c) => fixed(Math.max(0, b.ms) / (b.real === true ? (c.factor ?? 1) : 1)),
  // The game's own drawing moves with what comes next, unless the game holds for it; nothing waits for it at off.
  scenery: (b, c) => fixed(c.level === "off" ? 0 : Math.max(0, b.ms ?? 0)),
  own: (b) => fixed(Math.max(0, b.ms)),
  sound: () => fixed(0),
  pace: () => fixed(0),
  under: () => fixed(0),
  decided: () => fixed(0),
};

/** An attacker's walk home after its last hit, at a level: none at off, where nobody stepped out. */
export function returnMs(level: MotionLevel): number {
  return level === "off" ? 0 : RETURN_MS;
}

export function beatTiming(b: Beat, c: TimingCtx): Timing {
  return (beatTimings[b.beat] as (b: Beat, c: TimingCtx) => Timing)(b, c);
}

/**
 * One that goes down under a blow of the same cue goes over once the blow's pause is out, and what comes next may start
 * as he meets the floor: he is not getting up, so nobody waits to see him lie. Null for any other beat.
 */
function felledIn(b: Beat, beats: readonly Beat[], c: TimingCtx): Timing | null {
  if (b.beat !== "defeat" || b.how !== "down" || c.level === "off") return null;
  const blow = beats.find((x) => x.beat === "hit" && x.who === b.who);
  if (blow?.beat !== "hit") return null;
  const dur = blowPause(blow) + GOES_DOWN.fall;
  return { dur, gap: blow.next ?? dur };
}

/**
 * The beats of one cue start together: the cue lasts as long as its longest beat and holds the next as long as its
 * longest gap, or both only as long as an `under` among them says.
 */
export function cueTiming(beats: readonly Beat[], c: TimingCtx): Timing {
  let dur = 0;
  let gap = 0;
  for (const b of beats) {
    const t = felledIn(b, beats, c) ?? beatTiming(b, c);
    dur = Math.max(dur, t.dur);
    gap = Math.max(gap, t.gap);
  }
  const under = beats.find((b) => b.beat === "under");
  if (under === undefined) return { dur, gap };
  const most = c.level === "off" ? Math.max(APART_MS, under.ms) : under.ms;
  return { dur: Math.min(dur, most), gap: Math.min(gap, most) };
}

/** Replay speed: Fast halves every duration; Instant folds each replay at once. */
export const speedFactor: { readonly [S in Speed]: number } = { normal: 1, fast: 0.5, instant: 0 };

/** A press that ends a hold (game.ts Beat "hold" `press`) goes to this long before it is over, ms at Normal: the step out and the wind-up of the blow after it. */
export const PRESS_LEAD_MS = 300;

/** A skip's first press plays the rest at this many times speed. */
export const SKIP_RATE = 4;

/** A lesson's stage given to the run's first fight, ms at Normal: whoever stands there runs off, and then nobody is there. */
export const CLEARS = { offMs: 300, emptyMs: 200 } as const;
