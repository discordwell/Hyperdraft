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

export type Lot = { readonly x: number; readonly y: number; readonly s: number; readonly row: Row; readonly piece: Piece; readonly flip: boolean; readonly pole?: number };
export type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
type Point = { readonly x: number; readonly y: number };
export type Street = { readonly a: string; readonly b: string; readonly d: string; readonly arrow?: string };
export type Board = {
  readonly area: Area; readonly at: (id: string) => Lot; readonly things: readonly Lot[]; readonly u: number;
  readonly streets: readonly Street[]; readonly behind: Point; readonly curb: number; readonly horizon: number;
};

/** The whole piece on the page, and the window in it. */
export const boxOf = (l: Lot): Box => ({ x: l.x - (l.piece.w / 2) * l.s, y: l.y - l.piece.foot * l.s, w: l.piece.w * l.s, h: l.piece.h * l.s });
export const windowIn = ({ piece, flip }: Pick<Lot, "piece" | "flip">): Box | null => { if (piece.window === undefined) return null; const [x, y, w, h] = piece.window; return { x: flip ? piece.w - x - w : x, y, w, h }; };
export const windowOn = (l: Lot): Box | null => { const b = boxOf(l), v = windowIn(l); return v === null ? null : { x: b.x + v.x * l.s, y: b.y + v.y * l.s, w: v.w * l.s, h: v.h * l.s }; };

