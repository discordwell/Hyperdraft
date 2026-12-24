// What a scratch does to the one it lands on (blow.ts: to 5; the train lands two hundred of them a run). Nobody lies down
// for it: he loses his footing the way he goes, drops back a hand's breadth along the land and has to make it up again. A
// dog's forelegs go from under it, a man rocks on his heels and his handcar rolls back with him, a machine sinks on its
// springs, a horse shies, a bird falls out of the air, a boat heels.
//
// The next blow finds him where he is: it sends him further back, each time by less and never past `most`, and only once
// they stop does he come up again. So a long train drives him back, and his plate, his sign and the pointer's place for him
// stay where the page has them. No two take it alike: how far, how fast and which way goes by who he is and by how often.

import type { FigureId, StageFigure } from "../../../../packages/shell/src/game.ts";
import { hash01 } from "../../../../packages/shell/src/stage/rig.ts";
import type { Track } from "./falls.ts";
import { valueAt } from "./falls.ts";
import { over } from "./marks.ts";
import { afloat, gaitOf } from "./ride.ts";

const DEG = Math.PI / 180;

export type Stumbler = "dog" | "runner" | "rider" | "man" | "machine" | "boat" | "flier";
/** The dogs, however they run. */
export const DOGS: ReadonlySet<string> = new Set(["enemy/heeler", "enemy/coyote", "enemy/hound"]);

/** How one takes it, by its art and whether it stands on a carriage; null for one that goes nowhere (the house the Town throws). */
export function stumblerOf(art: string, aboard = false): Stumbler | null {
  const gait = gaitOf(art);
  if (gait === null) return null;
  if (afloat(art)) return "boat";
  if (gait === "wheels") return "machine";
  if (gait === "trolley" || aboard) return "man";
  if (gait === "hooves") return "rider";
  if (gait === "air") return "flier";
  return DOGS.has(art) ? "dog" : "runner";
}

/**
 * How it bears itself, ms after the blow on: `nose` radians its front goes up (down: less than 0), `trips` how far its
 * forelegs go from under it as a share of its height (its hind legs: less than 0), `sinks` how much lower it is on its
 * springs or in its knees, `down` how far it goes down as a whole, both shares of its height.
 */
type Bears = { readonly nose?: Track; readonly trips?: Track; readonly sinks?: Track; readonly down?: Track };
/**
 * How far one blow sends it back and how far it is ever sent, shares of its height; how long until it has its feet again and
 * how long it then takes to be back; and the ways it has of taking it, one after another.
 */
type Way = { readonly back: number; readonly most: number; readonly stays: number; readonly regains: number; readonly bears: readonly Bears[] };

