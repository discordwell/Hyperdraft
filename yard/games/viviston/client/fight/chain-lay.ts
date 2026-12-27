// Where the hands of a chain are. Each holds the wrist of the one before it, and only the arm of the last one goes back to her: so they hang as one string from the hand on the ship, in an open curve through the sky that is free
// (asked for so by the owner's coordinator, 2026-12-27, of "hands holding hands": they had lain in a stack, each with its own long arm, and nobody saw a hand).
// The page's own `Spot` and `Mark`, said here once more so that a test can take this without the page.
type Spot = { readonly x: number; readonly y: number };
type Mark = Spot & { readonly r: number };

/** In halves of a palm: from the middle of a hand to the ends of its fingers, and as far to its wrist; how much of its forearm is seen between that and the fingers of the next; and from the palm of the first one, that lies on a ship, to its wrist. */
export const HALF = 1.7, WRIST = 0.55, FIRST = 2.05;
/** How far a hand and its forearm reach together. */
export const LONG = 2 * HALF + WRIST;

/** Where hands may not hang, and how large the page is. `her`: from her back to her belly at a place along her, null beside her. */
export type Air = { readonly w: number; readonly top: number; readonly low: number; readonly marks: readonly Mark[]; /** Where a blow goes: rather not there. */ readonly ways: readonly Mark[]; readonly boxes: readonly { readonly x: number; readonly y: number; readonly w: number; readonly h: number }[]; readonly her: (x: number) => readonly [number, number] | null; /** Over these of her bays things come and go, and blows land: rather beside them. */ readonly bays: readonly [number, number]; /** The place of her that is nearest to this one: there the arm of the last hand goes. */ readonly home: (p: Spot) => Spot };
export type Link = { readonly id: string; /** The one it holds. */ readonly on: string; /** Half of its palm. */ readonly size: number };
/** Its middle, and which way its arm goes from its fingers, both told from the palm of the first hand. */
export type Hangs = Spot & { readonly way: number };

/** So far one turns at most against the one before it, in this many ways to each side; and so many strings are followed at once. */
const TURNS = 0.8, WAYS = 5, KEEPS = 24;
const TAU = 2 * Math.PI, apart = (a: number, b: number): number => { const d = (((a - b) % TAU) + TAU) % TAU; return Math.min(d, TAU - d); };

