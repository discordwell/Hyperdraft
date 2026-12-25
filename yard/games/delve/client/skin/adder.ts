// The Adder in the game's own blocks (2026-12-24; mechanics/course/foes/adder.ts): one body along a line, thin at the tail
// and thick at the neck. A piece of it lies over each block of her row and is a picture by itself, so that it can lift over
// what is laid there and fall off; its neck goes from the end of the row up to the stage (../adder.tsx); its head and the
// rest of the neck are its figure there (cast.ts).

import { INK as I, UNLIT, tone } from "../skin.tsx";
import type { Drawn } from "./foe-things.ts";
import type { Blow } from "./foes.ts";
import { Model, Raster, cached, type Frame, type Grain, type V3 } from "./voxels.ts";

/** A place along it: so many cells right and up, and half as thick as it is there. */
export type Along = readonly [x: number, y: number, r: number];
export type Put = (middle: V3, axes: Frame["axes"], half: V3, ink: string, grain: Grain) => void;

/** Half as thick as its first and its last piece are, in cells. */
const THIN = 2.1, THICK = 4.6;
/** How far its lit top lies over the line it is drawn along, past half its thickness, in cells: it is as deep as that. */
export const LID = 2.6;
/** Half as thick as piece `i` of `n` is. */
export const thickAt = (i: number, n: number): number => (n < 2 ? THICK : THIN + ((THICK - THIN) * i) / (n - 1));
/** Along its back, one link after another: how far up the dark of its zigzag stands. */
const ZIGZAG = [.75, .35, .05, .35];
/** A link of it is so long. */
export const LINK = 2.2;

/** The middle of its body lies so deep. */
const MIDDLE = 4;
/** How far over (radians) it is rolled where it goes in the direction `a`: not at all until it goes up and back, and all the way where it goes back level. */
export const rolled = (a: number): number => { const u = Math.min(1, Math.max(0, ((a < 0 ? a + 2 * Math.PI : a) - 1.9) / .8)); return a < 0 && a > -Math.PI / 2 ? 0 : Math.PI * u * u * (3 - 2 * u); };

/** The line through `way`, a place at every twentieth of the way from one to the next, or closer. */
export function through(way: readonly Along[]): readonly Along[] {
  const line: Along[] = [];
  way.slice(1).forEach((to, i) => {
    const from = way[i]!, before = way[Math.max(0, i - 1)]!, after = way[Math.min(way.length - 1, i + 2)]!;
    // As close as its links are, however far the neck is stretched.
    const step = Math.min(.05, LINK / 1.5 / Math.hypot(to[0] - from[0], to[1] - from[1]));
    for (let t = 0; t < 1; t += step) line.push([0, 1, 2].map((k) => .5 * (2 * from[k]! + (to[k]! - before[k]!) * t + (2 * before[k]! - 5 * from[k]! + 4 * to[k]! - after[k]!) * t * t + (3 * from[k]! - before[k]! - 3 * to[k]! + after[k]!) * t ** 3)) as unknown as Along);
  });
  line.push(way.at(-1)!);
  return line;
}

/** One link of it, the `n`th from its tail: its middle, the way it goes (the cosine and the sine of that), half as thick as it is there, and how far over it is rolled (`rolled`). */
export function linkOf(put: Put, [x, y, z]: V3, [c, s]: readonly [number, number], r: number, n: number, roll = 0) {
  const on = Math.cos(roll), by = Math.sin(roll), axes: Frame["axes"] = [[c, s, 0], [-s * on, c * on, -by], [-s * by, c * by, on]];
  const over = (part: number, deep: number): V3 => { const p = r * part * on + (deep - MIDDLE) * by; return [x - s * p, y + c * p, z + MIDDLE + (deep - MIDDLE) * on - r * part * by]; };
  put(over(0, 4), axes, [LINK * .87, r, 3.4], I.jade, "hide");
  put(over(-.62, 3.9), axes, [LINK * .87, r * .4, 3.6], I.beard, "bed");
  if (r > 1.6) put(over(ZIGZAG[n % ZIGZAG.length]!, roll === 0 ? .6 : MIDDLE), axes, [LINK * .87, r * .27, roll === 0 ? 1 : MIDDLE], I.coal, "hide");
}

