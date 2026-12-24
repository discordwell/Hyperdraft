// The King in his walking house, as the stage has him (2026-12-24, as asked: "standing, lifting a foot, coming down, tripping
// over a wall, lying, getting up, losing a piece"). Where its feet stand is all that is said of its walk: the house goes along
// between them, dips as one comes down and leans into its way (`walks`). Only its fall, its kick and its getting up are
// motions of their own. The feet it puts on her course come down in front of her, on the page's picture over the blocks; the house
// itself is behind her, and keeps to the right of her, so that he is seen in his window (as asked: "His face belongs to that
// moment"). All of it is drawn from the stage's own clock, and nothing here holds the replay.

import { HOUSE_DRAWS, HOUSE_HELD, HOUSE_KICKS, HOUSE_KICK_HELD, HOUSE_LIFTS, HOUSE_LOSES, HOUSE_MS, HOUSE_NEARS, HOUSE_RISES, HOUSE_STEPS, HOUSE_TRIPS, type HouseSeen } from "../house-moves.ts";
import type { BossSeen } from "../plan.ts";
import { INK as I } from "../skin.tsx";
import type { Stamp } from "./batch.ts";
import { Boss, both, burst, clamp, fall, laid, out, part, put, sprite, type Body, type Doing, type Drawn, type Hall, type Laid, type Thrown } from "./boss.ts";
import { STEP } from "./lives.ts";
import { poseAt, type Motion } from "./motions.ts";
import { SHADE, rimOf, shadow, surface } from "./paint.ts";
import { chance, chip, type View } from "./pieces.ts";
import { Model, Raster, cached, type Standing } from "./voxels.ts";
import { PIECES, PIECE_SIZE, RUIN, STANDS, TALL, WIDE, houseOn, housePiece, legOn, onHouse, ruin, type Walk } from "./walker.ts";

type Foot = "a" | "b";
/** Where a foot stands: on the ground of its place (or `off` of the way from there to where nothing of the house is on the stage), or on a block of hers, `high` cells over that. */
type Sole = { readonly x: number; readonly y: number; readonly p: number; readonly off?: number } | { readonly block: number; readonly high: number };
/** It comes in by so many strides, one foot and then the other: from and to when each is on its way, as a share of all. */
const MANY = 8;
export const COMES_BY = Array.from({ length: MANY }, (_, i) => [i/(MANY+.6), (i+1.6)/(MANY+.6)] as const);
/** A foot on its way to where it stands next. `lift`: how high it goes; `stamps`: with all the weight on it. */
type Stride = { readonly foot: Foot; readonly t0: number; readonly t1: number; readonly to: Sole; readonly lift: number; readonly stamps: boolean };

const HOME = { a: { x: STANDS.ax, y: 0, p: 0 }, b: { x: STANDS.bx, y: 0, p: 0 } } as const satisfies Readonly<Record<Foot, Sole>>;
/** Its near foot, up over her course while the shadows lie there. */
const UP: Sole = { x: -19, y: 14, p: 14 };
/** How it lies, by the foot that is free: on its front corner, that leg in the air and the one a wall held bent under it (2026-12-24, as asked), and he hangs out of the window. */
const DOWN_ON = { floor: 20, x: 0, tip: -45, out: 1, nod: 0 } as const, UNDER = { a: { ax: -6, ay: 0, ap: 0 }, b: { bx: 42, by: 0, bp: 0 } } as const;
const LIES: Readonly<Record<Foot, Walk>> = { a: { ...DOWN_ON, ...UNDER.b, ax: -30, ay: 30, ap: 40 }, b: { ...DOWN_ON, ...UNDER.a, bx: 56, by: 41, bp: 40 } };
/** The same with that leg drawn up and back for its kick, which she sees through her whole turn (2026-12-24, as asked): the foot clear of the plate over the house, on a phone too. */
const DRAWN: Readonly<Record<Foot, Walk>> = { a: { ...LIES.a, ax: -14, ay: 56, ap: 40 }, b: { ...LIES.b, bx: 58, by: 60, bp: 70 } };
/** As the foot comes down: how the house lies then, and how far (cells) it is from its corner to that foot. With its far leg it rolls over the near one, or that would not reach. */
const KICKED = { a: { floor: 17, tip: -48, from: 30 }, b: { floor: 11, tip: -14, from: -30 } } as const;
/** Its legs have gone from under it. */
const SPRAWLS: Walk = { floor: 1.5, x: 0, tip: -5, ax: -34, ay: 0, ap: -30, bx: 67, by: 0, bp: 30, out: .4, nod: 14 };
/** A wall that holds is so high (cells), and the foot stands on it till the house goes over (2026-12-24, as asked: "the left foot stops on top of the wall"); so far (degrees) it leans away from that foot. */
const WALL = 15, LEANS = 5;
/** After its first step it waits so long (ms) for the second, whatever the first did meanwhile; after that one it stands so long on her course; and it goes home in strides of so long each. */
const WAITS = 2400, STAYS = 380, HOMEWARD = 230;
/** So much of it is left of its floor's end, in cells: with that end so far past the stage's side, none of it is seen. */
const HALF = 34;
/** A block that is trodden on is down and up again, and the dust off it, in so long (ms). */
const TRODDEN = 300, DUST = 460;

