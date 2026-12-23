// The one asleep in the rock beside the seam (2026-12-22; den.tsx): a hollow next to the course's last block, and in it who
// the noise wakes. Between them stands a mark for each noise he sleeps through, each nearer to him and taller than the one
// before: a wave of its own where the first the dark hears wakes him, and else a part of one. Each full wave stirs him: he
// turns over and opens an eye. The last wakes him.
//
// 2026-12-23, as asked: "The last free mark looks like the last free one before he swings again." It stands heavy and
// empty, and he sleeps with an eye half open. The marks the Work as laid would fill are drawn in its red, and filled as
// the Work's rings reach them (heard.ts).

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
  /** The noise the Work as laid would make besides, and whether it would stir him or wake him: his eyes are half open. */
  readonly more?: number;
  readonly uneasy?: boolean;
  readonly wakes: boolean;
  /** The noise levels the act's earlier fights gave him: a notch for each stands over his head. */
  readonly grown: number;
};

/** An eye, five cells wide: a lid with a dark line under it, and half open a slit there; or open and lit, its pupil toward the seam. */
function eye(r: Raster, x: number, y: number, open: Lid, lit: string, lid: string) {
  if (open !== "open") {
    r.fill(x, y, 5, 4, tone(lid, -1));
    r.fill(x, y, 5, 1, I.coal);
    if (open === "shut") return;
    r.fill(x - 1, y, 7, 3, I.coal);
    r.fill(x, y + 1, 5, 1, lit);
    r.fill(x + 1, y + 1, 1, 1, I.coal);
    return;
  }
  r.fill(x - 1, y - 1, 7, 6, I.coal);
  r.fill(x, y, 5, 4, lit);
  r.fill(x, y + 1, 2, 3, I.coal);
  r.fill(x + 1, y + 3, 1, 1, I.rime);
}

/** Asleep; uneasy, an eye half open; one eye open; both; and awake. */
type Open = 0 | .5 | 1 | 2 | 3;
type Lid = "shut" | "half" | "open";
/** How far each eye is open: the first opens first. */
const lidOf = (open: Open, first: boolean): Lid => (open === .5 ? (first ? "half" : "shut") : open > (first ? 0 : 1) ? "open" : "shut");
type Head = (r: Raster, x: number, y: number, open: Open) => void;

/** The heads in the dark, sixteen cells wide, front on. Awake, each shows what it bites or strikes with. */
const HEADS: Readonly<Record<string, Head>> = {
  wolf(r, x, y, open) {
    r.box(x, y + 2, 3, 16, 9, 6, I.fur, "hide", 0, 2);
    for (const a of [0, 12]) r.box(x + a, y + 9, 2, 4, 6, 4, I.mane, "hide", 1, a);
    r.box(x + 5, y + 10, 2, 6, 2, 5, I.mane, "hide", 1, 3);
    for (const a of [0, 11]) eye(r, x + a, y + 6, lidOf(open, a === 0), I.litEye, I.fur);
    r.box(x + 5, y, -1, 6, 7, 5, I.furPale, "hide", 0, 4);
    r.fill(x + 6, y + 5, 4, 2, I.coal);
    if (open < 3) return;
    r.fill(x + 4, y, 8, 3, I.coal);
    for (const a of [4, 7, 10]) r.fill(x + a, y + 1, 2, 2, I.rime);
  },
  eel(r, x, y, open) {
    for (const a of [-1, 14]) r.box(x + a, y + 2, 4, 3, 8 + Math.floor(Math.min(open, 2)), 2, I.ice, "glass", -2, a);
    r.box(x + 1, y + 1, 2, 14, 11, 7, I.water, "hide", 0, 2);
    r.box(x + 5, y + 12, 3, 6, 2 + Math.floor(Math.min(open, 2)), 3, I.ice, "glass", -1, 3);
    for (const a of [1, 10]) eye(r, x + a, y + 6, lidOf(open, a === 1), I.moss, I.water);
    r.fill(x + 2, y + 3, 12, 1, I.coal);
    if (open < 3) return;
    r.fill(x + 2, y + 1, 12, 3, I.coal);
    for (const a of [2, 5, 8, 11]) r.fill(x + a, y + 2, 2, 2, I.rime);
  },
  crawler(r, x, y, open) {
    r.box(x, y + 2, 3, 16, 9, 6, I.shellDeep, "hide", 0, 2);
    for (const a of [0, 6, 12]) r.box(x + a, y + 10, 3, 4, 3, 5, I.shell, "steel", 1, a);
    for (const a of [0, 11]) eye(r, x + a, y + 5, lidOf(open, a === 0), I.moss, I.shellDeep);
    const out = open === 3 ? 2 : 0;
    for (const [a, b] of [[1 - out, 1], [11 + out, 1]] as const) r.box(x + a, y - 1, -1, 4, 4, 3, I.furPale, "steel", b, a);
    if (open === 3) r.fill(x + 5, y + 1, 6, 3, I.coal);
  },
  hound(r, x, y, open) {
    for (const a of [0, 12]) r.box(x + a, y + 9, 2, 4, 5, 5, I.granite, "rock", 1, a);
    r.box(x, y + 2, 2, 16, 9, 7, I.slate, "rock", 0, 2);
    for (const a of [0, 11]) eye(r, x + a, y + 6, lidOf(open, a === 0), I.lamp, I.slate);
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
    for (const a of [1, 10]) eye(r, x + a, y + 5, lidOf(open, a === 1), I.litEye, I.mask);
    r.box(x + 5, y + 11, -1, 6, 4, 3, open === 3 ? I.lamp : I.brass, open === 3 ? "glass" : "steel", open === 3 ? 3 : -2, 5);
    r.fill(x + 4, y + 2, 8, 1, I.coal);
  },
};
const nameOf = (who: string): string => who.replace(/^delve_/, "");
/** Whom a head of his own is drawn for: each kind some fight's noise wakes (test/den.test.tsx). */
export const hasHead = (who: string): boolean => Object.hasOwn(HEADS, nameOf(who));

