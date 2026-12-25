// Where everything stands on a map's painted ground: which lot each stop of the act has, which painted house stands on it, the sleigh's track from
// one door to the next, and the small things on the lots that stay empty. Eight columns for the eight steps of the way, four bands of snow one
// behind the other, and the act's last house at the right.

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

/** Of each ground: where a house stands in each band, as shares of its height; how much higher every other column stands, so that two neighbours
 *  show their windows and doors; how large the kinds of house are drawn; where the last house stands; and how much night lies on the snow, at the
 *  back and before us, so that the windows are the brightest thing. */
type Land = { readonly feet: readonly [number, number, number, number]; readonly up: number; readonly low: number; readonly tall: number; readonly last: readonly [number, number]; readonly night: readonly [number, number] };
const LAND: Readonly<Record<Area, Land>> = {
  village: { feet: [0.258, 0.46, 0.676, 0.915], up: 0.052, low: 0.84, tall: 1, last: [0.91, 0.86], night: [0.44, 0.26] },
  suburb: { feet: [0.25, 0.462, 0.676, 0.9], up: 0.058, low: 0.76, tall: 0.92, last: [0.912, 0.86], night: [0.3, 0.14] },
  city: { feet: [0.282, 0.5, 0.715, 0.935], up: 0.052, low: 0.78, tall: 0.96, last: [0.906, 0.9], night: [0.4, 0.24] },
};
/** What is wider than this, in px of the board, is drawn smaller. */
const WIDEST = 192;
const SIZE: Readonly<Record<Piece["kind"], number>> = { low: 1, tall: 1, office: 0.8, skylight: 0.8, machine: 0.72, last: 0.86, thing: 0.84, lamp: 0.7, station: 0.7 };
/** A band further back is a little smaller. */
const DEEP = [0.93, 0.97, 1.02, 1.07] as const;
/** Which bands two or three ways take; four take all. */
const LANES: Readonly<Record<number, readonly (readonly number[])[]>> = { 1: [[1], [2]], 2: [[0, 2], [1, 3], [1, 2]], 3: [[0, 1, 3], [0, 2, 3], [0, 1, 2], [1, 2, 3]], 4: [[0, 1, 2, 3]] };

/** A painted piece on the ground: its foot's middle, and how many page px one of its own is. */
export type Lot = { readonly x: number; readonly y: number; readonly s: number; readonly row: Row; readonly piece: Piece; readonly flip: boolean };
export type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
export type Board = {
  readonly area: Area; readonly at: (id: string) => Lot; readonly things: readonly Lot[]; readonly u: number;
  /** The ground picture's place on the page. */
  readonly ground: { readonly top: number; readonly h: number; readonly night: readonly [number, number] };
  readonly band: (row: Row) => number;
};

/** The whole piece on the page, and the window in it. */
export const boxOf = (l: Lot): Box => ({ x: l.x - (l.piece.w / 2) * l.s, y: l.y - l.piece.foot * l.s, w: l.piece.w * l.s, h: l.piece.h * l.s });
export const windowIn = ({ piece, flip }: Pick<Lot, "piece" | "flip">): Box | null => { if (piece.window === undefined) return null; const [x, y, w, h] = piece.window; return { x: flip ? piece.w - x - w : x, y, w, h }; };

export const windowOn = (l: Lot): Box | null => { const b = boxOf(l), v = windowIn(l); return v === null ? null : { x: b.x + v.x * l.s, y: b.y + v.y * l.s, w: v.w * l.s, h: v.h * l.s }; };