const ROOF = I.wine;
/** The middle of the house's floor, told from its corner (walker.ts), and where the middle of each piece hangs over that. */
const STANDS_MIDDLE = WIDE.floor;
const HUNG: readonly (readonly [number, number])[] = [[2, 19], [20, 21], [33, 13]];

/** Thrown back off the wall to its place, over there on one leg, and down, with `free` in the air. */
const trips = (from: Walk, free: Foot): Motion<Walk> => ({ keys: [
  [0, from], [.07, { tip: -13, x: from.x-7, floor: from.floor-3 }, out], [.15, { tip: -10, x: from.x-5, floor: from.floor-1, ax: from.ax, ay: from.ay, ap: from.ap }], [.25, { tip: 13, x: from.x+12, floor: from.floor+4, ax: from.ax+16, ay: 12, ap: 40, out: .3, nod: 16 }, out],
  [.36, { bx: Math.max(from.bx, from.x+62), by: 9, bp: 16 }], [.43, { by: 0, bp: 0, floor: 18 }, fall], [.52, { x: 8, tip: 17, floor: 23, ax: -8, ay: 18, bx: 52 }],
  [.59, { x: 6, tip: 11, ay: 10 }], [.66, { x: 6, tip: 14, ay: 20, ap: 50, bx: 50 }], [.72, { tip: 9, out: .3 }], [.88, { ...LIES[free], tip: -49, floor: 18.6, ...(free === "a" ? { ay: 22 } : { by: 31 }) }, fall], [.94, { tip: -40, floor: 22, ...(free === "a" ? { ay: 35 } : { by: 45 }) }, out], [1, LIES[free]],
] });
/** The leg that is free goes up and back over it, past where it stays. */
const draws = (from: Walk, foot: Foot): Motion<Walk> => ({ keys: [[0, from], [.62, foot === "a" ? { ...DRAWN.a, ay: 61, ax: -8, tip: -42 } : { ...DRAWN.b, by: 65, bx: 53, tip: -42 }, out], [1, DRAWN[foot]]] });
/** It throws itself along after that leg, on its corner, and the foot comes down at (`to.x`, `to.y`) with the house `x` from its place. */
const kicks = (from: Walk, foot: Foot, to: { readonly x: number; readonly y: number }, x: number): Motion<Walk> => {
  const { floor, tip } = KICKED[foot], over = Math.max(8, to.y+30), at = (u: number) => from.x+(x-from.x)*u;
  const legs = (u: number, fx: number, fy: number, p: number): Partial<Walk> => (foot === "a" ? { ax: fx, ay: fy, ap: p, bx: at(u)+UNDER.b.bx } : { bx: fx, by: fy, bp: p, ax: at(u)+UNDER.a.ax });
  return { keys: [
    [0, from], [.14, { floor: from.floor-3, tip: from.tip-4, nod: -8 }], [.42, { x: at(.6), floor: from.floor+5, tip: from.tip+6, ...legs(.6, at(.6)+(foot === "a" ? -4 : 24), 62, 24) }],
    [.64, { x, floor: floor+7, tip: tip+7, nod: 8, ...legs(1, to.x+4, over+22, 14) }], [1, { x, floor, tip, nod: 14, ...legs(1, to.x, to.y, 0) }, fall],
  ] };
};
/** From where it lies: what kicked is lifted off, its far foot finds the ground, it pushes itself up over that, and stands too far back, and then right. */
const rises = (from: Walk): Motion<Walk> => {
  const { x } = from;
  return { keys: [
    [0, from], [.12, { ay: Math.max(5, from.ay), by: from.by < 0 ? 10 : Math.max(9, from.by), tip: Math.min(from.tip, -40), floor: 19 }], [.3, { bx: x+47, by: 0, bp: 0, tip: -38, floor: 18, out: .8 }, fall], [.4, { x, tip: -42, floor: 16, ay: 5 }], [.5, { ax: x-30, ap: 0 }],
    [.66, { tip: 9, floor: 23, x: x+3, ax: x-14, ay: 7, ap: 14, out: .1, nod: 8 }], [.78, { ay: 0, ap: 0, ax: x-10, tip: -4, floor: 18, x: x-1, out: 0 }, fall], [.88, { tip: 2.4, floor: 22, x: x+.6, bx: x+45, nod: 0 }], [1, { ...STANDS, x, ax: x+HOME.a.x, bx: x+HOME.b.x }],
  ] };
};
/** When a foot or the house itself comes down in them, as a share of each. */
export const DOWN = { trips: [[.43, "b"], [.88, "all"]], rises: [[.3, "b"], [.78, "a"]] } as const satisfies Readonly<Record<string, readonly (readonly [number, Foot | "all"])[]>>;
/** `at`: how far the house is from its place where it all ends. Its kick stays as it ends till it gets up. */
type Act = { readonly is: "trips" | "draws" | "kicks" | "rises"; readonly t0: number; readonly ms: number; readonly at: number; readonly motion: Motion<Walk> };

const between = (a: Walk, b: Walk, u: number): Walk => Object.fromEntries((Object.keys(a) as (keyof Walk)[]).map(c => [c, a[c]+(b[c]-a[c])*u])) as Walk;
const tenth = (n: number) => Math.round(n*10)/10;

