// What else stands in the town, always off the streets: neighbours' houses nobody goes to tonight, solid and dark; roofs along the foot of the picture,
// for the town goes on there; and what stands about in such a place. Of all of it no lamp is lit. (the owner, 2026-12-25: "agents do too much with light")

import type { Board, Box, Lot } from "./board.ts";
import { boxOf } from "./board.ts";
import type { Row, Size } from "./ink.tsx";
import { rnd } from "./ink.tsx";
import type { Pt } from "./streets.ts";
import type { Area, Piece } from "./town.ts";
import { TOWN } from "./town.ts";

/** A thing is `THING` of its own px large, a neighbour's house so many u wide. */
export const THING = 0.36;
const NEIGHBOUR: Readonly<Record<Area, { readonly wide: number; readonly pitch: number; readonly rows: readonly number[]; readonly most: number; readonly of: readonly string[] }>> = {
  village: { wide: 96, pitch: 104, rows: [1], most: 6, of: ["barn", "cabin", "smithy", "storehouse", "shepherd", "timber", "rock"] },
  suburb: { wide: 104, pitch: 112, rows: [1], most: 6, of: ["garage", "chimney", "ranch", "bungalow", "porch", "aframe", "twobox"] },
  city: { wide: 82, pitch: 72, rows: [3, 2, 1], most: 9, of: ["warehouse", "bay", "loft", "printing", "firestation", "rounded"] },
};
const FOOT: Readonly<Record<Area, readonly string[]>> = {
  village: ["fir", "fir2", "fir", "cabin", "fir2", "fir", "fir", "timber", "fir2", "fir", "storehouse"],
  suburb: ["chimney", "hedge", "garage", "tree", "ranch", "hedge", "porch", "tree"],
  city: ["warehouse", "bay", "loft", "printing", "firestation", "rounded"],
};
/** Christmas is over: at every other house lies the tree, thrown out, in the city two on a heap with the bags. */
const thrown = (file: string, w: number, h: number): Piece => { const url = file === "heap" ? new URL("./town/thrown-heap.webp", import.meta.url).href : new URL("./town/thrown-tree.webp", import.meta.url).href; return { kind: "thing", w, h, foot: h - 6, lit: url, dark: url }; };
const TREE = thrown("tree", 172, 88), HEAP = thrown("heap", 196, 100);
const OUT: Readonly<Record<Area, readonly string[]>> = { village: ["thrown"], suburb: ["thrown", "thrown", "heap"], city: ["heap", "thrown"] };
/** The small things of a place, the oftenest first. */
const ABOUT: Readonly<Record<Area, readonly string[]>> = {
  village: ["fir", "thrown", "fir2", "fir", "wall", "fir2", "apple", "wood", "fir", "sledge", "wall", "well"],
  suburb: ["tree", "thrown", "hedge", "fence", "tree", "heap", "car", "hedge", "fence", "tree", "van", "hoop", "letterbox"],
  city: ["tree", "heap", "car", "lamp", "tree", "taxi", "bins", "car", "thrown", "tree", "lamp", "bins", "shelter", "hydrant"],
};
const SMALL: Readonly<Record<Area, readonly string[]>> = { village: ["fir2", "thrown", "fir2", "fir", "wood", "sledge"], suburb: ["tree", "thrown", "hedge", "letterbox", "tree", "hoop", "fence"], city: ["tree", "heap", "bins", "tree", "lamp", "hydrant", "car"] };
const FEW: Readonly<Record<string, number>> = { hoop: 3, letterbox: 6, van: 3, car: 5, well: 2, sledge: 3, apple: 3, hydrant: 5, shelter: 2, taxi: 3, bins: 6, thrown: 14, heap: 9 };
const meet = (a: Box, b: Box, room = 0): boolean => a.x < b.x + b.w + room && a.x + a.w > b.x - room && a.y < b.y + b.h + room && a.y + a.h > b.y - room;
const grown = (b: Box, by: number): Box => ({ x: b.x - by, y: b.y - by, w: b.w + 2 * by, h: b.h + 2 * by });

export type Ground = {
  readonly area: Area; readonly size: Size; readonly u: number; readonly wide: number; readonly seed: string; /** Where the snow begins. */ readonly snow: number;
  /** The last house of all, with nothing round it but firs. */ readonly few: boolean; readonly small: boolean;
  readonly lots: readonly Lot[]; readonly streets: readonly (readonly Pt[])[]; /** What else must stay free. */ readonly kept: readonly Box[]; readonly deep: (y: number) => Row;
};