/** The sleigh's track from one door to the next, over the snow before them. */
type Curve = readonly [number, number, number, number, number, number, number, number];
const curve = (a: Lot, b: Lot, u: number): Curve => { const x0 = a.x + a.piece.w * a.s * 0.16, x1 = b.x - b.piece.w * b.s * 0.16, y0 = a.y + 7 * u, y1 = b.y + 7 * u, m = Math.max(24 * u, (x1 - x0) * 0.55); return [x0, y0, x0 + m, y0, x1 - m, y1, x1, y1]; };
const n1 = (n: number): number => Math.round(n * 10) / 10;
export const track = (a: Lot, b: Lot, u: number): string => { const c = curve(a, b, u).map(n1); return `M${c[0]} ${c[1]}C${c[2]} ${c[3]} ${c[4]} ${c[5]} ${c[6]} ${c[7]}`; };
const onCurve = (c: Curve, t: number): readonly [number, number] => { const k = 1 - t, a = k * k * k, b = 3 * k * k * t, d = 3 * k * t * t, e = t * t * t; return [a * c[0] + b * c[2] + d * c[4] + e * c[6], a * c[1] + b * c[3] + d * c[5] + e * c[7]]; };

const KIND: Readonly<Record<Place, Piece["kind"]>> = { house: "low", hard: "tall", rest: "office", shop: "machine", event: "skylight", boss: "last", study: "low" };
/** The painted pieces of a kind; the vending machine is one and the same in all three places. */
const piecesOf = (area: Area, ...kinds: readonly Piece["kind"][]): readonly (readonly [string, Piece])[] => {
  const of = (a: Area) => Object.entries(TOWN[a]).filter(([, p]) => kinds.includes(p.kind)), own = of(area);
  return own.length > 0 ? own : of("village");
};