/** The house without its legs, leaning so many degrees, in a scale of `k`. */
const houses = cached(90, key => {
  const [lost, tip, out, nod, k] = key.split(":").map(Number) as [number, number, number, number, number], m = new Model();
  houseOn(m, { tip, out, nod }, lost);
  return m.stand(false, k);
});
const pieces = cached(60, key => {
  const [n, degrees, k] = key.split(":").map(Number) as [number, number, number], m = new Model();
  housePiece(m, PIECES[n]!, degrees);
  return sprite(m, k);
});
const ruins = cached(4, k => { const m = new Model(); ruin(m); return m.stand(false, Number(k)); });
/** What came off it last lies so far (cells) to the side of where it hung, once all of it is down. */
const ASIDE = [-46, 34, 66] as const;
/** What is left of it, for the pictures of a run (cut.ts), `k` cells to one of its own: the ruin he sits in, and what came off it, nearer to it than the fight threw it. */
export const wreck = cached(4, key => {
  const k = Number(key), he = ruins(key), lies = (i: number): Laid => {
    const m = new Model(), [u] = onHouse(STANDS, ...HUNG[i]!);
    housePiece(m, PIECES[i]!, 270);
    const s = m.stand(false, k);
    // Each on the ground the ruin lies on.
    return { ...s, u: (u+ASIDE[i]!*.62)*k, v: s.y-he.y+(i%2 ? 0 : 3*k) };
  };
  return laid([{ ...he, u: 0, v: 0 }, ...PIECES.map((_, i) => lies(i))]).raster;
});

/** Its far leg, the house, its near leg; but he who hangs out of the window is in front of that. */
const inOrder = (b: Walk, legs: readonly Laid[], body: Laid): Laid[] => (b.out > .5 ? [legs[0]!, legs[1]!, body] : [legs[0]!, body, legs[1]!]);
/** Of a picture only what is under `row`, told up from its corner. */
function under({ raster: r, x, y }: Standing, row: number): Standing {
  const gone = Math.min(r.h-1, Math.max(0, r.h-y-row)), low = new Raster(r.w, r.h-gone);
  for (let i = 0; i < low.pixels.length; i++) low.pixels[i] = r.pixels[gone*r.w+i]!;
  return { raster: low, x, y };
}

/** The stage's floor goes straight across, and in a drawing what is further left is higher by a quarter (voxels.ts). So all that is
 * said here of a height is over the stage's floor at that place, and a pose is drawn as this. */
const drawnAs = (b: Walk): Walk => ({ ...b, floor: b.floor+b.x/4, ay: b.ay+(b.ax-HOME.a.x)/4, by: b.by+(b.bx-HOME.b.x)/4 });

/** Where it all stands: the stage's px of its corner, how many cells of the stage one of its own is, and what is round it. */
type Ground = { readonly x: number; readonly y: number; readonly k: number; readonly unit: number; readonly hall: Hall };

export class KingHouse extends Boss {
  private from: Readonly<Record<Foot, Sole>> = HOME;
  private strides: Stride[] = [];
  private act: Act | null = null;
  private lies = false;
  /** While it lies, the foot no wall held, and whether that leg is drawn back for its kick. */
  private free: Foot = "b";
  private drawn = false;
  /** Where and when its last kick came down: the block, and the foot over the stage's floor there. */
  private trod: { readonly block: number; readonly t1: number; readonly x: number; readonly up: number } | null = null;
  /** From when to when its kick has it over her course. */
  private away: { readonly t0: number; readonly t1: number } | null = null;
  private up = false;
  private lost = 0;
  private falling: { readonly piece: number; readonly block: number; readonly t0: number; /** The house, as it came off. */ readonly off: Walk }[] = [];
  /** How it was when it went down for good. */
  private last: Walk = STANDS;
  private entry: { readonly t0: number; readonly ms: number } | null = null;
  /** The first of this turn's two steps is made. */
  private stepped: number | null = null;
  /** A foot of it stands on a wall. */
  private held = false;
  private ground: Ground | null = null;
  private goingBy: ((v: View) => void) | null = null;
  protected override readonly falls = HOUSE_MS.falls;

  protected override clear() {
    super.clear();
    this.from = HOME;
    this.strides = [];
    this.falling = [];
    this.act = this.entry = this.stepped = this.away = this.trod = null;
    this.lies = this.up = this.held = this.drawn = false;
    this.free = "b";
    this.lost = 0;
  }
  /** While a replay plays, it does what its beats say and nothing else. */
  protected override shows(k: BossSeen, now: number, playing: boolean, fresh: boolean) {
    const h: HouseSeen = k.house ?? { lost: 0, lies: false, up: false };
    if (fresh) [this.lost, this.lies, this.up, this.from] = [h.lost, h.lies, h.up, { ...HOME, ...(h.up ? { a: UP } : {}) }];
    if (fresh) this.kicksWith(h);
    if (fresh || playing) return;
    this.lost = h.lost;
    if (this.lies !== h.lies || this.act?.is === "kicks") [this.lies, this.act, this.away] = [h.lies, null, null];
    this.kicksWith(h);
    if (this.up !== h.up) this.lifts(h.up, now);
    if (this.held) [this.held, this.from, this.strides] = [false, HOME, []];
  }

