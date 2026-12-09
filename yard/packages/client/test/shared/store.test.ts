// The press path (SPEC §3.4, §6.3, §6.10): a new run plays its intro card then
// shows the encounter; a press during a replay the player did not start skips
// (4 times speed, then the end) and never reaches a control; commit buttons
// ignore presses for 300 ms after such a replay; staging refuses a card past
// the spend limit and clears on a new turn; a lost run shows Room 9 first.

import { describe, expect, it } from "vitest";
import { TITLE_MS } from "../../src/shared/timeline/durations.ts";
import { noir } from "@yard/content-noir";
import { legalOf } from "../../src/shared/app/legal.ts";
import { Store, firstCardHold } from "../../src/shared/app/store.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";
import { memoryStore } from "../../src/shared/session/save.ts";
import { testStore } from "./store-runs.ts";
import { parseSpendPayload } from "@yard/core";

describe("the store", () => {
  it("plays the intro card over a new run, then the encounter", () => {
    const { store, clock } = testStore();
    store.setSettings({ speed: "normal" });
    store.newRun("regular", { seed: 1, mode: "fixture" });
    expect(store.getSnapshot().screen).toBe("intro");
    expect(store.getSnapshot().intro?.firstOfRun).toBe(true);
    // The title card holds TITLE_MS (ui-v2 section 9), and the run's first the time Act 1's call takes to read on top.
    expect(firstCardHold(1, 1)).toBeGreaterThan(TITLE_MS);
    clock.advance(firstCardHold(1, 1) - 100);
    expect(store.getSnapshot().screen).toBe("intro");
    clock.advance(200);
    expect(store.getSnapshot().screen).toBe("encounter");
    expect(store.getSnapshot().busy).toBe(false);
  });

  it("turns a press during an enemy turn into a skip, then holds commit buttons for 300 ms", () => {
    const { store, clock } = testStore();
    store.setSettings({ speed: "normal" });
    store.newRun("regular", { seed: 1, mode: "fixture", coldOpen: "somebodys_been_in_her_room" });
    clock.advance(firstCardHold(1, 1) + 100);
    // The intro card is a replay the player did not start, so commit buttons wait 300 ms after it too.
    expect(store.getSnapshot().inert).toBe(true);
    clock.advance(301);
    const end = legalOf(store.getSnapshot().obs, "endTurn").find((l) => parseSpendPayload(l.action.payload)!.spend.length === 0)!;
    expect(store.press(end.key)).toBeNull();
    expect(store.getSnapshot().busy).toBe(true);
    expect(store.getSnapshot().replayKind).toBe("other");
    const next = store.getSnapshot().obs!.legal[0]!.key;
    expect(store.press(next)).toBe("skipped");
    expect(store.getSnapshot().busy).toBe(true);
    expect(store.press(next)).toBe("skipped");
    expect(store.getSnapshot().busy).toBe(false);
    expect(store.press(next)).toBe("inert");
    clock.advance(301);
    expect(store.press(next)).toBeNull();
  });

  it("refuses a card past the spend limit and clears the staging on a new turn", () => {
    const { store, clock } = testStore();
    store.newRun("regular", { seed: 1, mode: "fixture", coldOpen: "somebodys_been_in_her_room" });
    clock.advance(1000);
    const obs = store.getSnapshot().obs!;
    if (obs.screen.view !== "encounter") throw new Error("not in an encounter");
    const limit = obs.screen.spendLimit;
    const hand = obs.screen.hand.map((h) => h.uid);
    for (const uid of hand.slice(0, limit + 1)) store.stage(uid);
    expect(store.getSnapshot().staging.spend).toHaveLength(limit);
    // The words table's words (2026-12-09).
    expect(store.getSnapshot().status).toBe("Your spend slots are full.");
    const key = store.endTurnKey();
    expect(key).not.toBeNull();
    expect(store.press(key!)).toBeNull();
    clock.advance(400);
    expect(store.getSnapshot().staging.spend).toEqual([]);
  });

  it("shows Room 9 after a lost run, then the summary, and AGAIN keeps the death in the profile", () => {
    const clock = new ManualClock();
    const store = new Store({ game: noir, clock, storage: memoryStore(), strict: true, randomSeed: () => 9 });
    store.setSettings({ speed: "instant" });
    store.newRun("regular", { seed: 1 });
    clock.advance(1000);
    // Ending every turn spending nothing loses the run.
    for (let i = 0; i < 2000; i++) {
      const s = store.getSnapshot();
      if (s.screen === "room9" || s.obs?.screen.view === "over") break;
      const o = s.obs!;
      const key = legalOf(o, "endTurn").find((l) => parseSpendPayload(l.action.payload)!.spend.length === 0)?.key ?? legalOf(o, "follow")[0]?.key ?? legalOf(o, "takeCard")[0]?.key ?? o.legal[0]!.key;
      expect(store.press(key)).toBeNull();
      clock.advance(400);
    }
    expect(store.getSnapshot().screen).toBe("room9");
    store.dismissRoom9();
    expect(store.getSnapshot().screen).toBe("over");
    // Regression (2026-12-03): AGAIN started from the profile read at the run's start, losing this run.
    store.newRun("regular");
    expect(store.getSnapshot().profile.runsPlayed).toBe(1);
    expect(store.getSnapshot().profile.deaths).toHaveLength(1);
  });
});
