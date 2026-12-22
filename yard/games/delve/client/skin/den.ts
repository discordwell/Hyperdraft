// The one asleep in the rock beside the seam (2026-12-22; course.tsx `Den`): a hollow next to the course's last block, and
// in it who the noise wakes next. Each noise is a wave that goes from the seam toward him; the last one reaches him.
// What it shows is the turn as laid, so his eyes open while the card that would wake him can still be taken back.

import type { Place } from "../shape.tsx";
import { GROUND, INK as I, tone } from "../skin.tsx";
import { Raster } from "./voxels.ts";

/** The picture, in cells: as high as a block of the course is on the page, and wider by the rock the noise goes through. */
export const DEN = { w: 34, h: 27 } as const;
/** Its width on the page beside blocks this large. */
export const denW = (block: number): number => Math.round((block * DEN.w) / DEN.h);

export type DenLook = {
  readonly place: Place;
  /** Who sleeps there, by his id (`delve_wolf`); null where nobody does. */
  readonly who: string | null;
  /** The noise heard and the noise that wakes him. */
  readonly heard: number;
  readonly of: number;
  readonly wakes: boolean;
};

/** An eye, five cells wide: a lid with a dark line under it; or open and lit, its pupil toward the seam. */
function eye(r: Raster, x: number, y: number, open: boolean, lit: string, lid: string) {
  if (!open) {
    r.fill(x, y, 5, 4, tone(lid, -1));
    r.fill(x, y, 5, 1, I.coal);
    return;
  }
  r.fill(x - 1, y - 1, 7, 6, I.coal);
  r.fill(x, y, 5, 4, lit);
  r.fill(x, y + 1, 2, 3, I.coal);
  r.fill(x + 1, y + 3, 1, 1, I.rime);
}

type Head = (r: Raster, x: number, y: number, open: 0 | 1 | 2) => void;

/** The heads in the dark, sixteen cells wide, front on. Awake, each shows what it bites or strikes with. */
const HEADS: Readonly<Record<string, Head>> = {
  wolf(r, x, y, open) {
    r.box(x, y + 2, 3, 16, 9, 6, I.fur, "hide", 0, 2);
    for (const a of [0, 12]) r.box(x + a, y + 9, 2, 4, 6, 4, I.mane, "hide", 1, a);
    r.box(x + 5, y + 10, 2, 6, 2, 5, I.mane, "hide", 1, 3);
    for (const a of [0, 11]) eye(r, x + a, y + 6, open > (a === 0 ? 0 : 1), I.litEye, I.fur);
    r.box(x + 5, y, -1, 6, 7, 5, I.furPale, "hide", 0, 4);
    r.fill(x + 6, y + 5, 4, 2, I.coal);
    if (open < 2) return;
    r.fill(x + 4, y, 8, 3, I.coal);
    for (const a of [4, 7, 10]) r.fill(x + a, y + 1, 2, 2, I.rime);
  },
  eel(r, x, y, open) {
    for (const a of [-1, 14]) r.box(x + a, y + 2, 4, 3, 8 + open, 2, I.ice, "glass", -2, a);
    r.box(x + 1, y + 1, 2, 14, 11, 7, I.water, "hide", 0, 2);
    r.box(x + 5, y + 12, 3, 6, 2 + open, 3, I.ice, "glass", -1, 3);
    for (const a of [1, 10]) eye(r, x + a, y + 6, open > (a === 1 ? 0 : 1), I.moss, I.water);
    r.fill(x + 2, y + 3, 12, 1, I.coal);
    if (open < 2) return;
    r.fill(x + 2, y + 1, 12, 3, I.coal);
    for (const a of [2, 5, 8, 11]) r.fill(x + a, y + 2, 2, 2, I.rime);
  },
  crawler(r, x, y, open) {
    r.box(x, y + 2, 3, 16, 9, 6, I.shellDeep, "hide", 0, 2);
    for (const a of [0, 6, 12]) r.box(x + a, y + 10, 3, 4, 3, 5, I.shell, "steel", 1, a);
    for (const a of [0, 11]) eye(r, x + a, y + 5, open > (a === 0 ? 0 : 1), I.moss, I.shellDeep);
    const out = open === 2 ? 2 : 0;
    for (const [a, b] of [[1 - out, 1], [11 + out, 1]] as const) r.box(x + a, y - 1, -1, 4, 4, 3, I.furPale, "steel", b, a);
    if (open === 2) r.fill(x + 5, y + 1, 6, 3, I.coal);
  },
  hound(r, x, y, open) {
    for (const a of [0, 12]) r.box(x + a, y + 9, 2, 4, 5, 5, I.granite, "rock", 1, a);
    r.box(x, y + 2, 2, 16, 9, 7, I.slate, "rock", 0, 2);
    for (const a of [0, 11]) eye(r, x + a, y + 6, open > (a === 0 ? 0 : 1), I.lamp, I.slate);
    r.box(x + 4, y - 1, -1, 8, 6, 6, I.granite, "rock", 2, 4);
    r.fill(x + 6, y + 3, 4, 2, I.coal);
    if (open < 2) return;
    r.fill(x + 4, y - 1, 8, 3, I.coal);
    for (const a of [4, 7, 10]) r.fill(x + a, y, 2, 2, I.iron);
  },
  hallminer(r, x, y, open) {
    r.box(x, y, 3, 16, 14, 5, I.mantleDeep, "weave", 0, 2);
    r.box(x + 1, y + 1, 1, 14, 9, 5, I.mask, "bed", 0, 3);
    r.box(x, y + 10, 0, 16, 4, 7, I.slateDeep, "steel", 1, 4);
    for (const a of [1, 10]) eye(r, x + a, y + 5, open > (a === 1 ? 0 : 1), I.litEye, I.mask);
    r.box(x + 5, y + 11, -1, 6, 4, 3, open === 2 ? I.lamp : I.brass, open === 2 ? "glass" : "steel", open === 2 ? 3 : -2, 5);
    r.fill(x + 4, y + 2, 8, 1, I.coal);
  },
};
const nameOf = (who: string): string => who.replace(/^delve_/, "");
/** Whom a head of his own is drawn for: each kind some fight's noise wakes (test/den.test.tsx). */
export const hasHead = (who: string): boolean => Object.hasOwn(HEADS, nameOf(who));