  /** Which leg is free, and drawn back, as the page has it. */
  private kicksWith({ kicks }: HouseSeen) {
    this.drawn = kicks !== undefined;
    if (kicks !== undefined) this.free = kicks === "left" ? "a" : "b";
  }

  override does({ move, lands, t, dur, n }: Doing) {
    // A replay may play faster than its own pace.
    const pace = (ms: number, own: number) => (ms > 0 ? Math.min(1.2, ms/own) : 1);
    if (move === HOUSE_NEARS) this.goes([["b", 0, .5, { ...HOME.b, x: HOME.b.x-9 }, 9], ["a", .4, 1, { ...HOME.a, x: HOME.a.x-7 }, 11], ["b", 1.1, 1.5, HOME.b, 5], ["a", 1.4, 1.8, HOME.a, 5]], t, HOUSE_MS.nears*pace(dur, HOUSE_MS.nears));
    if (move === HOUSE_LIFTS) this.lifts(true, t, HOUSE_MS.lifts*pace(dur, HOUSE_MS.lifts));
    if ((move === HOUSE_STEPS || move === HOUSE_HELD) && n !== undefined) this.steps(n, t, lands[0] ?? t+Math.max(1, dur), move === HOUSE_HELD);
    if (move === HOUSE_TRIPS) this.trips(n === 0 ? "a" : "b", t);
    if (move === HOUSE_DRAWS) {
      this.act = { is: "draws", t0: t, ms: HOUSE_MS.draws, at: 0, motion: draws(this.now(t), this.free) };
      this.drawn = true;
    }
    if ((move === HOUSE_KICKS || move === HOUSE_KICK_HELD) && n !== undefined) this.kicks(n, t, lands[0] ?? t+Math.max(1, dur), move === HOUSE_KICK_HELD);
    if (move === HOUSE_RISES) this.getsUp(t);
    if (move === HOUSE_LOSES && n !== undefined && this.lost < PIECES.length) this.falling.push({ piece: this.lost++, block: n, t0: t, off: drawnAs(this.now(t)) });
  }
  /** So many strides, each of a foot, from and to when of `ms`, to where, and how high. */
  private goes(all: readonly (readonly [foot: Foot, from: number, to: number, where: Sole, lift: number])[], t: number, ms: number) {
    this.stays(t);
    this.strides.push(...all.map(([foot, a, b, to, lift]): Stride => ({ foot, t0: t+a*ms, t1: t+b*ms, to, lift, stamps: true })));
  }
  /** What it was yet to do is off; a foot on its way comes down as it would. */
  private stays(t: number) { this.strides = this.strides.filter(s => s.t0 <= t); }
  private lifts(up: boolean, t: number, ms: number = HOUSE_MS.lifts) {
    this.up = up;
    const on = this.strides.filter(s => s.foot === "a" && s.t0 <= t).reduce((m, s) => Math.max(m, s.t1), t);
    this.strides = [...this.strides.filter(s => s.foot === "b" || s.t0 <= t), { foot: "a", t0: on, t1: on+ms, to: up ? UP : HOME.a, lift: up ? 4 : 0, stamps: !up }];
  }
  /** A foot on its block by `land`: the near one first, once the other has come halfway. */
  private steps(block: number, t: number, land: number, holds: boolean) {
    this.stays(t);
    const ms = land-t, to: Sole = { block, high: holds ? WALL : 0 }, first = this.stepped === null;
    this.up = false;
    if (first) {
      this.strides.push({ foot: "b", t0: t, t1: t+ms*.44, to: { x: -22, y: 0, p: 0 }, lift: 12, stamps: true }, { foot: "a", t0: t+ms*.3, t1: land, to, lift: 25, stamps: true });
    } else this.strides.push({ foot: "b", t0: t, t1: land, to, lift: 23, stamps: true });
    this.stepped = first ? land : null;
    this.held ||= holds;
    if (this.held) return;
    this.goesHome(land+(first ? WAITS : STAYS));
  }
  /** Home from her course, from `back` on. */
  private goesHome(back: number) {
    const step = (foot: Foot, i: number, x: number): Stride => ({ foot, t0: back+i*HOMEWARD*.8, t1: back+i*HOMEWARD*.8+HOMEWARD, to: { x, y: 0, p: 0 }, lift: 10, stamps: true });
    this.strides.push(step("b", 0, HOME.b.x-52), step("a", 1, HOME.a.x-26), step("b", 2, HOME.b.x), step("a", 3, HOME.a.x));
  }
  /** It goes over, and `free` is the foot no wall held. */
  private trips(free: Foot, t: number) {
    this.act = { is: "trips", t0: t, ms: HOUSE_MS.trips, at: 0, motion: trips(this.now(t), free) };
    [this.lies, this.free, this.drawn] = [true, free, false];
    this.up = this.held = false;
    this.stepped = null;
  }
  /** The free foot on its block by `land`, or on top of what holds it there. Before there is a picture there is no way to go. */
  private kicks(block: number, t: number, land: number, holds: boolean) {
    const g = this.ground, foot = this.free;
    if (g === null) return;
    // Told over the stage's floor at that place, as every pose is.
    const to = this.sole(foot, { block, high: holds ? WALL : 0 }, g), x = Math.min(0, Math.max(to.x+KICKED[foot].from, this.clears(g)));
    this.act = { is: "kicks", t0: t, ms: Math.max(1, land-t), at: x, motion: kicks(this.now(t), foot, to, x) };
    this.trod = { block, t1: land, x: to.x, up: to.y+(to.x-HOME[foot].x)/4 };
    [this.lies, this.drawn, this.away] = [true, false, { t0: t+(land-t)*.3, t1: Infinity }];
  }
  /** It gets up where it lies, and goes home from there. */
  private getsUp(t: number) {
    const from = this.now(t), ends = t+HOUSE_MS.rises;
    this.act = { is: "rises", t0: t, ms: HOUSE_MS.rises, at: from.x, motion: rises(from) };
    this.lies = this.up = this.held = this.drawn = false;
    this.stepped = null;
    this.from = { a: { ...HOME.a, x: HOME.a.x+from.x }, b: { ...HOME.b, x: HOME.b.x+from.x } };
    this.strides = [];
    if (from.x < -1) this.goesHome(ends);
    this.away = this.away === null ? null : { ...this.away, t1: ends+2*HOMEWARD };
  }

