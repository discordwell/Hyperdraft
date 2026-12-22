// Where each thing stands in the water, from the board alone (measure.ts's places): the kin below their hunter by what
// each will do, those that defend before him, the fish by their orders, each strike's lane from its foe to Maren. The
// stage swims everyone there (scene.ts); a page with no stage, and the page's first frame, stand their numbers there.

import type { FigureId } from "../../../../packages/shell/src/game.ts";
import type { StrikeRef } from "../shape.tsx";
import type { Board, Fish, Kin, Lane } from "./board.ts";
import type { Measure, Pt, Way } from "./measure.ts";
import { along, clamp, inZone, lerp, letter, reachX, swimway } from "./measure.ts";
import type { Size } from "./size.ts";
import { sizeOf } from "./size.ts";

/** Where the player let a fish go: in the attack zone (0 to 1 across and down), on a side of the food, and when (the newest keeps its place). */
export type Spot = { readonly x: number; readonly y: number; readonly side: 1 | -1; readonly at: number };
export type Spots = ReadonlyMap<number, Spot>;

export const fishSize = (f: Pick<Fish, "art">): Size => sizeOf(f.art, "fish");
export const kinSize = (k: Pick<Kin, "art">): Size => sizeOf(k.art, "kin");

/** The kin's places below the hunter: strikers to the front, eaters by the seabed, the rest behind, the turned ones along the top. */
export function homes(kin: readonly Kin[], m: Measure): ReadonlyMap<number, Pt> {
  const at = new Map<number, Pt>();
  const { y, W } = m;
  const strikes = kin.filter((k) => k.does === "strike" || k.does === "hidden");
  const eats = kin.filter((k) => k.does === "eat");
  const rest = kin.filter((k) => !strikes.includes(k) && !eats.includes(k));
  const slept = rest.filter((k) => k.tapped);
  const idle = rest.filter((k) => !k.tapped);
  const n = strikes.length;
  // One that lies turned now and will strike when it wakes stands taller than a row: they go two deep.
  const deep = n > 3 || (n > 1 && strikes.some((k) => k.tapped));
  const pitch = n < 2 ? 0 : Math.min(92, 216 / (n - 1));
  strikes.forEach((k, i) => at.set(k.uid, { x: m.front + (deep && i % 2 === 1 ? 176 : 0), y: y((n < 2 ? 436 : 474 - ((n - 1) * pitch) / 2 + i * pitch) + (n === 2 ? -4 : 0)) }));
  // Eaters along the seabed, a second row over the first past three of them.
  eats.forEach((k, i) => at.set(k.uid, { x: m.front - 60 + (i % 3) * 178 + (i >= 3 ? 40 : 0), y: y(i < 3 ? 604 : 494) }));
  const feeding = Math.min(3, eats.length);
  const near = deep ? m.front + 300 : n > 0 ? m.front + 150 : m.front - 110;
  const low = slept.length > 0 || deep;
  const rows = [
    { x: W - 62, y: slept.length > 0 ? 430 : 412, to: near },
    { x: W - 62, y: low ? 602 : 540, to: eats.length > 0 ? m.front - 60 + (feeding - 0.5) * 178 : near },
  ];
  // No closer than their numbers are wide, which a small phone writes large beside them.
  const plate = (letter(m, 20, 13) * 3.1) / m.k;
  const put = (k: Kin, w: number, first: number): void => {
    const r = rows[first]!.x - w > rows[first]!.to - 34 ? rows[first]! : rows[1 - first]!;
    at.set(k.uid, { x: r.x - w / 2, y: y(r.y) });
    r.x -= w;
  };
  slept.forEach((k) => put(k, Math.max(90, kinSize(k).h + 30, plate), 0));
  idle.forEach((k) => put(k, Math.max(kinSize(k).w + 10, plate), low ? 1 : 0));
  return at;
}

/** Behind Maren, two abreast, half hidden by her: where a fish waits, under the closed eye that says so (a stranger found it covered, 2026-12-22). */
export function shelter(i: number, n: number, m: Measure): Pt {
  const pitch = n < 2 ? 0 : Math.min(72, 272 / (n - 1));
  return { x: (n - 1 - i) % 2 === 1 ? 164 : 66, y: m.wait.y + m.y(24 + (i - (n - 1) / 2) * pitch) };
}

