// A town seen from a little above. Each column is one step of the night. The houses face a length of clear street, with the turns between columns.

import { LAST_STOP } from "../../../packages/core/src/index.ts";
import type { MapFacts } from "../../../packages/shell/src/page.ts";
import type { Row, Size } from "./ink.tsx";
import { rnd } from "./ink.tsx";
import type { Place } from "./people.ts";
import { placeOf } from "./people.ts";
import type { Area, Piece } from "./town.ts";
import { TOWN } from "./town.ts";

/** One night, three places. The last house of all stands past the city, in the snow again. */
export const areaOf = (act: number): Area => (act === 2 ? "suburb" : act === 3 ? "city" : "village");

export type Lot = { readonly x: number; readonly y: number; readonly s: number; readonly row: Row; readonly piece: Piece; readonly flip: boolean };
export type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
type Point = { readonly x: number; readonly y: number };
export type Street = { readonly a: string; readonly b: string; readonly d: string };
export type Board = {
  readonly area: Area; readonly at: (id: string) => Lot; readonly things: readonly Lot[]; readonly u: number;
  readonly streets: readonly Street[]; readonly curb: number; readonly horizon: number;
};

/** The whole piece on the page, and the window in it. */
export const boxOf = (l: Lot): Box => ({ x: l.x - (l.piece.w / 2) * l.s, y: l.y - l.piece.foot * l.s, w: l.piece.w * l.s, h: l.piece.h * l.s });
export const windowIn = ({ piece, flip }: Pick<Lot, "piece" | "flip">): Box | null => { if (piece.window === undefined) return null; const [x, y, w, h] = piece.window; return { x: flip ? piece.w - x - w : x, y, w, h }; };
export const windowOn = (l: Lot): Box | null => { const b = boxOf(l), v = windowIn(l); return v === null ? null : { x: b.x + v.x * l.s, y: b.y + v.y * l.s, w: v.w * l.s, h: v.h * l.s }; };

const KIND: Readonly<Record<Place, Piece["kind"]>> = { house: "low", hard: "tall", rest: "office", shop: "machine", event: "skylight", boss: "last", study: "low" };
const piecesOf = (area: Area, kind: Piece["kind"]): readonly Piece[] => Object.values(TOWN[kind === "machine" ? "village" : area]).filter((p) => p.kind === kind);

// (the owner, 2026-12-25: "the roads are confusing and a bit too small") In each gap allow room for a fork and a join *between* two
// turns. If two unrelated streets climb through the same heights, the upper one must turn first. Going downhill the lower one turns first.
type Turn = { readonly a: string; readonly b: string; readonly from: number; readonly to: number };
function turns(ways: readonly Turn[], space: number): number[] {
  const side = ways.map(() => 0);
  for (const dir of [1, -1]) {
    const order = ways.map((_, i) => i).sort((i, j) => dir * (ways[j]!.from - ways[i]!.from || ways[j]!.to - ways[i]!.to));
    for (const i of order) {
      const p = ways[i]!;
      if ((p.to - p.from) * dir <= 0) continue;
      for (const j of order) {
        const q = ways[j]!;
        if (j === i) break;
        if ((q.to - q.from) * dir <= 0 || (q.from - p.to) * dir >= space) continue;
        side[i] = Math.max(side[i]!, side[j]! + (p.a === q.a || p.b === q.b ? 0 : 1));
      }
    }
  }
  return side;
}

// Heights in elevenths of the field. Choose all eight columns together, keeping the streets short and leaving room between unrelated bends.
const BANDS: Record<number, number[][]> = {
  1: [[6]], 2: [[3, 8]],
  3: [[0, 4, 8], [1, 5, 9], [2, 6, 10], [3, 7, 11], [0, 5, 10], [1, 6, 11], [0, 4, 11], [0, 7, 11], [0, 5, 11], [0, 6, 11]],
  4: [[0, 3, 6, 9], [1, 4, 7, 10], [2, 5, 8, 11], [0, 4, 8, 11], [0, 3, 7, 11], [0, 4, 7, 11], [0, 3, 6, 11], [0, 5, 8, 11]],
};
function heights(columns: readonly string[][], map: MapFacts, area: Area, seed: string): number[][] {
  let best = [{ cost: 0, rows: [] as number[][] }];
  columns.forEach((ids, c) => {
    const left = columns[c - 1] ?? [], paths = map.paths.filter(([, b]) => ids.includes(b));
    best = BANDS[ids.length]!.map((row, k) => {
      const cost = (11 - row.at(-1)! + row[0]!) * 1.5 + rnd(seed + c, k) * (area === "city" ? 1 : 7);
      return best.map((p) => {
        const ways = paths.map(([a, b]) => ({ a, b, from: p.rows[c - 1]![left.indexOf(a)]!, to: row[ids.indexOf(b)]! }));
        const width = Math.max(0, ...turns(ways, 1));
        const length = ways.reduce((n, { from, to }) => n + Math.abs(to - from) + (from === to && area === "city" ? -4 : 0), 0);
        return { cost: p.cost + cost + length + width * width * 24, rows: [...p.rows, row] };
      }).reduce((a, b) => a.cost < b.cost ? a : b);
    });
  });
  return best.reduce((a, b) => a.cost < b.cost ? a : b).rows;
}

