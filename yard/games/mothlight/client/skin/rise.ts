// How an act's keeper comes. The water lies dark, a bell sounds, and it rises out of the sea with its name, each in its
// own manner; what a keeper leaves behind, and comes back as, rises too. The times are the replay's (beats.tsx).

import type { FigureId } from "../../../../packages/shell/src/game.ts";

/**
 * In ms of the replay: how long the water lies dark, a little of it under the chart as that goes; how long one takes to
 * come up; how long until the cards are dealt, its name standing large from `named` on; and the same for one that comes
 * in the middle of a fight.
 */
export const COMES = { dark: 900, up: 900, named: 340, all: 1540, again: 1200, after: 260 } as const;

/** Where a body is on its way up: how far under it still is (1 all of it, below 0 clear of its place), how far aside in heights of its own, and how it leans. */
export type Risen = { readonly under: number; readonly aside: number; readonly turn: number };
const UP: Risen = { under: 0, aside: 0, turn: 0 };

const { sin, cos, PI, exp, min, max } = Math;
const clamp = (v: number): number => min(1, max(0, v));
const soft = (u: number): number => { const v = clamp(u); return v * v * (3 - 2 * v); };
const out = (u: number): number => 1 - (1 - clamp(u)) ** 3;
/** Swings about nothing, `n` times over a way up, from `from` on, and dies away. */
const sways = (u: number, n: number, from = 0): number => (u < from ? 0 : sin((u - from) * n * 2 * PI) * exp(-3 * (u - from)));
/** Up in `n` heaves, each at once and then held. */
const heaves = (u: number, n: number): number => { const v = clamp(u) * n, k = min(n - 1, Math.floor(v)); return (k + out((v - k) * 1.7)) / n; };

/** Under, less and less from the first moment on: so that whoever comes is out of the water before its name is said. */
const steady = (u: number): number => 1 - sin((clamp(u) * PI) / 2);

type Way = (u: number) => Partial<Risen>;
const straight: Way = (u) => ({ under: steady(u) });

/** By its art, `u` being the share of the time it has. A way may go on settling past 1. */
const WAYS: Readonly<Record<string, Way>> = {
  // A buoy let go of: out of the water at once, and it bobs.
  moth_1_boss: (u) => ({ under: u < 0.4 ? 1 - 1.2 * out(u / 0.4) : -0.2 * cos((u - 0.4) * 9) * exp(-3.2 * (u - 0.4)), turn: 0.3 * sways(u, 1.6, 0.18) }),
  moth_1_master: straight,
  // Nose first, from under Pip's own water.
  moth_1_catfish: (u) => ({ under: 1 - out(u), aside: 0.3 * (1 - soft(u)), turn: -0.55 * (1 - soft((u - 0.25) / 0.75)) }),
  moth_2_boss: (u) => ({ under: 1 - out(u), turn: 0.2 * sways(u, 1.3) }),
  moth_2_bell: (u) => ({ under: steady(u), turn: 0.3 * sways(u, 1.1) }),
  // A rank of pipes at a time.
  moth_2_organ: (u) => ({ under: 1 - heaves(u, 4) }),
  moth_2_organist: (u) => ({ under: 1 - out(u), turn: 0.32 * (1 - soft((u - 0.4) / 0.6)) }),
  moth_2_pipe: (u) => ({ under: 1 - out(u * 1.3), turn: 0.24 * sways(u, 2.4) }),
  moth_2_ebb: (u) => ({ under: steady(u), turn: 0.14 * (1 - soft(u)) }),
  moth_2_flow: (u) => ({ under: steady(u), turn: -0.14 * (1 - soft(u)) }),
  moth_2_abbot: straight,
  // As a moon comes up: aslant, and it does not slow until it is there.
  moth_3_boss: (u) => ({ under: steady(u), aside: 0.45 * (1 - soft(u)) }),
  moth_3_ring: (u) => ({ under: steady(u), aside: -0.45 * (1 - soft(u)) }),
  moth_3_total: straight,
  moth_3_last: straight,
  // The lamp first, then the tower after it, a storey at a time and never straight.
  moth_3_light: (u) => ({ under: 1 - heaves(u, 3), turn: 0.13 * sways(u, 1.5) }),
  moth_3_keeper: (u) => ({ under: 1 - heaves(u, 2), aside: 0.12 * sways(u, 2), turn: 0.2 * sways(u, 2) }),
  moth_3_lit: (u) => ({ under: u < 0.55 ? 1 - 1.12 * out(u / 0.55) : -0.12 * (1 - soft((u - 0.55) / 0.45)) }),
  // The back first, and then the head comes round and it lies down in its own wave.
  moth_3_whale: (u) => ({ under: u < 0.7 ? 1 - 1.12 * soft(u / 0.7) : -0.12 * cos((u - 0.7) * 6) * exp(-3 * (u - 0.7)), aside: 0.12 * (1 - soft(u)), turn: 0.24 * (1 - soft((u - 0.3) / 0.7)) }),
};

/** From this share of its time on nothing of its way up is left to see. */
const SETTLED = 2.2;

const idOf = (art: string): string => art.replace(/^enemy\//, "");
/** Whether it comes up out of the water: inside the Whale there is none. */
export const fromTheSea = (art: string): boolean => idOf(art) in WAYS;
/** Where it is `ms` after it began to come up; null once it stands as it always will. */
export function risen(art: string, ms: number): Risen | null {
  const way = WAYS[idOf(art)], u = ms / COMES.up;
  return way === undefined || u >= SETTLED ? null : { ...UP, ...way(max(0, u)) };
}
/** When its plate may come, in ms from when it began to come up: its name has had its time, and gone small. */
const PLATED = COMES.again + 160;
/** How dark it is as one comes: all but Pip's lantern. */
const DARK = 0.88;

/** Who is on the way up, and since when, in ms of the stage. */
export function makeRises() {
  const up = new Map<FigureId, number>();
  let dark: number | null = null, light = Infinity;
  return {
    /** The water goes dark at `t`. */
    awaits(t: number) { dark = t; light = Infinity; },
    /** `who` begins to come up at `t`, and the light comes back with it. */
    rises(who: FigureId, t: number) { up.set(who, t); light = min(light, t); },
    /** The stage's clock began again, `by` ms from where it was. */
    moved(by: number) {
      if (dark !== null) dark += by;
      light += by;
      for (const [who, t] of up) up.set(who, t + by);
    },
    /** Everyone stands, and it is as light as it ever is. */
    done() { up.clear(); dark = null; light = Infinity; },
    /** The replay is over: nobody more is waited for. */
    settle() { if (light === Infinity) dark = null; },
    at(t: number, who: FigureId, art: string): Risen | null {
      const from = up.get(who);
      return from === undefined ? null : risen(art, t - from);
    },
    dark: (t: number): number => (dark === null || t < dark ? 0 : DARK * (1 - soft((t - light - 0.35 * COMES.up) / COMES.up))),
    /** Whether it is up and its name is small: its plate, which lies where that stood large, waits until then. */
    there: (t: number, who: FigureId): boolean => t - (up.get(who) ?? -Infinity) >= PLATED,
    moving: (t: number): boolean => (dark !== null && t < light + 1.35 * COMES.up) || [...up.values()].some((from) => t - from < SETTLED * COMES.up),
  };
}