/** From how many attackers on they stand in rows: past this a free crowd's lines run through one another. */
export const CROWD = 4;

/**
 * Where the attackers stand (the owner, 2026-12-21: "Move the attacker around in the attack zone and the interception line
 * stays"). A few stand where they were let go and make room for each other, the newest staying put. A crowd falls into
 * rows, two abreast like bricks, in the order they were put from the top: so each kin that holds one stands in its catch's
 * own row, and no line crosses another, six attackers against five defenders included.
 */
export function attackers(pack: readonly Fish[], spots: Spots, m: Measure, held: number | null): ReadonlyMap<number, Pt> {
  const out = new Map<number, Pt>();
  const spot = (f: Fish, i: number): Spot => spots.get(f.id) ?? { x: 0.34 + 0.4 * ((i * 0.618) % 1), y: (i + 0.5) / pack.length, side: 1, at: 0 };
  const free = pack.filter((f) => f.id !== held);
  if (free.length >= CROWD) {
    const rows = free.map((f, i) => ({ f, y: spot(f, i).y, x: spot(f, i).x })).sort((a, b) => a.y - b.y || a.x - b.x);
    const top = m.zone.t + 44;
    const pitch = (m.zone.b - m.zone.t - 84) / (rows.length - 1);
    // The column a row stands in: the right one first where the topmost was put further right.
    const right = rows.reduce((n, r, i) => n + (i % 2 === 0 ? r.x : -r.x), 0) >= 0 ? 0 : 1;
    rows.forEach((r, i) => out.set(r.f.id, { x: lerp(m.zone.l, m.zone.r, i % 2 === right ? 0.74 : 0.3), y: top + i * pitch }));
    return out;
  }
  const at = free.map((f, i) => ({ f, s: fishSize(f), firm: spot(f, i).at, ...inZone(m, spot(f, i)) })).sort((a, b) => b.firm - a.firm);
  for (let pass = 0; pass < 4; pass++)
    for (let i = 0; i < at.length; i++)
      for (let j = i + 1; j < at.length; j++) {
        const p = at[i]!;
        const q = at[j]!;
        const dx = q.x - p.x;
        const dy = q.y - p.y;
        const rx = (p.s.w + q.s.w) * 0.42;
        const ry = 84;
        const deep = 1 - Math.hypot(dx / rx, dy / ry);
        if (deep <= 0) continue;
        const a = Math.hypot(dx, dy) < 4 ? 1.2 + i : Math.atan2(dy / ry, dx / rx);
        q.x = clamp(q.x + Math.cos(a) * rx * deep, m.zone.l + 74, m.zone.r - 60);
        q.y = clamp(q.y + Math.sin(a) * ry * deep, m.zone.t + 42, m.zone.b - 40);
      }
  for (const p of at) out.set(p.f.id, { x: p.x, y: p.y });
  return out;
}

/**
 * Where the defenders stand, in the order their catches lie from the top (`rows`, each catch's height): a wall before the
 * hunter, each about level with what it holds, so a line runs nearly straight and crosses no other; in a crowd two deep,
 * each in its catch's own row.
 */
export function stations(rows: readonly number[], m: Measure, crowd: boolean): readonly Pt[] {
  const n = rows.length;
  const mid = (n - 1) / 2;
  if (crowd) return rows.map((y, i) => ({ x: m.meet + (i % 2 === 1 ? 108 : -100), y }));
  const gap = m.y(82);
  const ys = rows.map((y, i) => lerp(m.y(138 + (i - mid) * 86), y, 0.8));
  // Room for each one's numbers: pushed apart about their middle, and never out of the attackers' water.
  for (let i = 1; i < n; i++) ys[i] = Math.max(ys[i]!, ys[i - 1]! + gap);
  const over = Math.max(0, (ys[n - 1] ?? 0) - (m.zone.b - 18));
  const drift = n < 2 ? 0 : (ys.reduce((a, y) => a + y, 0) - rows.reduce((a, y) => a + y, 0)) / n / 2;
  const up = Math.max(over, Math.min(drift, (ys[0] ?? 0) - m.zone.t - 40));
  return ys.map((y, i) => ({ x: m.meet + 20 * (i - mid) ** 2, y: Math.max(m.zone.t + 26 + i * gap * 0.9, y - Math.max(0, up)) }));
}

