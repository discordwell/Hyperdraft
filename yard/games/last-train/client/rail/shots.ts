// What a carriage or Daisy throws at a foe, on its way from her to him (blow.ts `Shot`), or a machine at the train
// (drives.ts): it leaves in the last of the
// wind-up and lands with the blow, so a foe is struck by something seen to come. What it leaves where it lands is a few
// shapes and no more; the star is the shell's.

import { DRAW, PAINT } from "../skin.tsx";
import type { Shot, Size } from "../blow.ts";
import { SHOT_MS, shotOf } from "../blow.ts";
import type { Marks, Pen, Point } from "./marks.ts";
import { out, over, scrap, star } from "./marks.ts";
import { chip } from "./pot.ts";

/** All that flies on its own: what the train throws, a ladle's slag, the Ice Car's block, the Riverboat Queen's chips, Doctor Sulfur's bottles and his weight, the Devil's gravy, the plate Model Two rolls out, the Gun Van's parcels, the Mail Engine's burning letters and the Mail Van's from its burst sack, the peal of the Chair's bell, the swing of the Turntable's plank, and a bone from under Model T-Bone's stamp. */
export type Missile = Shot | "fan" | "milk" | "slag" | "ice" | "chips" | "bottle" | "weight" | "gravy" | "plate" | "parcels" | "letters" | "mail" | "peal" | "sweep" | "bone";

/** What a card's blow is seen to cross as: steam goes in puffs, but out of Scalding Jet's nozzle in one flat fan of blades, as its picture at work has it. */
export const crossesAs = (kind: string | null): Missile => (kind === "scalding_jet" ? "fan" : shotOf(kind));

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

/** A splash of milk on its way, fat fingers of it before and a string of drops behind: no streak, for a line through it made an arrow of it. */
function milk(pen: Pen, r: number, line: number, k: number): void {
  const rounds = (of: readonly (readonly [number, number, number])[]) => of.map(([x, y, d]) => [x * r, y * r, d * r] as const);
  pen.puff(rounds([[-3.5, 0.05, 0.24], [-2.8, -0.08, 0.38], [-1.9, 0.08, 0.58], [-0.9, -0.06, 0.82], [0.1, 0, 0.95], [0.8, -0.8, 0.5], [1.35, -1.3, 0.32], [1.1, 0.02, 0.6], [1.95, 0.05, 0.42], [2.6, 0, 0.26], [0.7, 0.85, 0.46], [1.2, 1.35, 0.3]]), DRAW.white, line / k);
  pen.poly([-2.4 * r, 0.26 * r, -1 * r, 0.3 * r, 0.3 * r, 0.42 * r, -0.4 * r, 0.62 * r, -1.6 * r, 0.44 * r], DRAW.wash);
  for (const [x, y, d] of rounds([[2, -1.75, 0.24], [3.4, 0.5, 0.24], [-2.7, -0.95, 0.2], [-4.4, 0.35, 0.28], [-5.4, -0.2, 0.18]])) pen.dot(x, y, d, DRAW.white, line / k);
}

/**
 * Steam out of a nozzle, `long` from its point behind to its front, `wide` across there: flat blades from one point, lemon at
 * the root, breaking up in puffs. It is all that is seen of the jet, so it has no streak.
 */