  override comesIn(t: number, ms: number) {
    this.entry = { t0: t, ms };
    this.from = { a: { ...HOME.a, off: 1 }, b: { ...HOME.b, off: 1 } };
    // One foot and then the other, and each lands before the other is far on its way.
    this.goes(COMES_BY.map(([from, to], i) => { const foot = i%2 === 0 ? "a" : "b"; return [foot, from, to, { ...HOME[foot], off: Math.max(0, 1-(i+2)/MANY) }, 13] as const; }), t, ms);
  }
  override isComing(who: string, now: number): boolean { return this.entry !== null && who === this.who && now < this.entry.t0+this.entry.ms; }
  override goesDown(body: Body, t: number) {
    this.last = this.now(t);
    super.goesDown(body, t);
  }
  override moving(now: number): boolean {
    return super.moving(now) || (this.act !== null && now < this.act.t0+this.act.ms+DUST) || this.strides.some(s => now < s.t1+DUST) || (this.trod !== null && now < this.trod.t1+DUST) || this.falling.some(f => now < f.t0+HOUSE_MS.loses+DUST);
  }

  /** Where a foot is to stand, in the house's own cells: its sole's middle on the middle of a block's top. */
  private sole(which: Foot, to: Sole, { x, y, k, unit, hall }: Ground): Exclude<Sole, { readonly block: number }> {
    const c = k*unit;
    if (!("block" in to)) return to.off === undefined ? to : { ...to, x: to.x+to.off*((hall.w-x)/c+HALF) };
    const at = ((hall.spots[to.block] ?? hall.her.x)-x)/c+2.1, down = (y-(hall.tread.y+hall.tread.w*.16))/c;
    return { x: at, y: down+(HOME[which].x-1.5)/4+.5+to.high, p: 0 };
  }
  private foot(which: Foot, now: number, g: Ground) {
    let at = this.sole(which, this.from[which], g);
    for (const s of this.strides) {
      if (s.foot !== which || now < s.t0) continue;
      const to = this.sole(which, s.to, g), u = clamp((now-s.t0)/(s.t1-s.t0));
      if (u >= 1) { at = to; continue; }
      // Up, over, and down with its weight on it.
      const top = Math.max(at.y, to.y)+s.lift, y = u < .46 ? at.y+(top-at.y)*out(u/.46) : u < .6 ? top : top+(to.y-top)*fall((u-.6)/.4);
      at = { x: at.x+(to.x-at.x)*both(clamp(u/.74)), y: s.lift === 0 ? at.y+(to.y-at.y)*fall(u) : y, p: at.p+(to.p-at.p)*u+16*Math.sin(Math.PI*u) };
    }
    return at;
  }
  /** Over the middle of its feet, and never so far left that Wren hides his window. */
  private along(now: number, g: Ground): number {
    const a = this.foot("a", now, g), b = this.foot("b", now, g);
    return Math.max((a.x-HOME.a.x+b.x-HOME.b.x)/2, this.clears(g));
  }
  private clears(g: Ground): number { return (g.hall.her.x+g.hall.her.tall*.42-g.x)/(g.k*g.unit)-2; }
  private walks(now: number, g: Ground): Walk {
    const a = this.foot("a", now, g), b = this.foot("b", now, g), x = this.along(now, g), goes = this.along(now+50, g)-this.along(now-50, g);
    const dips = this.strides.reduce((d, s) => d+(s.stamps ? (s.lift/9)*Math.sin(Math.PI*part(now, s.t1, s.t1+190)) : 0), 0);
    const over = -Math.min(0, a.y, b.y), near = HOME.a.x-a.x > 40 ? 0 : clamp(a.y/12);
    return { floor: STANDS.floor-Math.min(6, over*.17)-dips, x, tip: Math.max(-9, Math.min(9, -goes*.35))+3.6*near+(this.held ? LEANS*Math.max(-1, Math.min(1, (a.y-b.y)/WALL)) : 0), ax: a.x, ay: a.y, ap: a.p, bx: b.x, by: b.y, bp: b.p, out: .25*near, nod: -6*near };
  }
  /** The house at `now`. */
  private poseAt(now: number, g: Ground): Walk {
    const act = this.act;
    if (act !== null && now >= act.t0 && (now < act.t0+act.ms || act.is === "kicks")) return poseAt(act.motion, Math.min(1, (now-act.t0)/act.ms), 0, STANDS);
    return this.lies && (act === null || now >= act.t0) ? (this.drawn ? DRAWN : LIES)[this.free] : this.walks(now, g);
  }
  /** The house at `t` as the last picture had its ground; before there is one, it stands. */
  private now(t: number): Walk { return this.ground === null ? STANDS : this.poseAt(t, this.ground); }
  /** It is never quite still: its weight goes from one leg to the other, a foot in the air is not held steady, and one that lies kicks. */
  private breathes(b: Walk, t: number): Walk {
    // No oftener than whatever else lives in the room (lives.ts).
    const now = Math.floor(t/STEP)*STEP;
    if (this.lies) {
      // A leg that is drawn back is held there.
      const up = (this.drawn ? 1 : 2.4)*Math.sin(now/260)*clamp(Math.sin(now/1700)*3), turns = (this.drawn ? 2 : 5)*Math.sin(now/240), nod = b.nod+5*Math.sin(now/700);
      return this.free === "a" ? { ...b, ay: b.ay+up, ap: b.ap+turns, nod } : { ...b, by: b.by+up, bp: b.bp+turns, nod };
    }
    const s = Math.sin(now/760);
    return { ...b, x: b.x+.8*s, tip: b.tip+1.1*s, floor: b.floor+.5*Math.sin(now/380), ay: b.ay+(b.ay > 4 ? 1.2*Math.sin(now/330) : 0) };
  }

