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
import { out, over, scrap } from "./marks.ts";
import type { Stumbler } from "./ride.ts";
import { CLANKS_MS, onRails, stumblerOf } from "./ride.ts";

const DEG = Math.PI / 180;

/**
 * How it bears itself, ms after the blow on: `nose` radians its front goes up (down: less than 0), `trips` how far its
 * forelegs go from under it as a share of its height (its hind legs: less than 0), `sinks` how much lower it is on its
 * springs or in its knees, `down` how far it goes down as a whole, both shares of its height.
 */
type Bears = { readonly nose?: Track; readonly trips?: Track; readonly sinks?: Track; readonly down?: Track; /** It slips on its hind foot, as it pushes off, and not on the one it lands on. */ readonly hind?: true };
/**
 * How far one blow sends it back and how far it is ever sent, shares of its height; how long it is on its way there, how
 * long until it has its feet again, and how long it then takes to be back; and the ways it has of taking it, one after
 * another. `under`: which of them is its way down, under what comes from over it. One struck beside another of his gait
 * takes the next way, so there are three wherever three of a kind stand side by side.
 */
type Way = { readonly back: number; readonly most: number; readonly drops: number; readonly stays: number; readonly regains: number; readonly under: number; readonly bears: readonly Bears[] };

const WAYS: Readonly<Record<Stumbler, Way>> = {
  dog: {
    back: 0.19, most: 0.36, drops: 90, stays: 290, regains: 700, under: 0,
    bears: [
      // Its forelegs fold, its chest goes down on them, and it is up with a bound.
      { trips: [[0, 0.1], [70, 0.28, "out"], [170, 0.26], [310, 0, "in"], [380, -0.06, "out"], [480, 0, "in"]], down: [[0, 0], [270, 0], [370, -0.07, "out"], [490, 0, "in"]] },
      // Its hind legs slip away under it as it pushes off.
      { hind: true, trips: [[0, -0.09], [80, -0.24, "out"], [180, -0.21], [320, 0, "in"], [410, 0.07, "out"], [510, 0, "in"]] },
      // It is over its own feet: down in front, and the rest comes after.
      { trips: [[0, 0.07], [60, 0.2, "out"], [180, 0.18], [290, -0.13, "out"], [430, 0, "in"]], sinks: [[0, 0.02], [90, 0.08, "out"], [270, 0]] },
    ],
  },
  runner: {
    back: 0.13, most: 0.26, drops: 90, stays: 270, regains: 700, under: 0,
    bears: [
      // It catches him in the back of the knee, and he pitches forward over it.
      { nose: [[0, 4 * DEG], [50, 5 * DEG], [160, -14 * DEG, "out"], [230, -13 * DEG], [410, 2.5 * DEG, "out"], [520, 0]], sinks: [[0, 0.02], [160, 0.1, "out"], [340, 0]] },
      // He is stood up straight, and has to find his legs.
      { nose: [[0, 7 * DEG], [100, 13 * DEG, "out"], [240, -6 * DEG, "in"], [370, 2 * DEG, "out"], [480, 0]], sinks: [[0, 0.02], [210, 0.075, "out"], [370, 0]] },
      // It takes one foot from him, and he hops till he has it down again.
      { nose: [[0, -3 * DEG], [90, -8 * DEG, "out"], [210, 5 * DEG], [350, -1.5 * DEG], [450, 0]], down: [[0, 0], [90, -0.06, "out"], [190, 0.02, "in"], [270, -0.025, "out"], [350, 0, "in"]] },
    ],
  },
  rider: {
    back: 0.13, most: 0.25, drops: 110, stays: 290, regains: 740, under: 1,
    bears: [
      // It goes up before and comes down hard.
      { nose: [[0, 5 * DEG], [120, 15 * DEG, "out"], [185, 14 * DEG], [310, -3 * DEG, "in"], [410, 0]], down: [[0, 0], [120, -0.03, "out"], [300, 0.02, "in"], [400, 0]] },
      // It throws its head down and starts aside.
      { nose: [[0, -4 * DEG], [90, -10 * DEG, "out"], [220, 6 * DEG], [340, -1.5 * DEG], [440, 0]], down: [[0, 0], [120, -0.07, "out"], [250, 0.02, "in"], [350, 0]] },
      // It shies: a short hop with all four feet, and on.
      { nose: [[0, 1 * DEG], [75, 4 * DEG, "out"], [190, -2 * DEG], [330, 0]], down: [[0, 0], [75, -0.06, "out"], [170, 0.012, "in"], [240, -0.02], [310, 0]] },
    ],
  },
  man: {
    back: 0.15, most: 0.26, drops: 130, stays: 250, regains: 800, under: 1,
    bears: [
      // Back on his heels, forward past them, and he stands.
      { nose: [[0, 6 * DEG], [90, 15 * DEG, "out"], [150, 14 * DEG], [330, -6 * DEG, "even"], [470, 2 * DEG], [580, 0]], sinks: [[0, 0.01], [100, 0.04, "out"], [250, 0]] },
      // His knees give, and he straightens up again.
      { nose: [[0, 4 * DEG], [80, 7 * DEG, "out"], [230, -7 * DEG], [410, 1.8 * DEG], [520, 0]], sinks: [[0, 0.05], [90, 0.13, "out"], [180, 0.115], [340, -0.02, "out"], [430, 0]] },
      // He is stopped short, and goes forward over his toes.
      { nose: [[0, 4.2 * DEG], [60, 3 * DEG], [175, -10 * DEG, "out"], [260, -9 * DEG], [430, 1.4 * DEG], [540, 0]] },
    ],
  },
  // Three posts on a sleeper: stiff, it only rocks on the sleeper's ends.
  post: {
    back: 0.15, most: 0.26, drops: 130, stays: 250, regains: 800, under: 1,
    bears: [
      { nose: [[0, 0.3 * DEG], [150, 2 * DEG, "out"], [330, -0.8 * DEG], [500, 0]] },
      { nose: [[0, -0.3 * DEG], [150, -2 * DEG, "out"], [330, 0.8 * DEG], [500, 0]] },
    ],
  },
  machine: {
    back: 0.11, most: 0.2, drops: 170, stays: 260, regains: 800, under: 1,
    bears: [
      // Its nose goes up as it is thrown on its hind springs, and it nods itself still.
      { sinks: [[0, 0.035], [55, 0.085, "out"], [165, -0.028, "even"], [270, 0.03, "even"], [370, -0.01], [460, 0]], nose: [[0, 1.5 * DEG], [75, 3.5 * DEG, "out"], [220, -2 * DEG], [360, 1 * DEG], [480, -0.35 * DEG], [580, 0]] },
      // It goes down on its fore springs.
      { sinks: [[0, 0.04], [65, 0.1, "out"], [185, -0.03, "even"], [300, 0.028, "even"], [420, 0]], nose: [[0, -1 * DEG], [80, -2.7 * DEG, "out"], [230, 2.4 * DEG], [370, -1 * DEG], [500, 0]] },
    ],
  },
  boat: {
    back: 0.04, most: 0.08, drops: 260, stays: 340, regains: 1300, under: 1,
    bears: [
      { nose: [[0, 0.7 * DEG], [160, 2.6 * DEG, "out"], [520, -1.5 * DEG], [900, 0.6 * DEG], [1250, 0]], down: [[0, 0.006], [190, 0.03, "out"], [560, -0.016], [950, 0]] },
      { nose: [[0, -0.5 * DEG], [180, -2.1 * DEG, "out"], [560, 1.4 * DEG], [980, 0]], down: [[0, 0.008], [150, 0.036, "out"], [500, -0.016], [860, 0]] },
    ],
  },
  flier: {
    back: 0.14, most: 0.26, drops: 110, stays: 270, regains: 760, under: 1,
    bears: [
      { down: [[0, 0.03], [120, 0.18, "out"], [190, 0.18], [470, -0.05, "even"], [620, 0]], nose: [[0, 4 * DEG], [110, 14 * DEG, "out"], [330, -6 * DEG], [520, 0]] },
      { down: [[0, 0.03], [140, 0.14, "out"], [420, -0.06, "even"], [600, 0]], nose: [[0, -5 * DEG], [120, -14 * DEG, "out"], [340, 6 * DEG], [540, 0]] },
      // It is tossed up first, and drops out of that.
      { down: [[0, -0.02], [70, -0.09, "out"], [260, 0.1, "in"], [460, -0.02], [600, 0]], nose: [[0, 3 * DEG], [90, 9 * DEG, "out"], [260, -9 * DEG], [470, 2 * DEG], [600, 0]] },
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
/** Doctor Sulfur's wagon hangs on longer springs than it is heavy: how much more of their play is seen. */
const SPRUNG: Readonly<Record<string, number>> = { "enemy/medicine_show": 1.9 };
/**
 * Those on legs who are struck by one blow slip one after another, ms after it, or a row of dogs goes down as one; the
 * star and the way back are at the blow for all of them.
 */
const SLIPS: Readonly<Partial<Record<Stumbler, readonly number[]>>> = { dog: [0, 50, 90], runner: [0, 50, 90], rider: [0, 50, 90] };
/** However fast the turn is played, a stumble is no shorter than this much of itself: under it nobody sees one. */
const QUICKEST = 0.55;

/** What it comes to: `back` and `down` in shares of his height, `nose` radians, `sinks` and `trips` as `Bears` has them. */
export type Stumble = { readonly back: number; readonly down: number; readonly nose: number; readonly sinks: number; readonly trips: number };

/** How a blow comes: `above`, from over him (rail/flies.ts); `pace`: how long its moment is beside Normal's, 0.5 for Fast. */
export type Comes = { readonly above?: boolean; readonly pace?: number };
/** When he loses his footing, and whether it is the hind one. */
export type Slip = { readonly at: number; readonly hind: boolean };

type Knock = { /** When he loses his footing. */ readonly at: number; readonly hard: number; readonly bears: Bears; /** Its own time: over 1 is slower than another's. */ readonly slow: number };
type Struck = {
  readonly way: Way;
  readonly aboard: boolean;
  readonly springs: number;
  knocks: Knock[];
  /** When the last blow landed. */
  struck: number;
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

  /** `amount` has got through to `f` at `t`: when he slips for it, or null for one who goes nowhere. */
  hit(f: Pick<StageFigure, "id" | "art" | "weight" | "rides">, amount: number, t: number, { above = false, pace = 1 }: Comes = {}): Slip | null {
    const aboard = f.rides !== undefined;
    const kind = stumblerOf(f.art, aboard);
    if (kind === null) return null;
    const way = WAYS[kind];
    const was = this.struck.get(f.id);
    const s: Struck = was !== undefined && was.way === way && was.aboard === aboard ? was : { way, aboard, springs: SPRUNG[f.art] ?? 1, knocks: [], struck: Number.NEGATIVE_INFINITY, times: 0, from: 0, to: 0, stands: Number.NEGATIVE_INFINITY, gathers: Number.POSITIVE_INFINITY };
    const n = s.times++;
    const by = (salt: number): number => hash01(`${f.id}.${n}`, salt);
    const hard = Math.min(1, HARD.least + HARD.each * (amount - 1)) * HEFT[f.weight];
    s.from = this.backAt(s, t);
    const most = way.most * (aboard ? ABOARD : 1);
    // The further back he is, the less of the next one he gives.
    s.to = s.from + way.back * (aboard ? ABOARD : 1) * hard * (0.82 + 0.36 * by(3)) * Math.max(0, 1 - s.from / most);
    // How this same blow has the others of his gait take it, in their order.
    const beside = [...this.struck].flatMap(([id, o]) => (id !== f.id && o.way === way && o.struck === t ? [o.knocks.at(-1)!.bears] : []));
    // Two of a kind begin with ways of their own, what comes from over one has it go down, nobody takes two running the same way, and no two the same blow, while there are ways left.
    const { bears: ways } = way;
    const before = s.knocks.at(-1)?.bears;
    const first = above ? way.under : (Math.floor(hash01(f.id, 7) * ways.length) + n) % ways.length;
    const turns = ways.map((_, i) => ways[(first + i) % ways.length]!).filter((x) => x !== before);
    const bears = turns.find((x) => !beside.includes(x)) ?? turns[0]!;
    const slow = Math.max(QUICKEST, Math.min(1, pace)) * (0.88 + 0.28 * by(5));
    const late = SLIPS[kind] ?? [0];
    const at = t + late[beside.length % late.length]! * Math.min(1, pace);
    s.knocks = [...s.knocks.filter((k) => t - k.at < REACH).slice(-3), { at, hard: hard * (0.88 + 0.24 * by(4)), bears, slow }];
    s.struck = t;
    s.gathers = Number.POSITIVE_INFINITY;
    this.struck.set(f.id, s);
    return { at, hind: bears.hind === true };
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

  /** When it last lost its footing for a scratch, on the stage's time; null for never. */
  last(who: FigureId): number | null {
    return this.struck.get(who)?.knocks.at(-1)?.at ?? null;
  }

  /** How it bears itself at `t`; null for one that stands or runs as ever. */
  at(who: FigureId, t: number): Stumble | null {
    const s = this.struck.get(who);
    const last = s?.knocks.at(-1);
    if (s === undefined || last === undefined) return null;
    const left = 1 - smooth(over(t, s.gathers, GATHERS_MS));
    if (left === 0 || t - s.struck > Math.max(REACH, s.way.stays + s.way.regains) * last.slow) return null;
    const sum = (of: Exclude<keyof Bears, "hind">): number => {
      let all = 0, one = 0;
      for (const k of s.knocks) {
        if (k.at <= s.stands || t < k.at) continue;
        const v = k.hard * valueAt(k.bears[of], (t - k.at) / k.slow);
        all += v;
        one = Math.max(one, Math.abs(v));
      }
      return left * Math.max(-BOTH * one, Math.min(BOTH * one, all));
    };
    return { back: left * this.backAt(s, t), down: sum("down"), nose: s.springs * sum("nose"), sinks: s.springs * sum("sinks"), trips: sum("trips") };
  }

  clear(): void {
    this.struck.clear();
  }

  /** How far back it is at `t`: thrown, on its way up again, or there. */
  private backAt(s: Struck, t: number): number {
    const last = s.knocks.at(-1);
    if (last === undefined) return 0;
    const u = t - s.struck;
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

/** One is off the ground from so high up, a share of his height: he has nothing there to slip on. */
const AIR = 0.12;
/** How long the scraps of a handcar are seen. */
const SCRAPS_MS = 200;

/** Where it happens: `at` is where his foot is drawn, `gone` px the land there has gone by, and `wheel` the hind one of his handcar. */
export type Where = { readonly at: () => Point | null; readonly gone: () => number; readonly wheel: () => Point | null };

/**
 * What it throws up where it loses its footing, `t`, left behind with the land: dust under feet, sparks under a machine's
 * wheels that slide on a rail, a few scraps of iron from a handcar's, spray at a bow. One in the air throws up nothing, and
 * nor does one on a carriage.
 */
export function throwsUp(marks: Marks, t: number, f: Pick<StageFigure, "id" | "art" | "faces" | "feet" | "height" | "rides">, { at, gone, wheel }: Where, k: number): void {
  const kind = stumblerOf(f.art, f.rides !== undefined);
  const stands = at();
  // Regression (filmed, 2026-12-25): a dog struck as he leapt home left his dust hanging where his feet were, over the others' heads.
  if (stands === null || kind === null || kind === "flier" || f.rides !== undefined || f.feet.y - stands.y > AIR * f.height) return;
  if (kind === "man" || kind === "post") return scraps(marks, t + CLANKS_MS, wheel, k);
  if (onRails(f.art)) {
    const { behind, before } = wheelsOf(f.art);
    return slides(marks, t, () => at() ?? stands, (f.faces === "left" ? [-before, behind] : [-behind, before]).map((x) => x * f.height), f.height, k);
  }
  // Where that is, from the middle of its foot: at the bow, under the forefeet, under the one foot he runs on.
  puffs(marks, t, f, { at: () => at() ?? stands, gone }, kind === "boat" ? { ms: 460, wide: 0.4 * aspectOf(f.art), large: 1.9, ink: DRAW.white } : { ms: 330, wide: kind === "rider" || kind === "dog" ? 0.3 : 0.12, large: 1 }, k);
}

/** What one throws up who comes down beside her again, `t`, after his blow or off one of hers: dust from under a dog's or a horse's forefeet or a man's boots, scraps of iron from a handcar. */
export function comesDown(marks: Marks, t: number, f: Pick<StageFigure, "id" | "art" | "feet" | "height">, { at, gone, wheel }: Where, k: number): void {
  const kind = stumblerOf(f.art), stands = at();
  if (kind === "man" || kind === "post") return scraps(marks, t, wheel, k);
  if (stands !== null) puffs(marks, t, f, { at: () => at() ?? stands, gone }, { ms: 380, wide: kind === "dog" || kind === "rider" ? 0.3 : 0.05, large: 1.15 }, k);
}

/** Three puffs off the ground he stands on, `wide` of his height before the middle of his foot as it happens, left behind with the land. */
function puffs(marks: Marks, t: number, f: Pick<StageFigure, "id" | "feet" | "height">, { at, gone }: { readonly at: () => Point; readonly gone: () => number }, { ms, wide, large, ink = DRAW.hide }: { readonly ms: number; readonly wide: number; readonly large: number; /** Of the ground: pale on it, no brighter than what a runner's feet leave. */ readonly ink?: string }, k: number): void {
  const n = Math.floor(3 * hash01(f.id, t));
  /** Where his foot was then, and how far the land had gone. */
  let left: { readonly x: number; readonly was: number } | null = null;
  marks.add(t, t + ms, (pen, now) => {
    left ??= { x: at().x - wide * f.height, was: gone() };
    const u = over(now, t, ms), x = left.x + gone() - left.was;
    for (const [i, [far, up, r]] of ([[-0.03, 0.02, 1], [0.1, 0.055, 0.72], [0.22, 0.02, 0.5]] as const).entries()) {
      const v = over(u, 0.09 * ((i + n) % 3), 0.82);
      if (v <= 0 || v >= 1) continue;
      const size = 15 * large * k * r * (0.45 + 0.75 * out(v)) * (1 - v ** 3);
      pen.at(x + far * f.height * (0.6 + v), f.feet.y - (up + 0.07 * out(v)) * f.height).puff([[0, 0, size], [-size * 0.8, size * 0.25, size * 0.62], [size * 0.85, size * 0.2, size * 0.68]], ink, 2 * k);
    }
  });
}

/** Three scraps of iron out from under a handcar's hind wheel as it gives, away with the land: small beside a machine's sparks, as it is. */
function scraps(marks: Marks, t: number, wheel: () => Point | null, k: number): void {
  marks.add(t, t + SCRAPS_MS, (pen, now) => {
    const p = wheel();
    if (p === null) return;
    const u = over(now, t, SCRAPS_MS), x = p.x + (4 + 21 * u) * k, y = p.y - 60 * k * u * (1 - u);
    for (let i = 0; i < 3; i++) {
      const v = over(u, 0.08 * i, 1 - 0.08 * i);
      if (u >= 0.08 * i) pen.at(x + (5 * i + 10 * u) * k, y - 1.5 * i * k, 0.35 + 0.5 * i).poly(scrap(i + Math.floor(t / 100), (2.1 + 0.5 * i) * k * (1 - v)), DRAW.ironDeep, 0.8 * k);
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
