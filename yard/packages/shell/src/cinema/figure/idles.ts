// What one does as he only stands there, once in a while: a row for each, of what it adds to how he stands (blows.ts `Sinks`)
// and when. Never two of a kind at once, and never on into a blow or a stride of his. With motion off nobody does any of it.
// And what he makes of how the fight stands (`MANNERS`), where the page says it of him.

import * as THREE from "three";
import type { Sinks } from "./blows.ts";
import type { Copying, Does } from "./copies.ts";

type Idle = {
  readonly adds: Sinks;
  /** The face he makes meanwhile (features.ts), by its name in his file. */
  readonly face?: string;
  /** How long it takes him, s; so long he is on his way into it, and as long out of it; and how long after one of them another does it, at least, and at most. */
  readonly long: number;
  readonly in: number;
  readonly every: readonly [number, number];
};
export const IDLES = {
  /** Down at what he has held out all day, his arm sinking under it, and up again, and the arm with it. */
  glances: { adds: { head: { faces: -10, down: 26 }, trunk: { bent: 4 }, other: { at: -17, out: -0.12 } }, long: 2.7, in: 0.7, every: [6, 11] },
  /** Over his shoulder at who looks on, his brow up: is it still hanging there, and is it hot. */
  minds: { adds: { head: { faces: 44, down: -5 }, trunk: { bent: 3, turned: 6 }, hips: { faces: 4 } }, face: "worry", long: 1.9, in: 0.3, every: [6, 11] },
  /** At his floor before her feet, to see what she has done to it. */
  sees: { adds: { head: { faces: 8, down: 9 } }, face: "mind", long: 1.9, in: 0.3, every: [4.5, 8] },
  /** What he bears held up before him, and at her through it. */
  frames: { adds: { hips: { ahead: 0.02, faces: -6 }, trunk: { bent: 9, turned: -8 }, head: { faces: -8, down: 3 }, other: { out: 0.08 }, bears: { ahead: 0.13, up: 0.07, tips: 5 } }, long: 2.8, in: 0.6, every: [6, 11] },
  /** The hand he points with to his temple, and what he thinks of all this with it; and out at her again. */
  wipes: { adds: { trunk: { bent: 4, turned: -4 }, head: { faces: -4, down: 14 }, other: { at: 62, out: -0.62 } }, face: "worry", long: 2.4, in: 0.45, every: [5, 9] },
} as const satisfies Readonly<Record<string, Idle>>;
export type IdlesBy = keyof typeof IDLES;

/**
 * What a kind has among them: a clock (`now`, s; each of them breathes by his own), which of them did it last, when it may
 * be done again, and who stands free for it since then.
 */
export type Turns = { now: number; by: number; next: number; since: number | null; readonly free: Set<number> };
export const TURNS = (): Turns => ({ now: 0, by: -1, next: 0, since: null, free: new Set() });
/** Whose turn it is: the next of them after the last, and from the first again where nobody is behind him. */
const after = (turns: Turns): number => {
  const all = [...turns.free].sort((a, b) => a - b);
  return all.find((n) => n > turns.by) ?? all[0]!;
};

/** Out of it so fast where something else is to be done, s. */
const DROPS = 0.16;
/** So long one whose turn it is may take to be asked again, s. */
const LEAVES = 3;
const soft = (x: number): number => THREE.MathUtils.smoothstep(x, 0, 1);

