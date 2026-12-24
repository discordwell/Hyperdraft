// What a carriage or Daisy throws at a foe, on its way from her to him (blow.ts `Shot`), or a machine at the train
// (drives.ts): it leaves in the last of the
// wind-up and lands with the blow, so a foe is struck by something seen to come. What it leaves where it lands is a few
// shapes and no more; the star is the shell's.

import { DRAW, PAINT } from "../skin.tsx";
import type { Shot, Size } from "../blow.ts";
import { SHOT_MS } from "../blow.ts";
import type { Marks, Pen, Point } from "./marks.ts";
import { out, over, scrap, star } from "./marks.ts";
import { chip } from "./pot.ts";

/** All that flies on its own: what the train throws, a ladle's slag, the Ice Car's block, the Riverboat Queen's chips, Doctor Sulfur's bottles and his weight, and the Devil's gravy. */
export type Missile = Shot | "slag" | "ice" | "chips" | "bottle" | "weight" | "gravy";

/** How long the mouth it leaves shows a flash, and how long its streak takes to run in once it has landed. */
const MOUTH_MS = 60;
const RUNS_IN_MS = 45;
/** How long what it leaves is seen. */
const LEAVES_MS = 260;
/** The smallest it is drawn, as a share of its size at scale 1: behind a long train it is still a thing one sees go. */
const LEAST = 0.8;

/** Slag, as it leaves the ladle's lip and lands: a lump of it and its drops, white where it is hottest. */
function slag(pen: Pen, r: number, line: number): void {
  pen.poly([-3.4 * r, 0.05 * r, -1.6 * r, -0.62 * r, -0.3 * r, -0.95 * r, 0.8 * r, -0.55 * r, 1.1 * r, 0.15 * r, 0.5 * r, 0.85 * r, -0.7 * r, 0.8 * r, -1.8 * r, 0.45 * r], DRAW.lamp, line);
  pen.poly([-1.2 * r, 0, -0.1 * r, -0.55 * r, 0.6 * r, -0.1 * r, 0.1 * r, 0.45 * r], DRAW.white);
  pen.dot(-3.9 * r, 0.75 * r, 0.32 * r, DRAW.lamp, line).dot(-2.7 * r, -1.15 * r, 0.26 * r, DRAW.lamp, line);
}

/** Gravy off a plate, and its drops. */
function gravy(pen: Pen, r: number, line: number): void {
  pen.poly([-3.2 * r, -0.2 * r, -1.7 * r, -0.8 * r, -0.4 * r, -0.7 * r, 0.5 * r, -1.05 * r, 1.25 * r, -0.2 * r, 0.9 * r, 0.75 * r, -0.2 * r, 0.7 * r, -1.1 * r, 1 * r, -2.1 * r, 0.35 * r], DRAW.patch, line);
  pen.poly([-1.3 * r, -0.3 * r, 0.1 * r, -0.5 * r, 0.6 * r, -0.25 * r, -0.4 * r, 0], DRAW.muzzle);
  pen.dot(-3.8 * r, 0.6 * r, 0.34 * r, DRAW.patch, line).dot(-2.6 * r, -1.35 * r, 0.28 * r, DRAW.patch, line).dot(1.9 * r, -0.9 * r, 0.24 * r, DRAW.patch, line);
}

/** A block of ice out of a pair of tongs, its near face, its top and one side. */
function ice(pen: Pen, r: number, line: number): void {
  pen.poly([-r, -0.7 * r, -0.45 * r, -1.15 * r, 1.25 * r, -1.15 * r, 1.25 * r, 0.45 * r, 0.75 * r, 0.95 * r, -r, 0.95 * r], DRAW.steel, line);
  pen.poly([-0.86 * r, -0.6 * r, 0.7 * r, -0.6 * r, 0.7 * r, 0.82 * r, -0.86 * r, 0.82 * r], DRAW.white);
  pen.poly([-0.72 * r, -0.72 * r, -0.36 * r, -1.02 * r, 1.05 * r, -1.02 * r, 0.7 * r, -0.72 * r], DRAW.white);
}

/** A corked medicine bottle, neck first: his own green glass, and what is left in it. */
export function bottle(pen: Pen, r: number, line: number): void {
  pen.poly([1.5 * r, -0.36 * r, 2.05 * r, -0.36 * r, 2.05 * r, 0.36 * r, 1.5 * r, 0.36 * r], DRAW.patch, line);
  pen.poly([-1.5 * r, -0.62 * r, -1.1 * r, -r, 0.1 * r, -r, 0.75 * r, -0.4 * r, 1.6 * r, -0.4 * r, 1.6 * r, 0.4 * r, 0.75 * r, 0.4 * r, 0.1 * r, r, -1.1 * r, r, -1.5 * r, 0.62 * r], DRAW.moon, line);
  pen.poly([-1.2 * r, -0.1 * r, 0.35 * r, -0.1 * r, 0.05 * r, 0.7 * r, -1 * r, 0.7 * r, -1.2 * r, 0.45 * r], DRAW.lamp);
}

