// Where the act's chart puts its stops and its ways (sheet/layout.ts), on real maps of all three acts: everything on the
// sheet, no two ways over each other, no two stops' presses in each other's way, and nothing moved by what may change on
// the way. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/sheet-layout.test.tsx --maxWorkers 2

import { describe, expect, it } from "vitest";
import type { MapView } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, makeMap, mapView, newRun, seed } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { jumpRow } from "../../mechanics/road/chart.ts";
import type { Laid, Pt } from "../sheet/layout.ts";
import { chartKey, layOut, ownWays, plotted, standing, takenOf, way, waysTo } from "../sheet/layout.ts";
import { boardBox, pressBox, titleOf } from "../sheet/press.ts";
import { bossName } from "../chart.tsx";

type Run = ReturnType<typeof newRun>["run"];
const ACTS = [1, 2, 3] as const;
const SEEDS = 300;
/** The sheet at each window it is drawn for: a wide desk, a very wide one, a small one, two phones. */
const SHEETS = [
  { name: "1728 by 934", w: 1696, h: 716, phone: false },
  { name: "2560 by 1440", w: 2512, h: 1117, phone: false },
  { name: "1024 by 768", w: 992, h: 550, phone: false },
  { name: "844 by 390", w: 844, h: 342, phone: true },
  { name: "712 by 300", w: 712, h: 252, phone: true },
] as const;

const runOf = (n: number, act: 1 | 2 | 3): Run => {
  const { run } = newRun(game, { seed: seed(n), difficulty: "regular" });
  return { ...run, act, map: makeMap(game, { ...run, act }, act) };
};
const mapOf = (run: Run): MapView => mapView(game, run)!;

/** Whether two ways out of one row go over each other: one above the other on one side of a place and below it past it. */
function cross(a: readonly Pt[], b: readonly Pt[]): boolean {
  const x0 = Math.min(a[0]![0], b[0]![0]) - 1;
  const x1 = Math.max(a.at(-1)![0], b.at(-1)![0]) + 1;
  let i = 1;
  let j = 1;
  const y = (pts: readonly Pt[], k: number, x: number): number => {
    const [p, q] = [pts[k - 1]!, pts[k]!];
    return p[1] + ((q[1] - p[1]) * (x - p[0])) / (q[0] - p[0] || 1);
  };
  let over = false;
  let under = false;
  for (let x = x0; x > x1; x -= (x0 - x1) / 60) {
    while (i < a.length - 1 && a[i]![0] > x) i++;
    while (j < b.length - 1 && b[j]![0] > x) j++;
    const dy = y(a, i, x) - y(b, j, x);
    over ||= dy > 2;
    under ||= dy < -2;
  }
  return over && under;
}

describe("the chart laid out, on every map of 300 seeds an act", () => {
  for (const s of SHEETS)
    it(`${s.name}: no two ways cross, every stop stands on the sheet, and each can be pressed apart from the rest`, () => {
      const wrong: string[] = [];
      const charts = new Set<string>();
      for (const act of ACTS)
        for (let n = 1; n <= SEEDS; n++) {
          const map = mapOf(runOf(n, act));
          charts.add(chartKey(map, act, ownWays(map)));
          const laid: Laid = layOut(map, act, s, s.phone);
          const at = `act ${act}, seed ${n}`;
          const row = new Map(map.stops.map((x) => [x.id, x.row]));
          const ways = map.paths.map(([a, b]) => ({ a, b, row: row.get(a), pts: way(laid.at[a]!, laid.at[b]!, laid.u) }));
          for (const [i, p] of ways.entries()) for (const q of ways.slice(i + 1)) if (p.row === q.row && cross(p.pts, q.pts)) wrong.push(`${at}: ${p.a}>${p.b} crosses ${q.a}>${q.b}`);
          const places = map.stops.map((x) => ({ x, r: pressBox(laid, x.id, false, bossName(act)!) }));
          for (const [i, p] of places.entries()) {
            if (p.r.x < 0 || p.r.y < 0 || p.r.x + p.r.w > s.w || p.r.y + p.r.h > s.h) wrong.push(`${at}: ${p.x.id} stands off the sheet`);
            // The line runs to the left: each row stands left of the one before it.
            for (const q of places.slice(i + 1)) if (q.x.row > p.x.row && laid.at[q.x.id]!.x >= laid.at[p.x.id]!.x) wrong.push(`${at}: ${q.x.id} is not left of ${p.x.id}`);
            // A press on the middle of a stop is that stop's: no other's circle holds it.
            for (const q of places) if (q !== p && Math.hypot(q.r.x + q.r.w / 2 - p.r.x - p.r.w / 2, q.r.y + q.r.h / 2 - p.r.y - p.r.h / 2) < Math.max(q.r.w, q.r.h) / 2 && q.x.kind !== LAST_STOP) wrong.push(`${at}: ${q.x.id} takes the press on ${p.x.id}`);
          }
        }
      expect(charts.size).toBeGreaterThan(0.9 * SEEDS * ACTS.length);
      expect(wrong.slice(0, 12), `${wrong.length} in all`).toEqual([]);
    }, 240_000);
});