const WAYS: Readonly<Record<Stumbler, Way>> = {
  dog: {
    back: 0.17, most: 0.34, stays: 270, regains: 700,
    bears: [
      // Its forelegs fold, its chest goes down on them, and it is up with a bound.
      { trips: [[0, 0.07], [70, 0.2, "out"], [150, 0.19], [290, 0, "in"], [360, -0.05, "out"], [460, 0, "in"]], down: [[0, 0], [250, 0], [350, -0.05, "out"], [470, 0, "in"]] },
      // Its hind legs slip away under it.
      { trips: [[0, -0.06], [80, -0.17, "out"], [170, -0.15], [310, 0, "in"], [400, 0.05, "out"], [500, 0, "in"]] },
      // It is over its own feet: down in front, and the rest comes after.
      { trips: [[0, 0.05], [60, 0.15, "out"], [170, 0.13], [270, -0.08, "out"], [400, 0, "in"]], sinks: [[0, 0.02], [90, 0.07, "out"], [260, 0]] },
    ],
  },
  runner: {
    back: 0.11, most: 0.24, stays: 260, regains: 700,
    bears: [
      { nose: [[0, 3 * DEG], [50, 3.5 * DEG], [150, -9 * DEG, "out"], [220, -8 * DEG], [400, 1.5 * DEG, "out"], [500, 0]], sinks: [[0, 0.02], [150, 0.07, "out"], [330, 0]] },
      { nose: [[0, 4 * DEG], [90, 8 * DEG, "out"], [230, -4 * DEG, "in"], [360, 1 * DEG, "out"], [460, 0]], sinks: [[0, 0.02], [200, 0.055, "out"], [360, 0]] },
    ],
  },
  rider: {
    back: 0.1, most: 0.22, stays: 280, regains: 740,
    bears: [
      // It goes up before and comes down hard.
      { nose: [[0, 3 * DEG], [110, 9 * DEG, "out"], [170, 8.5 * DEG], [290, -2 * DEG, "in"], [390, 0]], down: [[0, 0], [110, -0.03, "out"], [280, 0.015, "in"], [380, 0]] },
      // It throws its head down and starts aside.
      { nose: [[0, -2 * DEG], [90, -6 * DEG, "out"], [220, 4 * DEG], [330, -1 * DEG], [420, 0]], down: [[0, 0], [120, -0.06, "out"], [240, 0.015, "in"], [340, 0]] },
    ],
  },
  man: {
    back: 0.085, most: 0.18, stays: 240, regains: 800,
    bears: [
      // Back on his heels, forward past them, and he stands.
      { nose: [[0, 3 * DEG], [90, 8.5 * DEG, "out"], [140, 8 * DEG], [310, -3.5 * DEG, "even"], [450, 1.2 * DEG], [560, 0]], sinks: [[0, 0.01], [100, 0.03, "out"], [240, 0]] },
      // His knees give, and he straightens up again.
      { nose: [[0, 2 * DEG], [80, 4 * DEG, "out"], [220, -4 * DEG], [400, 1 * DEG], [500, 0]], sinks: [[0, 0.03], [90, 0.085, "out"], [170, 0.075], [330, -0.012, "out"], [420, 0]] },
    ],
  },
  machine: {
    back: 0.075, most: 0.15, stays: 200, regains: 800,
    bears: [
      // Its nose goes up as it is thrown on its hind springs, and it nods itself still.
      { sinks: [[0, 0.02], [55, 0.055, "out"], [155, -0.018, "even"], [255, 0.02, "even"], [350, -0.006], [440, 0]], nose: [[0, 0.9 * DEG], [70, 2.3 * DEG, "out"], [210, -1.3 * DEG], [340, 0.6 * DEG], [450, -0.2 * DEG], [540, 0]] },
      // It goes down on its fore springs.
      { sinks: [[0, 0.025], [65, 0.065, "out"], [180, -0.02, "even"], [290, 0.018, "even"], [400, 0]], nose: [[0, -0.6 * DEG], [80, -1.8 * DEG, "out"], [220, 1.5 * DEG], [360, -0.6 * DEG], [480, 0]] },
    ],
  },
  boat: {
    back: 0.03, most: 0.07, stays: 300, regains: 1300,
    bears: [
      { nose: [[0, 0.4 * DEG], [160, 1.7 * DEG, "out"], [520, -1 * DEG], [900, 0.4 * DEG], [1250, 0]], down: [[0, 0.004], [190, 0.022, "out"], [560, -0.012], [950, 0]] },
      { nose: [[0, -0.3 * DEG], [180, -1.4 * DEG, "out"], [560, 0.9 * DEG], [980, 0]], down: [[0, 0.006], [150, 0.028, "out"], [500, -0.012], [860, 0]] },
    ],
  },
  flier: {
    back: 0.11, most: 0.24, stays: 260, regains: 760,
    bears: [
      { down: [[0, 0.02], [120, 0.15, "out"], [190, 0.15], [470, -0.04, "even"], [620, 0]], nose: [[0, 2 * DEG], [110, 9 * DEG, "out"], [330, -4 * DEG], [520, 0]] },
      { down: [[0, 0.02], [140, 0.11, "out"], [420, -0.05, "even"], [600, 0]], nose: [[0, -3 * DEG], [120, -10 * DEG, "out"], [340, 4 * DEG], [540, 0]] },
    ],
  },
};
/** It is thrown back in so long, ms. */
const THROWN_MS = 75;
/** One who strikes gathers himself first, and is in his place in so long, ms. */
const GATHERS_MS = 140;
/** On a carriage there is so much less room to go back. */
const ABOARD = 0.4;
/** How much of it the least scratch is, and each point of damage more, to 5. */
const HARD = { least: 0.62, each: 0.095 } as const;
/** How much a heavier figure takes of it. */
const HEFT: Readonly<Record<StageFigure["weight"], number>> = { small: 1.1, medium: 1, heavy: 0.95, boss: 0.7 };
/** Two running into each other bend him no further than this much of one. */
const BOTH = 1.35;

/** What it comes to: `back` and `down` in shares of his height, `nose` radians, `sinks` and `trips` as `Bears` has them. */
export type Stumble = { readonly back: number; readonly down: number; readonly nose: number; readonly sinks: number; readonly trips: number };

type Knock = { readonly at: number; readonly hard: number; readonly bears: Bears; /** Its own time: over 1 is slower than another's. */ readonly slow: number };
type Struck = {
  readonly way: Way;
  readonly aboard: boolean;
  knocks: Knock[];
  /** How often it has been struck in this fight. */
  times: number;
  /** Where the last blow found it, and where it sends it, shares of its height. */
  from: number;
  to: number;
  /** Since when it stands no longer as a blow has it, but as a harder one does; and since when it gathers itself to strike. */
  stands: number;
  gathers: number;
};

const smooth = (u: number): number => u * u * (3 - 2 * u);
const REACH = 1400;

/** Who has been scratched, and how he bears it, by the stage's time. */
export class Stumbles {
  private readonly struck = new Map<FigureId, Struck>();