/** A strong man's weight, along its bar: an iron ball at either end. */
export function weight(pen: Pen, r: number, line: number): void {
  pen.poly([-2.4 * r, -0.26 * r, 2.4 * r, -0.26 * r, 2.4 * r, 0.26 * r, -2.4 * r, 0.26 * r], DRAW.steel, line);
  for (const side of [-1, 1]) pen.dot(side * 2.2 * r, 0, r, DRAW.iron, line).dot(side * 2.2 * r - 0.3 * r, -0.34 * r, 0.28 * r, DRAW.steel);
}

/**
 * How large each is by its blow's size, px at scale 1: iron's half length and half height, how round a puff, an ember, a
 * lump of slag, a block of ice, a ball and a bottle are, how far apart a handful flies, and how thick the streak behind them is. A
 * heavy one is half as large again as a hit, and a crushing one twice that: 17 and 60 are told apart before they land
 * (2026-12-24).
 */
const IRON = [[17, 6], [24, 8.4], [38, 13], [72, 24]] as const;
const STEAM = [10, 14, 19, 28] as const;
const EMBER = [9, 12, 16, 25] as const;
const ICE = [11, 14, 19, 29] as const;
const BALL = [3.6, 4.6, 6.5, 9] as const;
const CHIP = [13, 15, 18, 24] as const;
const BOTTLE = [12, 15, 20, 30] as const;
const WEIGHT = [14, 17, 22, 32] as const;
/** Where each chip of a handful is, in halves of its width: so many of them as the blow is heavy. */
const CHIPS = [[0, 0], [-1.7, -0.75], [-1.9, 0.95], [-3.5, 0.1], [0.5, -1.35], [-3.7, -1.5], [-0.4, 1.6], [-5.2, 0.7]] as const;
const APART = [1, 1, 1.25, 1.75] as const;
const THICK = [4, 6.2, 9, 17] as const;

/** The thing itself, heading along x, `n` its size: 0 a scratch's to 3 a crushing blow's. */
function thing(pen: Pen, kind: Missile, n: Size, k: number, chips: string): void {
  const line = Math.max(1.5, 3 * k);
  if (kind === "iron") {
    const [l, h] = IRON[n];
    pen.poly([-l, -h, l * 0.45, -h, l, 0, l * 0.45, h, -l, h], DRAW.iron, line);
    pen.poly([-l * 0.86, -h * 0.68, l * 0.4, -h * 0.68, l * 0.66, -h * 0.1, -l * 0.86, -h * 0.1], DRAW.steel);
  } else if (kind === "steam") {
    const r = STEAM[n];
    pen.puff([[-4.6 * r, -0.1 * r, r * 0.3], [-3.6 * r, 0.12 * r, r * 0.44], [-2.5 * r, -0.14 * r, r * 0.62], [-1.4 * r, 0.16 * r, r * 0.82], [-0.2 * r, -0.1 * r, r], [0.8 * r, 0.1 * r, r * 0.78]], DRAW.white, line / k);
  } else if (kind === "slag") slag(pen, EMBER[n], line);
  else if (kind === "gravy") gravy(pen, EMBER[n], line);
  else if (kind === "ice") ice(pen, ICE[n], line);
  else if (kind === "bottle") bottle(pen, BOTTLE[n], line);
  else if (kind === "weight") weight(pen, WEIGHT[n], line);
  else if (kind === "chips") for (const [x, y] of CHIPS.slice(0, 2 * n + 2)) chip(pen, x * CHIP[n], y * CHIP[n], CHIP[n], line, chips);
  else if (kind === "shot") {
    for (const [x, y] of [[0, 0], [-16, -11], [-13, 12], [-32, -2], [10, -8]] as const) pen.dot(x * APART[n], y * APART[n], BALL[n], DRAW.ironDeep, line / k);
  } else {
    const r = EMBER[n];
    pen.poly([-3 * r, 0.1 * r, -1.2 * r, -0.75 * r, -0.7 * r, -0.35 * r, 0.2 * r, -0.95 * r, r, 0, 0.2 * r, 0.95 * r, -0.9 * r, 0.5 * r, -1.5 * r, 0.8 * r], DRAW.lamp, line);
    pen.poly([-0.9 * r, 0, 0, -0.45 * r, 0.55 * r, 0, 0, 0.45 * r], PAINT.ash);
  }
}

/** The ink of the streak behind it, or none behind steam, which is its own. */
const STREAK: Readonly<Record<Missile, string | null>> = { iron: DRAW.white, shot: DRAW.white, ember: DRAW.lamp, slag: DRAW.lamp, ice: DRAW.white, steam: null, chips: DRAW.white, bottle: DRAW.white, weight: DRAW.white, gravy: DRAW.patch };