/** `bar`: how high the shell's own bar lies over the top of the page. */
export function boardOf(map: MapFacts, act: number, { w, h }: Size, bar: number): Board {
  const area = areaOf(act), land = LAND[area], seed = `${area}${map.paths.join("|")}`;
  // The ground fills the page under the bar, pressed together by a quarter at most, and past that cut off, so that the roofs at the back are clear of the bar.
  const whole = Math.max(h - bar / 2, (w * 941) / 1672 / 1.27), u = Math.min(w / 1440, whole / 800), top = Math.min(bar, Math.max(h - whole, bar + 129 * u - (land.feet[0] - land.up) * whole));
  const rows = Math.max(1, ...map.stops.map((s) => s.row ?? 0)), left = w * 0.07, right = w * 0.742, pitch = (right - left) / Math.max(1, rows - 1);
  const columns = Array.from({ length: rows + 1 }, (_, r) => map.stops.filter((s) => (s.row ?? 0) === r && s.kind !== LAST_STOP).sort((a, b) => (a.col ?? 0) - (b.col ?? 0)));
  const tall = (id: string | undefined): boolean => map.stops.find((s) => s.id === id)?.kind !== undefined && placeOf(map.stops.find((s) => s.id === id)!.kind) === "hard";
  // Three ways choose the bands where no two floors stand before somebody's window, and where no way crosses more bands than it must.
  const lanes = new Map<string, number>();
  let before: readonly (string | undefined)[] = [];
  columns.forEach((stops, c) => {
    const sets = LANES[stops.length] ?? [stops.map((_, i) => Math.min(3, i))], cost = (set: readonly number[]): number => {
      const taken = [0, 1, 2, 3].map((k) => stops[set.indexOf(k)]?.id);
      const covers = taken.reduce((n, id, k) => n + (tall(id) ? (taken[k - 1] !== undefined ? 2 : 0) + (tall(before[k]) ? 1.5 : 0) + (k === 0 ? 0.6 : 0) : 0), 0);
      const steep = map.paths.reduce((n, [a, b]) => { const i = stops.findIndex((s) => s.id === b), from = lanes.get(a); return i < 0 || from === undefined ? n : n + Math.max(0, Math.abs(set[i]! - from) - 1); }, 0);
      return covers + steep * 0.7 + rnd(`${seed}${c}`, set.reduce((n, k) => n * 5 + k, 0)) * 0.9;
    };
    const best = sets.map((set) => ({ set, n: cost(set) })).reduce((a, b) => (b.n < a.n ? b : a)).set;
    stops.forEach((s, i) => lanes.set(s.id, best[i]!));
    before = [0, 1, 2, 3].map((k) => stops[best.indexOf(k)]?.id);
  });
  // A house is one of its area's by the night's paths: the least used of its kind, never one that stands beside it, and the second time turned round.
  const used = new Map<string, { readonly n: number; readonly flip: boolean }>(), at = new Map<string, Lot>(), stood = new Map<string, string>();
  const high = (row: number, c: number): number => top + whole * (land.feet[row]! - (c % 2 === 1 ? land.up : 0));
  const size = (piece: Piece, row: number): number => {
    const s = 0.5 * SIZE[piece.kind] * (piece.kind === "low" ? land.low : piece.kind === "tall" ? land.tall : 1), n = u * DEEP[row]! * (piece.kind === "last" || piece.kind === "tall" ? s : Math.min(s, WIDEST / piece.w));
    // Some sky stays between the bar and the gable of two floors at the back.
    return piece.kind === "tall" && row === 0 ? Math.min(n, (high(0, 0) - bar - 14 * u) / piece.foot) : n;
  };
  columns.forEach((stops, c) => stops.forEach((s) => {
    const kind = KIND[placeOf(s.kind)], beside = [c - 1, c].flatMap((k) => [-1, 0, 1].map((d) => stood.get(`${k}.${lanes.get(s.id)! + d}`)));
    const [name, piece] = piecesOf(area, kind).map(([n, p], k) => ({ of: [n, p] as const, bad: (beside.includes(n) ? 100 : 0) + (used.get(n)?.n ?? 0) * 10 + rnd(`${seed}${s.id}`, k) })).reduce((a, b) => (b.bad < a.bad ? b : a)).of;
    const had = used.get(name), turns = kind === "low" || kind === "tall", flip = turns && (had === undefined ? rnd(seed + name) < 0.5 : !had.flip), row = lanes.get(s.id) as Row;
    used.set(name, { n: (had?.n ?? 0) + 1, flip });
    stood.set(`${c}.${row}`, name);
    at.set(s.id, { x: left + c * pitch + (rnd(seed + s.id, 11) - 0.5) * pitch * 0.08, y: high(row, kind === "tall" && row === 0 ? 0 : c), s: size(piece, row), row, piece, flip });
  }));
  // Where a neighbour stands before somebody's window, the house is turned round, so that it looks past them; or it is another one of its kind.
  const hidden = (l: Lot): number => { const a = windowOn(l); return a === null ? 0 : [...at.values()].reduce((n, o) => { const b = boxOf(o); return o.y <= l.y ? n : n + Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y)); }, 0); };
  for (const [id, l] of at) {
    const { kind } = l.piece, win = windowOn(l);
    if ((kind !== "low" && kind !== "tall") || win === null || hidden(l) === 0) continue;
    const beside = [...at].filter(([o, q]) => o !== id && Math.abs(q.x - l.x) < pitch * 1.5 && Math.abs(q.row - l.row) <= 1).map(([, q]) => q.piece), turned = { ...l, flip: !l.flip };
    const others = piecesOf(area, kind).flatMap(([, piece]) => (beside.includes(piece) ? [] : [false, true].map((flip): Lot => ({ ...l, piece, flip, s: size(piece, l.row) }))));
    const best = (of: readonly Lot[]): Lot => of.reduce((a, b) => (hidden(b) < hidden(a) ? b : a)), near = best([l, turned]);
    at.set(id, hidden(near) < win.w * win.h * 0.1 ? near : best([near, ...others]));
  }
  const last = map.stops.find((s) => s.kind === LAST_STOP);
  // The very last house is a plain one with one floor, drawn as large as the great ones.
  if (last !== undefined) { const piece = act >= 4 ? TOWN.village["cabin"]! : piecesOf(area, "last")[0]![1]; at.set(last.id, { x: w * (act >= 4 ? 0.7 : land.last[0]), y: top + whole * land.last[1], s: act >= 4 ? 0.9 * u : size(piece, 2), row: 2, piece, flip: false }); }
  // On a lot that stays empty, and beside the last house, one or two small things stand, never on a track and never before a house.
  const tracks = map.paths.flatMap(([a, b]) => { const p = at.get(a), q = at.get(b); return p === undefined || q === undefined ? [] : [curve(p, q, u)]; }).flatMap((c) => Array.from({ length: 21 }, (_, i) => onCurve(c, i / 20)));
  const small = piecesOf(area, "thing", "lamp", "station"), things: Lot[] = [];
  [...columns.keys(), rows + 1].forEach((c) => ([0, 1, 2, 3] as const).forEach((row) => {
    if (stood.has(`${c}.${row}`)) return;
    [-0.24, 0.22, 0].forEach((dx, k) => {
      const [, piece] = small[Math.floor(rnd(`${seed}${c}${row}`, k) * small.length)]!, lot: Lot = { x: left + (c + dx) * pitch, y: high(row, c) - (k === 1 ? 9 : 2) * u, s: size(piece, row), row, piece, flip: rnd(`${seed}${c}${row}`, k + 9) < 0.5 }, b = boxOf(lot);
      const free = tracks.every(([x, y]) => x < b.x - 5 * u || x > b.x + b.w + 5 * u || y < b.y + b.h * 0.45 || y > b.y + b.h + 6 * u) && [...at.values(), ...things].every((o) => { const q = boxOf(o); return b.x > q.x + q.w - 8 * u || b.x + b.w < q.x + 8 * u || b.y + b.h < q.y + q.h * 0.3 || b.y > q.y + q.h - 6 * u; });
      // Nor under the sack in the corner, nor on the last house.
      const kept = [{ x: w * 0.97 - 130 * u, y: 0, w: w * 0.03 + 130 * u, h: bar + 126 * u }, ...(last === undefined ? [] : [boxOf(at.get(last.id)!)])].every((q) => b.x > q.x + q.w || b.x + b.w < q.x + 6 * u || b.y > q.y + q.h || b.y + b.h < q.y);
      if (free && kept && things.at(-1)?.piece !== piece) things.push(lot);
    });
  }));
  // And here and there one looks out from behind the houses, where no track goes by and it hides nobody's window.
  const wins = [...at.values()].flatMap((l) => windowOn(l) ?? []);
  if (act < 4) Array.from({ length: rows }, (_, c) => c).forEach((c) => ([0, 1, 2, 3] as const).forEach((row) => {
    if (rnd(`${seed}behind${c}`, row) > 0.7) return;
    const [, piece] = small[Math.floor(rnd(`${seed}behind${c}`, row + 5) * small.length)]!, lot: Lot = { x: left + (c + 0.5) * pitch, y: high(row, 1) - 14 * u, s: size(piece, row) * 0.94, row, piece, flip: rnd(`${seed}behind${c}`, row + 9) < 0.5 }, b = boxOf(lot);
    const free = tracks.every(([x, y]) => x < b.x - 3 * u || x > b.x + b.w + 3 * u || y < b.y + b.h * 0.3 || y > b.y + b.h + 4 * u) && things.every((o) => { const q = boxOf(o); return b.x > q.x + q.w || b.x + b.w < q.x || b.y > q.y + q.h || b.y + b.h < q.y; }) && wins.every((q) => b.x > q.x + q.w || b.x + b.w < q.x || b.y > q.y + q.h || b.y + b.h < q.y);
    if (free) things.push(lot);
  }));
  return { area, at: (id) => at.get(id) ?? { x: 0, y: 0, s: u / 2, row: 1, piece: small[0]![1], flip: false }, things, u, ground: { top, h: whole, night: land.night }, band: (row) => top + whole * land.feet[row]! };
}
