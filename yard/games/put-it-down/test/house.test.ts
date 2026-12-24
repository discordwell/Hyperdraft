// The painted house of the map (client/house.ts): on every chart a run can have, each stop is a door as large as a finger inside its gallery, and it
// is clear which door a flight of stairs leads to.

import { expect, test } from "vitest";
import type { MapFacts } from "../../../packages/shell/src/game.ts";
import { engine } from "../client/engine.ts";
import { type Plan, plan, wayOf } from "../client/house.ts";

/** The charts of so many runs. */
const maps: readonly MapFacts[] = Array.from({ length: 40 }, (_, seed) => {
  const { stops } = engine.observe(engine.newRun({ seed: seed + 1, difficulty: "regular", variant: null }, engine.profiles.fresh)).chart;
  return { at: null, kinds: {}, next: stops.filter((s) => s.open).map((s) => s.id), stops: stops.map(({ id, kind, row, col }) => ({ id, kind, row, col })), paths: stops.flatMap((s) => s.next.map((n) => [s.id, n] as const)) };
});
/** The room under the bar, and how much smaller than laid out it is drawn: at 1728 by 934, 1440 by 800 and 1280 by 692. */
const PAGES = [[1728, 898, 1], [1440, 764, 1], [1422, 732, 0.9]] as const;
/** The drawer in a fight, at the largest and at the smallest. */
const DRAWERS = [[356, 794, 1], [356, 628, 0.9]] as const;
const besides = (map: MapFacts, id: string): readonly string[] => ((row) => map.stops.filter((s) => s.row === row && s.id !== id).map((s) => s.id))(map.stops.find((s) => s.id === id)!.row);

test.each([...PAGES, ...DRAWERS])("at %i by %i no door hangs outside its gallery or lies on another", (w, h) => {
  for (const map of maps) {
    const p = plan(map, w, h);
    for (const { id } of map.stops) {
      expect(p.x(id) - p.sign.w / 2).toBeGreaterThanOrEqual(p.left);
      expect(p.x(id) + p.sign.w / 2).toBeLessThanOrEqual(p.right);
      for (const other of besides(map, id)) expect(Math.abs(p.x(id) - p.x(other))).toBeGreaterThan(p.sign.w + 8);
    }
  }
});

test.each(PAGES)("at %i by %i a door is as large as a finger, and lower than its floor", (w, h, scale) => {
  const { sign, tall }: Plan = plan(maps[0]!, w, h);
  expect(Math.min(sign.w, sign.h) * scale).toBeGreaterThanOrEqual(44);
  expect(sign.h).toBeLessThan(tall);
});

test.each(PAGES)("at %i by %i a flight that comes past another door of its floor is well over its foot by then, and passes behind its sign", (w, h) => {
  for (const map of maps) {
    const p = plan(map, w, h);
    for (const [a, b] of map.paths) for (const c of besides(map, a)) {
      const [to, past] = [p.x(b) - p.x(a), p.x(c) - p.x(a)];
      if (to * past > 0 && Math.abs(to) > Math.abs(past)) expect(past / to, `${a} to ${b}`).toBeGreaterThan(0.6);
    }
  }
});

test("a flight is open from where they stand, taken behind them, and shut where they can't come any more", () => {
  const stop = (id: string, been?: "taken" | "passed") => ({ id, kind: "fight", ...(been === undefined ? {} : { been }) });
  const [one, two, left, next, far] = [stop("one", "taken"), stop("two", "taken"), stop("left", "passed"), stop("next"), stop("far")];
  const map: MapFacts = { at: "two", kinds: {}, stops: [one, two, left, next, far], paths: [], next: ["next"] };
  expect(wayOf(map, one, two)).toBe("taken");
  expect(wayOf(map, one, left)).toBe("shut");
  expect(wayOf(map, left, next)).toBe("shut");
  expect(wayOf(map, two, next)).toBe("open");
  expect(wayOf(map, next, far)).toBe("ahead");
});