function fan(pen: Pen, long: number, wide: number, line: number, k: number): void {
  const blade = (to: number, share: number, fat: number): number[] => [-long, 0, -0.4 * long, 0.5 * to * wide - fat * wide, (share - 1) * long, share * to * wide, -0.4 * long, 0.5 * to * wide + fat * wide];
  for (const [to, share] of [[-1, 0.86], [1, 0.86], [-0.5, 0.95], [0.5, 0.95], [0, 1]] as const) pen.poly(blade(to, share, 0.2), DRAW.white, line);
  for (const to of [-0.3, 0, 0.3]) pen.poly(blade(to, 0.3, 0.05), DRAW.lamp);
  pen.puff([[-0.9, -1, 0.3], [-0.4, -0.72, 0.42], [0.1, -0.25, 0.46], [0.05, 0.3, 0.44], [-0.45, 0.74, 0.4], [-0.95, 1.02, 0.28]].map(([x, y, r]) => [x! * wide, y! * wide, r! * wide] as const), DRAW.white, line / k);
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

/** A plate still hot from between two rollers, seen along its edge: flat, square before and drawn out behind. */
function plate(pen: Pen, l: number, h: number, line: number): void {
  pen.poly([-2.2 * l, -0.1 * h, -0.9 * l, -0.8 * h, l, -h, 1.12 * l, -0.5 * h, 1.12 * l, 0.8 * h, l, h, -0.9 * l, 0.7 * h], DRAW.lamp, line);
  pen.poly([-1.7 * l, -0.2 * h, -0.8 * l, -0.6 * h, 0.94 * l, -0.76 * h, 0.94 * l, -0.05 * h, -0.8 * l, -0.05 * h], DRAW.white);
}

/** A round parcel tied both ways with red ribbon, its bow on top. */
function parcel(pen: Pen, x: number, y: number, r: number, line: number, k: number): void {
  pen.poly([x, y - 0.95 * r, x - 0.75 * r, y - 1.6 * r, x - 0.85 * r, y - 0.95 * r], DRAW.devil, line).poly([x, y - 0.95 * r, x + 0.75 * r, y - 1.6 * r, x + 0.85 * r, y - 0.95 * r], DRAW.devil, line);
  pen.dot(x, y, r, DRAW.paper, line / k);
  pen.poly([x - 0.18 * r, y - 0.98 * r, x + 0.18 * r, y - 0.98 * r, x + 0.18 * r, y + 0.98 * r, x - 0.18 * r, y + 0.98 * r], DRAW.devil).poly([x - 0.98 * r, y - 0.18 * r, x + 0.98 * r, y - 0.18 * r, x + 0.98 * r, y + 0.18 * r, x - 0.98 * r, y + 0.18 * r], DRAW.devil);
}

/** A letter; `burns`: on fire, its flame behind it. */
function letter(pen: Pen, x: number, y: number, r: number, line: number, burns: boolean): void {
  if (burns) pen.poly([x - 0.7 * r, y - 0.6 * r, x - 2.4 * r, y - 0.75 * r, x - 1.7 * r, y - 0.2 * r, x - 2.9 * r, y + 0.15 * r, x - 1.6 * r, y + 0.3 * r, x - 2 * r, y + 0.8 * r, x - 0.7 * r, y + 0.6 * r], DRAW.lamp, line);
  pen.poly([x - r, y - 0.62 * r, x + r, y - 0.62 * r, x + r, y + 0.62 * r, x - r, y + 0.62 * r], DRAW.paper, line).poly([x - r, y - 0.62 * r, x + r, y - 0.62 * r, x, y + 0.16 * r], DRAW.white, line * 0.7);
}

/** What a bell sends out: rings of it, one behind another, each wider than the one before. */
function peal(pen: Pen, r: number, n: number, line: number): void {
  for (let i = n; i >= 0; i--) {
    const wide = r * (1 + 0.34 * i), at = -0.95 * r * i, thick = r * (0.3 - 0.04 * i);
    const bow = (out: number): number[] => Array.from({ length: 9 }, (_, j) => [at + out * Math.cos((j / 8 - 0.5) * 2) - wide, out * Math.sin((j / 8 - 0.5) * 2)]).flat();
    const inner = bow(wide - thick);
    pen.poly([...bow(wide), ...Array.from({ length: 9 }, (_, j) => [inner[16 - 2 * j]!, inner[17 - 2 * j]!]).flat()], i % 2 === 0 ? DRAW.white : DRAW.lamp, line);
  }
}

/** What a long plank swung round sends out before it: a bow of light swept back to two points, and a thinner one after it. */
function sweep(pen: Pen, r: number, line: number): void {
  const bow = (wide: number, thick: number, back: number): number[] => {
    const side = (deep: number): (readonly [number, number])[] => Array.from({ length: 13 }, (_, i) => {
      const u = i / 6 - 1;
      return [-back - 1.2 * r * u * u - deep * (1 - u * u), wide * u];
    });
    return [...side(0), ...side(thick).reverse()].flat();
  };
  pen.poly(bow(1.1 * r, 0.26 * r, 0.95 * r), DRAW.white, line);
  pen.poly(bow(1.7 * r, 0.56 * r, 0), DRAW.lamp, line).poly(bow(1.25 * r, 0.24 * r, 0.1 * r), DRAW.white);
}

/** A bone, seen along its length. */
function bone(pen: Pen, r: number, line: number, k: number): void {
  const knobs = [[-1.7, -0.5], [-1.7, 0.5], [1.7, -0.5], [1.7, 0.5]].map(([x, y]) => [x! * r, y! * r, 0.62 * r] as const);
  pen.poly([-1.7 * r, -0.42 * r, 1.7 * r, -0.42 * r, 1.7 * r, 0.42 * r, -1.7 * r, 0.42 * r], DRAW.paper, 2 * line).puff(knobs, DRAW.paper, line);
  pen.poly([-1.7 * r, -0.42 * r, 1.7 * r, -0.42 * r, 1.7 * r, 0.42 * r, -1.7 * r, 0.42 * r], DRAW.paper);
}

/**
 * How large each is by its blow's size, px at scale 1: iron's half length and half height, how round a puff, an ember, a
 * lump of slag, a splash of milk, a block of ice, a ball and a bottle are, a parcel, half a letter's length, a bell's first ring, a plank's bow and a quarter of a bone's length, how far apart a handful flies, and how thick the streak behind them is. A
 * heavy one is half as large again as a hit, and a crushing one twice that: 17 and 60 are told apart before they land
 * (2026-12-24).
 */
const IRON = [[17, 6], [24, 8.4], [38, 13], [72, 24]] as const;
const STEAM = [10, 14, 19, 28] as const;
const EMBER = [9, 12, 16, 25] as const;
const MILK = [14, 18, 24, 36] as const;
const ICE = [11, 14, 19, 29] as const;
const BALL = [3.6, 4.6, 6.5, 9] as const;
const CHIP = [13, 15, 18, 24] as const;
const BOTTLE = [12, 15, 20, 30] as const;
const WEIGHT = [14, 17, 22, 32] as const;
const PLATE = [[24, 6], [32, 8], [46, 12], [84, 21]] as const;
const PARCEL = [11, 13, 16, 24] as const;
const LETTER = [11, 13, 16, 23] as const;
const MAIL = 18;
const PEAL = [20, 26, 35, 54] as const;
const SWEEP = [22, 29, 40, 62] as const;
const BONE = [12, 15, 20, 32] as const;
/** Where each parcel or letter of a post is, in halves of its width: one, and one more for each size of the blow. */
const POST = [[0, 0], [-3.1, -1.1], [-3.6, 1.5], [-6.2, 0.2]] as const;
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
  } else if (kind === "milk") milk(pen, MILK[n], line, k);
  else if (kind === "slag") slag(pen, EMBER[n], line);
  else if (kind === "gravy") gravy(pen, EMBER[n], line);
  else if (kind === "ice") ice(pen, ICE[n], line);
  else if (kind === "bottle") bottle(pen, BOTTLE[n], line);
  else if (kind === "weight") weight(pen, WEIGHT[n], line);
  else if (kind === "plate") plate(pen, PLATE[n][0], PLATE[n][1], line);
  else if (kind === "peal") peal(pen, PEAL[n], 1 + Math.min(n, 2), line);
  else if (kind === "parcels") for (const [x, y] of POST.slice(0, n + 1)) parcel(pen, x * PARCEL[n], y * PARCEL[n], PARCEL[n], line, k);
  else if (kind === "letters") for (const [x, y] of POST.slice(0, n + 1)) letter(pen, x * LETTER[n], y * LETTER[n], LETTER[n], line, true);
  // Out of a sack, however little it does.
  else if (kind === "mail") for (const [x, y] of POST) letter(pen, 1.1 * x * MAIL, 1.1 * y * MAIL, MAIL, line, false);
  else if (kind === "sweep") sweep(pen, SWEEP[n], line);
  else if (kind === "bone") bone(pen, BONE[n], line, k);
  else if (kind === "chips") for (const [x, y] of CHIPS.slice(0, 2 * n + 2)) chip(pen, x * CHIP[n], y * CHIP[n], CHIP[n], line, chips);
  else if (kind === "shot") {
    for (const [x, y] of [[0, 0], [-16, -11], [-13, 12], [-32, -2], [10, -8]] as const) pen.dot(x * APART[n], y * APART[n], BALL[n], DRAW.ironDeep, line / k);
  } else {
    const r = EMBER[n];
    pen.poly([-3 * r, 0.1 * r, -1.2 * r, -0.75 * r, -0.7 * r, -0.35 * r, 0.2 * r, -0.95 * r, r, 0, 0.2 * r, 0.95 * r, -0.9 * r, 0.5 * r, -1.5 * r, 0.8 * r], DRAW.lamp, line);
    pen.poly([-0.9 * r, 0, 0, -0.45 * r, 0.55 * r, 0, 0, 0.45 * r], PAINT.ash);
  }
}

