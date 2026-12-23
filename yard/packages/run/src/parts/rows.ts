// A map of rows: so many rows of stops, a few abreast, then the boss. All of it is in sight from the first step, so what
// it promises holds on every path the player can plot, whichever way they go. Every number is the game's (`Rows`).
//
// The paths are drawn first and never cross. Then what every path must meet is laid right across them, the other stops are
// dealt by their weights, and changed one at a time until no promise is broken; a chart that will not come right is drawn
// again.

import type { MapOf } from "../book.ts";
import { type Die, pick, weigh } from "../dice.ts";
import type { Chart, Game, Stop, StopKind } from "../types.ts";

export const BOSS = "boss";

export type Rows<K extends string = string> = {
  /** Stops before the boss on every path. */
  readonly rows: number;
  /** How wide a row may be, each number as likely as it is often here: the first and the last row, and the others. A row is at most one stop wider or narrower than the one before. */
  readonly ends: readonly number[];
  readonly wide: readonly number[];
  /** How a row goes on into the next: side by side, a fork, two ways into one. Absent, each is as likely. */
  readonly ways?: { readonly apart: number; readonly fork: number; readonly join: number };
  /** Rows that hold one kind from side to side, by their number from 0. */
  readonly whole: Readonly<Record<number, K>>;
  /** Kinds laid right across, somewhere in these rows, so that every path meets each once there and the paths differ in when. */
  readonly across?: readonly { readonly kind: K; readonly from: number; readonly to: number }[];
  /** What the other stops are, how likely against each other and from which row on. */
  readonly others: Readonly<Partial<Record<K, { readonly weight: number; readonly from?: number }>>>;
  /** What the other stops are wherever no promise and no rule below asks for something else: `others` then only says what is put in its place. */
  readonly mostly?: K;
  readonly promises?: readonly Promised<K>[];
  /** How many of one kind may follow each other on a path, and the kinds that never follow themselves. */
  readonly running?: number;
  readonly once?: readonly K[];
  /** Kinds that are never the only way on. */
  readonly beside?: readonly K[];
  /** A fork leads to two kinds of stop at least, but where a whole row is of one. */
  readonly forks?: "differ";
};

/** What any path to the boss meets of some kinds, counted together. */
export type Promised<K extends string = string> = {
  readonly kinds: readonly K[];
  readonly least: number;
  readonly most: number;
  /** And there is a path that meets no more than the first number of them, and one that meets the second or more. */
  readonly some?: readonly [number, number];
};

type Node = { readonly row: number; readonly col: number; readonly next: Node[]; readonly from: Node[]; kind: string; fixed: boolean; least: number[]; most: number[]; run: number };

/** Charts drawn before it gives up. Promises that can be kept are kept within a few. */
const DRAWN = 3000;