const KIND = { house: "low", hard: "tall", rest: "office", shop: "machine", event: "skylight", boss: "last", study: "low" } as const satisfies Readonly<Record<Place, Piece["kind"]>>;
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
function heights(columns: readonly string[][], map: MapFacts, area: Area, seed: string, compact: boolean): number[][] {
  let best = [{ cost: 0, rows: [] as number[][] }];
  columns.forEach((ids, c) => {
    const left = columns[c - 1] ?? [], paths = map.paths.filter(([, b]) => ids.includes(b));
    // Four rows on the phone need the full height of the field, including room below the street for a name.
    const choices = compact && ids.length === 4 ? [[0, 11 / 3, 22 / 3, 11]] : BANDS[ids.length]!;
    best = choices.map((row, k) => {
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
function street(p: Turn, beside: readonly Turn[], x: number, start: number, end: number, area: Area, u: number, clear: Box[]): Street {
  const { a, b, from, to } = p, sign = Math.sign(to - from), length = Math.abs(to - from);
  const swing = area === "village" ? (rnd(a + b) - 0.5) * 7 * u : 0;
  let d = `M${n1(start)} ${n1(from)}`, here = { x: start, y: from };
  const line = (end: Point, via?: Point): void => {
    const xs = [here.x, end.x, via?.x ?? end.x], ys = [here.y, end.y, via?.y ?? end.y];
    clear.push({ x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) });
    d += (via ? `Q${n1(via.x)} ${n1(via.y)} ` : "L") + `${n1(end.x)} ${n1(end.y)}`;
    here = end;
  };
  // A bend under a roof can start early. Coming up beside it, wait until clear of the eaves.
  const square = area === "city";
  if (!square && length < 24 * u) {
    // Two lawns almost level: let the whole lane bend slightly, saving the hairpins for real changes of height.
    line({ x, y: (from + to) / 2 }, { x: x - 28 * u, y: from + swing });
    line({ x: end, y: to }, { x: x + 28 * u, y: to - swing });
    return { a, b, d };
  }
  const r = Math.min(length / 2, (square ? 3 : area === "suburb" ? 68 : 46) * u);
  const room = square ? r : Math.min(58 * u, r + 21 * u), tight = square ? r : Math.min(19 * u, r + 12 * u);
  const l = sign > 0 ? room : tight, h = sign < 0 ? room : tight;
  const lean = square ? 0 : Math.min(2 * u, (length - 2 * r) * 0.15);
  const bend = square ? 0 : Math.max(lean, Math.min(14 * u, (68 * u - length) * 0.38));
  line({ x: x - l, y: from }, { x: (start + x - l) / 2, y: from + swing });
  if (length > 0) {
    line({ x: x - lean, y: from + sign * r }, { x: x - bend, y: from });
    if (length > 2 * r) line({ x: x + lean, y: to - sign * r }, { x: x + swing, y: (from + to) / 2 });
    line({ x: x + h, y: to }, { x: x + bend, y: to });
  }
  line({ x: end, y: to }, { x: (end + x + h) / 2, y: to - swing });
  if (length < 29 * u) return { a, b, d };

  // Two ways can share part of an ascent. Paint the arrow between junctions, on the part peculiar to this way.
  let near = 0, far = length;
  for (const q of beside) {
    const start = (q.from - from) * sign, end = (q.to - from) * sign;
    if (q.a === a && end < length) near = Math.max(near, end);
    if (q.b === b && start > 0) far = Math.min(far, start);
  }
  const along = Math.max(r, Math.min(length - r, (near + far) / 2));
  const t = length > 2 * r ? (along - r) / (length - 2 * r) : 0;
  const offset = (2 * t - 1) * lean + 2 * t * (1 - t) * swing;
  const angle = Math.atan2(to - from, length > 2 * r ? 2 * lean : 2 * bend) * 180 / Math.PI;
  return { a, b, d, arrow: `translate(${n1(x + offset)} ${n1(from + sign * along)}) rotate(${n1(angle)})` };
}

/** `bar`: how high the shell's own bar lies over the top of the page. */
export function boardOf(map: MapFacts, act: number, { w, h }: Size, bar: number): Board {
  const area = areaOf(act), seed = area + map.paths.join("|"), short = act >= 4;
  const unit = Math.min(w / 1480, (h - bar) / 750);
  const horizon = bar + (h - bar) * 0.127, back = bar + (h - bar) * 0.27, front = h - Math.max(54 * unit, 33);
  const stops = map.stops.filter((s) => s.kind !== LAST_STOP), last = map.stops.find((s) => s.kind === LAST_STOP);
  const columns = Array.from({ length: Math.max(...stops.map((s) => s.row ?? 0)) + 1 }, (_, c) =>
    stops.filter((s) => (s.row ?? 0) === c).sort((a, b) => (a.col ?? 0) - (b.col ?? 0)).map((s) => s.id));
  const bands = heights(columns, map, area, seed, h - bar < 450), level = new Map<string, number>();
  columns.forEach((ids, c) => ids.forEach((id, i) => {
    const y = short ? 0.48 : bands[c]![i]! / 11, move = area === "city" ? 0 : (rnd(seed + id, 1) - 0.5) * (ids.length === 4 ? 9 : area === "village" ? 21 : 13) * unit;
    level.set(id, back + y * (front - back) + move);
  }));
  if (last) level.set(last.id, back + (short ? 0.66 : 0.6) * (front - back));

  // Widen just the gaps with parallel climbs.
  const gaps = columns.map((ids) => {
    const ways = map.paths.filter(([a]) => ids.includes(a)).map(([a, b]) => ({ a, b, from: level.get(a)!, to: level.get(b)! }));
    const lanes = turns(ways, 32 * unit), width = Math.max(0, ...lanes) * 40;
    return { ways, lanes, width };
  });
  // Fit all the extra lanes *and* at least 136 units per block. Scaling down after choosing lanes can only increase clearance.
  const extra = gaps.reduce((n, gap) => n + gap.width, 0), left = short ? w * 0.24 : w * 0.062;
  const u = Math.min(unit, (w - left) / (136 * gaps.length + extra + 107 + 49)), curb = (short ? 34 : area === "city" ? 25 : 27) * u;
  const right = short ? w * 0.735 : w - 107 * u, space = (right - left - (extra + 49) * u) / gaps.length;
  // Half a block to either side of a door, less the kerb and the part used by the bend.
  const bend = Math.max(space / 2, 72 * u), lotWidth = Math.min(space - 47 * u, 2 * (space - bend - 22 * u));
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
      const wide = { low: 108, tall: 102, machine: 60, skylight: 110, office: 102, last: 180 }[kind];
      // Leave the bank above free for a name. A flag can hang over shingles, but must clear an open skylight.
      const previous = i ? at.get(ids[i - 1]!) : undefined;
      const named = previous?.piece.kind === "tall" || previous?.piece.kind === "low";
      const above = previous ? previous.y + curb + (named ? Math.max(42 * u, 26) : 32 * u) : horizon - 10 * u;
      const pole = y - above, high = Math.min(101 * u, pole - (kind === "skylight" ? 26 * u : 0));
      const s = short ? 0.61 * u : Math.min(wide * u * (0.97 + row * 0.025) / piece.w, lotWidth / piece.w, high / piece.foot);
      at.set(id, { x, y, s, row, piece, flip, pole });
    });
    const { ways, lanes, width } = gaps[c]!, end = c === gaps.length - 1 ? right : x + space + width * u;
    // Even on the narrowest block leave room on the right for the snowman.
    const middle = short ? (x + end) / 2 : x + bend;
    ways.forEach((p, i) => streets.push(street(p, ways.filter((_, j) => lanes[j] === lanes[i]), middle + lanes[i]! * 40 * u, x, end, area, u, clear)));
    x = end;
  });
  if (last) {
    const piece = short ? TOWN.village["cabin"]! : piecesOf(area, "last")[0]!;
    at.set(last.id, { x: right, y: level.get(last.id)! - curb, s: (short ? 344 * u : Math.min(180 * u, 2 * (space - bend + 27 * u))) / piece.w, row: 2, piece, flip: false });
  }
  // The lanes coming in at the left are there even after he has chosen one.
  if (!short) for (const b of columns[0]!) {
    const y = level.get(b)!;
    clear.push({ x: 0, y, w: left, h: 0 });
    streets.unshift({ a: "", b, d: `M-10 ${n1(y)}H${n1(left)}` });
  }

  // Leave Krampus a place in the biggest space between the incoming lanes.
  const banks = [horizon, ...columns[0]!.map((id) => level.get(id)!), h];
  const gap = banks.slice(1).map((y, i) => ({ y, room: y - banks[i]! })).reduce((a, b) => a.room > b.room ? a : b);
  const behind = { x: 19 * u, y: gap.y - (gap.room - 78 * u) / 2 };
  const lots = [...at.values()];
  const things = yards(area, seed, { w, h }, u, horizon, lots, clear, short, curb, behind);
  return { area, at: (id) => at.get(id)!, things, streets, curb, horizon, u, behind };
}