export function yardsOf({ area, size: { w, h }, u, wide, seed, snow, few, small, lots, streets, kept, deep }: Ground): Pick<Board, "things" | "drifts"> {
  const things: (Lot & { readonly idle?: true })[] = [], taken: Box[] = [...kept], town: Readonly<Record<string, Piece>> = { ...TOWN[area], thrown: TREE, heap: HEAP };
  const trodden = streets.flatMap((s) => s.flatMap((p, i) => { const q = s[i + 1], n = q === undefined ? 1 : Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / (8 * u))); return Array.from({ length: n }, (_, k): Pt => (q === undefined ? p : [p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n])); }));
  // Where a street lies, in squares.
  const cell = 6 * u, wideC = Math.ceil(w / cell) + 1, highC = Math.ceil(h / cell) + 8, streetC = new Uint8Array(wideC * (highC + 1)), reachC = Math.ceil((wide / 2 + 3 * u) / cell);
  for (const [x, v] of trodden) { const cx = Math.round(x / cell), cy = Math.round(v / cell); for (let i = -reachC; i <= reachC; i++) for (let k = -reachC; k <= reachC; k++) if ((i * i + k * k) * cell * cell <= (wide / 2 + 5 * u) ** 2) { if (cx + i >= 0 && cx + i < wideC && cy + k >= 0 && cy + k <= highC) streetC[(cy + k) * wideC + cx + i] = 1; } }
  const onStreet = (b: Box): boolean => { for (let cx = Math.max(0, Math.round(b.x / cell)); cx <= Math.min(wideC - 1, Math.round((b.x + b.w) / cell)); cx++) for (let cy = Math.max(0, Math.round(b.y / cell)); cy <= Math.min(highC, Math.round((b.y + b.h) / cell)); cy++) if (streetC[cy * wideC + cx] === 1) return true; return false; };
  const free = (b: Box, room: number): boolean => b.x > -b.w * 0.4 && b.x + b.w < w + b.w * 0.4 && b.y > snow - b.h * 0.72 && b.y + b.h < h + b.h * 0.3 && !taken.some((o) => meet(b, o, 2 * u)) && !onStreet(grown(b, room));
  const stand = (lot: Lot & { readonly idle?: true }): void => { const b = boxOf(lot); things.push(lot); taken.push({ x: b.x + b.w * 0.06, y: b.y + b.h * 0.16, w: b.w * 0.88, h: b.h * 0.8 }); };
  const own = `${rnd(seed)}`, dice = (n: number, k: number): number => rnd(`${own}${n}`, k);

  // The foot of the picture: the next street's roofs, cut off by its edge, as high as the snow before them is free.
  if (!few && !small) for (let n = 0, x = -20 * u; x < w + 60 * u; n++) {
    const list = FOOT[area], piece = town[list[n % list.length]!]!, house = piece.kind !== "thing", wideU = area === "city" ? 104 + 22 * dice(n, 70) : house ? 118 + 20 * dice(n, 70) : (piece.w * THING) * (1.05 + 0.4 * dice(n, 70)), s = (wideU * u) / piece.w, half = (wideU * u) / 2;
    let top = h - (area === "city" ? 44 + 30 * dice(n, 71) : house ? 36 + 8 * dice(n, 71) : 30 + 32 * dice(n, 71)) * u;
    for (const [px, py] of trodden) if (Math.abs(px - x) < half + wide / 2 + 6 * u) top = Math.max(top, py + wide / 2 + 11 * u);
    for (const b of taken) if (b.x < x + half && b.x + b.w > x - half) top = Math.max(top, b.y + b.h + 5 * u);
    if (h - top > 10 * u) things.push({ x, y: top + piece.foot * s, s, row: 3, piece, flip: dice(n, 72) < 0.5, idle: true });
    x += half * 2 * (house ? 0.86 : 0.7);
  }
  if (!few) taken.push({ x: 0, y: h - 34 * u, w, h: 34 * u });

  // The neighbours: in the city whole rows of houses on one line, where a block has room for one.
  const { wide: broad, pitch, rows, most, of } = NEIGHBOUR[area], spots: Pt[] = [];
  for (let v = snow + 58 * u; v < h - 20 * u; v += 15 * u) for (let x = 44 * u; x < w - 40 * u; x += 18 * u) spots.push([x, v]);
  let stood = 0;
  if (!few) for (const count of rows) {
    const order = spots.map((p, n) => ({ p, k: dice(n, 80 + count) })).sort((a, b) => a.k - b.k);
    for (const { p: [x, v], k } of order) {
      if (stood >= most) break;
      const group = Array.from({ length: count }, (_, i): Lot & { readonly idle: true } => { const piece = town[of[(Math.floor(k * 997) + i) % of.length]!]!, s = (broad * u) / piece.w; return { x: x + (i - (count - 1) / 2) * pitch * u, y: v, s, row: deep(v), piece, flip: (i + Math.floor(k * 499)) % 2 === 0, idle: true }; });
      // Never the twin of a house nearby.
      if (!group.every((l) => free(boxOf(l), 7 * u)) || group.some((l) => [...lots, ...things].some((o) => o.piece === l.piece && Math.hypot(o.x - l.x, o.y - l.y) < 210 * u))) continue;
      group.forEach(stand);
      stood++;
    }
  }

  const put = (name: string, x: number, v: number, s: number, flip: boolean, room: number): boolean => {
    const piece = town[name]!, lot = { x, y: v, s, row: deep(v), piece, flip }, like = things.filter((t) => t.piece === piece);
    // Of what is seldom there are few, and never two alike side by side.
    if (like.length >= (FEW[name] ?? 99) || like.some((t) => Math.hypot(t.x - x, t.y - v) < (FEW[name] !== undefined ? 130 : 66) * u) || !free(boxOf(lot), room)) return false;
    stand(lot);
    return true;
  };
  // The tree lies in the yard of its house, wherever there is room for it: at one side or the other, before the street or a little further back.
  if (!few) lots.forEach((l, n) => {
    if (dice(n, 90) > 0.8) return;
    const name = OUT[area][n % OUT[area].length]!, piece = town[name]!, b = boxOf(l), s = THING * u * (small ? 0.86 : 1.06), out = b.w / 2 + (piece.w * s) / 2 - 8 * u, sides = dice(n, 91) < 0.5 ? [-1, 1] : [1, -1];
    for (const up of [0, 9, 18, 28, 40]) for (const side of sides) for (const by of [0, 14]) if (put(name, l.x + side * (out + by * u), l.y - up * u, s, side < 0, 0)) return;
  });
  // A yard: at each house something of its own, beside it or behind.
  if (!few) lots.forEach((l, n) => { for (const [k, side] of [[0, -1], [1, 1], [2, -1], [3, 1]] as const) { const name = ABOUT[area][Math.floor(dice(n, 30 + k) * ABOUT[area].length)]!, piece = town[name]!, b = boxOf(l), s = THING * u * (0.72 + dice(n, 40 + k) * 0.16); put(name, l.x + side * (b.w / 2 + (piece.w * s) / 2 - (k < 2 ? 4 : 24) * u), l.y - (k < 2 ? 2 : b.h * 0.3), s, dice(n, 50 + k) < 0.5, 1.5 * u); } });
  // Past the city, on the way to the last house of all, there are only firs.
  const about = few ? ["fir", "fir2"] : ABOUT[area];
  for (let n = 0; n < (few ? 170 : 1400); n++) put(about[Math.floor(dice(n, 5) ** 1.3 * about.length)]!, dice(n, 6) * w, snow - 6 * u + dice(n, 7) * (h + 30 * u - snow), THING * u * (0.9 + dice(n, 8) * 0.2), dice(n, 9) < 0.5, u);
  // And in the yards between the streets, where little room is, what is small.
  const step = 24 * u;
  if (!few) for (let n = 0, v = snow + step; v < h; v += step) for (let x = 40 * u; x < w - 40 * u; x += step) {
    n++;
    if (dice(n, 61) < 0.75) put(SMALL[area][Math.floor(dice(n, 60) * SMALL[area].length)]!, x + dice(n, 62) * step, v + dice(n, 63) * step, THING * u * (0.7 + dice(n, 64) * 0.16), dice(n, 65) < 0.5, u);
  }
  const drifts = Array.from({ length: 220 }, (_, n): Pt => [dice(n, 20) * w, snow + 20 * u + dice(n, 21) * (h - snow - 20 * u)]).filter(([x, v]) => free({ x: x - 16 * u, y: v - 5 * u, w: 34 * u, h: 10 * u }, 4 * u));
  return { things, drifts };
}