/** Where the waves stand by how many there are, from the seam out: how far each reaches and how tall it is. */
type Stands = readonly [far: number, tall: number];
const WAVES: readonly (readonly Stands[])[] = [[], [[7, 8]], [[4, 6], [10, 8]], [[2, 5], [6, 7], [10, 8]], [[1, 5], [4, 6], [7, 7], [10, 8]]];
/** How far a wave reaches, `k` cells over its foot. */
const across = ([far, tall]: Stands, k: number): number => far - Math.round((k - tall) ** 2 / (tall * 2.2));
/** The row the waves stand round. */
const MID = 12;

/** One mark: the wave it is of, and the rows of that wave that are its own. */
export type Mark = { readonly wave: Stands; readonly from: number; readonly end: number };
/** The marks between the seam and him, in the order they fill. Where the first wave wakes him, each noise is a wave of its own. */
export function marksOf(waves: number, of: number): readonly Mark[] {
  if (waves === 1) return WAVES[Math.min(of, WAVES.length - 1)]!.map((wave) => ({ wave, from: 0, end: 2 * wave[1] + 1 }));
  return WAVES[Math.min(waves, WAVES.length - 1)]!.flatMap((wave) => {
    const rows = 2 * wave[1] + 2;
    return Array.from({ length: of }, (_, k) => ({ wave, from: Math.round((rows * k) / of), end: Math.round((rows * (k + 1)) / of) - 1 }));
  });
}
/** Where a mark stands in the picture, in cells from its left foot: the box a ring closes on. */
export function boxOf(m: Mark): { readonly x: number; readonly y: number; readonly w: number; readonly h: number } {
  const xs = Array.from({ length: m.end - m.from }, (_, k) => across(m.wave, m.from + k));
  const x = Math.min(...xs) - 1;
  return { x, y: MID - m.wave[1] + m.from, w: Math.max(...xs) + 3 - x, h: m.end - m.from };
}

