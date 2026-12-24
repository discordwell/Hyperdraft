// The Adder comes in (2026-12-24, as asked: "one body from its first frame. The head comes up where the neck goes into the
// ground at the left end of her row, and draws the neck after it over to the right"): its head breaks out of the ground
// before her first block, slides over the blocks and up onto the stage, and turns to her there; all of its body comes along
// behind, thick at the neck and thin at the tail, until its end lies where the page has it (../adder.tsx). Its neck stood
// there in one frame before, with nothing on it, and its head slid in from the other side.

import { INK as I } from "../skin.tsx";
import { SLIDES } from "../foe-looks.ts";
import { LINK, NECK, headIs, linkOf, through, type Along } from "./adder.ts";
import { both, burst, out, part, put, type Lain, type Sprite } from "./boss.ts";
import { surface } from "./paint.ts";
import type { View } from "./pieces.ts";
import { Model, Raster, cached, type V3 } from "./voxels.ts";

/** A place it goes over: how far along that is, where on the stage (px), what it lies on there, and half as thick as it is in the end (cells). */
type On = { readonly s: number; readonly x: number; readonly y: number; readonly r: number };
/** Its way in: every place of it, in order, how long that is, and one cell of it in px. */
export type WayIn = { readonly on: readonly On[]; readonly long: number; readonly c: number };

/** Its head is so far in the ground as it sets out, in cells of its own. */
const UNDER = 13;
/** Over the hole it comes up in a bow so high and so long, which is flat again by the time its tail is there. */
const BOW = { high: 11, long: 40 } as const;

/** The way through how it is going to lie on the page (`line`), and on up to the head of a figure whose own corner is at (`x`, `y`). */
export function wayIn(line: readonly Lain[], x: number, y: number, c: number): WayIn {
  const rest = [...line, ...NECK.map(([a, b, r]): Lain => [x + a * c, y - (b - a / 4) * c, r])];
  // Two that all but meet are one place: a line through both would turn back on itself.
  const apart = rest.filter((p, i) => i === 0 || Math.hypot(p[0] - rest[i - 1]![0], p[1] - rest[i - 1]![1]) > 2.5 * c);
  const on: On[] = [];
  for (const [a, b, r] of through(apart.map(([a, b, r]): Along => [a / c, -b / c, r]))) {
    const was = on.at(-1), low = -b + r;
    on.push({ s: was === undefined ? 0 : was.s + Math.hypot(a - was.x / c, low - was.y / c), x: a * c, y: low * c, r });
  }
  return { on, long: on.at(-1)!.s, c };
}
function placeAt({ on }: WayIn, s: number): On {
  let low = 0, high = on.length - 1;
  while (high - low > 1) { const mid = (low + high) >> 1; if (on[mid]!.s > s) high = mid; else low = mid; }
  const a = on[low]!, b = on[high]!, u = Math.min(1, Math.max(0, (s - a.s) / (b.s - a.s || 1)));
  return { s, x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, r: a.r + (b.r - a.r) * u };
}
/** How far along its head is, `e` ms in: it bursts out, slides, and comes to rest. */
export const headAt = (w: WayIn, e: number): number => {
  const u = part(e, 0, SLIDES.there);
  return -UNDER + (w.long + UNDER) * (.3 * out(u) + .7 * both(u));
};

const TURN = 6, FIRM = 2;
/** A link of it, going so many degrees up, half as thick as `r`. */
const links = cached(400, (key): Sprite => {
  const [turn, r, n, k] = JSON.parse(key) as [number, number, number, number], a = turn * Math.PI / 180, half = Math.ceil((r + LINK + 5) * k), raster = new Raster(2 * half, 2 * half);
  linkOf((middle, axes, size, ink, grain) => raster.turned(middle.map((v, i) => v * k + (i < 2 ? half : 0)) as unknown as V3, axes, size.map((v) => v * k) as unknown as V3, ink, grain), [0, 0, 0], [Math.cos(a), Math.sin(a)], r, n);
  return { img: surface(raster.contact()), x: half, y: half };
});
/** Its head by the end of its neck, going so many degrees up and turned so many from the right toward her, its lowest `buried` cells in the ground. */
const heads = cached(60, (key): Sprite => {
  const [up, turned, open, tongue, k] = JSON.parse(key) as [number, number, number, number, number], p = up * Math.PI / 180, t = turned * Math.PI / 180, m = new Model();
  const x: V3 = [-Math.cos(t) * Math.cos(p), -Math.sin(p), Math.sin(t) * Math.cos(p)], y: V3 = [-Math.cos(t) * Math.sin(p), Math.cos(p), Math.sin(t) * Math.sin(p)];
  const z: V3 = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
  m.turn({ o: [0, 0, 3.5], axes: [x, y, z] }, () => m.joint(-3, -1, -3.5, () => headIs(m, open, true, tongue, true)));
  const s = m.stand(false, k);
  return { img: surface(s.raster), x: s.x, y: s.raster.h - s.y };
});
const step = (v: number, by: number): number => Math.round(v / by) * by;

