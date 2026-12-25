// He walks the plan to the room pressed before its page comes (plan-walk.tsx; 2026-12-23, as asked).
// From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/plan-walk.test.ts
import { expect, it } from "vitest";
import type { BeastObs } from "../shape.tsx";
import { STOPS, stopBeats, stopOf } from "../stops.ts";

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
