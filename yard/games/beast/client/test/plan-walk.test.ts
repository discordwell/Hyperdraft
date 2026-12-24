// He walks the plan to the room pressed before its page comes (plan-walk.tsx; 2026-12-23, as asked).
// From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/plan-walk.test.ts
import { expect, it } from "vitest";
import { NEW_PROFILE, newRun, observe, seed } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { planOf } from "../grid.tsx";
import { corridorsOf, deskPlanGeometry, sheetOf } from "../plan-lies.ts";
import type { Way } from "../plan-walk.tsx";
import { along } from "../plan-walk.tsx";
import type { BeastObs } from "../shape.tsx";
import { STOPS, stopBeats, stopOf } from "../stops.ts";

/** Where his face is pinned on a room, from its corner. */
const PINNED = 7;

it("runs his face from where it is pinned to where it is pinned next, along the way between, the chalk right behind it", () => {
  for (let n = 1; n <= 6; n++) {
    const map = planOf(observe(game, newRun(game, { seed: seed(n), difficulty: "regular", profile: NEW_PROFILE })))!;
    const sheet = sheetOf(map, deskPlanGeometry(12, { w: 1645, h: 824 }, { side: 56 }), game), lines = corridorsOf(map, sheet);
    const pin = (id: string) => ({ x: sheet.rooms.get(id)!.box.x + PINNED, y: sheet.rooms.get(id)!.box.y + PINNED });
    for (const [a, b] of map.paths) {
      const way: Way = { to: b, line: lines.get(`${a}>${b}`)!, from: pin(a), pinned: pin(b) };
      expect(along(way, 0)).toEqual({ at: pin(a), chalked: 0 });
      const there = along(way, 1);
      expect([there.at.x, there.at.y, there.chalked]).toEqual([expect.closeTo(pin(b).x, 3), expect.closeTo(pin(b).y, 3), 1]);
      const steps = Array.from({ length: 41 }, (_, i) => along(way, i / 40));
      expect(steps.every((s, i) => i === 0 || s.chalked >= steps[i - 1]!.chalked)).toBe(true);
    }
  }
});

it("holds the plan while he goes, with a press past it, and tells nothing where nothing moves", () => {
  const at = (stop: string | null, view = "board", act = 1) => ({ screen: { view }, run: { act, deck: [], relics: [], map: { at: stop, stops: [], paths: [], kinds: {} } } }) as unknown as BeastObs;
  const [before, obs] = [at("3a"), at("4c", "encounter")];
  expect(stopOf(before, obs)).toEqual({ on: "walks", from: "3a", to: "4c" });
  expect([stopOf(at(null), obs), stopOf(at("3a", "encounter"), obs), stopOf(before, at("1a", "encounter", 2))]).toEqual([null, null, null]);
  const day = { t: "block", edge: "start", block: { block: "day", label: "travel", children: [] }, within: [] } as unknown as Parameters<typeof stopBeats>[0];
  const beats = stopBeats(day, { before, obs, level: "lively" })!;
  expect(beats).toContainEqual({ beat: "hold", ms: STOPS.walks.ends });
  expect(beats).toContainEqual({ beat: "pace", rate: 1, press: "ends" });
  expect(beats.flatMap((b) => (b.beat === "sound" ? [b.sound] : []))).toEqual(["plan.walks", "plan.lands"]);
  expect(stopBeats(day, { before, obs, level: "off" })).toBeNull();
});
