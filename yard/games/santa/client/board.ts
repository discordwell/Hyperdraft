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
export type Street = { readonly a: string; readonly b: string; readonly d: string; readonly bank?: string };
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
    const n = Math.max(1, Math.ceil(lane ? Math.hypot(dx, dy) / (6 * u) : Math.min(dx, dy) / (8 * u)));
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
      const above = previous ? previous.y + curb + (named ? Math.max(42 * u, 26) : (area === "city" ? 39 : 32) * u) : horizon - 10 * u;
      const pole = y - above, high = Math.min(101 * u, pole - (kind === "skylight" ? 26 * u : 0));
      const s = short ? 0.61 * u : Math.min(wide * u * (0.97 + row * 0.025) / piece.w, lotWidth / piece.w, high / piece.foot);
      at.set(id, { x, y, s, row, piece, flip, pole });
    });
    const { ways, lanes, width } = gaps[c]!, end = c === gaps.length - 1 ? right : x + space + width * u;
    // Even on the narrowest block leave room on the right for the snowman.
    const middle = short ? (x + end) / 2 : x + bend;
    ways.forEach((p, i) => streets.push(street(p, middle + lanes[i]! * 40 * u, x, end, area, u, clear)));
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

/** Furnish the land in the same order as the streets. Each plot belongs to the house at its foot. */
function yards(area: Area, seed: string, { w, h }: Size, u: number, horizon: number, lots: readonly Lot[], streets: readonly Box[], short: boolean, curb: number, behind: Point) {
  const things: Lot[] = [], town = TOWN[area];
  const city = area === "city", farm = area === "village";
  const taken = lots.map((l) => {
    const b = boxOf(l);
    return l.piece.kind === "tall" ? { ...b, w: b.w / 2 + 52 * u } : b;
  });
  for (const l of lots) {
    if (l.piece.kind === "low" || l.piece.kind === "tall") taken.push({ x: l.x - 43 * u, y: l.y + curb + 15 * u, w: 86 * u, h: Math.max(26 * u, 18) });
  }
  taken.push({ x: 0, y: behind.y - 78 * u, w: 38 * u, h: 78 * u });
  taken.push({ x: w - 180 * u, y: 0, w: 180 * u, h: horizon + 24 * u });
  const clear = (b: Box, own?: Lot): boolean => {
    const near = (q: Box, gap: number) => b.x < q.x + q.w + gap && b.x + b.w > q.x - gap && b.y < q.y + q.h + gap && b.y + b.h > q.y - gap;
    return b.x >= 0 && b.x + b.w <= w && b.y >= horizon + 2 * u && b.y + b.h <= h && !streets.some((q) => near(q, 17 * u)) && !taken.some((q, i) => (own === undefined || lots[i] !== own) && near(q, 1.5 * u));
  };
  // A row is fitted as a whole. Its neighbours can overlap one another but not the next plot.
  function stand(piece: Piece, x: number, bottom: number, width: number, flip = false): Lot {
    const s = width * u / piece.w;
    return { x, y: bottom - (piece.h - piece.foot) * s, s, row: 2, piece, flip };
  }
  function put(group: Lot[], own?: Lot): boolean {
    const win = own && windowOn(own);
    const boxes = group.map(boxOf);
    if (boxes.some((b) => !clear(b, own) || (win && b.y + b.h > win.y - u))) return false;
    things.push(...group);
    taken.push(...boxes);
    return true;
  }

  const high = piecesOf(area, "tall"), low = piecesOf(area, "low").filter((p) => p !== town["boat"]);
  function block(x: number, top: number, foot: number, wide: number, id: string, own?: Lot) {
    const roll = (n: number) => rnd(seed + id, n);
    const bottom = own ? Math.min(foot + 22 * u, (windowOn(own)?.y ?? own.y) - u * 2) : foot;
    const depth = (bottom - top) / u;
    if (depth < 34) return;
    const n = wide > 125 ? 3 : 2;
    for (const pitch of [Math.min(64, wide / n), 39]) {
      const row: Lot[] = [];
      for (let i = 0; i < n; i++) {
        const group = depth > 58 && (i === 0 || roll(i + 1) > .35) ? high : low;
        const start = (Math.floor(roll(0) * group.length) + 3 * i) % group.length;
        const piece = group[start] === own?.piece ? group[(start + 1) % group.length]! : group[start]!;
        const width = Math.min(pitch + 11, (depth - 2) * piece.w / piece.h);
        if (width < 42) continue;
        const at = x + (i - (n - 1) / 2) * pitch * u;
        row.push(stand(piece, at, bottom - 2 * u * roll(i), width, roll(i + 3) < .5));
      }
      if (row.length !== n) continue;
      if (depth > 125 && (!own || own.piece.kind !== "last")) {
        const back = row.map((l, i) => {
          const piece = high[(Math.floor(roll(7) * high.length) + i) % high.length]!;
          const width = Math.min(pitch + 12, (depth - 38) * piece.w / piece.h);
          return stand(piece, l.x + (roll(6) - .5) * 16 * u, bottom - (33 + roll(i) * 5) * u, width);
        });
        if (put([...back, ...row], own)) return;
      }
      if (put(row, own)) return;
    }
  }

  // Put a shed or a tree in the corner of the back wall. Its foot can disappear behind the roof.
  function garden(x: number, top: number, foot: number, wide: number, id: string, own?: Lot) {
    const roll = (n: number) => rnd(seed + id, n), side = roll(0) < .5 ? -1 : 1;
    const bottom = own ? Math.min(foot + 13 * u, (windowOn(own)?.y ?? own.y) - 2 * u) : foot;
    const depth = Math.min((bottom - top) / u, 112);
    if (depth < 37) return;
    const wall = town[farm ? "wall" : roll(2) < .5 ? "fence" : "hedge"]!;
    const tree = roll(3) < (farm ? .82 : .35) ? TOWN.village["fir"]! : town[farm ? "apple" : "tree"]!;
    for (const span of [wide, wide * .78]) {
      const across = (fraction: number) => x + fraction * side * span * u;
      const line = Math.min(56, span * .53, depth * 1.15);
      const back = bottom - Math.min(13 + depth * .18, depth - line * wall.h / wall.w) * u;
      const group = [stand(wall, across(depth > 54 ? .21 : .09), back, line, side < 0)];
      const width = Math.min((depth - 1) * tree.w / tree.h, span * .54, 74);
      if (depth > 54) {
        group.push(stand(wall, across(-.2), back, line, side > 0));
        const shed = town[farm ? "barn" : "garage"]!;
        if (span > 90 && own?.piece !== shed && roll(1) < .52) {
          group.push(stand(shed, across(.17), bottom - 5 * u, Math.min(92, span * .67), side > 0));
        } else if (farm || roll(5) < .5) {
          const small = farm ? TOWN.village[roll(5) < .67 ? "fir2" : "wood"]! : town["tree"]!;
          group.push(stand(small, across(.26), bottom - 2 * u, Math.min(span * .4, (depth - 2) * small.w / small.h, 46), side < 0));
        }
      }
      group.push(stand(tree, across(-.22), bottom, width, side < 0));
      if (put(group, own)) return;
    }
  }

  lots.forEach((l, i) => {
    const b = boxOf(l), before = lots[i - 1], roll = (k: number) => rnd(seed + "house" + i, k);
    const top = before?.x === l.x ? before.y + curb + (before.piece.kind === "low" || before.piece.kind === "tall" ? Math.max(45 * u, 20 + 15 * u) : 19 * u) : horizon + 4 * u;
    const last = i === lots.length - 1;
    const room = last ? top + 30 * u : top;
    if (!short) {
      if (city) block(l.x, room, last ? b.y - 20 * u : b.y, last ? 160 : 102, "block" + i, l);
      else garden(l.x, room, b.y, last ? 158 : 112, "garden" + i, l);
    }

    const side = roll(1) < .5 ? 1 : -1;
    const name = city ? (i % 3 === 0 ? "lamp" : i % 3 === 1 ? "bins" : "hydrant")
      : farm ? (roll(2) < .65 ? "fir2" : "sledge") : "hedge";
    const width = { lamp: 28, bins: 32, hydrant: 17, fir2: 29, sledge: 26, hedge: 38 }[name];
    if (!last && (name !== "hedge" || roll(2) < .32)) for (const dir of [side, -side]) {
      const dx = Math.max(dir > 0 && l.piece.kind === "tall" ? 52 * u : 0, b.w / 2) + (width / 2 + 2) * u;
      if (put([stand(town[name]!, l.x + dir * dx, l.y + 2 * u, width, dir < 0)])) break;
    }
    // Park at the kerb just under the door, away from the bends and any name.
    if (!farm && !last && roll(3) < .6 && l.y + curb < h - 55 * u) {
      const car = town[roll(4) < .6 ? "car" : city ? "taxi" : "van"]!;
      const length = city ? 54 : 52, bottom = l.y + curb + (19 + length * car.h / car.w) * u;
      put([stand(car, l.x, bottom, length, side > 0)]);
    }
  });
  const last = lots.at(-1)!;
  if (short) {
    for (const edge of [w * .1, w * .89]) for (const y of [.38, .84]) garden(edge, horizon, y * h, 176, "woods" + edge + y);
  } else {
    const top = last.y + curb + 51 * u;
    if (city) {
      put([-45, 45].map((dx) => stand(town["lamp"]!, last.x + dx * u, top + 9 * u, 26)));
      put([stand(town["taxi"]!, last.x, top, 54)]);
      block(last.x, top + 12 * u, h - 20 * u, 181, "end");
    } else {
      garden(last.x, top, h - 18 * u, 170, "end");
      for (const dx of [-54, 54]) put([
        stand(TOWN.village["fir"]!, last.x + dx * u, top + 48 * u, 55, dx < 0),
        stand(town[farm ? "wall" : "hedge"]!, last.x + dx * .82 * u, top + 56 * u, 52),
      ]);
    }
  }
  return things;
}
