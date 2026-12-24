// The Adder's fall (2026-12-24): the blow throws its head back, its neck goes slack from the head down, the head comes down
// flat on the ground, and the rest of it, which reached up to there from the end of the row (../adder.tsx), slides after it and
// lies stretched out behind it, over the cut edge of the ground where there is room under that. So the room after has it.

import { INK as I } from "../skin.tsx";
import { SLIDES } from "../foe-looks.ts";
import { HEAD, LINK, headOf, rolled, straight, type HeadAt } from "./adder.ts";
import { type Bites, bitesNow, bitesOf, bitten, outAt } from "./adder-bites.ts";
import { comesIn, wayIn, type WayIn } from "./adder-comes.ts";
import { Boss, both, burst, corner, fall, out, part, put, type Body, type Drawn, type Hall, type Lain, type Sprite, type Stands } from "./boss.ts";
import { plain, tallOf } from "./cast.ts";
import { surface } from "./paint.ts";
import type { Edge, Left } from "./remains.ts";
import { Model, Raster, cached, type V3 } from "./voxels.ts";

/** Its fall from its start (ms): its head is thrown back, meets the ground, meets it again, its neck lies, its tongue slips out, and it is still. */
export const FALL = { back: 210, lands: 760, again: 960, slack: 1240, tongue: 1700, all: 2050 } as const;

/** A place along it, and half as thick as it is there. */
type At = readonly [x: number, y: number, z: number, r: number];
const mix = (a: number, b: number, u: number): number => a + (b - a) * u;
const minus = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const long = (a: V3): V3 => { const n = Math.hypot(...a) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };
const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** Along its back, link after link: how far to the side the dark of its zigzag stands. */
const ZIGZAG = [-.45, 0, .45, 0];

/**
 * Its body along a line through `way`, in the round. `turned`: how far its back is up from the side she sees as it stands (0)
 * to the top (1). Its back is up at the place `up` of the way, and goes on from there as the body bends; from there on it
 * rolls over (`rolls`) where it goes back toward her.
 */
function body(m: Model, way: readonly At[], turned: number, up: number, rolls: boolean) {
  const line: { at: At; of: number }[] = [];
  way.slice(1).forEach((to, i) => {
    const from = way[i]!, before = way[Math.max(0, i - 1)]!, after = way[Math.min(way.length - 1, i + 2)]!;
    for (let t = 0; t < 1; t += .04) line.push({ of: i + t, at: [0, 1, 2, 3].map((k) => .5 * (2 * from[k]! + (to[k]! - before[k]!) * t + (2 * before[k]! - 5 * from[k]! + 4 * to[k]! - after[k]!) * t * t + (3 * from[k]! - before[k]! - 3 * to[k]! + after[k]!) * t ** 3)) as unknown as At });
  });
  const links: { at: At; of: number; ahead: V3 }[] = [];
  let walked = LINK;
  for (const [i, { at, of }] of line.entries()) {
    const was = line[Math.max(0, i - 1)]!.at, next = line[Math.min(line.length - 1, i + 1)]!.at;
    walked += Math.hypot(at[0] - was[0], at[1] - was[1], at[2] - was[2]);
    if (walked < LINK) continue;
    walked = 0;
    links.push({ at, of, ahead: long(minus([next[0], next[1], next[2]], [was[0], was[1], was[2]])) });
  }
  const first = Math.max(0, links.findIndex((l) => l.of >= up)), backs: V3[] = [];
  const square = (back: V3, ahead: V3): V3 => { const s = dot(back, ahead); return long([back[0] - ahead[0] * s, back[1] - ahead[1] * s, back[2] - ahead[2] * s]); };
  const [a, b] = links[first]!.ahead;
  backs[first] = square([-b, Math.abs(a) + .001, 0], links[first]!.ahead);
  for (let i = first + 1; i < links.length; i++) backs[i] = square(backs[i - 1]!, links[i]!.ahead);
  for (let i = first - 1; i >= 0; i--) backs[i] = square(backs[i + 1]!, links[i]!.ahead);
  for (const [i, { at: [x, y, z, r], of, ahead }] of links.entries()) {
    const over = (1 - turned) * Math.PI / 2 + (rolls && of >= up ? rolled(Math.atan2(ahead[1], ahead[0])) / 2 : 0), c = Math.cos(over), s = Math.sin(over);
    const u = backs[i]!, side = cross(ahead, u), back: V3 = [u[0] * c - side[0] * s, u[1] * c - side[1] * s, u[2] * c - side[2] * s], flank = cross(ahead, back);
    m.turn({ o: [x, y, z], axes: [ahead, back, flank] }, () => {
      const w = LINK * .87;
      m.add(I.jade, -w, -r * .5, -r, 2 * w, r * 1.4, 2 * r, "hide");
      m.add(I.beard, -w, -r * .9, -r * .82, 2 * w, r * .5, 1.64 * r, "bed");
      if (r > 1.6) m.add(I.coal, -w, r * .8, (ZIGZAG[i % ZIGZAG.length]! - .3) * r, 2 * w, r * .24, r * .6, "hide");
    });
  }
}

