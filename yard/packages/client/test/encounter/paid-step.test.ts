// Regression (a player's log, 2026-12-22, Ten Cards): a step is paid for by a press on it, "as often as you like", and two
// presses inside a second counted as one: the second only hurried the first one's replay along.

import { expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { Store } from "../../src/shared/app/store.ts";
import { firstTurnSession } from "../../src/shared/hooks/fixtures.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";

it("counts every press that pays for a step, however close they come", () => {
  const clock = new ManualClock();
  const store = new Store({ game: noir, clock, storage: null, strict: true, randomSeed: () => 1 });
  store.setSettings({ speed: "normal" });
  store.load(firstTurnSession(noir, "ten_cards", {}));
  clock.advance(1000);
  const step = () => {
    const s = store.currentSession()!.obs().screen;
    if (s.view !== "encounter") throw new Error(s.view);
    return { placed: s.beats[0]!.steps[0]!.placed, energy: s.energy };
  };
  expect(step()).toEqual({ placed: 0, energy: 3 });
  for (let press = 0; press < 3; press++) {
    expect(store.press("mech:case:buy:the_nails")).toBeNull();
    clock.advance(100);
  }
  expect(step()).toEqual({ placed: 3, energy: 0 });
});
