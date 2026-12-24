// Where the act's chart puts its stops and its ways (sheet/layout.ts), on real maps of all three acts: everything on the
// sheet, no two ways over each other, no two stops' presses in each other's way, and nothing moved by what may change on
// the way. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/sheet-layout.test.tsx --maxWorkers 2

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { MapView } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, makeMap, mapView, newRun, seed } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { jumpRow } from "../../mechanics/road/chart.ts";
import type { Laid, Pt } from "../sheet/layout.ts";
import { chartKey, joined, layOut, onFrom, ownWays, plotted, settled, standing, takenOf, way, waysTo, wentTo } from "../sheet/layout.ts";
import { Land } from "../sheet/land.tsx";
import { askedBox, boardBox, namesLaid, plateOf, pressBox, titleOf } from "../sheet/press.ts";
import { bossName } from "../chart.tsx";
import { TAP } from "../phone/rect.tsx";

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

/** And over a Berth's cards, where it is short. */
const SHORT = [
  { name: "1728 by 934, over the Berth's cards", w: 1696, h: 436, phone: false },
  { name: "1024 by 768, over the Berth's cards", w: 992, h: 330, phone: false },
  { name: "844 by 390, beside the Berth's cards", w: 674, h: 342, phone: true },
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

/** How much of another stop's picture a name may lie on, on a small sheet, where the stops stand closer than a name is long. */
const MOST_NAMED = 0.12;
/** The area two boxes share. */
const shared = (a: { x: number; y: number; w: number; h: number }, b: typeof a): number => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
/** A stop's picture. */
const pictureAt = (laid: Laid, id: string) => ({ x: laid.at[id]!.x - 36 * laid.u, y: laid.at[id]!.y - 64 * laid.u, w: 72 * laid.u, h: 70 * laid.u });

// Regression (a player's look, 2026-12-23): over a Berth's cards the chart is short, and a full row's stops stood on one
// another there, the lit ones among them.
describe("a row's stops", () => {
  it("stand clear of each other, lit or not, at every size, over a Berth's cards too", () => {
    const wrong: string[] = [];
    for (const s of [...SHEETS, ...SHORT])
      for (const act of ACTS)
        for (let n = 1; n <= 60; n++) {
          const map = mapOf(runOf(n, act));
          const laid = layOut(map, act, s, s.phone);
          for (const [i, a] of map.stops.entries())
            for (const b of map.stops.slice(i + 1)) {
              if (a.row !== b.row) continue;
              // The lamp round a lit stop is 48 of the chart's units from its middle.
              const apart = Math.abs(laid.at[a.id]!.y - laid.at[b.id]!.y) / laid.u;
              if (apart < 90) wrong.push(`${s.name}, act ${act}, seed ${n}: ${a.id} and ${b.id} ${Math.round(apart)} apart`);
            }
        }
    expect(wrong.slice(0, 12), `${wrong.length} in all`).toEqual([]);
  });
});

/** The longest names an Unknown has, and a short one. */
const LONG = ["The Wreck of the 4:15", "The Riders' Camp", "The Company Store", "The Offer", "The Revival Tent"];

describe("what is written on the chart", () => {
  // Regression (a player's look, 2026-12-23): the name slips of two Unknowns lay on the stations under them. Regression
  // (2026-12-24): on a phone one Unknown's name lay over another's, and a finger held on the one was told of the other.
  it("the names of an act's Unknowns hide little of any other stop's picture and nothing of each other, each a press of its own, and are left out only on a small sheet with no room", () => {
    const wrong: string[] = [];
    const said: Record<string, number> = {};
    const left: string[] = [];
    for (const s of [...SHEETS, ...SHORT])
      for (const act of ACTS)
        for (let n = 1; n <= 60; n++) {
          const where = `${s.name}, act ${act}, seed ${n}`;
          const map = mapOf(runOf(n, act));
          const laid = layOut(map, act, s, s.phone);
          const ids = map.stops.filter((x) => x.kind !== LAST_STOP).map((x) => x.id);
          const unknown = map.stops.filter((q) => q.kind === "unknown").map((q, i) => ({ id: q.id, name: LONG[(n + i) % LONG.length]! }));
          const names = namesLaid(laid, unknown, ids);
          for (const { id: of, name } of unknown) {
            const at = names[of];
            said[s.name] = (said[s.name] ?? 0) + (at === undefined ? 0 : 1);
            if (at === undefined) {
              left.push(s.name);
              continue;
            }
            const { slip, press } = at;
            const plate = plateOf(laid, bossName(act)!);
            if (shared(slip, { x: laid.at[laid.end]!.x - laid.bossW / 2, y: plate.y, w: laid.bossW, h: plate.h }) > 0) wrong.push(`${where}: ${name} at ${of} on the name of who waits`);
            for (const id of ids) {
              const p = pictureAt(laid, id);
              const hid = shared(slip, p) / (p.w * p.h);
              if (id !== of && hid > MOST_NAMED) wrong.push(`${where}: ${name} at ${of} hides ${Math.round(100 * hid)}% of ${id}`);
            }
            if (Math.min(press.w, press.h) < (s.phone ? TAP : 24) || shared(slip, press) < slip.w * slip.h - 1) wrong.push(`${where}: ${name} at ${of} is pressed in ${Math.round(press.w)} by ${Math.round(press.h)}`);
            if (press.x < 0 || press.y < 0 || press.x + press.w > laid.w || press.y + press.h > laid.h) wrong.push(`${where}: ${name} at ${of} is pressed off the sheet`);
            for (const [other, y] of Object.entries(names)) if (other !== of && shared(press, y.press) > 0.1 * press.w * press.h) wrong.push(`${where}: the press on ${name} at ${of} lies on ${other}'s`);
            for (const [other, y] of Object.entries(names)) if (other !== of && shared(slip, y.slip) > 0) wrong.push(`${where}: ${name} at ${of} lies on ${other}'s name`);
          }
        }
    expect(wrong.slice(0, 12), `${wrong.length} in all`).toEqual([]);
    for (const s of [...SHEETS, ...SHORT]) {
      const out = left.filter((x) => x === s.name).length;
      expect(out / (out + said[s.name]!), s.name).toBeLessThanOrEqual(s.phone ? 0.2 : s.h < 400 ? 0.03 : 0);
    }
  });

  // Regression (a player's look at a phone, 2026-12-24): of two names on one act's chart one stood between a rider and a
  // hard fight, on the fight's flames, and was read as the fight's; the other stood right over a station, and as its name.
  it("the names of an act's Unknowns stand against their own stops' pictures, and away from any other's but where there is no room", () => {
    for (const s of SHEETS) {
      let [all, astray, touching] = [0, 0, 0];
      for (const act of ACTS)
        for (let n = 1; n <= 60; n++) {
          const map = mapOf(runOf(n, act));
          const laid = layOut(map, act, s, s.phone);
          const ids = map.stops.filter((x) => x.kind !== LAST_STOP).map((x) => x.id);
          const names = namesLaid(laid, map.stops.filter((q) => q.kind === "unknown").map((q, i) => ({ id: q.id, name: LONG[(n + i) % LONG.length]! })), ids);
          for (const [of, { slip }] of Object.entries(names)) {
            const gap = (id: string): number => { const p = pictureAt(laid, id); return Math.hypot(Math.max(0, p.x - slip.x - slip.w, slip.x - p.x - p.w), Math.max(0, p.y - slip.y - slip.h, slip.y - p.y - p.h)); };
            const nearest = Math.min(...ids.filter((id) => id !== of).map(gap));
            all++;
            if (nearest <= gap(of)) astray++;
            if (nearest < 2) touching++;
          }
        }
      // The shortest phone's stops stand closer than any name is high.
      const [stray, touch] = s.h < 300 ? [0.3, 0.4] : s.phone ? [0.08, 0.06] : [0.02, 0.01];
      expect([astray / all <= stray, touching / all <= touch], `${s.name}: of ${all} names ${astray} as near to another stop as to their own, ${touching} on or against one`).toEqual([true, true]);
    }
  });

  it("the words of a stop a finger marked stand in the sky, over no stop", () => {
    const wrong: string[] = [];
    for (const s of [...SHEETS, ...SHORT])
      for (const act of ACTS)
        for (let n = 1; n <= 60; n++) {
          const map = mapOf(runOf(n, act));
          const laid = layOut(map, act, s, s.phone);
          const said = askedBox(laid, "Hard fight: pays 25 to 35, a fitting and a card".length);
          for (const x of map.stops) if (x.kind !== LAST_STOP && shared(said, pictureAt(laid, x.id)) > 0) wrong.push(`${s.name}, act ${act}, seed ${n}: ${said.w} by ${Math.round(said.h)} over ${x.id}`);
        }
    expect(wrong.slice(0, 12), `${wrong.length} in all`).toEqual([]);
  });
});

// Regression (a player's look, 2026-12-23): in the short sky over a Berth's cards a flat-footed cloud cut the moon in two.
describe("the moon at the end of the first act's line", () => {
  it("stands whole on the sheet with no cloud over it, at every size", () => {
    const map = mapOf(runOf(3, 1));
    for (const s of [...SHEETS, ...SHORT]) {
      const laid = layOut(map, 1, s, s.phone);
      const drawn = renderToStaticMarkup(createElement("svg", null, createElement(Land, { laid, act: 1, own: ownWays(map), seed: 5 })));
      const [x, y, r] = [...drawn.matchAll(/<circle cx="([\d.-]+)" cy="([\d.-]+)" r="([\d.]+)" fill="[^"]+"><\/circle>/g)][0]!.slice(1).map(Number) as [number, number, number];
      expect(y - r, s.name).toBeGreaterThanOrEqual(laid.rim);
      const clouds = [...drawn.matchAll(/translate\(([\d.-]+) ([\d.-]+)\) scale\(([\d.]+)\)" d="M-50 0Q/g)].map((m) => m.slice(1).map(Number) as [number, number, number]);
      expect(clouds.length, s.name).toBeGreaterThan(0);
      for (const [cx, cy, k] of clouds) expect(Math.abs(cx - x) < 50 * k + r && cy > y - r && cy - 26 * k < y + r, `${s.name}: a cloud at ${cx}, ${cy} over the moon at ${x}, ${y}`).toBe(false);
    }
  });
});

describe("the board beside her", () => {
  /** How much of a press the board may stand on: none, but the edge of one on the small desk; the shortest phone has no room to hold it to. */
  const MOST: Readonly<Record<string, number>> = { "1024 by 768": 0.31, "712 by 300": 1 };
  it("hides no stop she can go on to, nor the act's name on a desk, wherever a stop has a board", () => {
    const wrong: string[] = [];
    for (const s of SHEETS)
      for (const act of ACTS)
        for (let n = 1; n <= 60; n++) {
          const map = mapOf(runOf(n, act));
          const laid = layOut(map, act, s, s.phone);
          const onChart = map.stops.filter((q) => q.kind !== LAST_STOP).map((q) => q.id);
          for (const x of map.stops.filter((q) => q.kind === "water" || q.kind === "pickup")) {
            const next = map.paths.filter(([a]) => a === x.id).map(([, b]) => b);
            // What was picked up is a line; the drink's words are higher.
            for (const h of x.kind === "pickup" ? [s.phone ? 60 : 74] : s.phone ? [108, 134] : [130, 170]) {
              const b = boardBox(laid, laid.at[x.id]!, { w: s.phone ? 200 : 284, h }, next, onChart.filter((id) => id !== x.id && !next.includes(id)));
              const at = `${s.name}, act ${act}, seed ${n}, ${x.id}, ${h} high, ${b.side}`;
              if (b.x < 0 || b.y < 0 || b.x + b.w > s.w || b.y + b.h > s.h) wrong.push(`${at}: off the sheet`);
              for (const id of next) {
                const p = pressBox(laid, id, true, bossName(act)!);
                const hid = (Math.max(0, Math.min(b.x + b.w, p.x + p.w) - Math.max(b.x, p.x)) * Math.max(0, Math.min(b.y + b.h, p.y + p.h) - Math.max(b.y, p.y))) / (p.w * p.h);
                if (hid > (MOST[s.name] ?? 0)) wrong.push(`${at}: hides ${Math.round(100 * hid)}% of ${id}`);
              }
              if (!s.phone && b.side !== "behind" && b.y < titleOf(laid).y) wrong.push(`${at}: on the act's name`);
              // Its arrow is drawn where it points at her engine, and not from farther off, where it pointed at bare ground
              // (a player's look, 2026-12-23).
              const her = laid.at[x.id]!;
              const gap = b.side === "behind" ? 0 : Math.max(b.y - her.y, her.y - 72 * laid.u - b.y - b.h);
              if (b.near ? gap > 45 * laid.u : gap < 20 * laid.u) wrong.push(`${at}: ${Math.round(gap / laid.u)} from her, ${b.near ? "with" : "without"} an arrow`);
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

  // Regression (a player's look, 2026-12-23): two stops that no way joins could both be marked, and both kept their rings.
  it("keeps the marks one way can pass, the last pressed first, and the plan passes every one of them", () => {
    let dropped = 0;
    for (const act of ACTS)
      for (let n = 1; n <= 20; n++) {
        const map = mapOf(runOf(n, act));
        const laid = layOut(map, act, SHEETS[0], false);
        const stood = standing(map, laid);
        const ids = map.stops.filter((x) => x.row > 0).map((x) => x.id);
        for (const a of ids)
          for (const b of ids) {
            if (a === b) continue;
            const kept = joined(stood, [a, b]);
            const meet = onFrom(stood, a).has(b) || onFrom(stood, b).has(a);
            expect(kept, `${a} then ${b}`).toEqual(meet ? [a, b] : [b]);
            if (!meet) dropped++;
            expect(plotted(map, laid, stood, kept)).toEqual(expect.arrayContaining([...kept]));
          }
      }
    expect(dropped).toBeGreaterThan(100);
  });

  // Regression (a player's look, 2026-12-23): one stop marked drew a whole line through stops she had never picked.
  it("is settled only where every way through the stops marked goes, and open where she has yet to choose", () => {
    const seen = { settled: 0, open: 0 };
    for (const act of ACTS)
      for (let n = 1; n <= 20; n++) {
        const map = mapOf(runOf(n, act));
        const laid = layOut(map, act, SHEETS[0], false);
        const stood = standing(map, laid);
        const to = new Map<string, string[]>();
        for (const [a, b] of map.paths) to.set(a, [...(to.get(a) ?? []), b]);
        const every = (from: string, end: string): string[][] => (from === end ? [[end]] : (to.get(from) ?? []).flatMap((x) => every(x, end).map((w) => [from, ...w])));
        const start = map.next[0]!;
        for (const s of map.stops.filter((x) => x.row >= 3 && x.row <= 6)) {
          const ways = every(start, s.id);
          const on = plotted(map, laid, stood, [s.id]);
          const sure = settled(stood, on, [s.id]);
          for (const [i, b] of on.entries()) {
            if (i === 0) continue;
            const a = on[i - 1]!;
            const only = ways.every((w) => w.some((x, j) => x === a && w[j + 1] === b));
            expect(sure.has(`${a}>${b}`), `act ${act}, seed ${n}: ${a} to ${b} on the way to ${s.id}`).toBe(only);
            seen[only ? "settled" : "open"]++;
          }
        }
      }
    expect(Math.min(seen.settled, seen.open)).toBeGreaterThan(20);
  });

  // Regression (a player's look, 2026-12-23): nothing showed what a lit stop led to, nor what going there closed.
  it("shows, for a stop she can go to, the chart as going there leaves it", () => {
    let closed = 0;
    for (const act of ACTS)
      for (let n = 1; n <= 20; n++) {
        const run = runOf(n, act);
        const first = run.map!.stops.find((x) => x.row === 0)!;
        const on = (at: string, taken: readonly string[]): Run => ({ ...run, map: { ...run.map!, at: at as never, taken: taken as never, passed: run.map!.stops.filter((x) => x.row <= taken.length - 1 && !taken.includes(x.id)).map((x) => x.id) } });
        const map = mapOf(on(first.id, [first.id]));
        const laid = layOut(map, act, SHEETS[0], false);
        const now = standing(map, laid);
        for (const id of map.next) {
          const shown = wentTo(now, id);
          const then = standing(mapOf(on(id, [first.id, id])), laid);
          for (const x of map.stops.filter((q) => q.row > 1)) expect(shown.of[x.id] === "shut", `act ${act}, seed ${n}: ${id}, then ${x.id}`).toBe(then.of[x.id] === "shut");
          closed += Object.values(then.of).filter((x) => x === "shut").length;
        }
      }
    expect(closed).toBeGreaterThan(50);
  });
});
