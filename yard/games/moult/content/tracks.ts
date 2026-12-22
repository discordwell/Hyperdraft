// The tracks through an act: the map she walks, made here and not by the harness, whose rows fan four ways and cannot be
// told not to. Walkers go up a page seven places wide, a place left, on or right at each step, never through each other's
// way, so a stop leads to the one or two nearest above it. Then the kinds are laid: one track with the hard fights on it,
// one with none, and both to be seen from the bottom.
//
// It is put on the run as the act's first day starts (`run.settle`, which the harness asks before it makes a map itself).
// A stop's `col` is its place across the page, 0 to 6, with gaps; its id is the row and the place ("3e").

import type { ActNo, CaseId, Game, Json, MapState, MapStop, Mechanic, RunState, Seed, StopKind } from "../../../packages/core/src/index.ts";
import { LAST_STOP, bossCase, rngKeys, rollBelow } from "../../../packages/core/src/index.ts";

/** Places across the page. */
export const PLACES = 7;
const WALKERS = 5;
const TRIES = 80;

/** How many of each kind an act has, and the rows they may stand on, counted from 0. */
const LAID: readonly { readonly kind: StopKind; readonly least: number; readonly most: number; readonly from: number; readonly to: number }[] = [
  { kind: "shop", least: 3, most: 4, from: 2, to: 11 },
  { kind: "chest", least: 2, most: 3, from: 5, to: 9 },
  { kind: "rest", least: 4, most: 6, from: 4, to: 11 },
  { kind: "event", least: 10, most: 12, from: 2, to: 12 },
];
/** The rows of the hard fights on the hard track: never the next row to one another. */
const HARD_ROWS: readonly (readonly [number, number])[] = [[4, 5], [7, 8], [10, 11]];
/** Kinds that never stand twice running on a track. */
const APART: ReadonlySet<StopKind> = new Set(["hard", "shop", "rest", "chest"]);

type Node = { readonly row: number; readonly place: number; readonly to: number[]; kind: StopKind };
type Roll = (below: number) => number;

const nodeAt = (rows: readonly (readonly Node[])[], row: number, place: number): Node | undefined => rows[row]?.find((n) => n.place === place);

/** The bare tracks: rows of stops and the places each leads to. */
function walk(rows: number, roll: Roll): Node[][] {
  const page: Node[][] = Array.from({ length: rows }, () => []);
  const stand = (row: number, place: number): Node => {
    const here = nodeAt(page, row, place);
    if (here !== undefined) return here;
    const made: Node = { row, place, to: [], kind: "fight" };
    page[row]!.push(made);
    return made;
  };
  // The first walkers start apart, so there are three ways in at least.
  const starts = [roll(2), 3, 5 + roll(2), roll(PLACES), roll(PLACES)].slice(0, WALKERS);
  for (const start of starts) {
    let at = stand(0, start);
    // A walker leans one way for a while, so a track bends and does not shake.
    let lean = roll(3) - 1;
    for (let row = 0; row + 1 < rows; row++) {
      if (roll(3) === 0) lean = roll(3) - 1;
      const may = [-1, 0, 1].map((d) => at.place + d).filter((p) => {
        if (p < 0 || p >= PLACES) return false;
        if (at.to.includes(p)) return true;
        if (at.to.length >= 2) return false;
        // Nobody else's way may be crossed: a stop to the left leads no further right than this, and the other way about.
        return page[row]!.every((o) => o === at || o.to.every((q) => (o.place < at.place ? q <= p : q >= p)));
      });
      const want = at.place + lean;
      const next = may.length === 0 ? at.to[0]! : may.includes(want) && roll(4) !== 0 ? want : may[roll(may.length)]!;
      if (!at.to.includes(next)) at.to.push(next);
      at = stand(row + 1, next);
    }
  }
  for (const row of page) {
    row.sort((a, b) => a.place - b.place);
    for (const n of row) n.to.sort((a, b) => a - b);
  }
  return page;
}

/** The kinds, laid on the bare tracks. */
function lay(page: Node[][], hard: boolean, roll: Roll): void {
  const rows = page.length;
  const above = (n: Node): Node[] => n.to.flatMap((p) => nodeAt(page, n.row + 1, p) ?? []);
  const below = (n: Node): Node[] => (page[n.row - 1] ?? []).filter((o) => o.to.includes(n.place));
  const free = (n: Node): boolean => n.kind === "fight" && n.row > 1 && n.row < rows - 1;
  const besides = (n: Node): Node[] => below(n).flatMap(above).filter((o) => o !== n);
  const fits = (n: Node, kind: StopKind): boolean => {
    const near = [...above(n), ...below(n)];
    if (APART.has(kind) && near.some((o) => o.kind === kind)) return false;
    // Two of the same to choose between is no choice, and three events running is a walk.
    if (besides(n).some((o) => o.kind === kind)) return false;
    return kind !== "event" || !near.some((o) => o.kind === "event" && [...above(o), ...below(o)].some((x) => x !== n && x.kind === "event"));
  };
  for (const n of page[rows - 1]!) n.kind = "rest";
  // The next to last row is kept clear of rests by the spacing of the last one.
  if (hard) {
    let at = page[0]![roll(page[0]!.length)]!;
    const track = [at];
    while (at.row + 1 < rows) track.push((at = above(at)[roll(above(at).length)]!));
    for (const [a, b] of HARD_ROWS) {
      const n = track[a + roll(b - a + 1)]!;
      if (free(n) && fits(n, "hard")) n.kind = "hard";
    }
  }
  for (const { kind, least, most, from, to } of LAID) {
    let left = least + roll(most - least + 1);
    const open = page.slice(from, to + 1).flat().filter(free);
    while (left > 0 && open.length > 0) {
      const n = open.splice(roll(open.length), 1)[0]!;
      if (!fits(n, kind)) continue;
      n.kind = kind;
      left--;
    }
  }
}