const n1 = (v: number): number => Math.round(v * 10) / 10;

/** Both the line the painter follows and the snow to keep clear for it. */
function street(p: Turn, x: number, start: number, end: number, area: Area, u: number, clear: Box[]): Street {
  const { a, b, from, to } = p, sign = Math.sign(to - from), length = Math.abs(to - from);
  const r = Math.min(length / 2, (area === "city" ? 3 : area === "suburb" ? 36 : 26) * u);
  const bend = Math.min(r, (area === "suburb" ? 32 : 23) * u);
  const corner = Math.min(bend, 0.45 * r + 3 * u);
  const l = sign > 0 ? bend : corner, h = sign < 0 ? bend : corner;
  const swing = area === "village" ? (rnd(a + b) - 0.5) * 8 * u : 0;
  let d = `M${n1(start)} ${n1(from)}`, here = { x: start, y: from };
  const line = (end: Point, via?: Point): void => {
    const xs = [here.x, end.x, via?.x ?? end.x], ys = [here.y, end.y, via?.y ?? end.y];
    clear.push({ x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) });
    d += (via ? `Q${n1(via.x)} ${n1(via.y)} ` : "L") + `${n1(end.x)} ${n1(end.y)}`;
    here = end;
  };
  line({ x: x - l, y: from }, { x: (start + x - l) / 2, y: from + swing });
  if (length > 0) {
    line({ x, y: from + sign * r }, { x, y: from });
    line({ x, y: to - sign * r }, { x: x + swing, y: (from + to) / 2 });
    line({ x: x + h, y: to }, { x, y: to });
  }
  line({ x: end, y: to }, { x: (end + x + h) / 2, y: to - swing });
  return { a, b, d };
}

/** `bar`: how high the shell's own bar lies over the top of the page. */
export function boardOf(map: MapFacts, act: number, { w, h }: Size, bar: number): Board {
  const area = areaOf(act), seed = area + map.paths.join("|"), short = act >= 4;
  const u = Math.min(w / 1480, (h - bar) / 750), curb = (area === "suburb" ? 25 : 20) * u;
  const horizon = bar + (h - bar) * 0.127, back = bar + (h - bar) * 0.26, front = h - Math.max(52 * u, 33);
  const stops = map.stops.filter((s) => s.kind !== LAST_STOP), last = map.stops.find((s) => s.kind === LAST_STOP);
  const columns = Array.from({ length: Math.max(...stops.map((s) => s.row ?? 0)) + 1 }, (_, c) =>
    stops.filter((s) => (s.row ?? 0) === c).sort((a, b) => (a.col ?? 0) - (b.col ?? 0)).map((s) => s.id));
  const bands = heights(columns, map, area, seed), level = new Map<string, number>();
  columns.forEach((ids, c) => ids.forEach((id, i) => {
    const y = short ? 0.48 : bands[c]![i]! / 11, move = area === "city" ? 0 : (rnd(seed + id, 1) - 0.5) * (area === "village" ? 16 : 10) * u;
    level.set(id, back + y * (front - back) + move);
  }));
  if (last) level.set(last.id, back + (short ? 0.66 : 0.61) * (front - back));

  // A double bend needs more room across. Take it out of the neighbouring gaps, not the width of every house.
  const gaps = columns.map((ids) => {
    const ways = map.paths.filter(([a]) => ids.includes(a)).map(([a, b]) => ({ a, b, from: level.get(a)!, to: level.get(b)! }));
    const lanes = turns(ways, 32 * u), width = Math.max(0, ...lanes) * 34 * u;
    return { ways, lanes, width };
  });
  const left = short ? w * 0.24 : w * 0.062, right = short ? w * 0.735 : w - 107 * u;
  const space = (right - left - gaps.reduce((n, gap) => n + gap.width, 0) - 44 * u) / gaps.length;
  const at = new Map<string, Lot>(), streets: Street[] = [], clear: Box[] = [];
  const used = new Map<Piece, { n: number; flip: boolean }>(), stood = new Map<string, Piece>();
  let x = left;
  columns.forEach((ids, c) => {
    ids.forEach((id, i) => {
      const kind = KIND[placeOf(stops.find((s) => s.id === id)!.kind)], y = level.get(id)! - curb;
      const row = Math.round((bands[c]![i]! / 11) * 3) as Row;
      // The least used of its kind, never one that stands beside it, and the second time turned round.
      const beside = [c - 1, c].flatMap((k) => [-1, 0, 1].map((d) => stood.get(`${k}.${row + d}`)));
      const piece = piecesOf(area, kind).map((p, j) => ({ p, cost: (beside.includes(p) ? 1000 : 0) + (used.get(p)?.n ?? 0) * 10 + rnd(seed + id, j) })).reduce((a, b) => a.cost < b.cost ? a : b).p;
      const had = used.get(piece), flip = kind === "tall" ? piece.window![0] + piece.window![2] * 0.5 > piece.w * 0.5 : kind === "low" && (had ? !had.flip : rnd(seed + id, 2) < 0.5);
      used.set(piece, { n: (had?.n ?? 0) + 1, flip });
      stood.set(`${c}.${row}`, piece);
      const wide = { low: 114, tall: 108, machine: 60, skylight: 110, office: 101 }[kind as "low" | "tall" | "machine" | "skylight" | "office"];
      const scale = 0.97 + row * 0.025, high = Math.min(101 * u, y - (i ? level.get(ids[i - 1]!)! + Math.max(25 * u, 18) : horizon - 10 * u));
      const s = short ? 0.61 * u : Math.min(wide * u * scale / piece.w, (space - 35 * u) / piece.w, high / piece.foot);
      at.set(id, { x, y, s, row, piece, flip });
    });
    const { ways, lanes, width } = gaps[c]!, end = c === gaps.length - 1 ? right : x + space + width;
    const middle = short ? (x + end) / 2 : x + space / 2;
    ways.forEach((p, i) => streets.push(street(p, middle + lanes[i]! * 34 * u, x, end, area, u, clear)));
    x = end;
  });
  if (last) {
    const piece = short ? TOWN.village["cabin"]! : piecesOf(area, "last")[0]!;
    at.set(last.id, { x: right, y: level.get(last.id)! - curb, s: (short ? 344 : 190) * u / piece.w, row: 2, piece, flip: false });
  }
  // The lanes coming in at the left are there even after he has chosen one.
  for (const b of columns[0]!) {
    const y = level.get(b)!;
    clear.push({ x: 0, y, w: left, h: 0 });
    if (!short) streets.unshift({ a: "", b, d: `M-10 ${n1(y)}H${n1(left)}` });
  }

  const lots = [...at.values()];
  const things = yards(area, seed, { w, h }, u, horizon, lots, clear, short);
  return { area, at: (id) => at.get(id)!, things, streets, curb, horizon, u };
}

