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
type House = Lot & { readonly streetX: number; readonly streetY: number };
export type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
type Point = { readonly x: number; readonly y: number };
export type Street = { readonly a: string; readonly b: string; readonly d: string; readonly bank?: string };
export type Board = {
  readonly area: Area; readonly at: (id: string) => House; readonly things: readonly Lot[]; readonly edge: readonly Lot[]; readonly u: number;
  readonly streets: readonly Street[]; readonly behind: Point; readonly horizon: number;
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
// (the owner, 2026-12-25: "where a way passes a mouth it does not serve, it must pass it with snow between")
// Even two lanes to one door stay apart on the climb. They meet only on the level, outside the door.
function turns(ways: readonly Turn[], space: number): number[] {
  const side = ways.map(() => 0);
  for (const dir of [1, -1]) {
    const order = ways.map((_, i) => i).sort((i, j) => dir * (ways[j]!.from - ways[i]!.from || ways[j]!.to - ways[i]!.to));
    for (const i of order) {
      const p = ways[i]!;
      if ((p.to - p.from) * dir < space * .72) continue;
      for (const j of order) {
        const q = ways[j]!;
        if (j === i) break;
        if ((q.to - q.from) * dir < space * .72 || (q.from - p.to) * dir >= space) continue;
        side[i] = Math.max(side[i]!, side[j]! + 1);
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
        // Stagger city blocks. At a fork favour two short diagonals over a straight street with a long side street.
        const length = ways.reduce((n, { from, to }) => {
          const d = Math.abs(to - from);
          if (area === "city") return n + d + d * d + (d === 0 ? 8 : 0);
          if (area === "village") return n + d + d * d * .55 + (d === 0 ? 4 : 0);
          return n + d + d * d / 6;
        }, 0);
        return { cost: p.cost + cost + length + width * 15 + width ** 2 * 6, rows: [...p.rows, row] };
      }).reduce((a, b) => a.cost < b.cost ? a : b);
    });
  });
  return best.reduce((a, b) => a.cost < b.cost ? a : b).rows;
}

const n1 = (v: number): number => Math.round(v * 10) / 10;

/** Both the line the painter follows and the snow to keep clear for it. */
function street(p: Turn, x: number, start: number, end: number, area: Area, u: number, clear: Box[]): Street {
  const { a, b, from, to } = p, sign = Math.sign(to - from), length = Math.abs(to - from);
  const lane = area === "village", swing = lane ? (rnd(a + b) - 0.5) * 7 * u : 0;
  let d = `M${n1(start)} ${n1(from)}`, bank = d, here = { x: start, y: from };
  const line = (end: Point, via?: Point): void => {
    // Keep the triangular bits of land at a turn for the corner of a garden.
    const dx = Math.abs(here.x - end.x), dy = Math.abs(here.y - end.y);
    const n = Math.max(1, Math.ceil(lane ? Math.hypot(dx, dy) / (6 * u) : Math.min(dx, dy) / (2 * u)));
    let prev = here;
    for (let i = 1; i <= n; i++) {
      const t = i / n, s = 1 - t;
      const at = (k: keyof Point) => via ? s * s * here[k] + 2 * t * s * via[k] + t * t * end[k] : s * here[k] + t * end[k];
      const next = { x: at("x"), y: at("y") };
      if (lane) {
        // The same bumps in the same places on a length of lane shared by two routes.
        const track = (next.x + next.y * .91) / u;
        if (i < n) {
          next.x += (Math.cos(track / 4) + .55 * Math.sin(track / 11)) * u;
          next.y += (Math.sin(track / 5) + .48 * Math.cos(track / 8)) * u;
        }
        bank += `L${n1(next.x)} ${n1(next.y)}`;
      }
      clear.push({ x: Math.min(prev.x, next.x), y: Math.min(prev.y, next.y), w: Math.abs(prev.x - next.x), h: Math.abs(prev.y - next.y) });
      prev = next;
    }
    d += (via ? `Q${n1(via.x)} ${n1(via.y)} ` : "L") + `${n1(end.x)} ${n1(end.y)}`;
    here = end;
  };
  // A bend under a roof can start early. Coming up beside it, wait until clear of the eaves.
  if (area === "city") {
    // Cut the corners on the bias. Two feeders into the same street make a Y, never an avenue through the block.
    const tight = Math.min(19 * u, length * .42), wide = Math.min(38 * u, length * .58);
    const left = sign > 0 ? wide : tight, right = sign > 0 ? tight : wide;
    line({ x: x - left, y: from });
    if (length > 0) {
      line({ x, y: from + sign * left });
      if (length > left + right) line({ x, y: to - sign * right });
      line({ x: x + right, y: to });
    }
    line({ x: end, y: to });
    return { a, b, d };
  }
  if (length < 24 * u) {
    // Two lawns almost level: let the whole lane bend slightly, saving the hairpins for real changes of height.
    line({ x, y: (from + to) / 2 }, { x: x - 28 * u, y: from + swing });
    line({ x: end, y: to }, { x: x + 28 * u, y: to - swing });
    return lane ? { a, b, d, bank } : { a, b, d };
  }
  const r = Math.min(length / 2, (area === "suburb" ? 68 : 46) * u);
  const room = Math.min(58 * u, r + 21 * u), tight = Math.min(19 * u, r + 12 * u);
  const l = sign > 0 ? room : tight, h = sign < 0 ? room : tight;
  const lean = Math.min(2 * u, (length - 2 * r) * 0.15);
  const bend = Math.max(lean, Math.min(14 * u, (68 * u - length) * 0.38));
  line({ x: x - l, y: from }, { x: (start + x - l) / 2, y: from + swing });
  if (length > 0) {
    line({ x: x - lean, y: from + sign * r }, { x: x - bend, y: from });
    if (length > 2 * r) line({ x: x + lean, y: to - sign * r }, { x: x + swing, y: (from + to) / 2 });
    line({ x: x + h, y: to }, { x: x + bend, y: to });
  }
  line({ x: end, y: to }, { x: (end + x + h) / 2, y: to - swing });
  return lane ? { a, b, d, bank } : { a, b, d };
}