const SMALL = {
  village: ["fir", "fir2", "fir", "apple", "wall", "wood", "well", "wall", "sledge"],
  suburb: ["letterbox", "tree", "fence", "hedge", "lamp", "letterbox", "hoop"],
  city: ["lamp", "tree", "lamp", "hydrant", "shelter", "bins", "grating"],
};

/** Start at the doors and work outwards. Nothing, even the top of a tree, stands over a street. */
function yards(area: Area, seed: string, { w, h }: Size, u: number, horizon: number, lots: readonly Lot[], streets: readonly Box[], short: boolean, curb: number, behind: Point): Lot[] {
  const things: Lot[] = [], taken = lots.map((l) => {
    const b = boxOf(l);
    return l.piece.kind === "tall" ? { ...b, w: b.w / 2 + 52 * u } : b;
  }), names = SMALL[area];
  for (const l of lots) {
    if (l.piece.window && l.piece.kind !== "skylight") taken.push({ x: l.x - 41 * u, y: l.y + curb + 16 * u, w: 82 * u, h: Math.max(25 * u, 18) });
  }
  taken.push({ x: 0, y: behind.y - 78 * u, w: 38 * u, h: 78 * u });
  taken.push({ x: w - 180 * u, y: 0, w: 180 * u, h: horizon + 42 * u });
  function put(piece: Piece, x: number, y: number, s: number, flip: boolean): boolean {
    const lot: Lot = { x, y, s, row: 2, piece, flip }, b = boxOf(lot);
    const near = (q: Box, gap: number) => b.x < q.x + q.w + gap && b.x + b.w > q.x - gap && b.y < q.y + q.h + gap && b.y + b.h > q.y - gap;
    if (b.x < 0 || b.x + b.w > w || b.y < horizon + 2 * u || b.y + b.h > h || taken.some((q) => near(q, 4 * u)) || streets.some((q) => near(q, 16 * u))) return false;
    things.push(lot);
    taken.push(b);
    return true;
  }
  lots.forEach((lot, i) => {
    const b = boxOf(lot), roll = (n: number) => rnd(seed + "yard" + i, n);
    const side = roll(1) < 0.5 ? 1 : -1;
    for (let k = 0; k < 6; k++) {
      const piece = TOWN[area][names[Math.floor(roll(k + 2) * names.length)]!]!, s = u * (0.15 + roll(k + 8) * 0.13);
      if (put(piece, lot.x + (k % 2 ? -side : side) * ((b.w + piece.w * s) / 2 + 6 * u), lot.y - 5 * u, s, side < 0)) break;
    }
  });
  // On the far bank of a lane stand walls. Along the kerb are fences or parked cars. Leave the front bank open.
  const row = area === "village" ? ["wall", "wall", "wood"] : area === "suburb" ? ["car", "van", "hedge", "fence"] : ["taxi", "car", "bins"];
  lots.forEach((l, i) => {
    if (l.y + curb > h - 77 * u) return;
    const piece = TOWN[area][row[Math.floor(rnd(seed + "kerb", i) * row.length)]!]!, s = u * (0.21 + rnd(seed + "scale", i) * 0.09);
    const home = l.piece.kind === "low" || l.piece.kind === "tall";
    const y = l.y + curb + (home ? Math.max(46 * u, 19 + 16 * u) : 22 * u) + s * piece.foot, side = rnd(seed + "side", i) < 0.5 ? -1 : 1;
    for (const offset of [side * 38, -side * 38, 0]) {
      const x = l.x + offset * u;
      if (!put(piece, x, y, s, i % 2 === 0)) continue;
      if (piece === TOWN.village["wall"] || piece === TOWN.suburb["fence"]) put(piece, x - side * (piece.w * s + 5 * u), y, s, i % 2 !== 0);
      break;
    }
  });
  // The neighbours asleep already, well back from the street.
  const neighbours = piecesOf(area, "low");
  for (let i = 0; i < 100 && !short; i++) {
    const x = w * rnd(seed + "back", i), y = horizon + (h - horizon) * rnd(seed + "yard", i);
    const piece = neighbours[i % neighbours.length]!, s = (65 + rnd(seed + "scale", i) * 16) * u / piece.w;
    const close = (p: Piece) => [...lots, ...things].some((t) => t.piece === p && Math.abs(t.x - x) < 205 * u && Math.abs(t.y - y) < 175 * u);
    if (y > h - 40 * u || close(piece) || !put(piece, x, y, s, false)) continue;
    const other = neighbours[(i + 1) % neighbours.length]!;
    if (!close(other)) put(other, x + (piece.w + other.w) * s / 2 + 6 * u, y + 2 * u, s, true);
  }
  // Try the large yards first. A clump of pines above a roof, a little avenue in the city.
  const village = TOWN.village;
  lots.forEach((lot, i) => {
    const y = boxOf(lot).y - 11 * u, side = rnd(seed + "wood", i) < .5 ? 1 : -1;
    if (area === "city") {
      if (rnd(seed + "park", i) < .45 && put(TOWN.city["tree"]!, lot.x + side * 27 * u, y, .26 * u, false))
        put(TOWN.city["tree"]!, lot.x - side * 27 * u, y, .26 * u, true);
    } else if (area === "village" || rnd(seed + "park", i) < .45) {
      if (put(village["fir"]!, lot.x + side * 13 * u, y, .34 * u, side < 0))
        put(village["fir2"]!, lot.x - side * 34 * u, y + 4 * u, .24 * u, side > 0);
    }
  });
  // The little ones often fit even in narrow yards.
  for (let i = 0; i < 760 && things.length < (area === "village" ? 68 : 52); i++) {
    const roll = (n: number) => rnd(seed + "snow" + i, n);
    const x = i < 70 ? w - 240 * u * roll(0) : w * roll(0), y = horizon + (h - horizon) * roll(1);
    if (y > h - 39 * u && x < w - 200 * u) continue;
    const grove = area === "village" || (area === "suburb" && roll(3) < 0.52);
    const piece = grove ? village["fir"]! : TOWN[area][roll(2) < 0.8 ? "tree" : "lamp"]!;
    const s = (i < 470 ? 0.31 + roll(4) * 0.2 : 0.21 + roll(4) * 0.12) * u;
    if (put(piece, x, y, s, roll(5) < 0.5) && grove) {
      const fir = village["fir2"]!;
      for (const side of [-1, 1]) put(fir, x + side * (piece.w * s / 2 + 18 * u), y + side * 8 * u, 0.24 * u, side < 0);
    }
  }
  return things;
}
