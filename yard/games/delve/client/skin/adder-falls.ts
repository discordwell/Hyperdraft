// The Adder's fall (2026-12-24): the blow throws its head back, its neck goes slack from the head down, the head comes down
// flat on the ground, and the neck falls round before it and lies still. The rest of it, out over the blocks she has just
// knocked it off (../adder.tsx), lies there with it. What is left in the room after has the end of it over the cut edge of the ground.

import { INK as I } from "../skin.tsx";
import { HEAD, LINK, headOf, type HeadAt } from "./adder.ts";
import { Boss, both, burst, corner, fall, out, part, put, type Hall, type Sprite, type Stands } from "./boss.ts";
import { plain, tallOf } from "./cast.ts";
import { surface } from "./paint.ts";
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
 * to the top (1). Its back is up at the place `up` of the way, and goes on from there as the body bends.
 */
function body(m: Model, way: readonly At[], turned: number, up: number) {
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
  const over = (1 - turned) * Math.PI / 2, c = Math.cos(over), s = Math.sin(over);
  for (const [i, { at: [x, y, z, r], ahead }] of links.entries()) {
    const u = backs[i]!, side = cross(ahead, u), back: V3 = [u[0] * c - side[0] * s, u[1] * c - side[1] * s, u[2] * c - side[2] * s], flank = cross(ahead, back);
    m.turn({ o: [x, y, z], axes: [ahead, back, flank] }, () => {
      const w = LINK * .87;
      m.add(I.jade, -w, -r * .5, -r, 2 * w, r * 1.4, 2 * r, "hide");
      m.add(I.beard, -w, -r * .9, -r * .82, 2 * w, r * .5, 1.64 * r, "bed");
      if (r > 1.6) m.add(I.coal, -w, r * .8, (ZIGZAG[i % ZIGZAG.length]! - .3) * r, 2 * w, r * .24, r * .6, "hide");
    });
  }
}

/** Its neck as it stands (the figure's, adder.ts), thrown back, bent over with its head on the ground, and as it lies there; the last place of each is in its head. */
const deep = 10;
const STANDS: readonly At[] = [[0, 0, deep, 5.1], [-1, 8, deep, 4.9], [1, 15, deep, 4.7], [7, 21, deep, 4.6], [14, 23, deep, 4.6], [24, 24, deep, 4.6]];
const BACK: readonly At[] = [[0, 0, deep, 5.1], [1, 8, deep, 4.9], [5, 16, deep, 4.7], [13, 23, deep, 4.6], [22, 26, deep, 4.6], [32, 28, deep, 4.6]];
const HANGS: readonly At[] = [[0, 0, deep, 5.1], [0, 9, deep, 4.9], [5, 19, 7, 4.7], [20, 25, 4, 4.6], [38, 20, 4, 4.6], [40, 6, 4, 4.6]];
const LIES: readonly At[] = [[0, 2, 4, 5.1], [5, 4.4, -13, 4.9], [23, 4.4, -23, 4.8], [43, 4.4, -18, 4.7], [51, 4.6, -4, 4.6], [38, 5, 4, 4.6]];
/** Which of them its neck is on its way between, `e` ms in, each place of it by itself: the higher, the sooner it is slack. */
function neckAt(e: number): readonly At[] {
  const n = STANDS.length - 1;
  return STANDS.map((from, i) => {
    const high = i / n, thrown = out(part(e, 0, FALL.back)), slack = fall(part(e, FALL.back + 20, FALL.lands)), falls = both(part(e, FALL.lands - 60 + (1 - high) * 120, FALL.slack - high * 120));
    return from.map((v, k) => mix(mix(mix(v, BACK[i]![k]!, thrown), HANGS[i]![k]!, slack), LIES[i]![k]!, falls)) as unknown as At;
  });
}
/** Its head flat on the ground. */
const HEAD_LIES = { x: 20, y: 6.4 } as const;
function headAt(e: number): HeadAt {
  const thrown = out(part(e, 0, FALL.back)), falls = fall(part(e, FALL.back, FALL.lands)), hop = 4 * part(e, FALL.lands, FALL.again) * (1 - part(e, FALL.lands, FALL.again));
  return {
    x: mix(HEAD[0] + 8 * thrown, HEAD_LIES.x, falls), y: mix(HEAD[1] + 5 * thrown, HEAD_LIES.y, falls) + 3 * hop, z: 0,
    a: mix(-.62 * thrown, .3 * (1 - part(e, FALL.lands - 40, FALL.lands + 60)), falls) + .06 * hop, open: 3 + 7 * thrown * (1 - part(e, FALL.lands - 120, FALL.lands)) + 2 * hop,
    eyes: false, tongue: .55 * both(part(e, FALL.again + 120, FALL.tongue)),
  };
}
const built = (e: number, tail: readonly At[] = []): Model => {
  const m = new Model();
  body(m, [...tail, ...neckAt(e)], both(part(e, FALL.back, FALL.slack)), tail.length);
  headOf(m, headAt(e));
  return m;
};