/** The waves from the seam: how far each reaches and how tall it is, and its cells from the middle out both ways. */
const WAVES = [[2, 4], [6, 6], [10, 8]] as const;
function wave(r: Raster, [far, tall]: readonly [number, number], share: number, place: Place) {
  const mid = 12, cells: (readonly [number, number])[] = [];
  for (let b = 0; b <= tall; b++) {
    const a = far - Math.round((b * b) / (tall * 2.2));
    cells.push([a, mid + b]);
    if (b > 0) cells.push([a, mid - b]);
  }
  const lit = Math.round(share * cells.length);
  for (const [a, b] of cells.slice(0, lit)) r.fill(a - 1, b, 4, 1, I.coal);
  for (const [i, [a, b]] of cells.entries())
    if (i < lit) r.fill(a, b, 2, 1, I.rose);
    else if ((b - mid) % 3 === 0) r.fill(a, b, 1, 1, place === "hall" ? I.paperDim : I.paper);
}

export function den(d: DenLook): Raster {
  const g = GROUND[d.place];
  const r = new Raster(DEN.w, DEN.h);
  const bed = g.strata[0]![0];
  // The rock the noise goes through, and the hollow past it: its dark, and the rock left round it.
  r.box(0, 1, 2, 13, 21, 6, bed, "bed", -2, 1);
  r.box(11, 1, 12, 20, 20, 2, I.coal, "rock", -4, 3);
  for (const [x, y, w, h] of [[10, 0, 22, 3], [10, 19, 9, 4], [18, 20, 8, 4], [25, 18, 7, 5], [30, 2, 2, 17]] as const) r.box(x, y, 0, w, h, 5, bed, "rock", 2, x + y);
  if (d.who !== null) {
    r.layer();
    (HEADS[nameOf(d.who)] ?? HEADS["hound"]!)(r, 14, d.wakes ? 4 : 2, d.wakes ? 2 : d.heard >= d.of / 2 ? 1 : 0);
  }
  // Three waves whatever the count, each a share of it.
  for (const [i, w] of WAVES.entries()) wave(r, w, Math.max(0, Math.min(1, (d.wakes ? WAVES.length : (d.heard / d.of) * WAVES.length) - i)), d.place);
  return r;
}
