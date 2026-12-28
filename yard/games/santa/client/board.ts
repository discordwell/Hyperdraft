// Where everything stands on a map: each step of the way is a column of the town, its stops one under the other, at heights that keep the streets between
// them apart (heights.ts, streets.ts); the act's last house at the right; and on the snow that is left the rest of the town (yards.ts).

import { LAST_STOP } from "../../../packages/core/src/index.ts";
import type { MapFacts } from "../../../packages/shell/src/page.ts";
import type { Row, Size } from "./ink.tsx";
import { rnd } from "./ink.tsx";
import type { Place } from "./people.ts";
import { placeOf } from "./people.ts";
import type { Column, Way } from "./heights.ts";
import { heightsOf, sideBySide } from "./heights.ts";
import type { Door, Gap, Pt, Street } from "./streets.ts";
import { layStreets, streetOf } from "./streets.ts";
import type { Area, Piece } from "./town.ts";
import { TOWN } from "./town.ts";
import { THING, yardsOf } from "./yards.ts";

/** One night, three places. The last house of all stands past the city, in the snow again. */
export const areaOf = (act: number): Area => (act === 2 ? "suburb" : act === 3 ? "city" : "village");

/** How large the kinds of piece are drawn at most, wide and high, in px of a page 1440 wide; a thing is `THING` of its own px. */
const LARGE: Readonly<Record<Exclude<Piece["kind"], "thing" | "lamp" | "station">, readonly [number, number]>> = { low: [109, 84], tall: [119, 112], office: [105, 78], skylight: [106, 78], machine: [66, 76], last: [230, 174] };
/** The very last house, with the roof the last fight is on (painted/lastroof): not of town.py. */
export const LAST_HOUSE: Piece = ((url) => ({ kind: "last", w: 520, h: 239, foot: 231, window: [395, 137, 25, 34], lit: url, dark: url }))(new URL("./town/last-house.webp", import.meta.url).href);
/** The street, wide without its edges. */
const WIDE = 24;
/** So far apart two columns stand at least, in u, and so much further where two streets climb between them. */
const NARROW = 133, TWO = 72;
/** A page lower than this is a phone's, and a name on it is so many px high; and how wide the snow over a developer's roof is kept for the sign, there and on a desk. */
const SMALL = 480, NAME = 17, SIGN = [44, 70] as const;

/** A painted piece on the ground: its foot's middle, and how many page px one of its own is. */
export type Lot = { readonly x: number; readonly y: number; readonly s: number; readonly row: Row; readonly piece: Piece; readonly flip: boolean };
export type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
export type Board = {
  readonly area: Area; readonly u: number; readonly wide: number;
  readonly at: (id: string) => Lot;
  /** What stands about, and (`idle`) the neighbours' dark houses and roofs, where nobody goes. */
  readonly things: readonly (Lot & { readonly idle?: true })[];
  /** A street for each way, `from>to`; those into the act's first houses come in from the edge of the picture, `>to`. */
  readonly streets: ReadonlyMap<string, Street>;
  /** The snowman before a hard house: his foot and how high he is. */
  readonly snowman: (id: string) => { readonly x: number; readonly y: number; readonly h: number } | null;
  /** The top of a house's name: on a phone, whose houses are small, it stands under the street, and else over the roof. */
  readonly named: (id: string) => { readonly x: number; readonly y: number; readonly under: boolean };
  /** Where Krampus waits as the act begins: at the edge of the picture, between two streets. */
  readonly start: Pt;
  /** The picture of what lies round the snow, on the page. */
  readonly ground: { readonly top: number; readonly h: number; /** Where the snow begins. */ readonly snow: number };
  /** Strokes of the wind on the open snow. */
  readonly drifts: readonly Pt[];
  /** The coast the very last house stands on, from the woods down to the foot of the picture: the sea is right of it, as it is behind Krampus in the fight on its roof (lastroof.tsx). Null everywhere else. */
  readonly coast: readonly Pt[] | null;
};

/** The whole piece on the page, and the window in it. */
export const boxOf = (l: Lot): Box => ({ x: l.x - (l.piece.w / 2) * l.s, y: l.y - l.piece.foot * l.s, w: l.piece.w * l.s, h: l.piece.h * l.s });
export const windowIn = ({ piece, flip }: Pick<Lot, "piece" | "flip">): Box | null => { if (piece.window === undefined) return null; const [x, y, w, h] = piece.window; return { x: flip ? piece.w - x - w : x, y, w, h }; };
export const windowOn = (l: Lot): Box | null => { const b = boxOf(l), v = windowIn(l); return v === null ? null : { x: b.x + v.x * l.s, y: b.y + v.y * l.s, w: v.w * l.s, h: v.h * l.s }; };