/** Its neck as it stands (the figure's, adder.ts), thrown back, bent over with its head on the ground, and as it lies there, stretched out from the edge to its head; the last place of each is in its head. */
const deep = 10;
const STANDS: readonly At[] = [[0, 0, deep, 5.1], [-1, 8, deep, 4.9], [1, 15, deep, 4.7], [7, 21, deep, 4.6], [14, 23, deep, 4.6], [24, 24, deep, 4.6]];
const BACK: readonly At[] = [[0, 0, deep, 5.1], [1, 8, deep, 4.9], [5, 16, deep, 4.7], [13, 23, deep, 4.6], [22, 26, deep, 4.6], [32, 28, deep, 4.6]];
const HANGS: readonly At[] = [[0, 0, deep, 5.1], [-1, 8, deep, 4.9], [2, 15, deep, 4.7], [9, 17, 9, 4.6], [18, 13, 8, 4.6], [26, 7, 7, 4.6]];
const LIES: readonly At[] = [[0, 3.6, 5, 5.1], [5, 4.4, 9, 4.9], [10, 4.4, 11, 4.8], [15, 4.4, 11, 4.7], [21, 4.6, 9, 4.6], [28, 5, 7, 4.6]];
/** Its head so far (cells) out of its place toward her, and so far up, as the blow finds it in its bite (adder-bites.ts); and what is left of that as the blow throws it back. */
type Out = { readonly far: number; readonly up: number };
const IN: Out = { far: 0, up: 0 };
const leftOf = ({ far, up }: Out, e: number): Out => { const left = 1 - out(part(e, 0, FALL.back)); return { far: far * left, up: up * left }; };
/** Its neck with its head there. */
const stretched = (x: number, y: number): readonly (readonly [number, number])[] => [[0, 0], [x * .06 - 1, 9], [x * .2, 12], [x * .45, 13], [x * .73, 10 + y * .2], [x + 3, y + 1]];
function standsAt({ far, up }: Out): readonly At[] {
  const on = straight(far), way = stretched(HEAD[0] - far, HEAD[1] + up);
  return STANDS.map(([x, y, z, r], i) => [mix(x, way[i]![0], on), mix(y, way[i]![1], on), z, r]);
}
/** Which of them its neck is on its way between, `e` ms in, each place of it by itself: the higher, the sooner it is slack. */
function neckAt(e: number, from: Out): readonly At[] {
  const n = STANDS.length - 1;
  return standsAt(leftOf(from, e)).map((from, i) => {
    const high = i / n, thrown = out(part(e, 0, FALL.back)), slack = fall(part(e, FALL.back + 20, FALL.lands)), falls = both(part(e, FALL.lands - 60 + (1 - high) * 120, FALL.slack - high * 120));
    return from.map((v, k) => mix(mix(v + (BACK[i]![k]! - STANDS[i]![k]!) * thrown, HANGS[i]![k]!, slack), LIES[i]![k]!, falls)) as unknown as At;
  });
}
/** Its head flat on the ground. */
const HEAD_LIES = { x: 20, y: 6.4 } as const;
function headAt(e: number, from: Out): HeadAt {
  const { far, up } = leftOf(from, e);
  const thrown = out(part(e, 0, FALL.back)), falls = fall(part(e, FALL.back, FALL.lands)), hop = 4 * part(e, FALL.lands, FALL.again) * (1 - part(e, FALL.lands, FALL.again));
  return {
    x: mix(HEAD[0] - far + 8 * thrown, HEAD_LIES.x, falls), y: mix(HEAD[1] + up + 5 * thrown, HEAD_LIES.y, falls) + 3 * hop, z: 0,
    a: mix(-.62 * thrown, .3 * (1 - part(e, FALL.lands - 40, FALL.lands + 60)), falls) + .06 * hop, open: 3 + 7 * thrown * (1 - part(e, FALL.lands - 120, FALL.lands)) + 2 * hop,
    eyes: false, tongue: .55 * both(part(e, FALL.again + 120, FALL.tongue)),
  };
}
const built = (e: number, tail: readonly At[] = [], from = IN): Model => {
  const m = new Model();
  body(m, [...tail, ...neckAt(e, from)], both(part(e, FALL.back, FALL.slack)), tail.length, from.far > 0);
  headOf(m, headAt(e, from));
  return m;
};

