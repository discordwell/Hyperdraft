// The chart of an act: eleven rows of stops, two to four abreast, then the boss. All of it is in sight from the first
// step, so what it promises holds on every path the player can plot, whichever way they go.
//
// The paths are drawn first and never cross. Then what every path must meet is laid right across them, and the other
// stops are changed one at a time until no promise is broken; a chart that will not come right is drawn again.

import { type Die, pick, weigh } from "./dice.ts";
import type { Chart, Stop, StopKind } from "./types.ts";

/** Stops before the boss on every path. */
export const ROWS = 11;
export const BOSS = "boss";
const FIND = 5;
const LAST = ROWS - 1;

/** What any path to the boss meets: which kinds of stop, how many at least and at most. */
export const ON_ANY_PATH: readonly { readonly kinds: readonly StopKind[]; readonly least: number; readonly most: number }[] = [
  { kinds: ["fight", "hard"], least: 4, most: 6 },
  { kinds: ["hard"], least: 0, most: 3 },
  { kinds: ["shop"], least: 1, most: 2 },
  { kinds: ["dock"], least: 2, most: 2 },
  { kinds: ["unknown"], least: 1, most: 3 },
  { kinds: ["find"], least: 1, most: 1 },
];
/** Some path meets no hard fight, and some path meets this many. */
export const HARD_FOR_THE_BOLD = 2;
/** The first row a hard fight and a shop may stand in: a deck and a purse have to come first. */
export const FIRST = { hard: 3, shop: 2, dock: 3 } as const;

type Laid = Exclude<StopKind, "boss">;
/** For each kind of stop, 1 beside every promise that counts it. */
const COUNTED = Object.fromEntries((["fight", "hard", "shop", "dock", "unknown", "find"] as const).map((kind) => [kind, ON_ANY_PATH.map((p) => (p.kinds.includes(kind) ? 1 : 0))])) as unknown as Readonly<Record<Laid, readonly number[]>>;
/** Kinds that never follow themselves. */
const ONCE: readonly Laid[] = ["hard", "shop", "dock"];

type Node = { readonly row: number; readonly col: number; readonly next: Node[]; readonly from: Node[]; kind: Laid; fixed: boolean; least: number[]; most: number[] };

export function drawChart(d: Die): Chart {
  for (;;) {
    const nodes = drawPaths(d);
    if (layAcross(d, nodes, "dock", FIRST.dock, LAST - 2) && layAcross(d, nodes, "shop", FIRST.shop, LAST - 1) && layAcross(d, nodes, "unknown", 1, LAST - 1) && layRest(d, nodes)) return finish(nodes);
  }
}

/** The stops of each row and the paths between them: neighbours only, so none cross, none is cut off and none is dead. */
function drawPaths(d: Die): Node[] {
  const rows: Node[][] = [];
  for (let row = 0; row < ROWS; row++) {
    const before = rows.at(-1)?.length ?? 3;
    // A row is at most one stop wider or narrower than the one before, so that few paths end in the same place.
    const wide = pick(d, (row === 0 || row === LAST ? [2, 3, 3] : [2, 3, 3, 4, 4]).filter((w) => Math.abs(w - before) <= 1));
    const kind: Laid = row === FIND ? "find" : row === LAST ? "dock" : "fight";
    rows.push(Array.from({ length: wide }, (_, col) => ({ row, col, next: [], from: [], kind, fixed: row === 0 || row === FIND || row === LAST, least: [], most: [] })));
  }
  for (let row = 0; row < LAST; row++) {
    const [here, there] = [rows[row] as Node[], rows[row + 1] as Node[]];
    for (let i = 0, j = 0; ; ) {
      const [a, b] = [here[i] as Node, there[j] as Node];
      a.next.push(b);
      b.from.push(a);
      const [left, right] = [here.length - 1 - i, there.length - 1 - j];
      if (left === 0 && right === 0) break;
      // Side by side keeps two ways apart; one step alone forks a way or joins two.
      const step = left === 0 ? "fork" : right === 0 ? "join" : weigh(d, { apart: 50, fork: 30, join: 20 });
      if (step !== "join") j++;
      if (step !== "fork") i++;
    }
  }
  return rows.flat();
}

/**
 * Lays one kind right across the chart, so that every path meets it exactly once: a whole row at first, then parts of
 * it moved a row on wherever the ways beyond them let that be, until no fork leads to that kind both ways and the ways
 * differ in when they meet it. False when it cannot be laid here.
 */
