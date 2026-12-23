// What a player can count on when plotting a way across any chart. The paths are walked one by one here, apart from the
// way the maker counts them.

import { expect, test } from "vitest";
import { book } from "../content/index.ts";
import { MAP } from "../content/numbers.ts";
import { loose } from "../../../packages/run/src/dice.ts";
import type { Chart } from "../../../packages/run/src/types.ts";
import type { Stop, StopKind } from "../content/types.ts";

const ROWS = MAP.rows;

function pathsOf(chart: Chart): Stop[][] {
  const by = new Map(chart.stops.map((s) => [s.id, s]));
  const from = (s: Stop): Stop[][] => (s.next.length === 0 ? [[s]] : s.next.flatMap((id) => from(by.get(id) as Stop).map((rest) => [s, ...rest])));
  return chart.stops.filter((s) => s.row === 0).flatMap(from);
}

/** Every promise a chart breaks, in words. */
function broken(chart: Chart): string[] {
  const out = new Set<string>();
  const no = (bad: boolean, what: string): void => void (bad && out.add(what));
  const paths = pathsOf(chart);
  const rows = Array.from({ length: ROWS }, (_, r) => chart.stops.filter((s) => s.row === r));

  no(rows.some((row) => row.length < 2 || row.length > 4), "a row is two to four abreast");
  no(new Set(paths.flat().map((s) => s.id)).size !== chart.stops.length, "every stop can be reached");
  no(paths.some((p) => p.length !== ROWS + 1 || p.at(-1)?.id !== "boss"), "every path is eleven stops and then the boss");
  no(paths.some((p) => p[0]?.kind !== "fight"), "the first stop is a fight");
  no(paths.some((p) => p[ROWS - 1]?.kind !== "rest"), "a rest stands before the boss");

  const count = (p: readonly Stop[], ...kinds: StopKind[]): number => p.filter((s) => kinds.includes(s.kind)).length;
  for (const p of paths) {
    const says = (what: string, n: number, least: number, most: number): void => no(n < least || n > most, `${least} to ${most} ${what} on any path`);
    says("fights", count(p, "fight", "hard"), 4, 6);
    says("hard fights", count(p, "hard"), 0, 3);
    says("shops", count(p, "shop"), 1, 2);
    says("rests", count(p, "rest"), 2, 2);
    says("unknowns", count(p, "unknown"), 1, 3);
    says("finds", count(p, "find"), 1, 1);
    no(p.some((s, i) => i >= 2 && p[i - 1]?.kind === s.kind && p[i - 2]?.kind === s.kind), "no kind three in a row");
    no(p.findIndex((s) => s.kind === "hard") in { 0: 1, 1: 1, 2: 1 }, "no hard fight among the first three stops");
  }
  no(!paths.some((p) => count(p, "hard") === 0), "a way round every hard fight");
  no(!paths.some((p) => count(p, "hard") >= 2), "a way through two hard fights");

  const by = new Map(chart.stops.map((s) => [s.id, s]));
  for (const s of chart.stops) {
    const next = s.next.map((id) => by.get(id) as Stop);
    no(next.length > 0 && next.every((x) => x.kind === "hard"), "a hard fight is never the only way on");
    const chosen = next.length > 1 && next.some((x) => x.kind !== "find" && x.row !== ROWS - 1);
    no(chosen && new Set(next.map((x) => x.kind)).size === 1, "a fork leads to two kinds");
  }
  for (const row of rows) for (const a of row) for (const b of row) {
    if (a.col < b.col) no(a.next.some((x) => b.next.some((y) => (by.get(x) as Stop).col > (by.get(y) as Stop).col)), "no two paths cross");
  }
  return [...out];
}

test("every chart keeps every promise, on every path", () => {
  const faults: string[] = [];
  let forks = 0;
  let paths = 0;
  const seen = new Set<string>();
  for (let seed = 1; seed <= 2000; seed++) {
    const chart = book.map.draw(loose(seed), 1);
    faults.push(...broken(chart).map((what) => `seed ${seed}: ${what}`));
    seen.add(JSON.stringify(chart.stops.map((s) => [s.kind, s.next])));
    for (const p of pathsOf(chart)) {
      paths++;
      forks += p.filter((s) => s.next.length > 1).length;
    }
  }
  expect(faults).toEqual([]);
  expect(seen.size).toBe(2000);
  // Sailing is choosing: a path meets about four forks after the choice of where to start.
  expect(forks / paths).toBeGreaterThan(3.5);
});