type Pic = { readonly raster: Raster; readonly x: number; readonly y: number };
const seen = (p: Pic): Sprite => ({ img: surface(p.raster), x: p.x, y: p.raster.h - p.y });

/** The place that is seen `right` of the figure's own corner and `up` over it, for one that is at the height `y`. */
const seenAt = (right: number, up: number, y: number, r: number): At => { const z = (up - y + right / 4) / (.5 + .625 / 4); return [right - .625 * z, y, z, r]; };
/** The rest of it, from its end to its foot, thinner and thinner: along the ground. */
const TAIL: readonly At[] = [seenAt(-52, 1, 1, .7), seenAt(-44, -2, 1.6, 1.7), seenAt(-36, -3, 2.4, 2.7), seenAt(-28, -2, 3, 3.6), seenAt(-20, 0, 3.4, 4.2), seenAt(-13, 1, 3.8, 4.6), seenAt(-6, 3, 4, 4.9)];
/** Or forward over the edge, `down` cells under its corner, and hanging there `free` cells more. */
function hanging(down: number, free: number): readonly At[] {
  const right = -17 - .12 * down, [x, , z] = seenAt(right, 3 - down, 3, 1), low = (u: number): At => [x + 2.6 * Math.sin(u * 5), 1 - free * u, z - 3.5, mix(4, .7, u ** 1.4)];
  return [low(1), low(.72), low(.42), low(.16), seenAt(right, 4 - down, 3.4, 4.3), seenAt(right + 1, 4.4 - down * .62, 4.4, 4.6), seenAt(right * .72, 4.4 - down * .22, 4.4, 4.9)];
}
/** Its end is so large on the blocks, where it has come off the piece before it, and lies so high over them. */
const CUT = 3.7, ROW = 2.7;
/** Or as it stood: from the end of the row, `dx` left of its foot and `dy` under it, up to there (the page's, adder.ts `neckTo`). */
const standing = (dx: number, dy: number): readonly At[] =>
  ([[0, 0, CUT], [.05, 0, 4.6], [.32, .01, 5], [.55, .1, 5.2], [.74, .28, 5.2], [.92, .6, 5.2], [1, .92, 5.2]] as const).map(([u, v, r]) => seenAt(dx * (u - 1), dy * (v - 1) + 3, 3, r));
/** On its way from the one to the other, `e` ms in: slack from its head on. */
const slides = (e: number, from: readonly At[], to: readonly At[]): readonly At[] =>
  from.map((a, i) => { const u = both(part(e, FALL.lands - 260 + 55 * (from.length - i), FALL.slack)); return a.map((v, k) => mix(v, to[i]![k]!, u)) as unknown as At; });
const ART = "enemy/delve_adder";
/** So many cells under its foot's place its own part of it lies, `k` to one of its own. */
const low = cached(3, (k) => built(FALL.all).stand(false, Number(k)).y);
/** The way it lies in the end, from its end to its foot, on ground that is cut off so (remains.ts). */
const rest = (k: number, { at, free }: Edge): readonly At[] => (free >= 12 * k ? hanging((low(String(k)) + at) / k, Math.min(34, free / k - 5)) : TAIL);
const still = cached(6, (key): Pic => { const [k, at, free] = JSON.parse(key) as [number, number, number]; return built(FALL.all, rest(k, { at, free })).stand(false, k); });
/** What is left of it, for the room it was felled in (rock.ts) and the pictures of a run (cut.ts), `k` cells to one of its own. */
export const lies = cached(6, (key): Left => {
  const [k] = JSON.parse(key) as [number], { raster, x, y } = still(key), own = corner(ART, k), bare = built(FALL.all).stand(false, k);
  return { raster, x: x + bare.raster.w / 2 - bare.x, foot: y - bare.y, feet: { x: x - own.x, up: y - own.up } };
});

