// Where everything stands on a map: each step of the way is a column of the town, its stops one under the other so that the streets between them
// (streets.ts) are short and never cross, with room round every house; the act's last house at the right; and on the snow that is left, always off
// the street, what stands about in such a place, with here and there a dark house nobody goes to.

import { LAST_STOP } from "../../../packages/core/src/index.ts";
import type { MapFacts } from "../../../packages/shell/src/page.ts";
import type { Row, Size } from "./ink.tsx";
import { rnd } from "./ink.tsx";
import type { Place } from "./people.ts";
import { placeOf } from "./people.ts";
import type { Door, Pt, Street } from "./streets.ts";
import { layStreets, lineOf } from "./streets.ts";
import type { Area, Piece } from "./town.ts";
import { TOWN } from "./town.ts";

/** One night, three places. The last house of all stands past the city, in the snow again. */
export const areaOf = (act: number): Area => (act === 2 ? "suburb" : act === 3 ? "city" : "village");

/** How large the kinds of piece are drawn at most, wide and high, in px of a page 1440 wide; a thing is `THING` of its own px. */
const LARGE: Readonly<Record<Exclude<Piece["kind"], "thing" | "lamp" | "station">, readonly [number, number]>> = { low: [113, 86], tall: [124, 116], office: [108, 80], skylight: [109, 80], machine: [66, 76], last: [230, 174] };
const THING = 0.36;
/** The street, wide without its edges. */
const WIDE = 24;

/** A painted piece on the ground: its foot's middle, and how many page px one of its own is. */
export type Lot = { readonly x: number; readonly y: number; readonly s: number; readonly row: Row; readonly piece: Piece; readonly flip: boolean };
export type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
export type Board = {
  readonly area: Area; readonly u: number; readonly wide: number;
  readonly at: (id: string) => Lot;
  /** What stands about, and the dark houses nobody goes to. */
  readonly things: readonly (Lot & { readonly idle?: true })[];
  /** A street for each way, `from>to`; those into the act's first houses come from where he waits, `>to`. */
  readonly streets: ReadonlyMap<string, Street>;
  /** The snowman before a hard house: his foot and how high he is. */
  readonly snowman: (id: string) => { readonly x: number; readonly y: number; readonly h: number } | null;
  /** Where the sleigh waits as the act begins. */
  readonly start: Pt;
  /** The picture of what lies round the snow, on the page. */
  readonly ground: { readonly top: number; readonly h: number };
  /** Strokes of the wind on the open snow. */
  readonly drifts: readonly Pt[];
};

/** The whole piece on the page, and the window in it. */
export const boxOf = (l: Lot): Box => ({ x: l.x - (l.piece.w / 2) * l.s, y: l.y - l.piece.foot * l.s, w: l.piece.w * l.s, h: l.piece.h * l.s });
export const windowIn = ({ piece, flip }: Pick<Lot, "piece" | "flip">): Box | null => { if (piece.window === undefined) return null; const [x, y, w, h] = piece.window; return { x: flip ? piece.w - x - w : x, y, w, h }; };
export const windowOn = (l: Lot): Box | null => { const b = boxOf(l), v = windowIn(l); return v === null ? null : { x: b.x + v.x * l.s, y: b.y + v.y * l.s, w: v.w * l.s, h: v.h * l.s }; };