/** The ink of the streak behind it, or none behind steam, milk, a bell's peal and a plank's bow, which are their own, and white letters, which it would hide. */
const STREAK: Readonly<Record<Missile, string | null>> = { iron: DRAW.white, shot: DRAW.white, ember: DRAW.lamp, slag: DRAW.lamp, ice: DRAW.white, steam: null, fan: null, milk: null, chips: DRAW.white, bottle: DRAW.white, weight: DRAW.white, gravy: DRAW.patch, plate: DRAW.lamp, parcels: DRAW.white, letters: DRAW.lamp, mail: null, peal: null, sweep: null, bone: DRAW.white };
/** The inks of the scraps it knocks out, by turns, where they are not of the iron it struck. */
const SCRAPS: Readonly<Partial<Record<Missile, readonly [string, string]>>> = { milk: [DRAW.white, DRAW.white], slag: [DRAW.white, DRAW.lamp], ice: [DRAW.white, DRAW.white], bottle: [DRAW.moon, DRAW.moon], gravy: [DRAW.patch, DRAW.patch], plate: [DRAW.lamp, DRAW.white], parcels: [DRAW.paper, DRAW.devil], letters: [DRAW.paper, DRAW.lamp], mail: [DRAW.paper, DRAW.white], bone: [DRAW.paper, DRAW.lamp] };

/** What is left where it lands: chips of what was struck, or a breath of steam, going on the way the blow went. */
function leaves(marks: Marks, kind: Missile, n: Size, lands: number, at: () => Point, turn: number, k: number, chips: string): void {
  if (kind === "steam" || kind === "fan") {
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
  const inks = kind === "chips" ? ([chips, DRAW.paper] as const) : (SCRAPS[kind] ?? ([DRAW.steel, DRAW.lamp] as const));
  marks.add(lands, lands + LEAVES_MS, (pen, t) => {
    const u = over(t, lands, LEAVES_MS);
    const p = at();
    for (let i = 0; i < 1 + n; i++) {
      const a = turn + (i - n / 2) * 0.7;
      const d = (20 + (60 + 16 * n) * out(u)) * k;
      pen.at(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d + 46 * k * u * u, a + u * 5, k * (1 - 0.6 * u)).poly(scrap(i, 7 + 1.5 * n), inks[i % 2 as 0 | 1], 2.5 * k);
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
      if (kind === "fan") fan(pen, (head - tail) / k, 2 * STEAM[size], line, k);
      else thing(pen, kind, size, k, chips);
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