export function rows<G extends Game = {}>(of: Rows<Exclude<StopKind<G>, "boss">>): MapOf<G> {
  type K = Exclude<StopKind<G>, "boss">;
  const last = of.rows - 1;
  const others = Object.entries(of.others) as [K, { readonly weight: number; readonly from?: number }][];
  const whole = (row: number): boolean => of.whole[row] !== undefined;
  const may = (row: number) => others.filter(([, { weight, from = 0 }]) => weight > 0 && from <= row);
  const bare = Array.from({ length: of.rows }, (_, row) => row).find((row) => !whole(row) && of.mostly === undefined && may(row).length === 0);
  if (bare !== undefined) throw new Error(`the map's row ${bare} is not in \`whole\`, and nothing in \`others\` may stand there`);
  const promises = of.promises ?? [];
  const once: readonly string[] = of.once ?? [];
  const beside: readonly string[] = of.beside ?? [];
  const kinds = [...new Set([...Object.values<K>(of.whole), ...(of.across ?? []).map((a) => a.kind), ...others.map(([k]) => k), ...(of.mostly === undefined ? [] : [of.mostly])])];
  /** For each kind of stop, 1 beside every promise that counts it. */
  const counted = Object.fromEntries(kinds.map((kind) => [kind, promises.map((p) => (p.kinds.includes(kind) ? 1 : 0))]));

  /** The stops of each row and the paths between them: neighbours only, so none cross, none is cut off and none is dead. Null when a row finds no width near enough to the one before. */
  function drawPaths(d: Die): Node[] | null {
    const all: Node[][] = [];
    for (let row = 0; row < of.rows; row++) {
      const before = all.at(-1)?.length;
      const wide = row === 0 || row === last ? of.ends : of.wide;
      const near = wide.filter((w) => before === undefined || Math.abs(w - before) <= 1);
      if (near.length === 0) return null;
      const n = pick(d, near);
      all.push(Array.from({ length: n }, (_, col) => ({ row, col, next: [], from: [], kind: of.whole[row] ?? of.mostly ?? "", fixed: whole(row), least: [], most: [], run: 1 })));
    }
    for (let row = 0; row < last; row++) {
      const [here, there] = [all[row] as Node[], all[row + 1] as Node[]];
      for (let i = 0, j = 0; ; ) {
        const [a, b] = [here[i] as Node, there[j] as Node];
        a.next.push(b);
        b.from.push(a);
        const [left, right] = [here.length - 1 - i, there.length - 1 - j];
        if (left === 0 && right === 0) break;
        // Side by side keeps two ways apart; one step alone forks a way or joins two.
        const step = left === 0 ? "fork" : right === 0 ? "join" : weigh(d, of.ways ?? { apart: 1, fork: 1, join: 1 });
        if (step !== "join") j++;
        if (step !== "fork") i++;
      }
    }
    return all.flat();
  }

  /**
   * Lays one kind right across the chart, so that every path meets it exactly once: a whole row at first, then parts of
   * it moved a row on wherever the ways beyond them let that be, until no fork leads to that kind both ways and the ways
   * differ in when they meet it. False when it cannot be laid here.
   */
  function layAcross(d: Die, nodes: readonly Node[], { kind, from, to }: { readonly kind: K; readonly from: number; readonly to: number }): boolean {
    const free = (n: Node): boolean => !n.fixed && n.row >= from && n.row <= to;
    const lines = [...new Set(nodes.map((n) => n.row))].map((r) => nodes.filter((n) => n.row === r)).filter((row) => row.every(free));
    if (lines.length === 0) return false;
    let line = new Set(pick(d, lines));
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

  const deal = (d: Die, { row }: Node): string => {
    const kinds = may(row).map(([kind, { weight }]) => [kind, weight] as const);
    return kinds.length > 0 ? weigh(d, Object.fromEntries(kinds)) : (of.mostly ?? "");
  };

  /** Lays the other stops until every promise holds; the promises still broken when these paths will not take them. */
  function layOthers(d: Die, nodes: readonly Node[]): number {
    const free = nodes.filter((n) => !n.fixed);
    if (of.mostly === undefined) for (const n of free) n.kind = deal(d, n);
    let broken = faults(nodes);
    for (let tries = 0; broken > 0 && free.length > 0 && tries < 300; tries++) {
      const n = pick(d, free);
      const was = n.kind;
      n.kind = deal(d, n);
      const now = n.kind === was ? broken : faults(nodes);
      // A change that breaks one more is kept now and then, to get out of a corner.
      if (now <= broken || (now === broken + 1 && d() < 0.04)) broken = now;
      else n.kind = was;
    }
    return broken;
  }

  /** How many promises a chart breaks, counted over every path at once. */
  function faults(nodes: readonly Node[]): number {
    let broken = 0;
    for (const n of nodes) {
      // The least and the most that a path to here has met.
      const own = counted[n.kind] as readonly number[];
      for (let k = 0; k < own.length; k++) {
        let least = n.from.length === 0 ? 0 : of.rows;
        let most = 0;
        for (const f of n.from) {
          if ((f.least[k] as number) < least) least = f.least[k] as number;
          if ((f.most[k] as number) > most) most = f.most[k] as number;
        }
        n.least[k] = least + (own[k] as number);
        n.most[k] = most + (own[k] as number);
      }
      n.run = 1;
      const running = once.includes(n.kind) ? 1 : (of.running ?? of.rows);
      for (const f of n.from) {
        if (f.kind !== n.kind) continue;
        if (f.run >= running) broken++;
        n.run = Math.max(n.run, f.run + 1);
      }
      const [on] = n.next;
      if (!on || whole(on.row)) continue;
      if (n.next.every((y) => y.kind === on.kind) && (beside.includes(on.kind) || (of.forks === "differ" && n.next.length > 1))) broken++;
    }
    const ends = nodes.filter((n) => n.row === last);
    promises.forEach((promise, k) => {
      const least = Math.min(...ends.map((e) => e.least[k] as number));
      const most = Math.max(...ends.map((e) => e.most[k] as number));
      broken += Math.max(0, promise.least - least) + Math.max(0, most - promise.most);
      if (promise.some) broken += Math.max(0, least - promise.some[0]) + Math.max(0, promise.some[1] - most);
    });
    return broken;
  }

  return {
    kinds,
    draw(d) {
      let far = "no width in `ends` or `wide` is at most one from the row before it";
      for (let drawn = 0; drawn < DRAWN; drawn++) {
        const nodes = drawPaths(d);
        if (!nodes) continue;
        if (!(of.across ?? []).every((a) => layAcross(d, nodes, a))) far = "what `across` lays finds no two rows to stand in";
        else if (layOthers(d, nodes) === 0) return finish(nodes);
        else far = "ask for less in `promises`, `running`, `once`, `beside` or `forks`, or let more kinds stand in `others`";
      }
      throw new Error(`none of ${DRAWN} charts keeps what the map's rows promise: ${far}`);
    },
    ahead: ({ chart, path }) => ahead(chart, path),
  };

  function finish(nodes: readonly Node[]): Chart<StopKind<G>> {
    const id = (n: Node): string => `${n.row}-${n.col}`;
    const stops = nodes.map((n) => ({ id: id(n), row: n.row, col: n.col, kind: n.kind as StopKind<G>, next: n.next.length > 0 ? n.next.map(id) : [BOSS] }));
    return { stops: [...stops, { id: BOSS, row: of.rows, col: 0, kind: "boss", next: [] }] };
  }
}

/** The stops that the one just made leads to: the first row when none was made. */
export function ahead<K extends string>(chart: Chart<K>, path: readonly string[]): readonly Stop<K>[] {
  const at = path.at(-1);
  if (at === undefined) return chart.stops.filter((s) => s.row === 0);
  const next = stopOf(chart, at).next;
  return chart.stops.filter((s) => next.includes(s.id));
}

export function stopOf<K extends string>(chart: Chart<K>, id: string): Stop<K> {
  const s = chart.stops.find((x) => x.id === id);
  if (!s) throw new Error(`no stop "${id}" on this chart`);
  return s;
}
