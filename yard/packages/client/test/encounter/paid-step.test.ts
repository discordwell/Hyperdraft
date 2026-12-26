// Regression (a player's log, 2026-12-22, Ten Cards): a step is paid for by a press on it, "as often as you like", and two
// presses inside a second counted as one: the second only hurried the first one's replay along.

import { expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { firstTurnState } from "../../src/shared/hooks/fixtures.ts";
import { shown } from "../shared/stands.ts";

it("counts every press that pays for a step, however close they come", () => {
  // Energy for three pushes at the lid: what one costs is the room's to change.
  const state = firstTurnState(noir, "ten_cards");
  if (state.screen.screen !== "encounter") throw new Error(state.screen.screen);
  const price = noir.content.cases[state.screen.enc.caseId]!.mech!["case"] as { energy: { price: number } };
  state.screen.enc.player.energy = 3 * price.energy.price;
  const { store, clock } = shown(state, { speed: "normal" });
  const step = () => {
    const s = store.currentSession()!.obs().screen;
    if (s.view !== "encounter") throw new Error(s.view);
    return { placed: s.beats[0]!.steps[0]!.placed, energy: s.energy };
  };
  expect(step()).toEqual({ placed: 0, energy: 3 * price.energy.price });
  for (let press = 0; press < 3; press++) {
    expect(store.press("mech:case:buy:the_nails")).toBeNull();
    clock.advance(100);
  }
  expect(step()).toEqual({ placed: 3, energy: 0 });
});
