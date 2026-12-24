// What a scratch does to the one it lands on (blow.ts: to 5; the train lands two hundred of them a run). Nobody lies down
// for it: he loses his footing the way he goes, drops back a hand's breadth along the land and has to make it up again. A
// dog's forelegs go from under it, a man rocks on his heels and his handcar rolls back with him, a machine sinks on its
// springs, a horse shies, a bird falls out of the air, a boat heels. All of them run her way, so whoever loses his pace
// drops back to the right as the land does, whichever side of her he is on.
//
// The next blow finds him where he is: it sends him further back, each time by less and never past `most`, and only once
// they stop does he come up again. So a long train drives him back, and his plate, his sign and the pointer's place for him
// stay where the page has them. No two take it alike: how far, how fast and which way goes by who he is and by how often.

import type { FigureId, StageFigure } from "../../../../packages/shell/src/game.ts";
import { hash01 } from "../../../../packages/shell/src/stage/rig.ts";
import { aspectOf } from "../art.tsx";
import { wheelsOf } from "../reach.ts";
import { DRAW } from "../skin.tsx";
import type { Track } from "./falls.ts";
import { valueAt } from "./falls.ts";
import type { Marks, Point } from "./marks.ts";
import { out, over } from "./marks.ts";
import { TROLLEY_DECK, afloat, gaitOf, onRails } from "./ride.ts";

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
 * How far one blow sends it back and how far it is ever sent, shares of its height; how long it is on its way there, how
 * long until it has its feet again, and how long it then takes to be back; and the ways it has of taking it, one after
 * another.
 */
type Way = { readonly back: number; readonly most: number; readonly drops: number; readonly stays: number; readonly regains: number; readonly bears: readonly Bears[] };

const WAYS: Readonly<Record<Stumbler, Way>> = {
  dog: {
    back: 0.19, most: 0.36, drops: 90, stays: 290, regains: 700,
    bears: [
      // Its forelegs fold, its chest goes down on them, and it is up with a bound.
      { trips: [[0, 0.1], [70, 0.28, "out"], [170, 0.26], [310, 0, "in"], [380, -0.06, "out"], [480, 0, "in"]], down: [[0, 0], [270, 0], [370, -0.07, "out"], [490, 0, "in"]] },
      // Its hind legs slip away under it.
      { trips: [[0, -0.09], [80, -0.24, "out"], [180, -0.21], [320, 0, "in"], [410, 0.07, "out"], [510, 0, "in"]] },
      // It is over its own feet: down in front, and the rest comes after.
      { trips: [[0, 0.07], [60, 0.2, "out"], [180, 0.18], [290, -0.13, "out"], [430, 0, "in"]], sinks: [[0, 0.02], [90, 0.08, "out"], [270, 0]] },
    ],
  },
  runner: {
    back: 0.13, most: 0.26, drops: 90, stays: 270, regains: 700,
    bears: [
      // It catches him in the back of the knee, and he pitches forward over it.
      { nose: [[0, 4 * DEG], [50, 5 * DEG], [160, -14 * DEG, "out"], [230, -13 * DEG], [410, 2.5 * DEG, "out"], [520, 0]], sinks: [[0, 0.02], [160, 0.1, "out"], [340, 0]] },
      // He is stood up straight, and has to find his legs.
      { nose: [[0, 7 * DEG], [100, 13 * DEG, "out"], [240, -6 * DEG, "in"], [370, 2 * DEG, "out"], [480, 0]], sinks: [[0, 0.02], [210, 0.075, "out"], [370, 0]] },
    ],
  },
  rider: {
    back: 0.13, most: 0.25, drops: 110, stays: 290, regains: 740,
    bears: [
      // It goes up before and comes down hard.
      { nose: [[0, 5 * DEG], [120, 15 * DEG, "out"], [185, 14 * DEG], [310, -3 * DEG, "in"], [410, 0]], down: [[0, 0], [120, -0.03, "out"], [300, 0.02, "in"], [400, 0]] },
      // It throws its head down and starts aside.
      { nose: [[0, -4 * DEG], [90, -10 * DEG, "out"], [220, 6 * DEG], [340, -1.5 * DEG], [440, 0]], down: [[0, 0], [120, -0.07, "out"], [250, 0.02, "in"], [350, 0]] },
    ],
  },
  man: {
    back: 0.15, most: 0.26, drops: 130, stays: 250, regains: 800,
    bears: [
      // Back on his heels, forward past them, and he stands.
      { nose: [[0, 6 * DEG], [90, 15 * DEG, "out"], [150, 14 * DEG], [330, -6 * DEG, "even"], [470, 2 * DEG], [580, 0]], sinks: [[0, 0.01], [100, 0.04, "out"], [250, 0]] },
      // His knees give, and he straightens up again.
      { nose: [[0, 4 * DEG], [80, 7 * DEG, "out"], [230, -7 * DEG], [410, 1.8 * DEG], [520, 0]], sinks: [[0, 0.05], [90, 0.13, "out"], [180, 0.115], [340, -0.02, "out"], [430, 0]] },
    ],
  },
  machine: {
    back: 0.11, most: 0.2, drops: 170, stays: 260, regains: 800,
    bears: [
      // Its nose goes up as it is thrown on its hind springs, and it nods itself still.
      { sinks: [[0, 0.035], [55, 0.085, "out"], [165, -0.028, "even"], [270, 0.03, "even"], [370, -0.01], [460, 0]], nose: [[0, 1.5 * DEG], [75, 3.5 * DEG, "out"], [220, -2 * DEG], [360, 1 * DEG], [480, -0.35 * DEG], [580, 0]] },
      // It goes down on its fore springs.
      { sinks: [[0, 0.04], [65, 0.1, "out"], [185, -0.03, "even"], [300, 0.028, "even"], [420, 0]], nose: [[0, -1 * DEG], [80, -2.7 * DEG, "out"], [230, 2.4 * DEG], [370, -1 * DEG], [500, 0]] },
    ],
  },
  boat: {
    back: 0.04, most: 0.08, drops: 260, stays: 340, regains: 1300,
    bears: [
      { nose: [[0, 0.7 * DEG], [160, 2.6 * DEG, "out"], [520, -1.5 * DEG], [900, 0.6 * DEG], [1250, 0]], down: [[0, 0.006], [190, 0.03, "out"], [560, -0.016], [950, 0]] },
      { nose: [[0, -0.5 * DEG], [180, -2.1 * DEG, "out"], [560, 1.4 * DEG], [980, 0]], down: [[0, 0.008], [150, 0.036, "out"], [500, -0.016], [860, 0]] },
    ],
  },
  flier: {
    back: 0.14, most: 0.26, drops: 110, stays: 270, regains: 760,
    bears: [
      { down: [[0, 0.03], [120, 0.18, "out"], [190, 0.18], [470, -0.05, "even"], [620, 0]], nose: [[0, 4 * DEG], [110, 14 * DEG, "out"], [330, -6 * DEG], [520, 0]] },
      { down: [[0, 0.03], [140, 0.14, "out"], [420, -0.06, "even"], [600, 0]], nose: [[0, -5 * DEG], [120, -14 * DEG, "out"], [340, 6 * DEG], [540, 0]] },
    ],
  },
};
/** One who strikes gathers himself first, and is in his place in so long, ms. */
const GATHERS_MS = 140;
/** On a carriage there is so much less room to go back. */
const ABOARD = 0.4;
/** How much of it the least scratch is, and each point of damage more, to 5. */
const HARD = { least: 0.76, each: 0.06 } as const;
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
    if (u < s.way.drops) return s.from + (s.to - s.from) * (1 - (1 - Math.max(0, u) / s.way.drops) ** 2);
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