function layAcross(d: Die, nodes: readonly Node[], kind: Laid, first: number, last: number): boolean {
  const free = (n: Node): boolean => !n.fixed && n.row >= first && n.row <= last;
  const rows = [...new Set(nodes.map((n) => n.row))].map((r) => nodes.filter((n) => n.row === r)).filter((row) => row.every(free));
  if (rows.length === 0) return false;
  let line = new Set(pick(d, rows));
  for (let tries = 0; tries < 12; tries++) {
    const forks = nodes.filter((n) => n.next.length > 1 && n.next.every((y) => line.has(y)));
    if (forks.length === 0 && new Set([...line].map((n) => n.row)).size > 1) {
      for (const n of line) [n.kind, n.fixed] = [kind, true];
      return true;
    }
    let moved = new Set([pick(d, forks.length > 0 ? pick(d, forks).next : [...line])]);
    // Whatever leads where these lead has to move with them, or a path would miss the line or meet it twice.
    for (let size = 0; size !== moved.size; ) {
      size = moved.size;
      moved = new Set([...moved, ...[...moved].flatMap((n) => n.next).flatMap((n) => n.from)]);
    }
    const on = [...moved].flatMap((n) => n.next);
    if ([...moved].every((n) => line.has(n)) && on.every(free)) line = new Set([...[...line].filter((n) => !moved.has(n)), ...on]);
  }
  return false;
}

/** Lays the other stops until every promise holds; false when these paths will not take them. */
function layRest(d: Die, nodes: readonly Node[]): boolean {
  const free = nodes.filter((n) => !n.fixed);
  let broken = faults(nodes);
  for (let tries = 0; broken > 0 && tries < 300; tries++) {
    const n = pick(d, free);
    const was = n.kind;
    n.kind = weigh(d, { fight: 50, hard: n.row < FIRST.hard ? 0 : 40, shop: n.row < FIRST.shop ? 0 : 8, unknown: 20 });
    const now = n.kind === was ? broken : faults(nodes);
    // A change that breaks one more is kept now and then, to get out of a corner.
    if (now <= broken || (now === broken + 1 && d() < 0.04)) broken = now;
    else n.kind = was;
  }
  return broken === 0;
}

/** How many promises a chart breaks, counted over every path at once. */
function faults(nodes: readonly Node[]): number {
  let broken = 0;
  for (const n of nodes) {
    // The least and the most that a path to here has met.
    const own = COUNTED[n.kind];
    for (let k = 0; k < own.length; k++) {
      let least = n.from.length === 0 ? 0 : ROWS;
      let most = 0;
      for (const f of n.from) {
        if ((f.least[k] as number) < least) least = f.least[k] as number;
        if ((f.most[k] as number) > most) most = f.most[k] as number;
      }
      n.least[k] = least + (own[k] as number);
      n.most[k] = most + (own[k] as number);
    }
    for (const f of n.from) {
      if (f.kind !== n.kind) continue;
      if (ONCE.includes(n.kind)) broken++;
      // No kind three in a row, on any path.
      else if (f.from.some((g) => g.kind === n.kind)) broken++;
    }
    const [on] = n.next;
    if (!on || on.row === FIND || on.row === LAST) continue;
    // A hard fight is never the only way on, and a fork is always a choice between two kinds.
    if (n.next.every((y) => y.kind === on.kind) && (on.kind === "hard" || n.next.length > 1)) broken++;
  }
  const ends = nodes.filter((n) => n.row === LAST);
  ON_ANY_PATH.forEach((promise, k) => {
    const least = Math.min(...ends.map((e) => e.least[k] as number));
    const most = Math.max(...ends.map((e) => e.most[k] as number));
    broken += Math.max(0, promise.least - least) + Math.max(0, most - promise.most);
    if (promise.kinds[0] === "hard") broken += least + Math.max(0, HARD_FOR_THE_BOLD - most);
  });
  return broken;
}

function finish(nodes: readonly Node[]): Chart {
  const id = (n: Node): string => `${n.row}-${n.col}`;
  const stops: Stop[] = nodes.map((n) => ({ id: id(n), row: n.row, col: n.col, kind: n.kind, next: n.next.length > 0 ? n.next.map(id) : [BOSS] }));
  return { stops: [...stops, { id: BOSS, row: ROWS, col: 0, kind: "boss", next: [] }] };
}

/** The stops a ship may sail to from where it is: the first row when it has made none. */
export function ahead(chart: Chart, path: readonly string[]): readonly Stop[] {
  const at = path.at(-1);
  if (at === undefined) return chart.stops.filter((s) => s.row === 0);
  const next = stopOf(chart, at).next;
  return chart.stops.filter((s) => next.includes(s.id));
}

export function stopOf(chart: Chart, id: string): Stop {
  const s = chart.stops.find((x) => x.id === id);
  if (!s) throw new Error(`no stop "${id}" on this chart`);
  return s;
}
