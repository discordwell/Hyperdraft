// A case's close before a fight that starts at once (office-and-city.md 1.1: the day before the boss, and Act 2's day 10
// before the Last Rally on day 11) is a timed beat over the screen. Regression (the Her Mark 4b look, finding 3): as its
// beat ended, the case's reward screen came back for about half a second before the fight, under the reward, the day
// and the leads' events; the close now stays until the fight is drawn.

import { describe, expect, it } from "vitest";
import type { CaseId, GameState } from "@yard/core";
import { contentHash, createLog, finishEndedEncounters, initialRun, SCHEMA, seed, startEncounter } from "@yard/core";
import { noir } from "@yard/content-noir";
import { Store } from "../../src/shared/app/store.ts";
import { saveSession } from "../../src/shared/hooks/fixtures.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";

/** Act 2's day 10, Glass Plates won (a case with a close), at its reward; the midpoint closed, so day 11 is the Last Rally. */
function glassPlatesWon(): GameState {
  const run = initialRun(noir, { seed: seed(1), difficulty: "regular", forced: {}, hp: 50, gold: 99, relics: [], flags: [] });
  run.act = 2;
  run.day = 10;
  run.closed = ["section_four" as CaseId, "down_number_nine" as CaseId];
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } };
  const sim = { game: noir, state, log: createLog(false) };
  startEncounter(sim, { caseId: "glass_plates" as CaseId, soured: false, street: null });
  if (state.screen.screen !== "encounter") throw new Error("Glass Plates did not start");
  state.screen.enc.outcome = "victory";
  finishEndedEncounters(sim);
  if ((state.screen.screen as string) !== "reward") throw new Error(`not at the reward: ${state.screen.screen}`);
  return state;
}

describe("the close before a fight that starts at once", () => {
  it("stays over the screen from its beat until the Last Rally is drawn, and the reward never shows between", () => {
    const clock = new ManualClock();
    const store = new Store({ game: noir, clock, storage: null, strict: true, randomSeed: () => 1 });
    store.setSettings({ speed: "normal" });
    store.load(saveSession(noir, glassPlatesWon()));
    const seen: { readonly closing: boolean; readonly screen: string }[] = [];
    for (let press = 0; press < 6; press++) {
      clock.advance(1000);
      store.timeline.finish();
      clock.advance(1000);
      const o = store.getSnapshot().obs!;
      if (o.screen.view !== "reward") break;
      const answer = o.legal.find((l) => l.action.t === "takeRelic") ?? o.legal.find((l) => l.action.t === "skipCard") ?? o.legal[0]!;
      expect(store.press(answer.key)).toBeNull();
      // Watch the replay at the speed a player sees it, a frame every 50 ms.
      for (let t = 0; t < 20_000 && store.getSnapshot().busy; t += 50) {
        clock.advance(50);
        const s = store.getSnapshot();
        seen.push({ closing: s.closing, screen: s.screen });
      }
    }
    expect(store.getSnapshot().obs!.screen.view).toBe("encounter");
    expect(store.getSnapshot().obs!.run).toMatchObject({ act: 2, day: 11 });
    const from = seen.findIndex((x) => x.closing);
    const fight = seen.findIndex((x) => x.screen === "encounter");
    expect(from).toBeGreaterThanOrEqual(0);
    expect(fight).toBeGreaterThan(from);
    // From the close's first frame to the fight's, every frame is the close.
    expect(seen.slice(from, fight).filter((x) => !x.closing)).toEqual([]);
    expect(seen.at(-1)).toEqual({ closing: false, screen: "encounter" });
  });
});