/**
 * What it throws up where it loses its footing, left behind with the land: dust under feet, sparks under wheels that slide
 * on a rail, spray at a bow. `at`: where its foot is drawn; `gone`: px the land there has gone by. One in the air throws up
 * nothing, and nor does one on a carriage.
 */
export function throwsUp(marks: Marks, t: number, f: Pick<StageFigure, "id" | "art" | "faces" | "height" | "rides">, at: () => Point | null, gone: () => number, k: number): void {
  const kind = stumblerOf(f.art, f.rides !== undefined);
  const from = at();
  if (from === null || kind === null || kind === "flier" || f.rides !== undefined) return;
  if (onRails(f.art)) {
    const { behind, before } = kind === "man" ? { behind: 0.16, before: 0.16 } : wheelsOf(f.art);
    // A man's feet are on his deck, and its wheels are under that.
    const low = kind === "man" ? TROLLEY_DECK : 0;
    const on = (): Point => { const p = at() ?? from; return { x: p.x, y: p.y + low }; };
    return slides(marks, t, on, (f.faces === "left" ? [-before, behind] : [-behind, before]).map((x) => x * f.height), f.height, k);
  }
  // Of the ground: pale on it, no brighter than what a runner's feet leave.
  const ink = kind === "boat" ? DRAW.white : DRAW.hide;
  const was = gone(), n = Math.floor(3 * hash01(f.id, t));
  // Where that is, from the middle of its foot: at the bow, under the forefeet, under the one foot he runs on.
  const [ms, wide, large] = kind === "boat" ? [460, 0.4 * aspectOf(f.art), 1.9] : [330, kind === "rider" || kind === "dog" ? 0.3 : 0.12, 1];
  marks.add(t, t + ms, (pen, now) => {
    const u = over(now, t, ms), x = from.x - wide * f.height + gone() - was;
    for (const [i, [far, up, r]] of ([[-0.03, 0.02, 1], [0.1, 0.055, 0.72], [0.22, 0.02, 0.5]] as const).entries()) {
      const v = over(u, 0.09 * ((i + n) % 3), 0.82);
      if (v <= 0 || v >= 1) continue;
      const size = 15 * large * k * r * (0.45 + 0.75 * out(v)) * (1 - v ** 3);
      pen.at(x + far * f.height * (0.6 + v), from.y - (up + 0.07 * out(v)) * f.height).puff([[0, 0, size], [-size * 0.8, size * 0.25, size * 0.62], [size * 0.85, size * 0.2, size * 0.68]], ink, 2 * k);
    }
  });
}

/** Sparks off the wheels of one that slides, `wheels` px to the right of its middle: they go off low over the rail with the land, behind its drawing. */
function slides(marks: Marks, t: number, at: () => Point, wheels: readonly number[], height: number, k: number): void {
  const ms = 210;
  marks.add(t, t + ms, (pen, now) => {
    const u = over(now, t, ms), beat = Math.floor((now - t) / 40), { x, y } = at();
    for (const [i, wheel] of wheels.entries())
      for (let j = 0; j < 3; j++) {
        const long = height * (0.085 + 0.04 * ((beat + i + 2 * j) % 3)) * (1 - 0.7 * u), thick = 2.6 * k + 0.8;
        pen.at(x + wheel, y - 2 * k, -(0.05 + 0.2 * j + 0.07 * (beat % 2))).poly([5 * k, -thick, long + 5 * k, 0, 5 * k, thick], j === 1 ? DRAW.white : DRAW.lamp, 1.8 * k);
      }
  });
}
