import { expect, it } from "vitest";
import { playerView, legalAction, step } from "../../../../packages/core/src/index.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import type { Shape } from "../engine.tsx";
import client from "../index.tsx";
import { game } from "../../content/index.ts";
import { fight, page, withEnergy } from "../../test/table.ts";
import { RISES, comesIn, countedTo, risesIn } from "../rises.tsx";

// From film, 2026-12-23: Afterglow turned from 6 to 16 in one frame, with nothing to say what had done it.
it("finds the numbers a play made better, and counts to them", () => {
  const was = "Deal 6 damage. Costs 1 less for each card you played this turn.", now = was.replace("6", "16");
  const rises = risesIn(was, now)!;
  expect(rises).toEqual([{ at: 0, from: 6, to: 16 }]);
  expect([0, 0.5, 1].map((f) => countedTo(now, rises, f))).toEqual([was, was.replace("6", "11"), now]);
  expect(risesIn("Deal 4 damage, 4 more for each card", "Deal 8 damage: 4, 4 more for each card")).toEqual([{ at: 0, from: 4, to: 8 }]);
  // One that fell, other words, or no change is nothing to show; a cost is better lower.
  expect([risesIn(now, was), risesIn("Deal 6 damage.", "Gain 16 Block."), risesIn(was, was), risesIn("4", "3")]).toEqual([null, null, null, null]);
  expect(risesIn("4", "3", true)).toEqual([{ at: 0, from: 4, to: 3 }]);
  expect(risesIn("4", "5", true)).toBeNull();
});

it("has every light of a play in within three quarters of a second", () => {
  for (const n of [1, 3, 9]) expect(comesIn(n - 1, n) + RISES.counts).toBeLessThan(850);
  expect(comesIn(0, 1)).toBe(RISES.leaves + RISES.flies);
  // Each follows sooner on the one before.
  const gaps = [1, 2, 3, 4].map((i) => comesIn(i, 5) - comesIn(i - 1, 5));
  expect(gaps.every((g, i) => i === 0 || g < gaps[i - 1]!)).toBe(true);
});

it("ticks once for each card a play helps, as its light comes in, higher through the turn", () => {
  const ticks = (state: ReturnType<typeof fight>, key: string) => {
    const r = step(game, state, legalAction(game, state, key)!.action);
    if (!r.ok) throw new Error(key);
    const { cues } = layoutReplay<Shape>(playerView(state), { shown: r.events, panels: [] }, { engine: client.engine, cues: client.cues, obs: client.engine.observe(r.state), before: client.engine.observe(state), timing: { level: "light", reach: () => 0 } }, "normal");
    return { state: r.state, heard: cues.flatMap((c) => c.beats).flatMap((b) => (b.beat === "sound" && b.sound === "card.rise" ? [b] : [])) };
  };
  // Afterglow deals more, and Slipstream costs less, for each card played; First Light only falls with the energy.
  const start = withEnergy(fight(["wake", "stream", "beam", "fold", "fold", "fold", "fold"], { room: "1_quay", foes: [300] }), 6);
  const one = ticks(start, "play:4"), two = ticks(one.state, "play:5");
  expect(page(one.state).hand.map((h) => h.name)).toContain("Afterglow");
  expect(one.heard.map((b) => b.after)).toEqual([comesIn(0, 2), comesIn(1, 2)]);
  expect(one.heard[1]!.rate).toBeGreaterThan(one.heard[0]!.rate!);
  expect(two.heard[0]!.rate).toBeGreaterThan(one.heard[0]!.rate!);
});