const KIND: Readonly<Record<Place, Exclude<Piece["kind"], "thing" | "lamp" | "station">>> = { house: "low", hard: "tall", rest: "office", shop: "machine", event: "skylight", boss: "last", study: "low" };
/** The painted pieces of a kind; the vending machine is one and the same in all three places. */
const piecesOf = (area: Area, ...kinds: readonly Piece["kind"][]): readonly (readonly [string, Piece])[] => {
  const of = (a: Area) => Object.entries(TOWN[a]).filter(([, p]) => kinds.includes(p.kind)), own = of(area);
  return own.length > 0 ? own : of("village");
};
/** The small things of a place, the oftenest first; one with light of its own on the snow is left out (the owner, 2026-12-25: "agents do too much with light"). */
const ABOUT: Readonly<Record<Area, readonly string[]>> = {
  village: ["fir", "fir2", "fir", "wall", "fir2", "apple", "wood", "fir", "sledge", "wall", "well"],
  suburb: ["tree", "hedge", "fence", "tree", "car", "hedge", "fence", "tree", "van", "lamp", "hoop", "letterbox"],
  city: ["tree", "car", "lamp", "tree", "taxi", "bins", "car", "tree", "lamp", "bins", "grating", "shelter", "hydrant"],
};
const SMALL: Readonly<Record<Area, readonly string[]>> = { village: ["fir2", "fir2", "fir", "wood", "sledge"], suburb: ["tree", "hedge", "letterbox", "tree", "hoop", "fence"], city: ["tree", "bins", "tree", "lamp", "hydrant", "car"] };
const FEW: Readonly<Record<string, number>> = { hoop: 3, letterbox: 6, van: 3, well: 2, sledge: 3, apple: 3, hydrant: 5, shelter: 2, grating: 2, taxi: 4, bins: 6 };
const meet = (a: Box, b: Box, room = 0): boolean => a.x < b.x + b.w + room && a.x + a.w > b.x - room && a.y < b.y + b.h + room && a.y + a.h > b.y - room;
const grown = (b: Box, by: number): Box => ({ x: b.x - by, y: b.y - by, w: b.w + 2 * by, h: b.h + 2 * by });

/** Heights for a column's stops, near those wished for, in their order, `gaps[i]` or more under the one before, between `tops[0]` and `foot`. */
function apart(wish: readonly number[], gaps: readonly number[], tops: readonly number[], foot: number): readonly number[] {
  const y = [...wish];
  for (let n = 0; n < 40; n++) {
    for (let i = 1; i < y.length; i++) { const lack = gaps[i]! - (y[i]! - y[i - 1]!); if (lack > 0) { y[i - 1]! -= lack / 2; y[i]! += lack / 2; } }
    y.forEach((v, i) => { y[i] = Math.min(foot, Math.max(tops[i]!, v)); });
  }
  // What is left over goes down, and what then is too low goes up.
  for (let i = 1; i < y.length; i++) y[i] = Math.max(y[i]!, y[i - 1]! + gaps[i]!);
  for (let i = y.length - 1; i >= 0; i--) y[i] = Math.min(y[i]!, i === y.length - 1 ? foot : y[i + 1]! - gaps[i + 1]!);
  return y;
}