export class Adder extends Boss {
  protected override readonly falls = FALL.all;
  protected override readonly thrown = [FALL.back, FALL.lands] as const;
  /**
   * Its neck, which the page draws while it stands, from the end of the row up to it. 2026-12-24, as asked: "The shape it fells into
   * stays: stretched out, the neck over the edge, on both pages." It lay so in the fight, and coiled up on the page after.
   */
  override hasNeck(): boolean { return this.fell !== null || this.entry !== null; }

  /** When it set out to come in, and the way it goes, once the page has said how it is going to lie. */
  private entry: { readonly t0: number; line: readonly Lain[]; way: WayIn | null } | null = null;
  override comesIn(t: number) { this.entry = { t0: t, line: [], way: null }; }
  override isComing(who: string, now: number): boolean { return this.entry !== null && who === this.who && now < this.entry.t0 + SLIDES.ms; }
  override asksHowHeLies(): boolean { return this.entry !== null && this.entry.line.length === 0; }
  override toldHowHeLies(line: readonly Lain[]) { if (this.entry !== null) this.entry.line = line; }
  /** On its way in it is all drawn here, over the course where the page has a picture for it, and on there till the page has its own. */
  override draws({ hall, over, home, y, height, still }: Drawn) {
    const come = this.entry;
    if (come === null || still) return null;
    const e = hall.t - come.t0, in_ = e >= SLIDES.ms;
    if (in_ && (over === null || e > SLIDES.ms + 400)) this.entry = null;
    if (this.entry === null) return null;
    const v = over === null ? hall : { ...hall, stamp: over }, k = Math.max(1, Math.round(height / v.unit)) / tallOf(ART), foot = corner(ART, k);
    if (come.way === null && come.line.length > 0) come.way = wayIn(come.line, home + foot.x * v.unit, y - foot.up * v.unit, k * v.unit);
    const head = come.way === null ? { x: home, y } : comesIn(v, come.way, Math.min(e, SLIDES.ms), hall.spots, k), size = height * .6;
    return in_ ? null : { x: head.x - size / 2, y: head.y - size / 2, w: size, h: size };
  }

  /** Its bite at her, on its way there or back. */
  private bites: Bites | null = null;
  /** Its neck comes out of the ground: only its head goes to her. */
  override readonly rooted = true;
  override strikes(lands: readonly number[], him: Body, her: { readonly x: number; readonly y: number; readonly tall: number }, unit: number) { this.bites = lands.length === 0 ? null : bitesOf(lands, him, her, unit); }
  override art(art: string, now: number): string {
    if (this.bites !== null && bitten(this.bites, now)) this.bites = null;
    return this.bites === null ? art : bitesNow(art, this.bites, now);
  }
  override moving(now: number): boolean { return super.moving(now) || this.entry !== null || (this.bites !== null && !bitten(this.bites, now)); }
  /** Where the blow that fells it finds its head: what strikes back at its bite has it at her. */
  private found = IN;
  override goesDown(body: Body, t: number) {
    super.goesDown(body, t);
    const u = this.bites === null ? 0 : outAt(this.bites, t);
    this.found = this.bites === null ? IN : { far: this.bites.far * u, up: this.bites.up * u };
  }
  protected override clear() {
    super.clear();
    this.entry = null;
    this.bites = null;
    this.found = IN;
  }

  override fallen(v: Hall, _stands: Stands, front: boolean) {
    const f = this.goingTo(v.t);
    if (f === null || !front) return;
    const e = v.t - f.t0, k = Math.max(1, Math.round(f.height / v.unit)) / tallOf(f.art), c = k * v.unit, foot = corner(ART, k), edge = this.rests?.edge ?? { at: 0, free: 0 };
    const home = f.x + foot.x * v.unit, floor = f.y - foot.up * v.unit, [a, b] = v.spots.slice(-2);
    if (e >= FALL.all) put(v, seen(still(JSON.stringify([k, edge.at, edge.free]))), home, floor);
    else {
      const to = rest(k, edge), row = a === undefined || b === undefined ? to : standing((home - (b + (b - a) / 2)) / c, (v.tread.y - ROW * c - floor) / c);
      put(v, seen(built(e, slides(e, row, to), this.found).stand(false, k)), home, floor);
    }
    burst(v, part(e, FALL.lands, FALL.lands + 260), 180, 10, home + 16 * c, floor - 4 * c, 40 * c, 7 * c, [I.granite, I.tile]);
  }
}
