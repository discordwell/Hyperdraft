// The one asleep in the rock beside the seam (2026-12-22; course.tsx `Den`): a hollow next to the course's last block, and
// in it who the noise wakes. Between them stand as many waves as the times the dark must hear her before he wakes, and each
// noise fills a part of one. Each full wave before the last stirs him: he turns over and opens an eye. The last wakes him.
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
  /** The waves between them, one for each time the dark must hear her before he wakes, and those of them full. */
  readonly waves: number;
  readonly full: number;
  /** The noise heard toward the next wave, and what fills one. */
  readonly heard: number;
  readonly of: number;
  readonly wakes: boolean;
  /** The noise levels the act's earlier fights gave him: a notch for each stands over his head. */
  readonly grown: number;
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

/** Asleep; one eye open; both; and awake. */
type Open = 0 | 1 | 2 | 3;
type Head = (r: Raster, x: number, y: number, open: Open) => void;

/** The heads in the dark, sixteen cells wide, front on. Awake, each shows what it bites or strikes with. */
const HEADS: Readonly<Record<string, Head>> = {
  wolf(r, x, y, open) {
    r.box(x, y + 2, 3, 16, 9, 6, I.fur, "hide", 0, 2);
    for (const a of [0, 12]) r.box(x + a, y + 9, 2, 4, 6, 4, I.mane, "hide", 1, a);
    r.box(x + 5, y + 10, 2, 6, 2, 5, I.mane, "hide", 1, 3);
    for (const a of [0, 11]) eye(r, x + a, y + 6, open > (a === 0 ? 0 : 1), I.litEye, I.fur);
    r.box(x + 5, y, -1, 6, 7, 5, I.furPale, "hide", 0, 4);
    r.fill(x + 6, y + 5, 4, 2, I.coal);
    if (open < 3) return;
    r.fill(x + 4, y, 8, 3, I.coal);
    for (const a of [4, 7, 10]) r.fill(x + a, y + 1, 2, 2, I.rime);
  },
  eel(r, x, y, open) {
    for (const a of [-1, 14]) r.box(x + a, y + 2, 4, 3, 8 + Math.min(open, 2), 2, I.ice, "glass", -2, a);
    r.box(x + 1, y + 1, 2, 14, 11, 7, I.water, "hide", 0, 2);
    r.box(x + 5, y + 12, 3, 6, 2 + Math.min(open, 2), 3, I.ice, "glass", -1, 3);
    for (const a of [1, 10]) eye(r, x + a, y + 6, open > (a === 1 ? 0 : 1), I.moss, I.water);
    r.fill(x + 2, y + 3, 12, 1, I.coal);
    if (open < 3) return;
    r.fill(x + 2, y + 1, 12, 3, I.coal);
    for (const a of [2, 5, 8, 11]) r.fill(x + a, y + 2, 2, 2, I.rime);
  },
  crawler(r, x, y, open) {
    r.box(x, y + 2, 3, 16, 9, 6, I.shellDeep, "hide", 0, 2);
    for (const a of [0, 6, 12]) r.box(x + a, y + 10, 3, 4, 3, 5, I.shell, "steel", 1, a);
    for (const a of [0, 11]) eye(r, x + a, y + 5, open > (a === 0 ? 0 : 1), I.moss, I.shellDeep);
    const out = open === 3 ? 2 : 0;
    for (const [a, b] of [[1 - out, 1], [11 + out, 1]] as const) r.box(x + a, y - 1, -1, 4, 4, 3, I.furPale, "steel", b, a);
    if (open === 3) r.fill(x + 5, y + 1, 6, 3, I.coal);
  },
  hound(r, x, y, open) {
    for (const a of [0, 12]) r.box(x + a, y + 9, 2, 4, 5, 5, I.granite, "rock", 1, a);
    r.box(x, y + 2, 2, 16, 9, 7, I.slate, "rock", 0, 2);
    for (const a of [0, 11]) eye(r, x + a, y + 6, open > (a === 0 ? 0 : 1), I.lamp, I.slate);
    r.box(x + 4, y - 1, -1, 8, 6, 6, I.granite, "rock", 2, 4);
    r.fill(x + 6, y + 3, 4, 2, I.coal);
    if (open < 3) return;
    r.fill(x + 4, y - 1, 8, 3, I.coal);
    for (const a of [4, 7, 10]) r.fill(x + a, y, 2, 2, I.iron);
  },
  hallminer(r, x, y, open) {
    r.box(x, y, 3, 16, 14, 5, I.mantleDeep, "weave", 0, 2);
    r.box(x + 1, y + 1, 1, 14, 9, 5, I.mask, "bed", 0, 3);
    r.box(x, y + 10, 0, 16, 4, 7, I.slateDeep, "steel", 1, 4);
    for (const a of [1, 10]) eye(r, x + a, y + 5, open > (a === 1 ? 0 : 1), I.litEye, I.mask);
    r.box(x + 5, y + 11, -1, 6, 4, 3, open === 3 ? I.lamp : I.brass, open === 3 ? "glass" : "steel", open === 3 ? 3 : -2, 5);
    r.fill(x + 4, y + 2, 8, 1, I.coal);
  },
};
const nameOf = (who: string): string => who.replace(/^delve_/, "");
/** Whom a head of his own is drawn for: each kind some fight's noise wakes (test/den.test.tsx). */
export const hasHead = (who: string): boolean => Object.hasOwn(HEADS, nameOf(who));

