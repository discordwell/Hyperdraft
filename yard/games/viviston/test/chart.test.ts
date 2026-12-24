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
    for (const { act, chart } of charts) expect(faults(chart, book.groups, act)).toEqual([]);
  });

  // Somebody new chose a person, a find and wares by words that no fight had shown them yet (2026-12-23).
  test("a run begins with a soft fight, whichever way she goes", () => {
    const begins = charts.filter((x) => x.act === 1).map(({ chart }) => (chart.stops[0]?.lanes ?? []).map((l) => chart.stops.find((s) => s.id === l.to)));
    expect(begins.length).toBeGreaterThan(20);
    for (const all of begins) for (const s of all) expect([s?.kind, soft(s?.group ?? "")]).toEqual(["fight", true]);
  });

  // A run ended in its second fight, on day 4 (2026-12-22).
  test("in the first act the three fights nearest the way in are soft, and those beside it", () => {
    for (const { chart } of charts.filter((x) => x.act === 1)) {
      const days = ways(chart, chart.stops[0]?.id as string, pass), far = (s: Stop): number => days.get(s.id)?.days ?? 99;
      const fights = chart.stops.filter((s) => s.kind === "fight").sort((a, b) => far(a) - far(b)), hard = fights.filter((s) => !soft(s.group ?? ""));
      expect(fights.filter((s) => soft(s.group ?? "")).length).toBeGreaterThanOrEqual(3);
      for (const s of hard) expect(fights.filter((x) => soft(x.group ?? "") && far(x) <= far(s)).length).toBeGreaterThanOrEqual(3);
    }
  });

  // Two of the first act's fights took a new captain's whole blood every second time, and she could meet them first (2026-12-23).
  test("a group that stands late is met after as many fights as it asks for, whichever way she goes", () => {
    const peaceful = (s: Stop): boolean => pass(s) && s.kind !== "fight" && s.kind !== "hard";
    let met = 0;
    for (let seed = 1; seed <= 600; seed++) {
      const { stops } = drawChart(loose(seed), book, 1), gate = stops[0]?.id as string, fights = stops.filter((s) => s.kind === "fight" || s.kind === "hard");
      for (const s of fights) {
        const late = book.groups[s.group ?? ""]?.late ?? 0;
        if (late > 0) met++;
        if (late > 0) expect(ways({ stops }, gate, peaceful).has(s.id), `chart ${seed}: no fight before ${s.group}`).toBe(false);
        if (late > 1) for (const one of fights) if (one !== s) expect(ways({ stops }, gate, (x) => x === one || peaceful(x)).has(s.id), `chart ${seed}: only ${one.group} before ${s.group}`).toBe(false);
      }
    }
    expect(met).toBeGreaterThan(0);
  });

  test("holds the stops of an act, and the boss is farthest right", () => {
    for (const { act, chart } of charts) {
      expect(chart.stops).toHaveLength(16);
      expect([count(chart, "hard"), count(chart, "signal"), count(chart, "quiet"), count(chart, "lifeboat"), count(chart, "graveyard"), count(chart, "boss"), count(chart, "gate")]).toEqual([2, 2, 2, 1, 1, 1, 1]);
      expect([[4, 2], [5, 1]]).toContainEqual([count(chart, "fight"), count(chart, "port")]);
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

  test("counts the days for seeing everything as the exact answer does, or up to two too many", () => {
    for (const { chart } of charts.slice(0, 6)) {
      const least = exact(chart);
      expect(daysForAll(chart) - least).toBeGreaterThanOrEqual(0);
      expect(daysForAll(chart) - least).toBeLessThanOrEqual(2);
      expect(least).toBeGreaterThanOrEqual(PROMISES.all[0] - 2);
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
