// The trading boat's measures as a place in the night. Her page lays out cards, finds and boards in the px of her picture
// (road/lighter.ts), so she is built from that: whatever is `deep` behind the glass is put where it is seen at its px.

import { BOAT, FAR, HOLDS, NEAR, PEGS } from "../../road/lighter.ts";
import type { Lies } from "../../stall.ts";
import { moving, stallNow } from "../../stall.ts";
import type { V3 } from "./cove-stuff.ts";
import { PI, max, min, mix, sin } from "./cove-stuff.ts";

/** How many of her px are one of the stage's units; how far the eye is from the glass, and how high; and where on the glass the water lies. */
export const PX = BOAT.h / 5, EYE = { y: 0.3, z: 5 } as const, WATER = -2.3;
/** The place that is seen at (`x`, `y`) of her picture and lies at `z`, over the water. */
export function on(x: number, y: number, z = 0): V3 {
  const k = (EYE.z - z) / EYE.z;
  return [((x - BOAT.w / 2) / PX) * k, EYE.y + ((BOAT.h / 2 - y) / PX - EYE.y) * k - WATER, z];
}
/** The place at `z` that is seen at a point of the stage's own glass, over the water. */
export function behind(x: number, y: number, z: number): V3 {
  const at = windowNow(), k = (EYE.z - z) / EYE.z;
  return [(at.x + x / at.k) * k, EYE.y + (at.y + y / at.k - EYE.y) * k - WATER, z];
}
/** How long what is `px` long in her picture is at `z`. */
export const long = (px: number, z = 0): number => ((px / PX) * (EYE.z - z)) / EYE.z;

/** A smooth line through points in order of x: how high it is at `x`. */
function smooth(points: readonly (readonly [number, number])[], x: number): number {
  const after = points.findIndex(([at]) => at > x), i = after < 0 ? points.length - 2 : max(0, after - 1), p = (k: number) => points[min(points.length - 1, max(0, k))]!, [x0, y0] = p(i), [x1, y1] = p(i + 1);
  const slope = (k: number): number => { const [a, ya] = p(k - 1), [b, yb] = p(k + 1); return (yb - ya) / (b - a); };
  const w = x1 - x0, u = min(1, max(0, (x - x0) / w)), m0 = slope(i) * w, m1 = slope(i + 1) * w;
  return (2 * u ** 3 - 3 * u ** 2 + 1) * y0 + (u ** 3 - 2 * u ** 2 + u) * m0 + (3 * u ** 2 - 2 * u ** 3) * y1 + (u ** 3 - u ** 2) * m1;
}
const BOW = NEAR[0]![0], STERN = 1702, MID = 790;
/** How deep her stem lies, and her far side. */
const STEM = -1.35, BEAM = -2.7;
/** How deep her near rail lies at `x`: broad as she is, it is on the glass for most of her. */
const nearDeep = (x: number): number => (x < MID ? STEM * (1 - max(0, 1 - ((MID - x) / (MID - BOW)) ** 5) ** 0.2) : -0.6 * ((x - MID) / (STERN - MID)) ** 3);
const farDeep = (x: number): number => (x < MID ? mix(STEM, BEAM, max(0, 1 - ((MID - x) / (MID - BOW)) ** 4) ** 0.25) : BEAM + 0.1 * ((x - MID) / (STERN - MID)) ** 2);
/** A point of her near rail, and of her far one, `u` from stem to stern. Hers is a round stern: `ROUND` joins the two behind it. */
export function nearRail(u: number): V3 { const x = mix(BOW, STERN, u); return on(x, smooth(NEAR, x), nearDeep(x)); }
const FAR_END = 1600;
export function farRail(u: number): V3 { const x = mix(BOW, FAR_END, u); return on(x, smooth(FAR, x), farDeep(x)); }
export const ROUND: readonly V3[] = [on(STERN, 528, -0.6), on(1722, 510, -1.05), on(1722, 492, -1.65), on(1684, 474, -2.25), farRail(1)];
/** Her foot on the water, under the same point of the near rail. */
const BILGE = [118, 128, 214, 344, 560, 790, 1020, 1240, 1420, 1560, 1652] as const;
export function foot(u: number): V3 {
  const x = mix(BOW, STERN, u), z = nearDeep(x) * 0.8 - 0.2;
  return [((smooth(NEAR.map(([at], i) => [at, BILGE[i]!] as const), x) - BOAT.w / 2) / PX) * ((EYE.z - z) / EYE.z), -0.14, z];
}
/** A point of the side she shows, `s` of the way from her rail to her foot, and `by` out from it: she is full, and turns under. */
export function side(u: number, s: number, by = 0): V3 {
  const a = nearRail(u), b = foot(u), out = 0.13 * sin(PI * s ** 0.8) + by, bow = max(0, 1 - u * 5) ** 2;
  return [mix(a[0], b[0], s ** 1.4) - out * bow, mix(a[1], b[1], s), mix(a[2], b[2], s ** 1.7) + out * (1 - 0.6 * bow)];
}
/** Her deck's height at a place of it: it lies a little under both her rails. */
export function deckHigh(x: number, z: number): number {
  let px = BOAT.w / 2 + x * PX;
  for (let i = 0; i < 3; i++) px = BOAT.w / 2 + (x * PX * EYE.z) / (EYE.z - nearDeep(min(STERN, max(BOW, px))));
  const at = min(STERN, max(BOW, px)), back = min(FAR_END, max(BOW, BOAT.w / 2 + (x * PX * EYE.z) / (EYE.z - BEAM))), z0 = nearDeep(at), v = min(1.1, max(0, (z - z0) / (BEAM - z0)));
  return mix(on(at, smooth(NEAR, at), z0)[1] - 0.12, on(back, smooth(FAR, back), BEAM)[1] - 0.24, v);
}
/** How far her deck goes at depth `z`: from her bow, whose near side and far side are one bent line, to her stern. */
export function deckEnds(z: number): readonly [from: number, to: number] {
  const curve = (px: number, at: number): number => ((px - BOAT.w / 2) / PX) * ((EYE.z - at) / EYE.z), round = (k: number, n: number): number => MID - (MID - BOW) * (1 - (1 - min(1, max(0, k))) ** n) ** (1 / n);
  const from = z > STEM ? curve(MID - (MID - BOW) * (1 - (1 - min(1, max(0, z / STEM))) ** 5) ** 0.2, z) : curve(round((z - STEM) / (BEAM - STEM), 4), z);
  if (z > -0.6) return [from, curve(MID + (STERN - MID) * min(1, max(0, z / -0.6)) ** (1 / 3), z)];
  const i = min(ROUND.length - 2, max(0, ROUND.findIndex(([, , at]) => at < z) - 1)), [a, b] = [ROUND[i]!, ROUND[i + 1]!];
  return [from, mix(a[0], b[0], min(1, max(0, (z - a[2]) / (b[2] - a[2]))))];
}
/** Her hold: its mouth in the deck. */
export const HOLD = { x0: -3.42, x1: 2.52, z0: -0.2, z1: -2.12 } as const;