/** What it costs to hang there, 0 where all is free. */
function costs(p: Spot, r: number, room: Air): number {
  let sum = 0; const { w, top, low } = room, out = Math.max(1.5 * r - p.x, p.x + 1.5 * r - w, top + 1.4 * r - p.y, p.y + 2.4 * r - low); if (out > 0) sum += 14 + out / r;
  for (const q of room.marks) { const d = Math.hypot(p.x - q.x, p.y - q.y) - q.r - r; if (d < 0) sum += 5 + (4 * -d) / r; else if (d < r) sum += 0.6 * (1 - d / r); }
  if (room.ways.some((q) => Math.hypot(p.x - q.x, p.y - q.y) < q.r + r)) sum += 3.2;
  for (const b of room.boxes) { const d = Math.hypot(Math.max(b.x - p.x, 0, p.x - b.x - b.w), Math.max(b.y - p.y, 0, p.y - b.y - b.h)) - r; if (d < 0) sum += 6 - d / r; }
  const its = room.her(p.x); if (its !== null && p.y < its[0] && p.x > room.bays[0] && p.x < room.bays[1]) sum += OVER_BAYS; if (its !== null) { const deep = Math.min(p.y + 1.3 * r - its[0], its[1] - p.y + 1.3 * r); if (deep > 0) sum += p.x > room.bays[0] && p.x < room.bays[1] ? 2.5 + Math.min(6, deep / r) : /* before her tail and her head nothing is done */ 0.6 + Math.min(0.9, 0.5 * (deep / r)); }
  return sum;
}
/** The same, asked for once for each spot of a page. */
const CELL = 6, OVER_BAYS = 1.1;
export type Field = (p: Spot) => number;
export function fieldOf(r: number, room: Air): Field {
  const had = new Map<number, number>(); return (p) => { const x = Math.round(p.x / CELL), y = Math.round(p.y / CELL), key = x * 4096 + y; let it = had.get(key); if (it === undefined) had.set(key, (it = costs({ x: x * CELL, y: y * CELL }, r, room))); return it; };
}
type Way = { readonly cost: number; /** Where its forearm ends. */ readonly at: Spot; readonly way: number; readonly bend: number; readonly mid: Spot; readonly from: Way | null };
/** One string of hands: `from`, the wrist that the first of them holds; `way`, where it goes from there; `turns`, how far it may turn away from that at once; `last`, the last one that is there, whose arm goes on to her without turning back on itself. */
function string(from: Spot, way: number, sizes: readonly number[], room: Air, field: Field, had: readonly (Spot | undefined)[], last: number, turns = TURNS, /** These stay where they are, and only what comes after them is looked for. */ keep: readonly Hangs[] = []): { readonly cost: number; readonly nodes: readonly Hangs[] } {
  let begun: Way = { cost: 0, at: from, way, bend: 0, mid: from, from: null }; for (const [i, q] of keep.entries()) { const size = sizes[i]!, on = LONG - HALF, bend = Math.atan2(Math.sin(q.way - begun.way), Math.cos(q.way - begun.way)); begun = { cost: begun.cost + field(q), at: { x: q.x + Math.cos(q.way) * on * size, y: q.y + Math.sin(q.way) * on * size }, way: q.way, bend, mid: q, from: begun }; }
  let all: readonly Way[] = [begun]; const most_ = sizes.length > 12 ? KEEPS / 2 : KEEPS;
  for (const [i, size] of sizes.entries()) {
    if (i < keep.length) continue; const next: Way[] = [], most = i === 0 ? turns : TURNS, ways = i === 0 ? 2 * WAYS : WAYS, was = had[i];
    for (const q of all) for (let k = -ways; k <= ways; k++) {
      const bend = (k * most) / ways, to = q.way + bend, x = Math.cos(to), y = Math.sin(to), mid = { x: q.at.x + x * HALF * size, y: q.at.y + y * HALF * size }, at = { x: q.at.x + x * LONG * size, y: q.at.y + y * LONG * size };
      let cost = q.cost + field(mid) + 0.7 * field(at) + 0.9 * (bend / TURNS) ** 2 + 0.7 * ((bend - q.bend) / TURNS) ** 2;
      if (was !== undefined) cost += 0.22 * Math.min(2, Math.hypot(was.x - mid.x, was.y - mid.y) / size);
      if (i === last) { const goal = room.home(at), x_ = goal.x - at.x, y_ = goal.y - at.y; cost += 0.6 * apart(to, Math.atan2(y_, x_)) ** 2 + (0.1 * Math.hypot(x_, y_)) / size; }
      for (let o = q.from; o !== null && o.from !== null; o = o.from) { const d = Math.hypot(o.mid.x - mid.x, o.mid.y - mid.y) / size; if (d < 4.6) cost += d < 3 ? 9 - d : 1.2 * (4.6 - d); }
      next.push({ cost, at, way: to, bend, mid, from: q });
    }
    all = next.sort((a, b) => a.cost - b.cost).slice(0, most_);
  }
  const nodes: Hangs[] = []; for (let q: Way | null = all[0]!; q !== null && q.from !== null; q = q.from) nodes.unshift({ ...q.mid, way: q.way }); return { cost: all[0]!.cost, nodes };
}

