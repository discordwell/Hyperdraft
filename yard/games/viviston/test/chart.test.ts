import { describe, expect, test } from "vitest";
import { book } from "../content/index.ts";
import { daysForAll, drawChart, faults, journeys, PROMISES, SHAPE, ways } from "../rules/chart.ts";
import { loose } from "../rules/dice.ts";
import type { Chart, Stop } from "../rules/types.ts";

const charts = Array.from({ length: 150 }, (_, i) => ({ act: 1 + (i % 3), chart: drawChart(loose(i + 1), book, 1 + (i % 3)) }));
const soft = (g: string): boolean => book.groups[g]?.soft === true;
const pass = (s: Stop): boolean => s.kind !== "boss";
const count = (c: Chart, kind: string): number => c.stops.filter((s) => s.kind === kind).length;

/** The least days there are to see every stop and end at the boss, by trying every set of stops with every end. */
function exact(c: Chart): number {
  const mid = c.stops.slice(1, -1);
  const k = mid.length;
  const days = c.stops.map((a) => {
    const w = ways(c, a.id, pass);
    return c.stops.map((b) => w.get(b.id)?.days ?? 99);
  });
  const d = (a: number, b: number): number => (days[a] as number[])[b] as number;
  const best = new Int16Array((1 << k) * k).fill(999);
  for (let i = 0; i < k; i++) best[(1 << i) * k + i] = d(0, i + 1);
  for (let set = 1; set < 1 << k; set++) for (let i = 0; i < k; i++) {
    const now = best[set * k + i] as number;
    if (now === 999) continue;
    for (let j = 0; j < k; j++) if (!(set & (1 << j))) {
      const to = (set | (1 << j)) * k + j;
      if (now + d(i + 1, j + 1) < (best[to] as number)) best[to] = now + d(i + 1, j + 1);
    }
  }
  return Math.min(...mid.map((_, i) => (best[((1 << k) - 1) * k + i] as number) + d(i + 1, k + 1)));
}

describe("the chart", () => {
  test("keeps every promise about days, first stops, hard fights, kinds and havens", () => {
    for (const { chart } of charts) expect(faults(chart, soft)).toEqual([]);
  });

  test("holds the stops of an act, and the boss is farthest right", () => {
    for (const { act, chart } of charts) {
      expect(chart.stops).toHaveLength(18);
      expect([count(chart, "port"), count(chart, "quiet"), count(chart, "lifeboat"), count(chart, "graveyard"), count(chart, "boss"), count(chart, "gate")]).toEqual([2, 2, 1, 1, 1, 1]);
      expect([5, 6]).toContain(count(chart, "fight"));
      expect([2, 3]).toContain(count(chart, "hard"));
      expect([2, 3]).toContain(count(chart, "signal"));
      expect(Math.max(...chart.stops.map((s) => s.x))).toBe(chart.stops.at(-1)?.x);
      const groups = chart.stops.flatMap((s) => (s.group === null ? [] : [s.group]));
      expect(new Set(groups).size).toBe(groups.length);
      for (const s of chart.stops) expect(s.group === null ? null : book.groups[s.group]).toEqual(s.group === null ? null : expect.objectContaining({ act, rank: s.kind }));
    }
  });

  test("reaches every stop without passing the boss, and no two lanes cross", () => {
    for (const { chart } of charts) {
      expect(ways(chart, chart.stops[0]?.id as string, pass).size).toBe(chart.stops.length);
      const lanes = chart.stops.flatMap((a) => a.lanes.filter((l) => a.id < l.to).map((l) => [a, chart.stops.find((s) => s.id === l.to) as Stop] as const));
      const side = (a: Stop, b: Stop, p: Stop): number => Math.sign((b.x - a.x) * SHAPE * (p.y - a.y) - (b.y - a.y) * (p.x - a.x) * SHAPE);
      for (const [a, b] of lanes) for (const [c, d] of lanes) {
        if (a === c || a === d || b === c || b === d) continue;
        expect(side(a, b, c) !== side(a, b, d) && side(c, d, a) !== side(c, d, b)).toBe(false);
      }
    }
  });

  test("counts the days for seeing everything as the exact answer does, or one too many", () => {
    for (const { chart } of charts.slice(0, 6)) {
      const least = exact(chart);
      expect(daysForAll(chart) - least).toBeGreaterThanOrEqual(0);
      expect(daysForAll(chart) - least).toBeLessThanOrEqual(1);
      expect(least).toBeGreaterThanOrEqual(PROMISES.all[0] - 1);
    }
  });

  test("goes in one press over open water only, and names the stop that stands in the way", () => {
    for (const { chart } of charts.slice(0, 30)) {
      const [gate] = chart.stops as [Stop];
      for (const [id, j] of journeys(chart, gate.id, [gate.id])) {
        const next = gate.lanes.find((l) => l.to === id);
        if (next) expect(j.halts).toBeNull();
        else expect(j.halts).toBe(j.way[1]);
      }
    }
  });
});