/** Where somebody sleeps. */
const HOMES: ReadonlySet<Place> = new Set(["house", "hard", "boss"]);
const KIND: Readonly<Record<Place, Exclude<Piece["kind"], "thing" | "lamp" | "station">>> = { house: "low", hard: "tall", rest: "office", shop: "machine", event: "skylight", boss: "last", study: "low" };
/** The painted pieces of a kind; the vending machine is one and the same in all three places. */
const piecesOf = (area: Area, ...kinds: readonly Piece["kind"][]): readonly (readonly [string, Piece])[] => {
  const of = (a: Area) => Object.entries(TOWN[a]).filter(([, p]) => kinds.includes(p.kind)), own = of(area);
  return own.length > 0 ? own : of("village");
};

const KNOWN = new Map<string, Board>();
/** The same town for the same night, however often the page is drawn. `bar`: how high the shell's own bar lies over the top of the page. */
export function boardOf(map: MapFacts, act: number, size: Size, bar: number): Board {
  const key = `${act} ${size.w} ${size.h} ${bar} ${map.stops.map((s) => `${s.id}${s.kind}`).join()} ${map.paths.join("|")}`, known = KNOWN.get(key) ?? build(map, act, size, bar);
  if (KNOWN.size > 8) KNOWN.clear();
  KNOWN.set(key, known);
  return known;
}
function build(map: MapFacts, act: number, { w, h }: Size, bar: number): Board {
  const area = areaOf(act), seed = `${rnd(`${area}${map.paths.join("|")}`)}`, u = Math.min(w / 1440, (h - bar) / 740), wide = WIDE * u, front = wide / 2 + 6 * u, small = h < SMALL;
  const high_ = Math.max(h - bar, (w * 941) / 1672 / 1.27), ground = { top: bar, h: high_, snow: bar + high_ * (area === "village" ? 0.17 : 0.16) }, { snow } = ground;
  const last = map.stops.find((s) => s.kind === LAST_STOP), rows = Math.max(0, ...map.stops.filter((s) => s !== last).map((s) => s.row ?? 0));
  const columns = Array.from({ length: rows + 1 }, (_, r) => map.stops.filter((s) => (s.row ?? 0) === r && s !== last).sort((a, b) => (a.col ?? 0) - (b.col ?? 0)));
  const few = rows < 3, left = few ? w * 0.3 : 90 * u, right = few ? w * 0.4 : w - 312 * u;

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

  // Over the roof of a house somebody sleeps in is room for its name, or for the sign of what a present brings there (gift-signs.ts); on a phone the name of the one above it
  // stands there too, under its street. Where four houses with all that are more than the page is high, all of them get a little smaller.
  const home = (id: string): boolean => HOMES.has(placeOf(map.stops.find((s) => s.id === id)?.kind ?? "")), tag = small ? 20 : 28, named_ = small ? NAME + 3 : 0;
  const over = (id: string, above?: string): number => Math.max(home(id) ? tag : 0, above !== undefined && home(above) ? named_ : 0, 5 * u) + 4 * u, between = front + wide / 2 + 5 * u;
  const footOf = (stops: (typeof columns)[number]): number => h - front - wide / 2 - (small ? (stops.some((s) => home(s.id)) ? NAME + 3 : 8 * u) : few ? 9 * u : 32 * u), foot = footOf(columns[0]!);
  const high = (id: string): number => { const p = house.get(id)!; return p.piece.foot * p.s; };
  // Over the first column the sleigh comes in, and the city's houses at the edge of the picture reach down to its first street. On a phone the button of the signs hangs over the last one.
  const topOf = (id: string, c: number): number => Math.max(bar + over(id) + high(id), snow + 20 * u, few ? 0 : c === 0 ? Math.max(bar + (small ? 34 : 74) * u + over(id) + high(id), area === "city" ? bar + 0.33 * high_ - front : 0) : small && c === rows ? bar + 50 + high(id) : 0);
  const gapsOf = (stops: (typeof columns)[number]): readonly number[] => stops.map((s, i) => high(s.id) + between + over(s.id, stops[i - 1]?.id));
  for (let n = 0; n < 3; n++) {
    const k = Math.min(1, ...columns.map((stops, c) => { const own = gapsOf(stops).slice(1).reduce((a, b) => a + b, 0), roofs = stops.slice(1).reduce((x, s) => x + high(s.id), 0); return roofs === 0 ? 1 : (footOf(stops) - topOf(stops[0]!.id, c) - own + roofs) / roofs; }));
    if (k < 1) for (const [id, p] of house) house.set(id, { ...p, s: p.s * k });
  }
  const ways = columns.slice(1).map((to, c): readonly Way[] => columns[c]!.flatMap((s, i) => to.flatMap((t, k) => (map.paths.some(([a, b]) => a === s.id && b === t.id) ? [[i, k] as const] : []))));
  const roomsOf = () => columns.map((stops, c): Column => ({ gaps: gapsOf(stops).map((g) => g / u), tops: stops.map((s) => topOf(s.id, c) / u), foot: footOf(stops) / u }));
  const deep = (v: number): Row => Math.max(0, Math.min(3, Math.floor(((v - snow) / (h - snow)) * 4))) as Row;
  const lay = (k: number) => {
    for (const [id, p] of house) house.set(id, { ...p, s: p.s * k });
    const heights = heightsOf(roomsOf(), ways, area === "city", 0.5);

    // The columns stand as far apart as a street between two houses needs, and where two must climb side by side as far as those need, if there is room.
    const least = Math.min(NARROW * u, (right - left) / Math.max(1, ways.length)), spare = right - left - least * ways.length, two = ways.map((x, c) => sideBySide(heights[c]!, heights[c + 1]!, x) > 0), more = Math.min(TWO * u, spare / Math.max(1, two.filter(Boolean).length)), rest = (spare - more * two.filter(Boolean).length) / Math.max(1, ways.length);
    const middles = two.reduce<number[]>((x, t) => [...x, x.at(-1)! + least + rest + (t ? more : 0)], [left]);
    const at = new Map<string, Lot>();
    columns.forEach((stops, c) => stops.forEach((s, i) => { const y = heights[c]![i]! * u; at.set(s.id, { ...house.get(s.id)!, x: middles[c]! + (area === "city" || c === 0 ? 0 : (rnd(seed + s.id, 11) - 0.5) * 9 * u), y, row: deep(y) }); }));
    // The very last house is a plain one with one floor, by the sea, drawn as large as the great ones.
    if (last !== undefined) {
      const doors = heights.at(-1)!.map((y) => y * u), piece = act >= 4 ? LAST_HOUSE : piecesOf(area, "last")[0]![1], s = act >= 4 ? 0.54 * u : size(piece), mean = doors.reduce((a, b) => a + b, 0) / Math.max(1, doors.length);
      // Level with one of the last doors, so that the avenue takes the others up and that one straight.
      const line = few ? h * 0.72 : doors.reduce((a, b) => (Math.abs(b - mean - 30 * u) < Math.abs(a - mean - 30 * u) ? b : a));
      const v = Math.min(foot, Math.max(line, bar + 128 * u + piece.foot * s)); at.set(last.id, { x: few ? w * 0.7 : w - 118 * u, y: v, s, row: deep(v), piece, flip: false });
    }

    const tall = (id: string): boolean => at.get(id)?.piece.kind === "tall", snowman = (id: string) => { const l = at.get(id); return l === undefined || !tall(id) ? null : { x: l.x + (l.piece.w * l.s) / 2 - 11 * u, y: l.y + 4 * u, h: 64 * u }; };
    const doorOf = (id: string): Door => { const l = at.get(id)!; return { id, x: l.x, y: l.y + front, half: (l.piece.w * l.s) / 2 }; };
    // A house as a street must go round it: its picture without the empty corners, its snowman, and the middle of the sign over its roof.
    const walls = [...at].flatMap(([id, l]) => { const b = boxOf(l), m = snowman(id); const flat = area === "city" ? 0.03 : 0.15, eave = l.piece.kind === "tall" ? 0.3 : 0.42; return [{ x: b.x + b.w * 0.03, y: b.y + b.h * eave, w: b.w * 0.94, h: b.h * (0.99 - eave) }, { x: b.x + b.w * flat, y: b.y + b.h * 0.05, w: b.w * (1 - 2 * flat), h: b.h * eave }, ...(m === null ? [] : [{ x: m.x - 15 * u, y: m.y - m.h, w: 30 * u, h: m.h }]), ...(home(id) ? [{ x: l.x - SIGN[small ? 0 : 1] / 2, y: b.y - tag, w: SIGN[small ? 0 : 1], h: tag }] : [])]; });
    const gaps = [...ways.map((x, c): Gap => ({ left: middles[c]!, right: middles[c + 1]!, ways: x.map(([i, k]) => [doorOf(columns[c]![i]!.id), doorOf(columns[c + 1]![k]!.id)] as const) })), ...(last === undefined ? [] : [{ left: right, right: at.get(last.id)!.x, ways: map.paths.flatMap(([a, b]) => (b === last.id && at.has(a) ? [[doorOf(a), doorOf(b)] as const] : [])) }])];
    return { at, snowman, doorOf, ...layStreets(area, gaps, walls, wide, u, seed, last === undefined || few ? null : { id: last.id, by: w - 246 * u }) };
  };
  // Where two streets still come too near one another, all the houses are a little smaller.
  let town = lay(1);
  for (let n = 0; n < 2 && town.near > 0; n++) { const other = lay(0.94); if (other.near < town.near) town = other; }
  const { at, snowman, doorOf } = town, streets = new Map<string, Street>(town.streets.map((s) => [`${s.from}>${s.to}`, s]));
  // Into the act each first house has a street of its own, that comes in from the edge of the picture.
  for (const s of columns[0]!) { const d = doorOf(s.id); streets.set(`>${s.id}`, { from: "", to: s.id, ...streetOf(area, [[-16 * u, d.y], [d.x, d.y]], u, seed), arrow: { at: [d.x / 2, d.y], along: [1, 0] } }); }
  // Between two of them, as low as there is room, Krampus waits.
  const banks = [snow, ...columns[0]!.map((s) => doorOf(s.id).y), h], rooms = banks.slice(1).map((y, i) => ({ y, room: y - banks[i]! })), spot = rooms.filter((r) => r.y < h && r.room > 112 * u).at(-1) ?? rooms.reduce((a, b) => (b.room > a.room ? b : a));
  const start: Pt = [19 * u, spot.y - Math.max(wide / 2 + 8 * u, (spot.room - 78 * u) / 2)];

  const named = (id: string) => { const l = at.get(id)!; return small ? { x: Math.max(l.x, 0), y: l.y + front + wide / 2 + 3 * u, under: true } : { x: l.x, y: boxOf(l).y - u, under: false }; };
  // What must stay free: every house with its name, the snowmen, the sack's corner, and Krampus's.
  const its = last === undefined || act < 4 ? null : at.get(last.id)!, end = its === null ? null : boxOf(its);
  const coast: readonly Pt[] | null = its === null || end === null ? null : ((x: number, y: number, low: number): readonly Pt[] => [
    [w * 0.845, snow + 22 * u], [w * 0.83, snow + 60 * u], [w * 0.862, snow + (y - snow) * 0.42], [w * 0.85, snow + (y - snow) * 0.62], [x + 34 * u, y - 74 * u], [x + 8 * u, y - 30 * u], [x + 2 * u, y + 6 * u], [x - 40 * u, y + 24 * u], [x - 58 * u, y + low * 0.4], [x - 26 * u, y + low * 0.66], [x - 70 * u, h + 8 * u],
  ])(end.x + end.w, its.y, h - its.y);
  const wet = (coast ?? []).slice(1).map(([x, y], i): Box => { const [a, b] = coast![i]!; return { x: Math.min(a, x) - 14 * u, y: Math.min(b, y), w, h: Math.abs(y - b) + 34 * u }; });
  const kept: Box[] = [...wet, ...[...at].flatMap(([id, l]) => { const b = boxOf(l), m = snowman(id), named = small && home(id); return [{ x: b.x, y: b.y - over(id), w: b.w, h: b.h + over(id) }, ...(named ? [{ x: l.x - 34, y: l.y + front + wide / 2, w: 68, h: NAME + 2 }] : []), ...(m === null ? [] : [{ x: m.x - 17 * u, y: m.y - m.h, w: 34 * u, h: m.h }])]; })];
  kept.push({ x: w - 190 * u, y: 0, w: 190 * u, h: Math.max(bar, 50) + 130 * u }, { x: 0, y: start[1] - 86 * u, w: 36 * u, h: 90 * u });
  return {
    area, u, wide, streets, snowman, start, ground, named, coast, at: (id) => at.get(id) ?? { x: 0, y: 0, s: u / 2, row: 1, piece: TOWN.village["fir"]!, flip: false },
    ...yardsOf({ area, size: { w, h }, u, wide, seed, snow, few, small, lots: [...at.values()], streets: [...streets.values()].map((s) => s.points), kept, deep }),
  };
}