type Pic = { readonly raster: Raster; readonly x: number; readonly y: number };
export const falling = (e: number, k: number): Pic => built(e).stand(false, k);
const seen = (p: Pic): Sprite => ({ img: surface(p.raster), x: p.x, y: p.raster.h - p.y });
const still = cached(3, (k) => seen(falling(FALL.all, Number(k))));

/** The end of it, thinner and thinner: along the ground. */
const TAIL: readonly At[] = [[-26, 1.2, -22, .7], [-19, 2.2, -14, 2], [-10, 3.6, -3, 3.9]];
/** The place on the ground, at the height `y`, that is seen `right` of the figure's own corner and `up` over it. */
const seenAt = (right: number, up: number, y: number, r: number): At => { const z = (up - y + right / 4) / (.5 + .625 / 4); return [right - .625 * z, y, z, r]; };
/** Or forward over the edge, `down` cells under its corner, and hanging there `free` cells more. It goes down close by its head, so that it lies on nothing of hers at the left. */
function hanging(down: number, free: number): readonly At[] {
  const right = -17 - .12 * down, [x, , z] = seenAt(right, 3 - down, 3, 1), low = (u: number): At => [x + 2.6 * Math.sin(u * 5), 1 - free * u, z - 3.5, mix(4, .7, u ** 1.4)];
  return [low(1), low(.72), low(.42), low(.16), seenAt(right, 4 - down, 3.4, 4.3), seenAt(right + 1, 4.4 - down * .62, 4.4, 4.6), seenAt(right * .72, 4.4 - down * .22, 4.4, 4.9)];
}
/** What is left of it, for the room it was felled in (rock.ts) and the pictures of a run (cut.ts), `k` cells to one of its own: its picture, where its middle is from the left and its foot from the bottom. */
export const lies = cached(6, (key): { readonly raster: Raster; readonly x: number; readonly foot: number } => {
  const [k, at, free] = JSON.parse(key) as [number, number, number], bare = falling(FALL.all, k), mid = bare.raster.w / 2 - bare.x;
  const p = built(FALL.all, free >= 12 * k ? hanging((bare.y + at) / k, Math.min(34, free / k - 5)) : TAIL).stand(false, k);
  return { raster: p.raster, x: p.x + mid, foot: p.y - bare.y };
});

export class Adder extends Boss {
  protected override readonly falls = FALL.all;

  override fallen(v: Hall, _stands: Stands, front: boolean) {
    const f = this.fell;
    if (f === null || !front) return;
    const e = v.t - f.t0, k = Math.max(1, Math.round(f.height / v.unit)) / tallOf(f.art), c = k * v.unit, foot = corner(plain(f.art), k);
    const home = f.x + foot.x * v.unit, floor = f.y - foot.up * v.unit;
    put(v, e >= FALL.all ? still(String(k)) : seen(falling(e, k)), home, floor);
    burst(v, part(e, FALL.lands, FALL.lands + 260), 180, 10, home + 16 * c, floor - 4 * c, 40 * c, 7 * c, [I.granite, I.tile]);
  }
}