/** What is left where it lands: chips of what was struck, or a breath of steam, going on the way the blow went. */
function leaves(marks: Marks, kind: Missile, n: Size, lands: number, at: () => Point, turn: number, k: number, chips: string): void {
  if (kind === "steam") {
    marks.add(lands, lands + LEAVES_MS, (pen, t) => {
      const u = over(t, lands, LEAVES_MS);
      const p = at();
      for (let i = 0; i < 3 + n; i++) {
        const a = turn + (i - (2 + n) / 2) * 0.62;
        const d = (16 + 34 * out(u)) * k * (1 + 0.18 * n);
        pen.at(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, 0, k).puff([[0, 0, (9 + 2 * n) * (1 - u)], [8, -5, (6 + n) * (1 - u)]], DRAW.white, 3);
      }
    });
    return;
  }
  if (n === 0) return;
  marks.add(lands, lands + LEAVES_MS, (pen, t) => {
    const u = over(t, lands, LEAVES_MS);
    const p = at();
    for (let i = 0; i < 1 + n; i++) {
      const a = turn + (i - n / 2) * 0.7;
      const d = (20 + (60 + 16 * n) * out(u)) * k;
      pen.at(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d + 46 * k * u * u, a + u * 5, k * (1 - 0.6 * u)).poly(scrap(i, 7 + 1.5 * n), kind === "chips" ? (i % 2 === 1 ? DRAW.paper : chips) : kind === "gravy" ? DRAW.patch : kind === "ice" ? DRAW.white : kind === "bottle" ? DRAW.moon : i % 2 === 1 ? DRAW.lamp : kind === "slag" ? DRAW.white : DRAW.steel, 2.5 * k);
    }
  });
}

/** Throws it from one place to another, both read as each frame is drawn, to land at `lands`; `k`: how large the train is drawn; `flashed`: the flash as it leaves is painted there; `chips`: the ink of the Riverboat Queen's (pot.ts `CHIP_INK`). */
export function shoot(marks: Marks, o: { readonly kind: Missile; readonly size: Size; readonly from: () => Point; readonly to: () => Point; readonly lands: number; readonly k: number; readonly flashed?: boolean; readonly chips?: string }): void {
  const { kind, size, lands, chips = DRAW.devil } = o;
  const leavesAt = lands - SHOT_MS;
  const k = Math.max(LEAST, o.k);
  const line = Math.max(1.5, 3 * k);
  if (o.flashed !== true) marks.add(leavesAt - 20, leavesAt + MOUTH_MS, (pen, t) => {
    const a = o.from();
    const u = over(t, leavesAt - 20, MOUTH_MS + 20);
    pen.at(a.x, a.y, 0, k * (1 - 0.55 * u)).poly(star(17 + 5 * size, 0.42, 7, 0.3), kind === "ice" ? DRAW.white : DRAW.lamp, line);
  });
  marks.add(leavesAt, lands + RUNS_IN_MS, (pen, t) => {
    const [a, b] = [o.from(), o.to()];
    const turn = Math.atan2(b.y - a.y, b.x - a.x);
    const long = Math.hypot(b.x - a.x, b.y - a.y);
    const head = over(t, leavesAt, SHOT_MS) * long;
    const tail = Math.max(0, head - long * 0.62) + (t < lands ? 0 : long * 0.62 * over(t, lands, RUNS_IN_MS));
    const ink = STREAK[kind];
    if (ink !== null && head - tail > 4) {
      const h = THICK[size] * k;
      pen.at(a.x + Math.cos(turn) * head, a.y + Math.sin(turn) * head, turn).poly([0, -h, 0, h, tail - head, 0], ink, Math.max(1.2, 2 * k));
    }
    if (t < lands) {
      pen.at(a.x + Math.cos(turn) * head, a.y + Math.sin(turn) * head, turn, k);
      thing(pen, kind, size, k, chips);
    }
  });
  const [a, b] = [o.from(), o.to()];
  leaves(marks, kind, size, lands, o.to, Math.atan2(b.y - a.y, b.x - a.x), k, chips);
}

/** A blow rings off iron: a few long sparks fly back from where it struck. `back`: the way it came from, radians. */
export function rings(marks: Marks, t: number, at: () => Point, back: number, size: Size, k: number): void {
  const ms = 230;
  marks.add(t, t + ms, (pen, now) => {
    const u = over(now, t, ms);
    const p = at();
    const n = 6 + size;
    for (let i = 0; i < n; i++) {
      const a = back + (i - (n - 1) / 2) * 0.42;
      const near = (12 + 70 * out(u)) * k;
      const long = (44 + 12 * size) * (1 - u) * k * (i % 2 === 0 ? 1 : 0.62);
      pen.at(p.x + Math.cos(a) * near, p.y + Math.sin(a) * near, a).poly([0, -6.5 * k * (1 - u), long, 0, 0, 6.5 * k * (1 - u)], i % 2 === 0 ? DRAW.lamp : DRAW.white, Math.max(1.2, 2.2 * k));
    }
  });
}