const SMALL = {
  village: ["fir", "fir2", "fir", "apple", "wall", "wood", "well", "wall", "sledge"],
  suburb: ["tree", "car", "van", "fence", "hedge", "lamp2", "letterbox", "hoop"],
  city: ["car", "taxi", "tree", "lamp", "hydrant", "shelter", "bins", "grating"],
};

/** Start at the doors and work outwards. Nothing, even the top of a tree, stands over a street. */
function yards(area: Area, seed: string, { w, h }: Size, u: number, horizon: number, lots: readonly Lot[], streets: readonly Box[], short: boolean): Lot[] {
  const things: Lot[] = [], taken = lots.map(boxOf), names = SMALL[area];
  taken.push({ x: w - 180 * u, y: 0, w: 180 * u, h: horizon + 42 * u });
  function put(piece: Piece, x: number, y: number, s: number, flip: boolean): boolean {
    const lot: Lot = { x, y, s, row: 2, piece, flip }, b = boxOf(lot);
    const near = (q: Box, gap: number) => b.x < q.x + q.w + gap && b.x + b.w > q.x - gap && b.y < q.y + q.h + gap && b.y + b.h > q.y - gap;
    if (b.x < 0 || b.x + b.w > w || b.y < horizon - 16 * u || b.y + b.h > h || taken.some((q) => near(q, 4 * u)) || streets.some((q) => near(q, 16 * u))) return false;
    things.push(lot);
    taken.push(b);
    return true;
  }
  lots.forEach((lot, i) => {
    const b = boxOf(lot), roll = (n: number) => rnd(seed + "yard" + i, n);
    const side = roll(1) < 0.5 ? 1 : -1;
    for (let k = 0; k < 4; k++) {
      const piece = TOWN[area][names[Math.floor(roll(k + 2) * names.length)]!]!, s = u * (0.19 + roll(k + 6) * 0.1);
      if (put(piece, lot.x + (k % 2 ? -side : side) * ((b.w + piece.w * s) / 2 + 6 * u), lot.y - 4 * u, s, side < 0)) break;
    }
  });
  // In the big gaps, neighbours asleep already, and clumps of trees or parked cars.
  const neighbours = piecesOf(area, "low");
  for (let i = 0; i < 440 && things.length < (short ? 38 : 68); i++) {
    const roll = (n: number) => rnd(seed + "snow" + i, n);
    const x = w * roll(0), y = horizon + (h - horizon) * roll(1);
    const home = i < 60 && !short, piece = home ? neighbours[Math.floor(roll(2) * neighbours.length)]! : TOWN[area][names[Math.floor(roll(2) * names.length)]!]!;
    const s = home ? (74 + roll(3) * 12) * u / piece.w : (0.21 + roll(3) * 0.16) * u;
    if (put(piece, x, y, s, roll(4) < 0.5) && area === "village" && !home) {
      const fir = TOWN.village["fir2"]!;
      put(fir, x + piece.w * s / 2 + 20 * u, y + 5 * u, 0.28 * u, false);
    }
  }
  return things;
}