/** `n`: which of his kind he is; `own`: his own share of a round. Asked at each picture, by a clock that stands still at 0 where nothing is to move. */
export function idler(turns: Turns, n: number, own: number, by: IdlesBy) {
  const idle: Idle = IDLES[by], [least, most] = idle.every;
  /** `ahead`: how far his kind's clock is ahead of his own, null until he has been asked by a clock that runs. */
  let was = 0, ahead: number | null = null, from: number | null = null, much = 0;
  return (time: number, does: Does): Copying | null => {
    const dt = time - was, free = does === "stands";
    was = time;
    if (time === 0) {
      ahead = from = null;
      much = 0;
      turns.free.delete(n);
      return null;
    }
    // He has only just come, or his clock began anew: nobody does it at once.
    if (ahead === null || dt < 0) {
      ahead = turns.now - time;
      turns.next = Math.max(turns.next, turns.now + least);
    }
    const now = time + ahead;
    turns.now = Math.max(turns.now, now);
    if (!free || from !== null || now < turns.next) {
      turns.free.delete(n);
      if (turns.free.size === 0) turns.since = null;
    } else {
      // Everybody is asked before one of them is let.
      turns.free.add(n);
      turns.since ??= now;
      // Whose turn it was has left the stage: they are all asked anew.
      if (now > turns.since + LEAVES) {
        turns.free.clear();
        turns.free.add(n);
        turns.since = now;
      }
      if (now > turns.since && after(turns) === n) {
        from = time;
        turns.free.clear();
        Object.assign(turns, { by: n, since: null, next: now + idle.long + THREE.MathUtils.lerp(least, most, (own * 7 + now) % 1) });
      }
    }
    if (from === null && much === 0) return null;
    const u = from === null ? idle.long : time - from, wants = soft(Math.min(u, idle.long - u) / idle.in);
    much = free ? wants : Math.max(0, much - Math.max(0, dt) / DROPS);
    if (!free || u >= idle.long) from = null;
    return much === 0 ? null : { adds: [[idle.adds, much]], lift: 0, other: null, on: soft(Math.min(1, 4 * much)), ...(idle.face === undefined ? {} : { face: idle.face }) };
  };
}

/**
 * What one shows of what he thinks, a row for each word the page has for it (game.ts `StageFigure.mood`): what it adds to how
 * he stands, whatever he stands ready for, and his face. `long`: he does it once as that comes to be so, for so long, s; without
 * it he stands so for as long as it is so.
 */
type Manner = { readonly adds: Sinks; readonly face: string; readonly in: number; readonly long?: number };
export const MANNERS = {
  /** Back from it, his nose up: he may have to say something good of this. */
  weighs: { adds: { hips: { ahead: -0.02 }, trunk: { bent: -14, turned: -6 }, head: { down: -6 } }, face: "sour", in: 0.45 },
  /** His face away from it, his eyes shut. */
  enough: { adds: { trunk: { bent: -5, turned: -9 }, head: { faces: 90, down: -7 } }, face: "blink", in: 0.35, long: 2.4 },
  /** A nod to it, against all he stands for. */
  praises: { adds: { hips: { down: 0.02 }, trunk: { bent: 10 }, head: { faces: 12, down: 14 } }, face: "pleased", in: 0.4, long: 3.2 },
} as const satisfies Readonly<Record<string, Manner>>;
export type Manners = keyof typeof MANNERS;
/** One who is not free when it comes to be so does it as soon as he is, but no later than this, s. */
const WAITS = 4;
/** Asked at each picture, as `idler` is. */
export function manners(): (time: number, mood: Readonly<Record<string, number>> | undefined, does: Does) => Copying | null {
  const all = Object.entries(MANNERS).map(([name, row]) => ({ name, row: row as Manner, much: 0, had: null as number | null, came: null as number | null, from: null as number | null }));
  let was = 0;
  return (time, mood, does) => {
    const dt = Math.max(0, time - was), stopped = time === 0 || time < was, free = does === "stands";
    was = time;
    for (const it of all) {
      const has = mood?.[it.name] ?? 0, { long, in: into } = it.row;
      let wants = has > 0 ? 1 : 0;
      if (long !== undefined) {
        if (stopped) it.came = it.from = null;
        else if (it.had === 0 && has > 0) it.came = time;
        if (it.came !== null && (time > it.came + WAITS || free)) {
          it.from = free ? time : null;
          it.came = null;
        }
        wants = it.from !== null && time < it.from + long - into ? 1 : 0;
      }
      it.had = has;
      it.much = stopped ? wants : THREE.MathUtils.clamp(it.much + (free && wants > 0 ? dt / into : -dt / (free ? into : DROPS)), 0, 1);
      if (!free) it.from = null;
    }
    const most = all.reduce((a, b) => (b.much > a.much ? b : a));
    return most.much === 0 ? null : { adds: all.flatMap((it) => (it.much > 0 ? [[it.row.adds, soft(it.much)] as const] : [])), lift: 0, other: null, on: soft(Math.min(1, 4 * most.much)), face: most.row.face };
  };
}