  /** `amount` has got through to `f` at `t`. */
  hit(f: Pick<StageFigure, "id" | "art" | "weight" | "rides">, amount: number, t: number): void {
    const aboard = f.rides !== undefined;
    const kind = stumblerOf(f.art, aboard);
    if (kind === null) return;
    const way = WAYS[kind];
    const was = this.struck.get(f.id);
    const s: Struck = was !== undefined && was.way === way && was.aboard === aboard ? was : { way, aboard, knocks: [], times: 0, from: 0, to: 0, stands: Number.NEGATIVE_INFINITY, gathers: Number.POSITIVE_INFINITY };
    const n = s.times++;
    const by = (salt: number): number => hash01(`${f.id}.${n}`, salt);
    const hard = Math.min(1, HARD.least + HARD.each * (amount - 1)) * HEFT[f.weight];
    s.from = this.backAt(s, t);
    const most = way.most * (aboard ? ABOARD : 1);
    // The further back he is, the less of the next one he gives.
    s.to = s.from + way.back * (aboard ? ABOARD : 1) * hard * (0.82 + 0.36 * by(3)) * Math.max(0, 1 - s.from / most);
    // Two of a kind begin with ways of their own, and nobody takes two running the same way.
    const bears = way.bears[(Math.floor(hash01(f.id, 7) * way.bears.length) + n) % way.bears.length]!;
    s.knocks = [...s.knocks.filter((k) => t - k.at < REACH).slice(-3), { at: t, hard: hard * (0.88 + 0.24 * by(4)), bears, slow: 0.88 + 0.28 * by(5) }];
    s.gathers = Number.POSITIVE_INFINITY;
    this.struck.set(f.id, s);
  }

  /** A harder blow has it at `t`: how that throws it is another's to say, and from where the last one left it. */
  harder(who: FigureId, t: number): void {
    const s = this.struck.get(who);
    if (s !== undefined) s.stands = t;
  }

  /** It strikes, from `t` on. */
  strikes(who: FigureId, t: number): void {
    const s = this.struck.get(who);
    if (s !== undefined) s.gathers = Math.min(s.gathers, t);
  }

  /** When the last scratch landed on it, on the stage's time; null for none. */
  last(who: FigureId): number | null {
    return this.struck.get(who)?.knocks.at(-1)?.at ?? null;
  }

  /** How it bears itself at `t`; null for one that stands or runs as ever. */
  at(who: FigureId, t: number): Stumble | null {
    const s = this.struck.get(who);
    const last = s?.knocks.at(-1);
    if (s === undefined || last === undefined) return null;
    const left = 1 - smooth(over(t, s.gathers, GATHERS_MS));
    if (left === 0 || t - last.at > Math.max(REACH, s.way.stays + s.way.regains) * last.slow) return null;
    const sum = (of: keyof Bears): number => {
      let all = 0, one = 0;
      for (const k of s.knocks) {
        if (k.at <= s.stands || t < k.at) continue;
        const v = k.hard * valueAt(k.bears[of], (t - k.at) / k.slow);
        all += v;
        one = Math.max(one, Math.abs(v));
      }
      return left * Math.max(-BOTH * one, Math.min(BOTH * one, all));
    };
    return { back: left * this.backAt(s, t), down: sum("down"), nose: sum("nose"), sinks: sum("sinks"), trips: sum("trips") };
  }

  clear(): void {
    this.struck.clear();
  }

  /** How far back it is at `t`: thrown, on its way up again, or there. */
  private backAt(s: Struck, t: number): number {
    const last = s.knocks.at(-1);
    if (last === undefined) return 0;
    const u = t - last.at;
    if (u < THROWN_MS) return s.from + (s.to - s.from) * (1 - (1 - Math.max(0, u) / THROWN_MS) ** 2);
    return s.to * (1 - smooth(over(u, s.way.stays * last.slow, s.way.regains * last.slow)));
  }
}

/**
 * The steps of one that runs, beside the ground's: it misses one as it is struck, and is quicker by it until it has made
 * its way up again.
 */
const STEPS = { missed: 130, slow: 0.15, quick: 1.55, made: 520 } as const;
export class Steps {
  private readonly own = new Map<FigureId, number>();
  private was = Number.NaN;

  /** `stride`: the clock every foe's legs go by (travel.ts); `since`: how long ago each was struck, ms, null for not. */
  frame(stride: number, who: Iterable<readonly [FigureId, since: number]>): void {
    const goes = Number.isNaN(this.was) ? 0 : Math.max(0, stride - this.was);
    this.was = stride;
    if (goes === 0) return;
    for (const [id, u] of who) {
      const rate = u < 0 || u >= STEPS.missed + STEPS.made ? 1 : u < STEPS.missed ? STEPS.slow : STEPS.quick;
      if (rate !== 1) this.own.set(id, this.of(id) + (rate - 1) * goes);
    }
  }

  /** It comes down on its feet `by` ms of the stride further on. */
  skips(who: FigureId, by: number): void {
    this.own.set(who, this.of(who) + by);
  }

  /** How far its own steps are before the others', in ms of the stride. */
  of(who: FigureId): number {
    return this.own.get(who) ?? 0;
  }

  clear(): void {
    this.own.clear();
  }
}