/** The line and what hangs on it: a little behind the glass. */
export const LINE_Z = -0.12;
export const PEG = PEGS.map(({ x, y, lean }) => ({ at: on(x, y, LINE_Z), lean: (lean * PI) / 180 }));

/** Where the wicks of the hold's three lamps burn. */
export const WICKS: readonly V3[] = HOLDS.map(({ x, y }, i) => on(x + (i === 1 ? 117 : -83), y - 19, -0.34));

/** Where Pip sits on her rail: the middle of him in her px, his size, and how deep. */
export const SEAT = { x: 302, y: 556, size: 0.8, z: 0.1 } as const;

/** What of the glass is seen through the window, as her page lays her out: its middle, and how much larger it is drawn. */
export function windowOn({ x, y, k, w, h }: Lies): { readonly x: number; readonly y: number; readonly k: number } {
  const unit = 5 / h, big = k * PX * unit;
  return { x: ((w / 2 - x - (BOAT.w / 2) * k) * unit) / big, y: ((y + (BOAT.h / 2) * k - h / 2) * unit) / big, k: big };
}
/** As it is now: from one part of her to another the eye goes along her. */
export function windowNow(): ReturnType<typeof windowOn> {
  const { lies, lay } = stallNow(), u = moving("pans"), to = windowOn(lies), from = u === null ? to : windowOn({ ...lay, w: lies.w, h: lies.h });
  return u === null ? to : { x: mix(from.x, to.x, u), y: mix(from.y, to.y, u), k: mix(from.k, to.k, u) };
}
/** Pip aboard, on the stage's own glass: his middle and his size, all of him. */
export function seatAboard(): { readonly x: number; readonly y: number; readonly size: number } {
  const at = windowNow(), [x, y] = on(SEAT.x, SEAT.y, 0);
  return { x: (x - at.x) * at.k, y: (y + WATER - at.y) * at.k, size: SEAT.size * at.k };
}