  private groundOf(hall: Hall, home: number, y: number, height: number): Ground {
    const k = Math.max(1, Math.round(height/hall.unit))/TALL;
    // Its far foot is nearer to us than the line the others stand on.
    return { x: home-WIDE.middle*k*hall.unit, y: y-(WIDE.low-3)*k*hall.unit, k, unit: hall.unit, hall };
  }
  /** It goes over her course: she is in front of it. */
  override isBehind(now: number): boolean { return this.held || (this.away !== null && now >= this.away.t0 && now < this.away.t1) || this.stepped !== null || this.strides.some(s => "block" in s.to && now >= s.t0-HOUSE_MS.steps*.3 && now < s.t1+STAYS+2*HOMEWARD) || (this.act?.is === "trips" && now < this.act.t0+this.act.ms*.4); }

  override draws({ hall, over, home, y, height, light, alpha, edge, tilt, still }: Drawn) {
    const g = this.ground = this.groundOf(hall, home, y, height), now = hall.t, { k, unit } = g;
    this.settles(now);
    const pose = this.poseAt(now, g), at = still || this.moving(now) ? pose : this.breathes(pose, now), b = drawnAs({ ...at, tip: at.tip+tilt*.3 });
    const legs = (["b", "a"] as const).map(which => { const m = new Model(); legOn(m, which, b); return { ...m.stand(false, k), u: 0, v: 0 }; });
    const pivot = STANDS_MIDDLE+b.x;
    const body = { ...houses([this.lost, Math.round(b.tip), tenth(b.out), Math.round(b.nod/5)*5, k].join(":")), u: Math.round(pivot*k), v: Math.round((b.floor-pivot/4)*k) };
    // Its near leg goes past Wren on our side of her, but the one bent under it as its far one kicks stays behind him in his window.
    const goesBy = !still && this.isBehind(now) && (b.out <= .5 || this.free === "a"), all = laid(goesBy ? [legs[0]!, body] : inOrder(b, legs, body)), X = Math.round(g.x/unit), Y = Math.round(g.y/unit);
    const lay = (stamp: Stamp, s: Standing, r: HTMLCanvasElement) => { const box = { x: (X-s.x)*unit, y: (Y+s.y-s.raster.h)*unit, w: s.raster.w*unit, h: s.raster.h*unit }; stamp(r, box.x, box.y, box.w, box.h, alpha); return box; };
    for (const [fx, fy] of [[b.ax, b.ay], [b.bx, b.by]] as const) this.shades(hall, over, g, fx, fy, alpha);
    if (hall.t >= 0 && !still) this.smokes(hall, g, b);
    const box = lay(hall.stamp, all, surface(all.raster, light));
    this.goingBy = goesBy ? v => void lay(v.stamp, legs[1]!, surface(legs[1]!.raster, light)) : null;
    if (edge !== null) lay(hall.stamp, all, surface(rimOf(all.raster, edge)));
    if (over !== null && Math.min(b.ay-b.ax/4, b.by-b.bx/4) < -WIDE.low-3) {
      const low = under(laid(legs), Math.round((b.floor-6-pivot/4)*k));
      lay(over, low, surface(low.raster, light));
    }
    if (!still) {
      this.dusts(hall, over, g);
      this.drops(hall, over, g);
    }
    return box;
  }
  override before(v: View) { this.goingBy?.(v); }
  /** Where a point of its own is on the stage, in px. */
  private place({ x, y, k, unit }: Ground, u: number, up: number): readonly [number, number] { return [x+u*k*unit, y-(up-u/4)*k*unit]; }
  /** Under each foot, the smaller and fainter the higher that is; on her blocks it is the page that has their shadow till it comes. */
  private shades(v: View, over: Stamp | null, g: Ground, x: number, up: number, alpha: number) {
    const high = Math.max(0, up), dark = shadow(String(Math.max(4, Math.round((20-high*.3)*g.k)))), onStage = up >= -4 || over === null;
    if (!onStage) return;
    const [px, py] = this.place(g, x-2, Math.min(0, up));
    v.stamp(dark, (Math.round(px/v.unit)-Math.floor(dark.width/2))*v.unit, (Math.round(py/v.unit)-Math.round(dark.height*.55))*v.unit, dark.width*v.unit, dark.height*v.unit, alpha*SHADE*(1-clamp(high/60)*.6));
  }
  /** Out of the chimney, while it has one, and off to the right: his marks stand over his roofs, and nothing changes beside those (test/alive-stage.test.tsx). */
  private smokes(v: View, g: Ground, b: Walk) {
    if (this.lost > PIECES.indexOf("chimney")) return;
    const [x, y] = this.place(g, ...onHouse(b, 20, 31));
    for (let i = 0; i < 6; i++) {
      const s = (v.t/2100+i/6)%1, n = Math.floor(v.t/2100+i/6);
      chip(v, i%2 ? I.slateLight : I.stone, [x+(2+26*s+2*Math.sin(3*s+i))*v.unit, y-(1+9*s+4*s*chance(n, i))*v.unit], 1+Math.round(2.4*Math.sin(Math.PI*Math.min(1, s*1.4+.2))), .55*(1-s));
    }
  }
  /** What comes down raises dust: on the stage's floor, and off a block of hers. */
  private dusts(v: Hall, over: Stamp | null, g: Ground) {
    const thud = (t: number, seed: number, [x, y]: readonly [number, number], big: number) => {
      const s = (v.t-t)/DUST, onto = y > v.h && over !== null ? { ...v, stamp: over } : v;
      burst(onto, s, seed, Math.round(16*big), x, y, 25*g.k*v.unit*big, 9*g.k*v.unit*big, [I.stone, I.slateLight, I.granite]);
    };
    this.strides.forEach((s, i) => { if (s.stamps && s.lift > 0 && v.t < s.t1+DUST) { const at = this.sole(s.foot, s.to, g); thud(s.t1, i, this.place(g, at.x-2, at.y+(at.x-HOME[s.foot].x)/4), "block" in s.to ? 1.3 : .7+s.lift/40); } });
    const act = this.act;
    if (act?.is === "trips" || act?.is === "rises") for (const [u, foot] of DOWN[act.is]) thud(act.t0+u*act.ms, 40+u*10, this.place(g, act.at+(foot === "all" ? -8 : foot === "a" ? HOME.a.x : 48), act.at/4), foot === "all" ? 2 : .8);
    // Its corner drags over the floor on the way to a kick.
    if (act?.is === "kicks") for (const u of [.2, .34, .48]) { const { x } = poseAt(act.motion, u, 0, STANDS); thud(act.t0+u*act.ms, 50+u*10, this.place(g, x-4, x/4), .8); }
    if (this.trod !== null) thud(this.trod.t1, 47, this.place(g, this.trod.x-2, this.trod.up), 1.5);
  }
  /** A piece on its way from where it hung to the block it comes down on. */
  private drops(v: Hall, over: Stamp | null, g: Ground) {
    for (const f of this.falling) {
      const s = (v.t-f.t0)/HOUSE_MS.loses, onto = over === null ? v : { ...v, stamp: over }, { w, h } = PIECE_SIZE[PIECES[f.piece]!], c = g.k*v.unit;
      const x1 = v.spots[f.block] ?? v.her.x, y1 = v.tread.y+v.tread.w*.24, [x0, y0] = this.place(g, ...onHouse(f.off, ...HUNG[f.piece]!)), u = clamp(s);
      if (s < 0) continue;
      if (s < 1.05) {
        const high = Math.max(34*c, 0), y = y0+(y1-y0)*u*u-high*4*u*(1-u)*.6;
        put(onto, pieces(`${f.piece}:${(Math.round(-360*both(u)/15)*15)%360}:${g.k}`), x0+(x1-x0)*u-w*.1*c, y);
      }
      for (let i = 0; i < 9; i++) if (s < .7) chip(v, i%3 ? I.wood : I.slate, [x0+(chance(f.piece, i)-.5)*w*2*c*(1+2*s), y0-h*.4*c+(60*s*s-22*s*chance(i, f.piece))*c], 1+Math.round(chance(i, 3)), 1);
      burst(onto, (v.t-f.t0-HOUSE_MS.loses)/DUST, 70+f.piece, 22, x1, y1, v.tread.w*1.1, 11*c, [I.stone, I.slateLight, I.wood]);
    }
    this.falling = this.falling.filter(f => v.t < f.t0+HOUSE_MS.loses+DUST);
  }
  /** A foot that has long been down stands there: it is no stride any more. */
  private settles(now: number) {
    for (const foot of ["a", "b"] as const) {
      const done = this.strides.filter(s => s.foot === foot && now > s.t1+DUST);
      if (done.length === 0) continue;
      this.from = { ...this.from, [foot]: done.at(-1)!.to };
      this.strides = this.strides.filter(s => !done.includes(s));
    }
    const act = this.act;
    if (act !== null && now >= act.t0+act.ms) {
      // Once it lies its feet are at home, wherever the wall had them.
      if (act.is === "trips") {
        this.from = HOME;
        this.strides = this.strides.filter(s => s.t0 > act.t0);
      }
      if (act.is !== "kicks" && now > act.t0+act.ms+DUST) this.act = null;
    }
    if (this.away !== null && now > this.away.t1) this.away = null;
    if (this.entry !== null && now > this.entry.t0+this.entry.ms) this.entry = null;
    if (this.stepped !== null && !this.held && now > this.stepped+WAITS) this.stepped = null;
  }

