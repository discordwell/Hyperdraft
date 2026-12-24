// The press path (SPEC §3.4, §6.3, §6.10): a new run shows the encounter at once
// with its case's name over it; a press during a replay the player did not start skips
// (4 times speed, then the end) and never reaches a control, until his own turn
// begins in it; commit buttons ignore presses for 300 ms after such a replay; staging refuses a card past
// the spend limit and clears on a new turn; a lost run shows Room 9 first.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { legalOf } from "../../src/shared/app/legal.ts";
import { Store } from "../../src/shared/app/store.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";
import { memoryStore } from "../../src/shared/session/save.ts";
import { testStore } from "./store-runs.ts";
import { parseSpendPayload } from "@yard/core";

describe("the store", () => {
  // BUILD-WORDS W3: no card before a case. A fixture's fight is on screen at once, its name over the first frame.
  it("shows a new run's encounter at once, the case's name over it and nothing held", () => {
    const { store } = testStore();
    store.setSettings({ speed: "normal" });
    store.newRun("regular", { seed: 1, mode: "fixture", coldOpen: "somebodys_been_in_her_room" });
    expect(store.getSnapshot().screen).toBe("encounter");
    expect(store.getSnapshot().caseName?.name).toBe("Somebody's Been in Her Room");
    expect(store.getSnapshot().busy).toBe(false);
    expect(store.getSnapshot().inert).toBe(false);
  });

  it("turns a press during an enemy turn into a skip, then holds commit buttons for 300 ms", () => {
    const { store, clock } = testStore();
    store.setSettings({ speed: "normal" });
    store.newRun("regular", { seed: 1, mode: "fixture", coldOpen: "somebodys_been_in_her_room" });
    clock.advance(400);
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

  // Regression (three Hard runs on film, 2026-12-24): after END TURN no card could be taken up until the last one had
  // been dealt and every keepsake of the turn's start had done its thing, 0.8 seconds in which the hand lay there.
  it("gives him his cards as his turn begins, and END TURN when the hand lies", () => {
    const { store, clock } = testStore();
    store.setSettings({ speed: "normal" });
    store.newRun("regular", { seed: 1, mode: "fixture", coldOpen: "somebodys_been_in_her_room" });
    clock.advance(400);
    const emptyEnd = () => legalOf(store.getSnapshot().obs, "endTurn").find((l) => parseSpendPayload(l.action.payload)!.spend.length === 0)!.key;
    const toHisTurn = () => {
      expect(store.press(emptyEnd())).toBeNull();
      expect(store.interceptsInput()).toBe(true);
      for (let t = 0; t < 20000 && store.interceptsInput(); t += 10) clock.advance(10);
      expect(store.getSnapshot().busy).toBe(true);
    };
    toHisTurn();
    expect(store.press(legalOf(store.getSnapshot().obs, "play")[0]!.key)).toBe("inert");
    clock.advance(310);
    expect(store.getSnapshot().busy).toBe(true);
    expect(store.press(legalOf(store.getSnapshot().obs, "play")[0]!.key)).toBeNull();
    clock.advance(5000);
    toHisTurn();
    clock.advance(310);
    const turn = store.getSnapshot().obs!.screen;
    expect([store.press(emptyEnd()), store.press(emptyEnd())]).toEqual(["skipped", "skipped"]);
    expect(store.getSnapshot().busy).toBe(false);
    expect(store.getSnapshot().obs!.screen).toEqual(turn);
    expect(store.press(emptyEnd())).toBe("inert");
    clock.advance(301);
    expect(store.press(emptyEnd())).toBeNull();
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
    // Who struck the last blow is kept, for the title's doorway: one of the fight's own.
    const stood = store.getSnapshot().encounter?.enemies.map((e) => e.enemy) ?? [];
    expect(stood).toContain(store.getSnapshot().profile.beatenBy?.enemy);
    // Regression (2026-12-03): AGAIN started from the profile read at the run's start, losing this run.
    store.newRun("regular");
    expect(store.getSnapshot().profile.runsPlayed).toBe(1);
    expect(store.getSnapshot().profile.deaths).toHaveLength(1);
  });
});