const KNOWN = new Map<string, Board>();
/** The same town for the same night, however often the page is drawn. `bar`: how high the shell's own bar lies over the top of the page. */
export function boardOf(map: MapFacts, act: number, size: Size, bar: number): Board {
  const key = `${act} ${size.w} ${size.h} ${bar} ${map.stops.map((s) => `${s.id}${s.kind}`).join()} ${map.paths.join("|")}`, known = KNOWN.get(key) ?? build(map, act, size, bar);
  if (KNOWN.size > 8) KNOWN.clear();
  KNOWN.set(key, known);
  return known;
}
function build(map: MapFacts, act: number, { w, h }: Size, bar: number): Board {
  const area = areaOf(act), seed = `${area}${map.paths.join("|")}`, u = Math.min(w / 1440, (h - bar) / 740), wide = WIDE * u, front = wide / 2 + 6 * u, sign = 16 * u;
  const ground = { top: bar, h: Math.max(h - bar, (w * 941) / 1672 / 1.27) }, snow = bar + ground.h * (area === "village" ? 0.17 : 0.16);
  const last = map.stops.find((s) => s.kind === LAST_STOP), rows = Math.max(0, ...map.stops.filter((s) => s !== last).map((s) => s.row ?? 0));
  const columns = Array.from({ length: rows + 1 }, (_, r) => map.stops.filter((s) => (s.row ?? 0) === r && s !== last).sort((a, b) => (a.col ?? 0) - (b.col ?? 0)));
  const few = rows < 3, left = few ? w * 0.3 : 104 * u, right = few ? w * 0.4 : w - 314 * u, pitch = (right - left) / Math.max(1, rows);

  // Which painted house: the least used of its kind, never one that stands beside it, and the second time turned round. Two floors have their window at
  // the left and the door at the right of it, for the snowman stands beside the door.
  const used = new Map<string, { readonly n: number; readonly flip: boolean }>(), house = new Map<string, { readonly piece: Piece; readonly flip: boolean; readonly s: number }>(), names: (readonly string[])[] = [];
  const size = (piece: Piece): number => { const k = piece.kind; if (k === "thing" || k === "lamp" || k === "station") return THING * u; const [mw, mh] = LARGE[k]; return Math.min(mw / piece.w, mh / piece.foot) * u; };
  columns.forEach((stops, c) => {
    const here: string[] = [];
    for (const s of stops) {
      const kind = KIND[placeOf(s.kind)], beside = [...here, ...(names[c - 1] ?? [])];
      const [name, piece] = piecesOf(area, kind).map(([n, p], k) => ({ of: [n, p] as const, bad: (beside.includes(n) ? 100 : 0) + (used.get(n)?.n ?? 0) * 10 + rnd(`${seed}${s.id}`, k) })).reduce((a, b) => (b.bad < a.bad ? b : a)).of;
      const had = used.get(name), flip = kind === "tall" ? piece.window !== undefined && piece.window[0] + piece.window[2] / 2 > piece.w / 2 : kind === "low" && (had === undefined ? rnd(seed + name) < 0.5 : !had.flip);
      used.set(name, { n: (had?.n ?? 0) + 1, flip });
      here.push(name);
      house.set(s.id, { piece, flip, s: size(piece) });
    }
    names.push(here);
  });

  // How low each stands: near those it has a street to, with room over it for the street and the name of the one above.
  const high = (id: string): number => { const p = house.get(id)!; return p.piece.foot * p.s; }, foot = h - front - wide / 2 - 9 * u;
  const topOf = (id: string, c: number): number => Math.max(bar + sign + high(id) + 5 * u, snow + 24 * u, c === 0 && !few ? snow + 76 * u + high(id) * 0.5 : 0);
  const gapsOf = (stops: (typeof columns)[number]): readonly number[] => stops.map((s) => high(s.id) + sign + front + wide / 2 + 5 * u);
  const y = new Map<string, number>(), even = (i: number, n: number, c: number): number => { const t = topOf(columns[c]![0]!.id, c); return t + (foot - t) * (n >= 4 ? i / (n - 1) : (i + 0.5) / n); };
  const place = (stops: (typeof columns)[number], c: number, wish: readonly number[]): void => apart(wish, gapsOf(stops), stops.map((s) => topOf(s.id, c)), foot).forEach((v, i) => y.set(stops[i]!.id, v));
  columns.forEach((stops, c) => place(stops, c, stops.map((_, i) => even(i, stops.length, c))));
  const linked = (id: string): readonly number[] => map.paths.flatMap(([a, b]) => (a === id && y.has(b) ? [y.get(b)!] : b === id && y.has(a) ? [y.get(a)!] : []));
  for (let n = 0; n < 60; n++) columns.forEach((stops, c) => place(stops, c, stops.map((s, i) => { const to = linked(s.id), mean = to.length === 0 ? y.get(s.id)! : to.reduce((x, v) => x + v, 0) / to.length; return mean * 0.52 + even(i, stops.length, c) * 0.48; })));
  // The city's streets run straight: its houses stand on lines, as many as there is room for.
  const at = new Map<string, Lot>(), deep = (v: number): Row => Math.max(0, Math.min(3, Math.floor(((v - snow) / (h - snow)) * 4))) as Row;
  if (area === "city") {
    const lines = 7, t0 = Math.max(...columns.flatMap((stops, c) => (stops.length === 0 || c === 0 ? [] : [topOf(stops[0]!.id, c)]))), step = (foot - t0) / (lines - 1);
    // The shortest streets, and none that falls past two houses where one that falls past one will do.
    for (let round = 0; round < 6; round++) columns.forEach((stops, c) => {
      const gaps = gapsOf(stops);
      let best: readonly number[] = [], least = Infinity;
      const from = stops.map((s) => linked(s.id)), try_ = (i: number, chosen: readonly number[], bad: number): void => {
        if (bad >= least) return;
        if (i === stops.length) { least = bad; best = chosen; return; }
        for (let k = 0; k < lines; k++) { const v = t0 + k * step, over = chosen.at(-1); if (over !== undefined && v - over < gaps[i]! - 3 * u || v < topOf(stops[i]!.id, c) - 1) continue; try_(i + 1, [...chosen, v], bad + from[i]!.reduce((n, o) => n + (Math.abs(o - v) / step) ** 2.4, 0) + ((v - even(i, stops.length, c)) / step) ** 2 * 0.3); }
      };
      try_(0, [], 0);
      best.forEach((v, i) => y.set(stops[i]!.id, v));
    });
  }
  columns.forEach((stops, c) => stops.forEach((s) => at.set(s.id, { ...house.get(s.id)!, x: left + c * pitch + (area === "city" || c === 0 ? 0 : (rnd(seed + s.id, 11) - 0.5) * pitch * 0.07), y: y.get(s.id)!, row: deep(y.get(s.id)!) })));
  // The very last house is a plain one with one floor, drawn as large as the great ones.
  if (last !== undefined) {
    const ways = columns.at(-1)!.map((s) => y.get(s.id)!), piece = act >= 4 ? TOWN.village["cabin"]! : piecesOf(area, "last")[0]![1], s = act >= 4 ? 0.62 * u : size(piece), mean = ways.reduce((a, b) => a + b, 0) / Math.max(1, ways.length);
    // Level with one of the last doors, so that the avenue takes the others up and that one straight.
    const line = few ? h * 0.72 : ways.reduce((a, b) => (Math.abs(b - mean - 30 * u) < Math.abs(a - mean - 30 * u) ? b : a));
    const v = Math.min(foot, Math.max(line, bar + 128 * u + piece.foot * s)); at.set(last.id, { x: few ? w * 0.7 : w - 118 * u, y: v, s, row: deep(v), piece, flip: false });
  }

  const tall = (id: string): boolean => at.get(id)?.piece.kind === "tall", snowman = (id: string) => { const l = at.get(id); return l === undefined || !tall(id) ? null : { x: l.x + (l.piece.w * l.s) / 2 - 11 * u, y: l.y + 4 * u, h: 64 * u }; };
  const doorOf = (id: string): Door => { const l = at.get(id)!; return { id, x: l.x, y: l.y + front, half: (l.piece.w * l.s) / 2 }; };
  // A house as a street must go round it: its picture without the empty corners, and its snowman.
  const walls = [...at].flatMap(([id, l]) => { const b = boxOf(l), m = snowman(id); const flat = area === "city" ? 0.03 : 0.15, eave = l.piece.kind === "tall" ? 0.3 : 0.42; return [{ x: b.x + b.w * 0.03, y: b.y + b.h * eave, w: b.w * 0.94, h: b.h * (0.99 - eave) }, { x: b.x + b.w * flat, y: b.y + b.h * 0.05, w: b.w * (1 - 2 * flat), h: b.h * eave }, ...(m === null ? [] : [{ x: m.x - 15 * u, y: m.y - m.h, w: 30 * u, h: m.h }])]; });
  const streets = new Map<string, Street>(layStreets(area, map.paths.flatMap(([a, b]) => (at.has(a) && at.has(b) ? [[doorOf(a), doorOf(b)] as const] : [])), walls, wide, u, seed, last === undefined || few ? null : { id: last.id, by: w - 246 * u }).map((s) => [`${s.from}>${s.to}`, s]));
  // Into the act from where he waits: one lane down the left side, and from it one to each first door.
  const start: Pt = few ? [w * 0.12, y.get(columns[0]![0]!.id)! + front] : [24 * u, snow + 34 * u];
  for (const s of columns[0]!) {
    const d = doorOf(s.id), bend = 22 * u, points: readonly Pt[] = few ? [start, [d.x, d.y]] : [start, [start[0], (start[1] + d.y - bend) / 2], [start[0], d.y - bend], ...(area === "city" ? [[start[0], d.y] as const] : [[start[0] + bend * 0.3, d.y - bend * 0.3] as const]), [start[0] + bend, d.y], [d.x, d.y]];
    streets.set(`>${s.id}`, { from: "", to: s.id, points: points.flatMap((p, i) => { const q = points[i + 1]; return q === undefined ? [p] : [0, 1, 2, 3].map((k): Pt => [p[0] + ((q[0] - p[0]) * k) / 4, p[1] + ((q[1] - p[1]) * k) / 4]); }), d: lineOf(area, points, 14 * u) });
  }

  // The rest of the town, off the street: first the dark houses, where there is room for one, then all that is small.
  const trodden = [...streets.values()].flatMap((s) => s.points.flatMap((p, i) => { const q = s.points[i + 1]; const n = q === undefined ? 1 : Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / (8 * u))); return Array.from({ length: n }, (_, k): Pt => (q === undefined ? p : [p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n])); })), things: (Lot & { readonly idle?: true })[] = [];
  const taken: Box[] = [...at.values()].map((l) => { const b = boxOf(l); return { x: b.x, y: b.y - sign, w: b.w, h: b.h + sign }; });
  for (const s of map.stops) { const m = snowman(s.id); if (m !== null) taken.push({ x: m.x - 17 * u, y: m.y - m.h, w: 34 * u, h: m.h }); }
  // The sack's corner, the sleigh's, and Krampus's.
  taken.push({ x: w - 190 * u, y: 0, w: 190 * u, h: Math.max(bar, 50) + 130 * u }, { x: 0, y: 0, w: 190 * u, h: snow + 48 * u });
  // Where a street lies, in squares.
  const cell = 6 * u, wideC = Math.ceil(w / cell) + 1, highC = Math.ceil(h / cell) + 8, streetC = new Uint8Array(wideC * (highC + 1)), reachC = Math.ceil((wide / 2 + 3 * u) / cell);
  for (const [x, v] of trodden) { const cx = Math.round(x / cell), cy = Math.round(v / cell); for (let i = -reachC; i <= reachC; i++) for (let k = -reachC; k <= reachC; k++) if ((i * i + k * k) * cell * cell <= (wide / 2 + 5 * u) ** 2) { if (cx + i >= 0 && cx + i < wideC && cy + k >= 0 && cy + k <= highC) streetC[(cy + k) * wideC + cx + i] = 1; } }
  const onStreet = (b: Box): boolean => { for (let cx = Math.max(0, Math.round(b.x / cell)); cx <= Math.min(wideC - 1, Math.round((b.x + b.w) / cell)); cx++) for (let cy = Math.max(0, Math.round(b.y / cell)); cy <= Math.min(highC, Math.round((b.y + b.h) / cell)); cy++) if (streetC[cy * wideC + cx] === 1) return true; return false; };
  const free = (b: Box, room: number): boolean => b.x > -b.w * 0.4 && b.x + b.w < w + b.w * 0.4 && b.y > snow - b.h * 0.72 && b.y + b.h < h + b.h * 0.3 && !taken.some((o) => meet(b, o, 2 * u)) && !onStreet(grown(b, room));
  const put = (piece: Piece, x: number, v: number, s: number, flip: boolean, room: number, idle?: true): boolean => {
    const lot = { x, y: v, s, row: deep(v), piece, flip, ...(idle === undefined ? {} : { idle }) }, b = boxOf(lot);
    // Of what is seldom there are few, and never two alike side by side.
    const name = Object.keys(TOWN[area]).find((n) => TOWN[area][n] === piece) ?? "", like = idle === true ? [] : things.filter((t) => t.piece === piece);
    if (like.length >= (FEW[name] ?? 99) || like.some((t) => Math.hypot(t.x - x, t.y - v) < (FEW[name] !== undefined ? 130 : 66) * u) || !free(b, room)) return false;
    things.push(lot); taken.push({ x: b.x + b.w * 0.06, y: b.y + b.h * 0.16, w: b.w * 0.88, h: b.h * 0.8 });
    return true;
  };
  // A yard: at each house something of its own, beside it or behind.
  const dice = (n: number, k: number): number => rnd(`${seed}about${n}`, k), idles = piecesOf(area, "low");
  for (let n = 0, stood = 0; n < 500 && stood < (few ? 2 : 7); n++) { const [, piece] = idles[Math.floor(dice(n, 1) * idles.length)]!; if (put(piece, w * 0.06 + dice(n, 2) * w * 0.88, snow + 74 * u + dice(n, 3) * (h - snow - 74 * u), size(piece) * 0.8, dice(n, 4) < 0.5, 7 * u, true)) stood++; }
  if (!few) [...at.values()].forEach((l, n) => { for (const [k, side] of [[0, -1], [1, 1], [2, -1], [3, 1]] as const) { const name = ABOUT[area][Math.floor(dice(n, 30 + k) * ABOUT[area].length)]!, piece = TOWN[area][name]!, b = boxOf(l), s = THING * u * (0.72 + dice(n, 40 + k) * 0.16); put(piece, l.x + side * (b.w / 2 + (piece.w * s) / 2 - (k < 2 ? 4 : 24) * u), l.y - (k < 2 ? 2 : b.h * 0.3), s, dice(n, 50 + k) < 0.5, 1.5 * u); } });
  // Past the city, on the way to the last house of all, there are only firs.
  const about = few ? ["fir", "fir2"] : ABOUT[area];
  for (let n = 0; n < (few ? 170 : 1400); n++) {
    const name = about[Math.floor(dice(n, 5) ** 1.3 * about.length)]!, piece = TOWN[area][name]!;
    put(piece, dice(n, 6) * w, snow - 6 * u + dice(n, 7) * (h + 30 * u - snow), THING * u * (0.9 + dice(n, 8) * 0.2), dice(n, 9) < 0.5, u);
  }
  // And in the yards between the streets, where little room is, what is small.
  const step = 24 * u;
  if (!few) for (let n = 0, v = snow + step; v < h; v += step) for (let x = 40 * u; x < w - 40 * u; x += step) {
    n++;
    const some = SMALL[area], piece = TOWN[area][some[Math.floor(dice(n, 60) * some.length)]!]!;
    if (dice(n, 61) < 0.75) put(piece, x + dice(n, 62) * step, v + dice(n, 63) * step, THING * u * (0.7 + dice(n, 64) * 0.16), dice(n, 65) < 0.5, u);
  }
  const drifts = Array.from({ length: 220 }, (_, n): Pt => [dice(n, 20) * w, snow + 20 * u + dice(n, 21) * (h - snow - 20 * u)]).filter(([x, v]) => free({ x: x - 16 * u, y: v - 5 * u, w: 34 * u, h: 10 * u }, 4 * u));
  return { area, u, wide, at: (id) => at.get(id) ?? { x: 0, y: 0, s: u / 2, row: 1, piece: TOWN.village["fir"]!, flip: false }, things, streets, snowman, start, ground, drifts };
}