// (the owner, 2026-12-25: "Size each house by the room it really has")
// Try the normal setback first. An inside corner often opens up a little farther back from the street.
function fit(piece: Piece, front: number, streetY: number, above: number, width: number, left: number, right: number, u: number, curb: number, streets: readonly Box[]) {
  const pad = 15.5 * u, hard = piece.kind === "tall";
  const near = streets.filter((b) => b.x < right + pad && b.x + b.w > left - pad && b.y < streetY + pad && b.y + b.h > above - pad);
  let best = { x: front, y: streetY - curb, s: 0 };
  for (const rise of [curb, 32 * u, 39 * u, (hard ? 23 : 21) * u]) {
    const y = streetY - rise;
    let limit = Math.min(width / piece.w, (y - above) / piece.foot);
    // The flag must clear the pane below and the name above, even over a skylight.
    if (piece.window && piece.kind !== "last") {
      const cloth = (y - above < 74 * u ? 24 : 29) * u;
      limit = Math.min(limit, (y - above - cloth) / (piece.foot - piece.window[1]));
    }
    if (limit <= best.s) continue;
    // At this height narrow down the scale, measuring between kerbs from the eaves to the step.
    for (let i = 0; i < 8; i++) {
      const scale = i === 0 ? limit : (best.s + limit) / 2;
      const half = scale * piece.w / 2;
      const top = y - scale * piece.foot, bottom = y + Math.max(scale * (piece.h - piece.foot), hard ? 6 * u : 0);
      let lo = left, end = right;
      for (const b of near) {
        const gap = Math.max(0, top - b.y - b.h, b.y - bottom);
        if (gap >= pad) continue;
        const inset = Math.sqrt(pad * pad - gap * gap);
        if (b.x < front) lo = Math.max(lo, b.x + b.w + inset);
        else end = Math.min(end, b.x - inset);
      }
      const min = Math.max(front - 15 * u, lo + half);
      const max = Math.min(front + 15 * u, end - Math.max(half, hard ? 52 * u : 0));
      if (min > max) limit = scale;
      else {
        best = { x: Math.max(min, Math.min(front, max)), y, s: scale };
        if (i === 0) break;
      }
    }
    if (best.s * piece.w >= width) break;
  }
  return best;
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
    const lanes = turns(ways, 35 * unit), width = Math.max(0, ...lanes) * 40;
    return { ways, lanes, width };
  });
  // Fit all the extra lanes *and* at least 136 units per block. Scaling down after choosing lanes can only increase clearance.
  const extra = gaps.reduce((n, gap) => n + gap.width, 0), left = short ? w * 0.24 : w * 0.062;
  const u = Math.min(unit, (w - left) / (136 * gaps.length + extra + 107 + 49)), curb = (short ? 34 : area === "city" ? 25 : 27) * u;
  const right = short ? w * 0.735 : w - 107 * u, space = (right - left - (extra + 49) * u) / gaps.length;
  const bend = Math.max(space / 2, 72 * u);
  const at = new Map<string, House>(), streets: Street[] = [], clear: Box[] = [];
  let x = left;
  const fronts = gaps.map(({ ways, lanes, width }, c) => {
    const start = x;
    x = c === gaps.length - 1 ? right : start + space + width * u;
    const middle = short ? (start + x) / 2 : start + bend;
    ways.forEach((p, i) => streets.push(street(p, middle + lanes[i]! * 40 * u, start, x, area, u, clear)));
    return start;
  });
  fronts.push(right);
  // The lanes coming in at the left are there even after he has chosen one.
  if (!short) for (const b of columns[0]!) {
    const y = level.get(b)!;
    clear.push({ x: 0, y, w: left, h: 0 });
    streets.unshift({ a: "", b, d: `M-10 ${n1(y)}H${n1(left)}` });
  }

  const used = new Map<Piece, { n: number; flip: boolean }>();
  columns.forEach((ids, c) => {
    const front = fronts[c]!;
    const lo = c ? (front + fronts[c - 1]!) / 2 + 4 * u : 34 * u;
    const end = (front + fronts[c + 1]!) / 2 - 4 * u;
    ids.forEach((id, i) => {
      const kind = KIND[placeOf(stops.find((s) => s.id === id)!.kind)], streetY = level.get(id)!;
      const row = Math.round((bands[c]![i]! / 11) * 3) as Row;
      const previous = i ? at.get(ids[i - 1]!) : undefined;
      const named = previous?.piece.kind === "tall" || previous?.piece.kind === "low";
      const above = previous ? previous.streetY + (named ? 20 * u + 21 : 19 * u) : horizon - (c ? 26 : 8) * u;
      const wide = { low: 125, tall: 124, machine: 71, skylight: 117, office: 116, last: 210 }[kind] * unit;
      // Prefer a broad roof on a shallow plot. Never put twins beside each other.
      const nearby = [...(columns[c - 1] ?? []), ...ids.slice(0, i)].map((id) => at.get(id)!);
      const beside = nearby.filter((l) => Math.abs(l.row - row) <= 1).map((l) => l.piece);
      const piece = piecesOf(area, kind).map((p, j) => {
        const lost = Math.max(0, wide - (streetY - curb - above) * p.w / p.foot) / unit;
        return { p, cost: (beside.includes(p) ? 1000 : 0) + (used.get(p)?.n ?? 0) * 10 + lost * 1.2 + rnd(seed + id, j) };
      }).reduce((a, b) => a.cost < b.cost ? a : b).p;
      const { x, y, s } = short ? { x: front, y: streetY - curb, s: .61 * u } : fit(piece, front, streetY, above, wide, lo, end, u, curb, clear);
      const had = used.get(piece), flip = kind === "tall" ? piece.window![0] + piece.window![2] * 0.5 > piece.w * 0.5 : kind === "low" && (had ? !had.flip : rnd(seed + id, 2) < 0.5);
      used.set(piece, { n: (had?.n ?? 0) + 1, flip });
      at.set(id, { x, streetX: front, streetY, y, s, row, piece, flip, pole: y - above });
    });
  });
  if (last) {
    const piece = short ? TOWN.village["cabin"]! : piecesOf(area, "last")[0]!;
    const streetY = level.get(last.id)!;
    const { x, y, s } = short ? { x: right, y: streetY - curb, s: 344 * u / piece.w } : fit(piece, right, streetY, horizon, 210 * unit, fronts.at(-2)! + 82 * u, w - u, u, curb, clear);
    at.set(last.id, { x, streetX: right, streetY, y, s, row: 2, piece, flip: false });
  }

  // Leave Krampus a place in the biggest space between the incoming lanes.
  const banks = [horizon, ...columns[0]!.map((id) => level.get(id)!), h];
  const gap = banks.slice(1).map((y, i) => ({ y, room: y - banks[i]! })).reduce((a, b) => a.room > b.room ? a : b);
  const behind = { x: 19 * u, y: gap.y - (gap.room - 78 * u) / 2 };
  const lots = [...at.values()];
  const { things, edge } = yards(area, seed, { w, h }, u, horizon, lots, clear, short, behind);
  return { area, at: (id) => at.get(id)!, things, edge, streets, horizon, u, behind };
}