  /** The block goes down under the foot, and those beside it jump. */
  override shaken(spots: readonly number[], unit: number, now: number): ReadonlyMap<number, Thrown> {
    const thrown = new Map<number, Thrown>(), downs = this.strides.flatMap(s => ("block" in s.to ? [{ block: s.to.block, t1: s.t1 }] : []));
    for (const { block: at, t1 } of this.trod === null ? downs : [...downs, this.trod]) {
      const u = (now-t1)/TRODDEN;
      if (u <= 0 || u >= 1) continue;
      spots.forEach((_, i) => { const far = Math.abs(i-at), up = far === 0 ? -2.6*Math.sin(Math.PI*u) : far < 3 ? 3/far*Math.sin(Math.PI*Math.min(1, u*1.3)) : 0; if (up !== 0) thrown.set(i, { up: up*unit, turn: far === 0 ? 0 : (i < at ? -1 : 1)*2.4*Math.sin(Math.PI*u)/far }); });
    }
    return thrown;
  }
  /** Whoever stands on the ground it shakes. */
  override tossed(_x: number, height: number, now: number): number {
    return Math.max(0, ...this.strides.map(s => "block" in s.to ? height*.06*Math.sin(Math.PI*part(now, s.t1, s.t1+200)) : 0));
  }

  /** It comes apart: its legs go from under it, what hangs on it yet comes off, and in what is left of it he sits. */
  override fallen(v: Hall, _stands: unknown, front: boolean) {
    const f = this.fell;
    if (f === null || !front) return;
    const g = this.groundOf(v, f.x, f.y, f.height), e = (v.t-f.t0)/HOUSE_MS.falls, { k, unit } = g, X = Math.round(g.x/unit), Y = Math.round(g.y/unit);
    const down = fall(part(e, RUIN.gives, RUIN.down)), sits = part(e, RUIN.down-.02, RUIN.down+.03) >= 1;
    // What of its pieces is off by now, the first of them first.
    const flown = (i: number) => part(e, RUIN.gives+.04*(i-this.lost), RUIN.down+.16+.05*i), off = PIECES.filter((_, i) => i >= this.lost && flown(i) > 0).length;
    const lay = (s: Standing) => v.stamp(surface(s.raster), (X-s.x)*unit, (Y+s.y-s.raster.h)*unit, s.raster.w*unit, s.raster.h*unit);
    if (!sits) {
      const shakes = e < RUIN.gives ? 2*Math.sin(v.t/28) : 0;
      const to = between(this.last, SPRAWLS, down), b = drawnAs({ ...to, tip: to.tip+shakes*(1-down) });
      const pivot = STANDS_MIDDLE+b.x, legs = (["b", "a"] as const).map(w => { const m = new Model(); legOn(m, w, b); return { ...m.stand(false, k), u: 0, v: 0 }; });
      lay(laid(inOrder(b, legs, { ...houses([this.lost+off, Math.round(b.tip), tenth(b.out), Math.round(b.nod/5)*5, k].join(":")), u: Math.round(pivot*k), v: Math.round((b.floor-pivot/4)*k) })));
    } else lay(ruins(String(k)));
    // Everything it was made of, up and out and down again.
    const s = part(e, RUIN.down-.06, .74), [mx, my] = this.place(g, 20, 6);
    for (let i = this.lost; i < PIECES.length; i++) {
      const u = flown(i), [x0, y0] = this.place(g, ...onHouse(drawnAs(this.last), ...HUNG[i]!)), side = ASIDE[i]!;
      if (u > 0) put(v, pieces(`${i}:${(Math.round((side < 0 ? 1 : -1)*(u < 1 ? 250*u : 270)/15)*15)%360}:${k}`), x0+side*k*unit*out(u), y0+(my+4*k*unit-y0)*u*u-22*k*unit*4*u*(1-u));
    }
    burst(v, s, 91, 46, mx, my+6*k*unit, 74*k*unit, 40*k*unit, [ROOF, I.rose, I.oak, I.stone, I.paper, I.wood]);
    burst(v, part(e, RUIN.down-.04, .6), 92, 60, mx, my+7*k*unit, 96*k*unit, 17*k*unit, [I.stone, I.slateLight, I.granite]);
  }
}