/** Its body along a line through `way`: a dark zigzag on its back, a pale belly. */
function body(put: Put, way: readonly Along[], z = 0) {
  const line = through(way);
  let walked = LINK, n = 0;
  for (const [i, [x, y, r]] of line.entries()) {
    const [u, v] = line[Math.max(0, i - 1)]!;
    walked += Math.hypot(x - u, y - v);
    if (walked < LINK) continue;
    walked = 0;
    const [ahead, behind] = [line[Math.min(line.length - 1, i + 1)]!, line[Math.max(0, i - 1)]!], a = Math.atan2(ahead[1] - behind[1], ahead[0] - behind[0]), c = Math.cos(a), s = Math.sin(a);
    // Where it goes back toward her it rolls over on the way, so that its back is up there too.
    linkOf(put, [x, y, z], [c, s], r, n, rolled(a));
    n++;
  }
}

/** Its body along `way` as a picture, one unit to a cell; (0, 0) of the way is `x` from its left and `y` over its foot. */
function pictured([way, dark]: readonly [readonly Along[], boolean]): Drawn {
  const thick = Math.max(...way.map(([, , r]) => r)) + 1, xs = way.map(([x]) => x), ys = way.map(([, y]) => y);
  const x = Math.ceil(thick - Math.min(...xs)), y = Math.ceil(thick - Math.min(...ys));
  const r = new Raster(x + Math.ceil(Math.max(...xs) + thick + 4), y + Math.ceil(Math.max(...ys) + thick + LID));
  body((middle, axes, half, ink, grain) => r.turned([middle[0] + x, middle[1] + y, middle[2]], axes, half, ink, grain), way);
  const { pixels } = r.contact();
  if (dark) pixels.forEach((ink, i) => { if (ink) pixels[i] = tone(ink, -UNLIT); });
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 ${r.w} ${r.h}" preserveAspectRatio="none" shape-rendering="crispEdges">${r.paths()}</svg>`, w: r.w, h: r.h, x, y };
}
const drawn = cached(96, (key) => pictured(JSON.parse(key) as [Along[], boolean]));
const near = (n: number): number => Math.round(n * 4) / 4;
/** Its picture along `way`. */
export const along = (way: readonly Along[], dark: boolean): Drawn => drawn(JSON.stringify([way.map((p) => p.map(near)), dark]));

/** Piece `i` of `n` over a block `w` cells wide: its middle `y` up, its ends at `ends`. (0, 0) is the block's left edge, at the height those are told from. */
export function wayOver(i: number, n: number, w: number, y: number, ends: readonly [number, number]): readonly Along[] {
  const r = thickAt(i, n), last: Along = [w - .6, ends[1], r * .94];
  return i === 0 ? [[-3.2, ends[0] - 1, .5], [2.6, ends[0], 1.2], [w * .58, y, r], last] : [[.6, ends[0], r * .86], [w / 2, y, r], last];
}

/** Its neck from the end of the row at (0, 0) to the foot of its figure, `dx` right and `dy` up. */
export const neckTo = (dx: number, dy: number): readonly Along[] => [[0, 0, THICK * .8], [2, 0, THICK], [dx * .32, .2, THICK + .4], [dx * .74, dy * .28, THICK + .6], [dx, dy * .92, THICK + .6], [dx, dy + 3, THICK + .5]];

type Stance = Blow & { readonly doing: string; readonly down: boolean; readonly hit: boolean; readonly lift: boolean; readonly strike: boolean };
/** Its neck from the foot of its figure on, as it stands, and where its head is on it. */
export const NECK: readonly Along[] = [[0, 0, 5.1], [-1, 8, 4.9], [2, 16, 4.6], [11, 22, 4.6], [24, 24, 4.6]];
export const HEAD = [21, 23] as const;
/** The same once it is felled: the neck along the ground, and the head flat on it. */
const NECK_LIES: readonly Along[] = [[0, 0, 5.1], [5, 5, 4.9], [12, 5.4, 4.6], [19, 5, 4.6], [26, 4.8, 4.6]];
const HEAD_LIES = [20, 6.4] as const;
/** Its head so far (cells) out of its place toward her, and so far up, as it bites her: its art key's `+` (adder-bites.ts). */
export const outBy = (far: number, up: number): string => `out${Math.round(far)}_${Math.round(up)}`;
const outOf = (doing: string): readonly [far: number, up: number] => { const m = /^out(\d+)_(-?\d+)$/.exec(doing); return m === null ? [0, 0] : [Number(m[1]), Number(m[2])]; };
/** How much of the bow of its neck is gone with its head so far out. */
export const straight = (far: number): number => 1 - (1 - Math.min(1, far / 60)) ** 2;
/** Its neck stretched to a head at (`x`, `y`): up out of the ground, low over it, and into the head from behind. */
const stretched = (x: number, y: number): readonly (readonly [number, number])[] => [[0, 0], [x * .06 - 1, 9], [x * .34, 13], [x * .7, 10 + y * .2], [x + 3, y + 1]];
/** What its bends turn about. */
const FOOT = [3, 4] as const;