/** Whether the defenders stand in their catches' own rows: a crowd on either side (`attackers`). */
export const crowded = (attacking: number, defending: number): boolean => attacking >= CROWD || defending > 3;

/** A strike's lane: its way from the foe to Maren, its width and where a guard first stands in it. */
export type LaneWay = { readonly lane: Lane; readonly way: Way; readonly wide: number; readonly gx: number; readonly row: number; readonly rows: number };

/** How wide a strike runs, by what is left of it: a bigger one is plainly bigger. */
export const width = (n: number, rows: number): number => Math.min(18 + n * 4.6, rows > 4 ? 40 : 58);

/** Whether a strike is the hunter's: its first of the round, or one after it. */
export const byHunter = (ref: StrikeRef): boolean => typeof ref === "string";

export function laneWays(lanes: readonly Lane[], at: ReadonlyMap<number, Pt>, m: Measure, hunter: Size): ReadonlyMap<StrikeRef, LaneWay> {
  const list = lanes
    .map((lane) => {
      const p = byHunter(lane.ref) ? null : at.get(lane.foe);
      const S: Pt = p === undefined || p === null ? { x: m.hunter.x - Math.min(176, hunter.w * 0.48), y: m.hunter.y + 92 + 44 * (Number(String(lane.ref).slice(1) || 1) - 1) } : { x: p.x - (lane.tapped ? 40 : 74), y: p.y };
      return { lane, S };
    })
    .sort((a, b) => a.S.y - b.S.y);
  const rows = list.length;
  const gap = rows < 2 ? 0 : Math.min(62, 208 / (rows - 1));
  return new Map(
    list.map(({ lane, S }, row): [StrikeRef, LaneWay] => {
      const ey = m.maren.y + (m.phone ? -14 : 8) + (row - (rows - 1) / 2) * gap;
      const E = { x: m.maren.x + 130 - ((ey - m.maren.y) / 100) ** 2 * 26, y: ey };
      const d = S.x - E.x;
      const falls = byHunter(lane.ref) ? 74 : 0;
      const way = swimway(S, { x: S.x - d * 0.34, y: S.y + falls }, { x: E.x + d * 0.42, y: E.y }, E);
      return [lane.ref, { lane, way, wide: width(lane.hidden ? 5 : lane.lands > 0 ? lane.lands : lane.amount, rows), gx: lerp(E.x, m.front - 74, 0.5) + (rows < 3 ? 10 : m.phone ? (row % 2 === 1 ? 92 : -72) : row % 2 === 1 ? 58 : -34), row, rows }];
    }),
  );
}

/** Where the `j`th of `n` guards stands in a lane, the first to be met nearest the foe. */
export function guardSpot(l: LaneWay, j: number, n: number, m: Measure): Pt & { readonly s: number; readonly rot: number } {
  const first = Math.min(l.gx + (n - 1) * 64, l.way.pts[0]!.x - 150);
  const step = n < 2 ? 0 : Math.min(174, (first - m.maren.x - 160) / (n - 1));
  const s = reachX(l.way, first - j * step);
  const q = along(l.way, s);
  // A long row of them stands in two ranks, so each one's numbers are its own.
  const rank = n > 3 ? m.y(j % 2 === 1 ? 34 : -34) : 0;
  return { x: q.x, y: q.y + rank, s, rot: Math.atan2(-q.dy, -q.dx) };
}

/** Those that eat, round the heap: each on the side it was dropped, the first nearest. */
export function atTable(fish: readonly Fish[], spots: Spots, m: Measure): ReadonlyMap<number, Pt & { readonly side: 1 | -1 }> {
  const sides: Record<"1" | "-1", Fish[]> = { "-1": [], 1: [] };
  const list = fish.filter((f) => f.order.kind === "e").sort((a, b) => (spots.get(a.id)?.at ?? 0) - (spots.get(b.id)?.at ?? 0));
  for (const f of list) {
    let side: 1 | -1 = spots.get(f.id)?.side ?? 1;
    if (sides[`${side}`].length >= (side < 0 ? 2 : 4)) side = side === 1 ? -1 : 1;
    sides[`${side}`].push(f);
  }
  const at = new Map<number, Pt & { side: 1 | -1 }>();
  // Clear of the heap's own number, which a phone writes larger beside it.
  const first = m.phone ? 162 : 122;
  const step = m.phone ? Math.max(124, 58 / m.k) : 124;
  for (const side of [-1, 1] as const) sides[`${side}`].forEach((f, i) => at.set(f.id, { x: m.food.x + side * (first + i * step), y: m.food.y - 46, side }));
  return at;
}