describe("the board beside her", () => {
  /** How much of a press the board may stand on: none, but a little on the small desk; the shortest phone has no room to hold it to. */
  const MOST: Readonly<Record<string, number>> = { "1024 by 768": 0.25, "712 by 300": 1 };
  it("hides no stop she can go on to, nor the act's name on a desk, wherever a stop has a board", () => {
    const wrong: string[] = [];
    for (const s of SHEETS)
      for (const act of ACTS)
        for (let n = 1; n <= 60; n++) {
          const map = mapOf(runOf(n, act));
          const laid = layOut(map, act, s, s.phone);
          for (const x of map.stops.filter((q) => q.kind === "water" || q.kind === "pickup")) {
            const next = map.paths.filter(([a]) => a === x.id).map(([, b]) => b);
            // What was picked up is a line; the drink's words and Water's two choices are higher.
            for (const h of x.kind === "pickup" ? [s.phone ? 60 : 74] : s.phone ? [108, 134] : [130, 170]) {
              const b = boardBox(laid, laid.at[x.id]!, { w: s.phone ? 200 : 284, h }, next);
              const at = `${s.name}, act ${act}, seed ${n}, ${x.id}, ${h} high, ${b.side}`;
              if (b.x < 0 || b.y < 0 || b.x + b.w > s.w || b.y + b.h > s.h) wrong.push(`${at}: off the sheet`);
              for (const id of next) {
                const p = pressBox(laid, id, true, bossName(act)!);
                const hid = (Math.max(0, Math.min(b.x + b.w, p.x + p.w) - Math.max(b.x, p.x)) * Math.max(0, Math.min(b.y + b.h, p.y + p.h) - Math.max(b.y, p.y))) / (p.w * p.h);
                if (hid > (MOST[s.name] ?? 0)) wrong.push(`${at}: hides ${Math.round(100 * hid)}% of ${id}`);
              }
              if (!s.phone && b.side !== "behind" && b.y < titleOf(laid).y) wrong.push(`${at}: on the act's name`);
            }
          }
        }
    expect(wrong.slice(0, 12), `${wrong.length} in all`).toEqual([]);
  });
});

describe("the chart as she goes", () => {
  it("stands still all act: nothing moves as stops are taken, a kind changes or a row is jumped", () => {
    for (const act of ACTS) {
      const run = runOf(7, act);
      const before = mapOf(run);
      const own = ownWays(before);
      const laid = layOut(before, act, SHEETS[0], false);
      const first = run.map!.stops.find((x) => x.row === 0)!;
      const gone: Run = { ...run, map: { ...run.map!, at: first.id, taken: [first.id] } };
      const later = structuredClone(gone);
      jumpRow(later);
      const jumped = mapOf(later);
      expect(jumped.paths.some(([a, b]) => a === first.id && jumped.stops.find((x) => x.id === b)!.row === 2)).toBe(true);
      expect(layOut(jumped, act, SHEETS[0], false, own)).toEqual(laid);
      const known = { ...before, stops: before.stops.map((x) => (x.kind === "unknown" ? { ...x, kind: "shop" } : x)) };
      expect(layOut(known, act, SHEETS[0], false)).toEqual(laid);
      expect(chartKey(known, act, own)).toBe(chartKey(before, act, own));
    }
  });

  it("tells each stop and each way by what she can still do with it", () => {
    for (const act of ACTS)
      for (let n = 1; n <= 40; n++) {
        let run = runOf(n, act);
        let map = mapOf(run);
        const laid = layOut(map, act, SHEETS[0], false);
        // At the act's start its first stop is open, and every stop is ahead.
        expect(Object.values(standing(map, laid).of).filter((x) => x !== "open").every((x) => x === "ahead")).toBe(true);
        const taken: string[] = [];
        for (let at: string | undefined = map.next[0]; at !== undefined; ) {
          taken.push(at);
          const row = run.map!.stops.find((x) => x.id === at)!.row;
          run = { ...run, map: { ...run.map!, at: at as never, taken: taken as never, passed: run.map!.stops.filter((x) => x.row <= row && !taken.includes(x.id)).map((x) => x.id) } };
          map = mapOf(run);
          const stood = standing(map, laid);
          expect(takenOf(map)).toEqual(taken);
          expect(stood.of[at]).toBe("here");
          expect(Object.entries(stood.of).filter(([, x]) => x === "open").map(([id]) => id).sort()).toEqual([...map.next].sort());
          // Each stop ahead of her is traced back to her, over ways that still lead to it, and a shut one never.
          for (const s of map.stops) {
            const back = waysTo(stood, s.id);
            if (stood.of[s.id] === "ahead" || stood.of[s.id] === "open") expect(back.some((w) => w.a === at)).toBe(true);
            if (stood.of[s.id] === "shut" || stood.of[s.id] === "taken") expect(back).toEqual([]);
          }
          expect(stood.ways.filter((w) => w.state === "taken")).toHaveLength(taken.length);
          at = map.next[Math.floor(map.next.length / 2)];
        }
        expect(taken).toHaveLength(12);
      }
  });

  it("plots a way from her through the stops marked, along ways that are there, to the last of them", () => {
    for (const act of ACTS)
      for (let n = 1; n <= 40; n++) {
        const map = mapOf(runOf(n, act));
        const laid = layOut(map, act, SHEETS[0], false);
        const stood = standing(map, laid);
        const has = new Set(map.paths.map(([a, b]) => `${a}>${b}`));
        for (const s of map.stops.filter((x) => x.row > 0)) {
          const on = plotted(map, laid, stood, [s.id]);
          expect(on.at(-1)).toBe(s.id);
          expect(map.next).toContain(on[0]);
          expect(on.slice(1).every((id, i) => has.has(`${on[i]}>${id}`))).toBe(true);
        }
        expect(plotted(map, laid, stood, [])).toEqual([]);
      }
  });
});