/** `s` with nothing of it under `floor` (px down the stage). */
function above(v: View, s: Sprite, x: number, y: number, floor: number) {
  const top = (Math.round(y / v.unit) - s.y) * v.unit, rows = Math.min(s.img.height, Math.round((floor - top) / v.unit));
  if (rows <= 0) return;
  if (rows === s.img.height) return put(v, s, x, y);
  const cut = document.createElement("canvas");
  cut.width = s.img.width;
  cut.height = rows;
  cut.getContext("2d")!.drawImage(s.img, 0, 0);
  put(v, { ...s, img: cut }, x, y);
}

/** All of it, `e` ms in, on `v`; `spots`: the middle of each of her blocks. Where its head is then (px). */
export function comesIn(v: View, w: WayIn, e: number, spots: readonly number[], k: number): { readonly x: number; readonly y: number } {
  const { c, long } = w, head = headAt(w, e), hole = w.on[0]!, floor = hole.y + 2 * c, bow = BOW.high * (1 - both(part(e, SLIDES.there * .35, SLIDES.there * .8)));
  const eased = 1 - both(part(e, SLIDES.there * .7, SLIDES.there + 60)), settles = 1.6 * Math.sin(Math.PI * part(e, SLIDES.there - 40, SLIDES.ms)) * (1 - part(e, SLIDES.there, SLIDES.ms));
  /** Where the middle of it is, `s` along the way, for a part half as thick as `r`. */
  const at = (s: number, r: number): readonly [number, number] => {
    const p = placeAt(w, s), over = s < 0 ? bow * .5 + s : s < BOW.long ? bow * Math.sin(Math.PI * (.17 + .83 * s / BOW.long)) : 0;
    const waves = s < 0 ? 0 : 1.2 * eased * Math.sin(s / 8 - e / 50) * Math.min(1, s / 12, Math.max(0, head - s) / 10);
    return [p.x, p.y - (r + Math.max(-UNDER, over) + waves + settles * part(s, long - 40, long)) * c];
  };
  // From its end on: what is nearer its head lies over what follows.
  const first = Math.max(0, Math.ceil((long - head) / LINK));
  for (let n = first; n * LINK < long; n++) {
    const s = head - long + n * LINK, r = placeAt(w, n * LINK).r, [x, y] = at(s, r), [x0, y0] = at(s - 2, r), [x1, y1] = at(s + 2, r);
    if (y - r * c > floor) continue;
    above(v, links(JSON.stringify([step(Math.atan2(y0 - y1, x1 - x0) * 180 / Math.PI, TURN), step(r, 1 / FIRM), n % 4, k])), x, y, floor);
  }
  const r = NECK.at(-1)![2], [x, y] = at(head, r), [x0, y0] = at(head - 7, r), turns = both(part(e, ...SLIDES.turns)), up = Math.atan2(y0 - y, x - x0) * 180 / Math.PI;
  // It rises out of the hole with its snout up, and looks along its way from then on.
  const nods = Math.max(-35, Math.min(62, head < 6 ? 62 : up)) * (1 - turns), hisses = Math.sin(Math.PI * part(e, SLIDES.turns[0], SLIDES.ms));
  above(v, heads(JSON.stringify([step(nods, 10), step(180 * turns, 15), 3 + step(4 * hisses, 1), step(part(e, SLIDES.turns[1] - 40, SLIDES.ms), .5), k])), x + 3.5 * .625 * c, y - 3.5 * .5 * c, floor);
  if (e < SLIDES.there) burst(v, part(e, 0, 420), 71, 22, hole.x + 4 * c, floor, 40 * c, 16 * c, [I.oak, I.bark, I.granite, I.tile]);
  for (const [i, spot] of spots.entries()) {
    const on = w.on.find((p) => p.x >= spot);
    if (on === undefined || head < on.s) continue;
    // Each block it goes over gives a little dust under it, once.
    let since = 0;
    while (since < 200 && headAt(w, e - since) > on.s) since += 20;
    burst(v, part(since, 0, 200), 90 + i, 6, spot, on.y, 26 * c, 4 * c, [I.ash, I.granite]);
  }
  return { x, y };
}