/** So many hands a string is laid out for, that those that are there stay where they are as the next one joins; and how much smaller all of them are, where there are many. */
const FOR = [4, 7, 11, 15, 18, 22, 28, 36, 60], SMALLER = [1, 0.92, 0.84, 0.76, 0.68, 0.6, 0.53, 0.46] as const;
export type Laid = { /** So much smaller they are. */ readonly k: number; /** What that costs, and what of it where they hang costs, but for the last two. */ readonly cost: number; readonly room: number; /** The longest string of them, for how many it was laid out, and which way it began. */ readonly ids: string; readonly many: number; readonly way: number; /** On which side of them, as they go from the ship, their numbers have the most room: 1 to the right of that way. */ readonly side: 1 | -1; readonly at: ReadonlyMap<string, Hangs> };
/** `first`: the palm of the hand on the ship, half of it, and which way its arm goes. `had`: how they hung before. */
export function hang(links: readonly Link[], first: Spot & { readonly size: number; readonly way: number; readonly id: string }, room: Air, had: Laid | null): Laid {
  const ons = new Map<string, Link[]>(); for (const l of links) ons.set(l.on, [...(ons.get(l.on) ?? []), l]);
  const deep = (id: string): number => Math.max(0, ...(ons.get(id) ?? []).map((l) => 1 + deep(l.id)));
  /** The longest string from here on, and what else hangs on its hands. */
  const longest = (id: string): readonly Link[] => { const [l] = (ons.get(id) ?? []).toSorted((a, b) => deep(b.id) - deep(a.id)); return l === undefined ? [] : [l, ...longest(l.id)]; };
  const main = longest(first.id), many = FOR.find((n) => n > main.length) ?? main.length + 1; let best: { readonly k: number; readonly way: ReturnType<typeof string>; readonly cost: number } | null = null; const field = fieldOf(first.size, room);
  const wrist = { x: first.x + Math.cos(first.way) * FIRST * first.size, y: first.y + Math.sin(first.way) * FIRST * first.size };
  const last = main.at(-1)?.size ?? first.size, to = (k: number): readonly number[] => Array.from({ length: many }, (_, i) => k * (main[i]?.size ?? last)), was = main.map((l) => { const h = had?.at.get(l.id); return h === undefined ? undefined : { x: first.x + h.x, y: first.y + h.y }; });
  // One more joins at the end, and there is as much room as there was: those that hang there stay, but for the last two.
  const ids = main.map((l) => l.id).join(" "), stays = had !== null && had.ids !== "" && ids.startsWith(`${had.ids} `) && had.many === many && Math.abs(Math.sin((had.way - first.way) / 2)) < 0.1 ? main.length - 1 : 0;
  if (stays > 2) {
    const keep = main.slice(0, stays - 2).map((l) => { const q = had!.at.get(l.id)!; return { x: first.x + q.x, y: first.y + q.y, way: q.way }; }), way = string(wrist, first.way, to(had!.k), room, field, was, main.length - 1, TURNS, keep), now = keep.reduce((sum, q) => sum + field(q), 0);
    if (now < had!.room + 1.5) best = { k: had!.k, way, cost: had!.cost };
  }
  // As large as every other hand of hers; from ten on they may be the smaller, the more of them there are.
  const least = main.length <= 10 ? 0.9 : Math.max(0.5, 9 / main.length); if (best === null) for (const k of SMALLER.filter((k, i) => k >= least - 0.02 && (had === null || Math.abs(i - SMALLER.indexOf(had.k as 1)) < 2 || k === SMALLER.findLast((q) => q >= least - 0.02)))) { const way = string(wrist, first.way, to(k), room, field, was, main.length - 1), cost = way.cost + 0.9 * many * (1 - k); if (best === null || cost < best.cost - 0.5) best = { k, way, cost }; if (/* there is room enough: smaller ones are not even tried */ way.cost < 0.5 * many + 1.5) break; }
  const at = new Map<string, Hangs>(), k = best!.k, put = (row: readonly Link[], nodes: readonly Hangs[]): void => { row.forEach((l, i) => at.set(l.id, { x: nodes[i]!.x - first.x, y: nodes[i]!.y - first.y, way: nodes[i]!.way })); };
  put(main, best!.way.nodes);
  // What else holds one of them reaches it from its side.
  const others = (id: string, skip: string | undefined): void => {
    for (const l of ons.get(id) ?? []) {
      if (l.id === skip || at.has(l.id)) continue; const row = [l, ...longest(l.id)], its = at.get(id), size = k * (links.find((q) => q.id === id)?.size ?? first.size), way = its?.way ?? first.way, p = its === undefined ? wrist : { x: first.x + its.x + Math.cos(way) * HALF * size, y: first.y + its.y + Math.sin(way) * HALF * size };
      const near = { ...room, marks: [...room.marks, ...[...at.values()].map((q) => ({ x: first.x + q.x, y: first.y + q.y, r: 0.6 * size }))] }; put(row, string(p, way, row.map((q) => k * q.size), near, fieldOf(first.size, near), row.map((q) => { const h = had?.at.get(q.id); return h === undefined ? undefined : { x: first.x + h.x, y: first.y + h.y }; }), row.length - 1, 1.9).nodes);
    }
  };
  for (const id of [first.id, ...links.map((l) => l.id)]) others(id, undefined);
  for (const l of links) if (!at.has(l.id)) others(l.on, undefined);
  const beside = (side: number): number => [...at.values()].reduce((sum, q) => sum + costs({ x: first.x + q.x - side * Math.sin(q.way) * 2.2 * k * first.size, y: first.y + q.y + side * Math.cos(q.way) * 2.2 * k * first.size }, 0.8 * first.size, room), 0);
  return { k, at, cost: best!.cost, ids, many, way: first.way, room: main.slice(0, -2).reduce((sum, l) => { const q = at.get(l.id)!; return sum + field({ x: first.x + q.x, y: first.y + q.y }); }, 0), side: /* and there they stay while it is as good */ had !== null ? (beside(-had.side) < beside(had.side) - 2 ? ((-had.side) as 1 | -1) : had.side) : beside(-1) < beside(1) - 0.5 ? -1 : 1 };
}
/** How sharply one hand of a string turns against the next. */
export const bentBy = (a: Hangs, b: Hangs): number => apart(a.way, b.way);
