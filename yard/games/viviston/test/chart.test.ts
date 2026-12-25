import { describe, expect, test } from "vitest";
import { KINDS } from "../content/foes.ts";
import { book } from "../content/index.ts";
import { drawChart, faults, SHAPE, ways } from "../rules/chart.ts";
import { loose } from "../rules/dice.ts";
import type { Stop } from "../rules/types.ts";

const charts = Array.from({ length: 150 }, (_, i) => ({ act: 1 + (i % 3), chart: drawChart(loose(i + 1), book, 1 + (i % 3)) }));
const soft = (g: string): boolean => book.groups[g]?.soft === true;
const pass = (s: Stop): boolean => s.kind !== "boss";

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

  // Of 44 runs that came through the second act 26 had met one ordinary fight there: she could sail past whatever asks for a part (2026-12-24).
  test("in the second act every way to the boss has two fights, one of them with a ship that asks; there is one of each such ship, and a way past each", () => {
    const asking = Object.entries(KINDS).flatMap(([id, k]) => (k.asks !== undefined && k.act === 2 ? [id] : [])).sort();
    expect(asking).toEqual(["bouncer", "kettle"]);
    for (let seed = 1; seed <= 150; seed++) {
      const { stops } = drawChart(loose(seed), book, 2), end = stops.at(-1)!.id, fights = stops.filter((s) => s.kind === "fight"), asks = (s: Stop): string | undefined => (s.group === null ? undefined : book.groups[s.group]?.foes.find((f) => asking.includes(f)));
      const past = (no: (s: Stop) => boolean): readonly string[] | undefined => ways({ stops }, stops[0]!.id, (s) => pass(s) && !no(s)).get(end)?.way;
      for (const one of fights) expect(past((s) => s.kind === "fight" && s !== one), `chart ${seed}: only ${one.group}`).toBeUndefined();
      expect(past((s) => asks(s) !== undefined), `chart ${seed}`).toBeUndefined();
      expect(fights.flatMap((s) => asks(s) ?? []).sort(), `chart ${seed}`).toEqual(asking);
      const [a, b] = asking.map((id) => past((s) => asks(s) === id));
      expect(new Set([...a!, ...b!]).size, `chart ${seed}`).toBeGreaterThan(Math.max(a!.length, b!.length));
      expect([...a!.filter((x) => !b!.includes(x)), ...b!.filter((x) => !a!.includes(x))].length, `chart ${seed}`).toBeGreaterThan(1);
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
});