/** Everyone's place with nothing in the hand and nothing moving. */
export type Rest = {
  readonly figures: ReadonlyMap<FigureId, Pt & Size>;
  readonly homes: ReadonlyMap<number, Pt>;
  readonly ways: ReadonlyMap<StrikeRef, LaneWay>;
  readonly packed: ReadonlyMap<number, Pt>;
  readonly table: ReadonlyMap<number, Pt & { readonly side: 1 | -1 }>;
};

export const hunterSize = (b: Board): Size => (b.hunter === null ? { w: 300, h: 180 } : sizeOf(b.hunter.art, b.hunter.boss ? "boss" : "hunter"));
export const MAREN = (): Size => sizeOf("maren", "maren");

export function restOf(b: Board, m: Measure, spots: Spots, held: number | null = null): Rest {
  const hs = homes(b.kin, m);
  const ways = laneWays(b.lanes, hs, m, hunterSize(b));
  const pack = b.fish.filter((f) => f.order.kind === "s");
  const packed = attackers(pack, spots, m, held);
  const table = atTable(b.fish, spots, m);
  const figures = new Map<FigureId, Pt & Size>();
  figures.set("hero", { ...m.maren, ...MAREN() });
  if (b.hunter !== null) figures.set(b.hunter.fig, { ...m.hunter, ...hunterSize(b) });
  const waiting = b.fish.filter((f) => f.order.kind === "w" && f.id !== held && f.pulled === null);
  for (const f of b.fish) {
    const size = fishSize(f);
    let p: Pt = m.wait;
    if (f.order.kind === "w") p = f.pulled === null ? shelter(Math.max(0, waiting.indexOf(f)), Math.max(1, waiting.length), m) : guarding(b, ways, f.id, m) ?? m.wait;
    else if (f.order.kind === "s") p = packed.get(f.id) ?? { x: m.zone.cx, y: m.zone.cy };
    else if (f.order.kind === "g") p = guarding(b, ways, f.id, m) ?? m.wait;
    else p = table.get(f.id) ?? m.food;
    figures.set(f.fig, { x: p.x, y: p.y, ...size });
  }
  const line = b.kin.filter((k) => k.holds !== null).sort((a, z) => (figures.get(`f${a.holds!.fish}`)?.y ?? 0) - (figures.get(`f${z.holds!.fish}`)?.y ?? 0));
  const at = stations(line.map((k) => figures.get(`f${k.holds!.fish}`)?.y ?? m.zone.cy), m, crowded(pack.length, line.length));
  for (const k of b.kin) {
    const i = line.indexOf(k);
    const p = i < 0 ? hs.get(k.uid)! : at[i]!;
    figures.set(k.fig, { x: p.x, y: p.y, ...kinSize(k) });
  }
  return { figures, homes: hs, ways, packed, table };
}

/** The strike a fish stands in, its place among the guards there (those a strike never reaches after those it does), or null. */
export function postOf(b: Board, f: Fish): { readonly ref: StrikeRef; readonly j: number; readonly n: number } | null {
  const ref = f.pulled ?? (f.order.kind === "g" ? (f.order.guards ?? null) : null);
  if (ref === null) return null;
  const met = b.lanes.find((l) => l.ref === ref)?.guards.map((g) => g.follower) ?? [];
  const size = (x: Fish): number => x.plate.power + x.plate.toughness;
  const rest = b.fish.filter((x) => (x.pulled ?? (x.order.kind === "g" ? x.order.guards : null)) === ref && !met.includes(x.id)).sort((a, z) => size(a) - size(z));
  const list = [...met, ...rest.map((x) => x.id)];
  return { ref, j: Math.max(0, list.indexOf(f.id)), n: Math.max(1, list.length) };
}

function guarding(b: Board, ways: ReadonlyMap<StrikeRef, LaneWay>, id: number, m: Measure): Pt | null {
  const f = b.fish.find((x) => x.id === id);
  const post = f === undefined ? null : postOf(b, f);
  const way = post === null ? undefined : ways.get(post.ref);
  return way === undefined || post === null ? null : guardSpot(way, post.j, post.n, m);
}
