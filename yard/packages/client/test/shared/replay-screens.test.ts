// What shows while a step that leaves a screen replays (SPEC §3.4: the screen
// of the step's first observation stays up until a cut). Regression
// (2026-12-03, VERIFY-client defect 10): following a lead showed about 200 ms
// of solid black, because the board drew from the newest observation, already
// the encounter; then the intro card played over the previous encounter's end
// (its turn, energy and last hand) under the new case band; and a won run's
// boss relic went black the same way before the summary.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { legalOf } from "../../src/shared/app/legal.ts";
import { restHold } from "../../src/shared/app/store.ts";
import { exampleSession } from "../../src/shared/hooks/fixtures.ts";
import { assets, render, tagsWith } from "../encounter/helpers.ts";
import { testStore } from "./store-runs.ts";

describe("a step that leaves a screen", () => {
  it("keeps the office drawn until the case card, which covers the old case, then deals the new one", async () => {
    await assets();
    const { store, clock } = testStore();
    store.load(exampleSession(noir, "day-two", "start"));
    clock.advance(400);
    store.setSettings({ speed: "normal" });
    const follow = legalOf(store.getSnapshot().obs!, "follow")[0]!;
    expect(store.press(follow.key)).toBeNull();
    const seen = new Set<string>();
    for (let t = 0; t < 9000 && store.getSnapshot().busy; t += 50) {
      const snap = store.getSnapshot();
      const markup = render(store);
      seen.add(snap.screen);
      if (snap.screen === "board") expect(tagsWith(markup, { "data-region": "office" }), `the office at ${t} ms`).toHaveLength(1);
      if (snap.screen === "intro") {
        expect(tagsWith(markup, { "data-hand-uid": "1" }), `no old hand under the intro at ${t} ms`).toHaveLength(0);
        expect(snap.stillEncounter).toBeNull();
      }
      if (snap.screen === "encounter") expect(markup).not.toContain("TURN 0");
      clock.advance(50);
    }
    expect([...seen]).toEqual(["board", "intro", "encounter"]);
  });

  it("keeps the reward drawn while taking a card turns the day", async () => {
    await assets();
    const { store, clock } = testStore();
    store.load(exampleSession(noir, "wine-cellar", "end"));
    store.timeline.finish();
    clock.advance(400);
    expect(store.getSnapshot().obs!.screen.view).toBe("reward");
    store.setSettings({ speed: "normal" });
    store.press(legalOf(store.getSnapshot().obs!, "takeCard")[0]!.key);
    for (let t = 0; t < 4000 && store.getSnapshot().busy; t += 50) {
      if (store.getSnapshot().screen === "reward") expect(tagsWith(render(store), { "data-region": "reward" }), `reward at ${t} ms`).toHaveLength(1);
      clock.advance(50);
    }
  });

  // Regression (2026-12-03, VERIFY-client defect 14): Rest's morgue played over a board that already showed the next
  // day and full HP. SPEC §7.6: the heal rising in the run bar, then the day turning.
  it("plays Rest's heal over today's board, and turns the day after it", async () => {
    await assets();
    const { store, clock } = testStore();
    store.load(exampleSession(noir, "rest-and-walk-the-beat", "start"));
    clock.advance(400);
    const o = store.getSnapshot().obs!;
    const rest = legalOf(o, "offDuty").find((l) => l.action.what === "rest");
    expect(rest).toBeDefined();
    const day = o.run.day;
    store.setSettings({ speed: "normal" });
    store.press(rest!.key);
    const restingDays = new Set<number>();
    // The beat holds the heal's rise and the time Rest's line takes to read (store.ts restHold).
    for (let t = 0; t < restHold(o.run.act) + 4000 && store.getSnapshot().busy; t += 50) {
      const snap = store.getSnapshot();
      if (snap.resting) restingDays.add(snap.shown!.run.day);
      clock.advance(50);
    }
    expect([...restingDays]).toEqual([day]);
    expect(store.getSnapshot().shown!.run.day).toBe(day + 1);
  });
});