/** Where the waves stand by how many there are, from the seam out: how far each reaches and how tall it is. */
const WAVES: readonly (readonly (readonly [number, number])[])[] = [[], [[7, 8]], [[4, 6], [10, 8]], [[2, 5], [6, 7], [10, 8]], [[1, 5], [4, 6], [7, 7], [10, 8]]];

/** One wave in parts, one for each noise that fills it, from the foot up; `heard` of them are full. */
function wave(r: Raster, [far, tall]: readonly [number, number], heard: number, of: number, place: Place) {
  const mid = 12, rows = 2 * tall + 1;
  const across = (k: number): number => far - Math.round((k - tall) ** 2 / (tall * 2.2));
  for (let part = 0; part < of; part++) {
    const from = Math.round(((rows + 1) * part) / of), end = Math.round(((rows + 1) * (part + 1)) / of) - 1;
    const lit = from + Math.round(Math.max(0, Math.min(1, heard - part)) * (end - from));
    for (let k = from; k < lit; k++) r.fill(across(k) - 1, mid - tall + k, 4, 1, I.coal);
    for (let k = from; k < end; k++) r.fill(across(k), mid - tall + k, k < lit ? 2 : 1, 1, k < lit ? I.rose : place === "hall" ? I.paperDim : I.paper);
  }
}

/** One who has turned over in his sleep: his head drawn alone, and set in the hollow the other way round. */
function turned(r: Raster, head: Head, x: number, y: number, open: Open) {
  const own = new Raster(DEN.w, DEN.h);
  head(own, x, y, open);
  const across = 2 * x + 17;
  for (let j = 0; j < DEN.h; j++)
    for (let i = 0; i < DEN.w; i++) {
      const ink = own.pixels[j * DEN.w + i]!;
      const at = across - i;
      if (ink !== "" && at >= 0 && at < DEN.w) r.fill(at, DEN.h - 1 - j, 1, 1, ink);
    }
}

/** The most notches the stone over his head has room for. */
const NOTCHES = 6;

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
    const head = HEADS[nameOf(d.who)] ?? HEADS["hound"]!;
    if (d.wakes) head(r, 14, 4, 3);
    else (d.full % 2 === 1 ? turned : (to: Raster, h: Head, x: number, y: number, open: Open) => h(to, x, y, open))(r, head, 14, 2, Math.min(d.full, 2) as Open);
  }
  // 2026-12-22, a first player: he had grown from fight to fight, and nothing on him said why.
  for (let i = 0; i < Math.min(d.who === null ? 0 : d.grown, NOTCHES); i++) {
    r.fill(12 + 3 * i, 20, 3, 5, I.coal);
    r.fill(12 + 3 * i, 21, 2, 3, I.rose);
  }
  const stand = WAVES[Math.min(d.waves, WAVES.length - 1)]!;
  for (const [i, at] of stand.entries()) wave(r, at, d.wakes || i < d.full ? d.of : i === d.full ? d.heard : 0, d.of, d.place);
  return r;
}