/** Street furniture stands at the kerb. Longer runs of wall and rooftops need a clear stretch of ground of their own. */
function yards(area: Area, seed: string, { w, h }: Size, u: number, horizon: number, lots: readonly House[], streets: readonly Box[], short: boolean, behind: Point) {
  const things: Lot[] = [], edge: Lot[] = [], town = TOWN[area];
  const city = area === "city", farm = area === "village";
  const taken = lots.map((l) => {
    const b = boxOf(l);
    return l.piece.kind === "tall" ? { ...b, w: Math.max(b.w, b.w / 2 + 52 * u) } : b;
  });
  const names: Box[] = [];
  for (const l of lots) {
    if (l.piece.kind === "low" || l.piece.kind === "tall") {
      const half = Math.max(48 * u, 33);
      names.push({ x: l.streetX - half, y: l.streetY + 14 * u, w: 2 * half, h: Math.max(34 * u, 10 * u + 21) });
    }
  }
  taken.push({ x: 0, y: behind.y - 78 * u, w: 38 * u, h: 78 * u });
  taken.push({ x: w - 180 * u, y: 0, w: 180 * u, h: horizon + 24 * u });
  function clear(b: Box, margin: number) {
    const near = (q: Box, gap: number) => b.x < q.x + q.w + gap && b.x + b.w > q.x - gap && b.y < q.y + q.h + gap && b.y + b.h > q.y - gap;
    return b.x >= 0 && b.x + b.w <= w && b.y >= horizon + 2 * u && b.y + b.h <= h && !streets.some((q) => near(q, 17 * u)) && !names.some((q) => near(q, 2 * u)) && !taken.some((q) => near(q, margin * u));
  }
  function stand(piece: Piece, x: number, bottom: number, width: number, flip = false): Lot {
    const s = width * u / piece.w;
    return { x, y: bottom - (piece.h - piece.foot) * s, s, row: 2, piece, flip };
  }
  function put(group: Lot[], gap = 2): boolean {
    const boxes = group.map(boxOf);
    if (!boxes.every((b) => clear(b, gap))) return false;
    things.push(...group);
    taken.push(...boxes);
    return true;
  }

  const blocks = ["warehouse", "bay", "loft", "printing", "firestation", "rounded"].map((name) => TOWN.city[name]!);
  // A terrace has one ground line. Fences and dry stone walls are laid in one continuous run.
  function row(x: number, bottom: number, id: string) {
    const roll = rnd(seed + id);
    const wall = farm ? "wall" : roll < .5 ? "hedge" : "fence";
    const pitch = city ? 72 : 31, width = city ? 82 : 38;
    for (const count of city ? [3, 2] : [8, 6, 5, 4, 3]) {
      const group = Array.from({ length: count }, (_, i) => {
        const p = city ? blocks[(Math.floor(roll * blocks.length) + i) % blocks.length]! : town[wall]!;
        return stand(p, x + (i - (count - 1) / 2) * pitch * u, bottom, width, i % 2 === 0);
      });
      if (!city) {
        const tree = farm ? TOWN.village[roll > .3 ? "fir" : "apple"]! : town["tree"]!;
        const corner = roll > .5 ? group[0]! : group.at(-1)!;
        if (put([...group, stand(tree, corner.x, bottom + 8 * u, 36 + roll * 15)], 9)) return;
      }
      if (put(group, 11)) return;
    }
  }

  const last = lots.at(-1)!;
  if (!short) {
    row(last.x, boxOf(last).y - 36 * u, "end");
    if (city) {
      const top = last.streetY + 51 * u;
      put([-45, 45].map((dx) => stand(town["lamp"]!, last.x + dx * u, top + 9 * u, 26)));
      put([stand(town["taxi"]!, last.x, top, 54)]);
      row(last.x, h - 95 * u, "south");
    } else {
      const y = h - 102 * u;
      const tree = stand(town[farm ? "fir" : "tree"]!, last.x - 44 * u, y, 73);
      const shed = stand(town[farm ? "barn" : "garage"]!, last.x + 23 * u, y - 3 * u, 108);
      if (!put([tree, shed])) put([shed]);
    }
  }
  lots.forEach((l, i) => {
    if (l === last) return;
    const b = boxOf(l), roll = (k: number) => rnd(seed + "house" + i, k);
    const side = roll(1) < .5 ? 1 : -1;
    // A neighbouring shop, or a tree at the side of the yard, on the ground beside the house.
    const tree = farm ? (roll(2) < .7 ? "fir" : "apple") : "tree";
    const piece = city ? blocks[Math.floor(roll(2) * blocks.length)]! : town[tree]!;
    if (piece !== l.piece && (city || roll(3) < .8)) for (const dir of [side, -side]) {
      const width = city ? 74 : 38 + 36 * roll(4);
      const dx = b.w / 2 + (width / 2 + (city ? 2 : 5)) * u;
      if (put([stand(piece, l.x + dir * dx, l.y, width, dir < 0)], 1)) break;
    }
    if (short || roll(5) < .25) return;
    const name = city ? (i % 3 === 0 ? "lamp" : i % 3 === 1 ? "bins" : "hydrant")
      : farm ? (roll(6) < .55 ? "fir2" : "sledge") : "hedge";
    const width = { lamp: 28, bins: 32, hydrant: 17, fir2: 29, sledge: 26, hedge: 38 }[name];
    for (const dir of [side, -side]) {
      const dx = b.w / 2 + (width / 2 + 3) * u;
      if (put([stand(town[name]!, l.x + dir * dx, l.y + 2 * u, width, dir < 0)])) break;
    }
    if (!farm && roll(7) < .65 && l.streetY < h - 76 * u) {
      const car = town[roll(8) < .6 ? "car" : city ? "taxi" : "van"]!;
      put([stand(car, l.streetX, l.streetY + (19 + 52 * car.h / car.w) * u, 52, side > 0)]);
    }
  });

  if (!short) {
    for (let i = 0; i < lots.length - 1; i++) {
      const l = lots[i]!;
      const named = l.piece.kind === "low" || l.piece.kind === "tall";
      const bottom = l.streetY + (named ? 51 : 19) * u + (city ? 84 : 22) * u;
      if (bottom < h - 90 * u && rnd(seed + "back", i) < .68) row(l.streetX, bottom, "back" + i);
    }
    for (let i = 0; i < 4; i++) row((i + .55) * w / 4, horizon + (city ? 97 : 62) * u, "far" + i);
  }

  // The foreground continues out of the picture. Crop each roof or tree below the lowest road in its own span.
  if (w >= 900 && h > 480) {
    let x = 0;
    for (let i = 0; x < w + 90 * u; i++) {
      const roll = (k: number) => rnd(seed + "edge" + i, k);
      const piece = city ? blocks[i % blocks.length]!
        : farm ? town[roll(0) < .75 ? "fir" : "fir2"]! : town[["hedge", "garage", "hedge", "hedge", "chimney", "garage"][i % 6]!]!;
      const hedge = piece === town["hedge"];
      const width = farm ? 65 + 45 * roll(1) : hedge ? 104 : 130 + 37 * roll(1);
      const half = width * u / 2;
      let top = h - (farm ? 52 + 58 * roll(2) : city ? 48 + 37 * roll(2) : hedge ? 26 : 31 + 14 * roll(2)) * u;
      for (const b of streets) if (b.x <= x + half + 16 * u && b.x + b.w >= x - half - 16 * u) top = Math.max(top, b.y + b.h + 21 * u);
      for (const b of taken) if (b.x <= x + half && b.x + b.w >= x - half) top = Math.max(top, b.y + b.h + 6 * u);
      if (h - top > u * 8) edge.push(stand(piece, x, top + width * u * piece.h / piece.w, width, roll(3) < .5));
      x += width * u * (farm ? .46 : .74);
    }
  }
  return { things, edge };
}