/** Its head: where its throat is, how far (radians) its snout is down, how far its mouth is open (3 is shut), whether its eyes burn, and how much of its tongue is out (0 to 1). */
export type HeadAt = { readonly x: number; readonly y: number; readonly z: number; readonly a: number; readonly open: number; readonly eyes: boolean; readonly tongue: number };
export function headOf(m: Model, { x, y, z, a, open, eyes, tongue }: HeadAt) {
  const c = Math.cos(a), n = Math.sin(a);
  m.turn({ o: [x + 10, y + 3, z], axes: [[c, n, 0], [-n, c, 0], [0, 0, 1]] }, () => m.joint(-10, -3, 0, () => headIs(m, open, eyes, tongue)));
}
/** The head itself, its throat at (0, 0, 0). `round`: its far side has what its near side has, for one that is seen to turn. */
export function headIs(m: Model, open: number, eyes: boolean, tongue: number, round = false) {
  const b = m.add.bind(m), sides = (ink: string, x: number, y: number, z: number, w: number, h: number, d: number, grain?: Grain) => { b(ink, x, y, z, w, h, d, grain); if (round) b(ink, x, y, 7 - z - d, w, h, d, grain); };
  b(I.jade, 0,0,-4, 22,9,15, "hide"); b(I.jade, -10,0,-3, 11,6.6,13, "hide"); b(I.jade, 7,9,-3, 14,3,13, "hide");
  sides(I.coal, 8,9,-4, 10,2,2, "hide"); sides(I.coal, -2,5.6,-4, 10,2,2, "hide");
  if (eyes) { sides(I.flame, 3.3,3.4,-5, 4.4,3,2, "glass"); sides(I.coal, 5,3.4,-5.4, 1.4,3,1); }
  b(I.wine, 6,-open,-1, 13,open,10); b(I.beard, -8,-open-3,-2, 26,3,12, "bed");
  for (const at of [-8, -2]) sides(I.rime, at,-4.6,-3.4, 2,4.8,1.6, "steel");
  const long = 20 * tongue, z = round ? 3 : -6;
  if (long >= 1) { b(I.scarf, -2-long,-open+1,z, long,1.2,1); b(I.scarf, -5-long,-open+2.2,z, 3,1.2,1); b(I.scarf, -5-long,-open-.2,z, 3,1.2,1); }
}

/** Its figure: the neck out of the ground and the head, long and broad, that looks at her. */
export function adder(m: Model, s: Stance) {
  // Felled, it goes down as far as its fall has bent it.
  const lies = s.down ? 1 : s.hit ? Math.min(1, Math.max(0, -s.bend / 90)) : 0, to = (a: number, b: number): number => a + (b - a) * lies;
  // The higher a part of it is, the further it goes with a bend.
  const bent = ([x, y]: readonly [number, number]): readonly [number, number] => {
    const k = Math.min(1, Math.max(0, y / 24)), a = (-(s.bend * .34 + s.tilt * .6) * k * Math.PI) / 180, [dx, dy] = [x - FOOT[0], y - FOOT[1]];
    return [FOOT[0] + dx * Math.cos(a) - dy * Math.sin(a) + s.reach * 1.4 * k, Math.max(4, FOOT[1] + dx * Math.sin(a) + dy * Math.cos(a) + (s.rise - s.low) * k)];
  };
  const [far, up] = outOf(s.doing), on = straight(far), out = stretched(HEAD[0] - far, HEAD[1] + up), goes = (a: number, b: number): number => a + (b - a) * on;
  body((middle, axes, [w, h, d], ink, grain) => m.turn({ o: middle, axes }, () => m.add(ink, -w, -h, -d, 2 * w, 2 * h, 2 * d, grain)), NECK.map(([x, y, r], i): Along => { const [u, v] = i === 0 ? [x, y] : bent([x, y]), down = NECK_LIES[i]!, [a, b] = out[i]!; return [to(goes(u, a), down[0]), to(goes(v, b), down[1]), r]; }), 6);
  // Its head goes with the bend of its neck: down as it strikes, up as it draws back.
  const [bx, by] = bent(HEAD), hx = goes(bx, HEAD[0]) - far, hy = goes(by, HEAD[1]) + up, [x, y] = [to(hx, HEAD_LIES[0]), to(hy, HEAD_LIES[1])], a = to((-(s.bend * .4 * (1 - on) + s.nod * .25) * Math.PI) / 180, 0), open = 3 + s.jaw * 1.3;
  headOf(m, { x, y, z: 0, a, open, eyes: !s.hit && !s.down, tongue: s.jaw < 4 && far === 0 ? 1 : 0 });
}