/** The fewest and the most stops of a kind on any track from the bottom to the top. */
function span(page: readonly (readonly Node[])[], kind: StopKind): { readonly least: number; readonly most: number } {
  let now = new Map<number, readonly [number, number]>();
  for (let row = page.length - 1; row >= 0; row--) {
    const next = now;
    now = new Map(page[row]!.map((n) => {
      const on = n.to.map((p) => next.get(p) ?? ([0, 0] as const));
      const own = n.kind === kind ? 1 : 0;
      return [n.place, [own + (on.length === 0 ? 0 : Math.min(...on.map((x) => x[0]))), own + (on.length === 0 ? 0 : Math.max(...on.map((x) => x[1])))] as const];
    }));
  }
  const all = [...now.values()];
  return { least: Math.min(...all.map((x) => x[0])), most: Math.max(...all.map((x) => x[1])) };
}

/** What is wrong with a page, as a number: 0 is a page to walk. */
function faults(page: readonly (readonly Node[])[], hard: boolean): number {
  let n = 0;
  const off = (x: number, least: number, most: number): number => Math.max(0, least - x, x - most);
  for (const row of page) n += off(row.length, 3, 5);
  const forks = page.flat().filter((x) => x.to.length > 1).length;
  n += off(forks, 12, 99);
  if (hard) {
    const h = span(page, "hard");
    n += 4 * (off(h.most, 3, 3) + h.least);
  }
  const f = span(page, "fight");
  n += off(f.least, 4, 9) + off(f.most, 4, 9);
  const s = span(page, "shop");
  n += 2 * off(s.most, 2, 3);
  // The rest before the boss is one of these.
  const r = span(page, "rest");
  n += off(r.least, 1, 9) + off(r.most, 3, 4);
  const e = span(page, "event");
  n += off(e.least, 1, 9) + off(e.most, 3, 5);
  return n;
}

/** The two easy fights an act opens on, one a row. */
export type Openers = Partial<Record<ActNo, readonly [CaseId, CaseId]>>;

export function tracks(game: Game, seed: Seed, act: ActNo, openers: Openers): MapState {
  const rules = game.content.map!;
  const hard = Object.values(game.content.cases).some((c) => c.act === act && c.tier === "elite");
  let best: { readonly page: Node[][]; readonly wrong: number } | null = null;
  for (let t = 0; t < TRIES && best?.wrong !== 0; t++) {
    let n = 0;
    const roll: Roll = (below) => rollBelow(seed, rngKeys.map(act, t), n++, below);
    const page = walk(rules.rows, roll);
    lay(page, hard, roll);
    const wrong = faults(page, hard);
    if (best === null || wrong < best.wrong) best = { page, wrong };
  }
  const page = best!.page;
  const opens = openers[act];
  const first = opens === undefined ? 0 : rollBelow(seed, rngKeys.map(act, TRIES), 0, 2);
  const id = (row: number, place: number): MapStop["id"] => `${row + 1}${String.fromCharCode(97 + place)}`;
  const last = id(rules.rows, 0);
  const stops = page.flat().map((n): MapStop => ({
    id: id(n.row, n.place), row: n.row, col: n.place, kind: n.kind,
    case: opens !== undefined && n.row < 2 ? opens[(n.row + first) % 2]! : null,
    to: n.row === rules.rows - 1 ? [last] : n.to.map((p) => id(n.row + 1, p)),
  }));
  return { act, stops: [...stops, { id: last, row: rules.rows, col: 0, kind: LAST_STOP, case: null, to: [] }], at: null, taken: [], passed: [] };
}

/** The game's rule, with the act's tracks laid as the act starts, and its boss named at the top of them from the first step. */
export function withTracks<S extends Json, R extends Json>(rule: Mechanic<S, R>, openers: Openers): Mechanic<S, R> {
  const run = rule.run;
  const hub = rule.hub;
  if (run === undefined || hub === undefined) throw new Error("the game's rule keeps nothing through a run, or does nothing between fights");
  return {
    ...rule,
    hub: { ...hub, stands: (game, on, r, stop) => (stop.kind === LAST_STOP ? { name: game.content.cases[bossCase(game, on)]!.name, says: "" } : (hub.stands?.(game, on, r, stop) ?? null)) },
    run: {
      ...run,
      settle: (sim, r, after) => {
        const on: RunState = sim.state.run;
        if (after === "day" && on.map?.act !== on.act) on.map = tracks(sim.game, on.seed, on.act, openers);
        return run.settle?.(sim, r, after) ?? r;
      },
    },
  };
}