type Ink = "free" | "would" | "last" | "heard";
/** A mark as it stands, `x` cells further on: free and thin; what the Work as laid would fill; the last free one; or heard, `share` of it. */
function draw(r: Raster, m: Mark, how: Ink, place: Place, share = 1, x = 0, y = 0) {
  const pale = place === "hall" ? I.paperDim : I.paper, foot = MID - m.wave[1] + y;
  const till = m.from + Math.round(share * (m.end - m.from));
  const wide = how === "heard" || how === "last";
  if (wide) for (let k = m.from; k < till; k++) r.fill(across(m.wave, k) - 1 + x, foot + k, 4, 1, I.coal);
  for (let k = m.from; k < till; k++) r.fill(across(m.wave, k) + x, foot + k, wide ? 2 : 1, 1, how === "heard" || how === "would" ? I.rose : pale);
}
/** The whole of the wave a mark is of, as a ring runs to it. */
export const whole = (m: Mark): Mark => ({ wave: m.wave, from: 0, end: 2 * m.wave[1] + 1 });
/** A mark that is heard, or a ring on its way to it, in a picture of its own (`boxOf`). */
export function heardMark(m: Mark): Raster {
  const b = boxOf(m), r = new Raster(b.w, b.h);
  draw(r, m, "heard", "fell", 1, -b.x, -b.y);
  return r;
}

/** The marks as the turn stands: how much of them is heard, what the Work as laid would fill, and the last that is free. */
function marks(r: Raster, d: DenLook) {
  const all = marksOf(d.waves, d.of), heard = d.wakes ? all.length : d.full * d.of + d.heard, then = heard + (d.more ?? 0);
  const last = lastFree(d);
  all.forEach((m, i) => {
    const share = Math.max(0, Math.min(1, heard - i));
    if (share < 1) draw(r, m, i === last ? "last" : "free", d.place);
    if (share < 1 && then > i) draw(r, m, "would", d.place, Math.min(1, then - i));
    if (share > 0) draw(r, m, "heard", d.place, share);
  });
}
/** Which mark is the last free one: the one before he wakes, with every other heard or to be filled by the Work as laid; null with more. */
export function lastFree(d: Pick<DenLook, "waves" | "of" | "full" | "heard" | "more" | "wakes">): number | null {
  const last = d.waves * d.of - 1, heard = d.full * d.of + d.heard;
  return !d.wakes && heard <= last && heard + (d.more ?? 0) >= last ? last : null;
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

/** The picture's three depths, each a drawing of its own size so that one may move over the next: the rock with its hollow; who sleeps there; and the marks. */
export const DEPTHS = ["rock", "head", "marks"] as const;
export type Depth = (typeof DEPTHS)[number];
const DEPTH: Readonly<Record<Depth, (r: Raster, d: DenLook) => void>> = {
  // The rock the noise goes through, and the hollow past it: its dark, and the rock left round it.
  rock(r, d) {
    const bed = GROUND[d.place].strata[0]![0];
    r.box(0, 1, 2, 13, 21, 6, bed, "bed", -2, 1);
    r.box(11, 1, 12, 20, 20, 2, I.coal, "rock", -4, 3);
    for (const [x, y, w, h] of [[10, 0, 22, 3], [10, 19, 9, 4], [18, 20, 8, 4], [25, 18, 7, 5], [30, 2, 2, 17]] as const) r.box(x, y, 0, w, h, 5, bed, "rock", 2, x + y);
  },
  head(r, d) {
    if (d.who === null) return;
    r.layer();
    const head = HEADS[nameOf(d.who)] ?? HEADS["hound"]!, open = Math.min(d.full, 2) as Open;
    if (d.wakes) head(r, 14, 4, 3);
    else if (d.full % 2 === 1) turned(r, head, 14, 2, open);
    else head(r, 14, 2, open === 0 && (d.uneasy === true || lastFree(d) !== null) ? .5 : open);
  },
  marks(r, d) {
    if (d.who === null) return;
    // 2026-12-22, a first player: he had grown from fight to fight, and nothing on him said why.
    for (let i = 0; i < Math.min(d.grown, NOTCHES); i++) {
      r.fill(12 + 3 * i, 20, 3, 5, I.coal);
      r.fill(12 + 3 * i, 21, 2, 3, I.rose);
    }
    marks(r, d);
  },
};
/** One depth of the picture. */
export function denDepth(d: DenLook, depth: Depth): Raster {
  const r = new Raster(DEN.w, DEN.h);
  DEPTH[depth](r, d);
  return r;
}
/** The whole picture, as it stands. */
export function den(d: DenLook): Raster {
  const r = new Raster(DEN.w, DEN.h);
  for (const depth of DEPTHS) DEPTH[depth](r, d);
  return r;
}
