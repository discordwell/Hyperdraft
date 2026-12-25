// The press path (SPEC §3.4, §6.3, §6.10): a press during a replay the player did not start skips (4 times speed, then the
// end) and never reaches a control, until his own turn begins in it; and commit buttons ignore presses for 300 ms after it.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { parseSpendPayload } from "@yard/core";
import { legalOf } from "../../src/shared/app/legal.ts";
import { memoryStore } from "../../src/shared/session/save.ts";
import { lose } from "./ends.ts";
import { testStore } from "./store-runs.ts";

/** The first fight at the speed one plays at, and the press that ends its turn with nothing spent. */
function fight() {
  const { store, clock } = testStore();
  store.setSettings({ speed: "normal" });
  store.newRun("regular", { seed: 1, mode: "fixture", coldOpen: "somebodys_been_in_her_room" });
  clock.advance(400);
  return { store, clock, emptyEnd: () => legalOf(store.getSnapshot().obs, "endTurn").find((l) => parseSpendPayload(l.action.payload)!.spend.length === 0)!.key };
}

describe("the store", () => {
  it("turns a press during an enemy turn into a skip, then holds commit buttons for 300 ms", () => {
    const { store, clock, emptyEnd } = fight();
    expect(store.press(emptyEnd())).toBeNull();
    const next = store.getSnapshot().obs!.legal[0]!.key;
    const busyAfter = () => [store.press(next), store.getSnapshot().busy];
    expect([busyAfter(), busyAfter(), busyAfter()]).toEqual([["skipped", true], ["skipped", false], ["inert", false]]);
    clock.advance(301);
    expect(store.press(next)).toBeNull();
  });

  // Regression (three Hard runs on film, 2026-12-24): after END TURN no card could be taken up until the last one had
  // been dealt and every keepsake of the turn's start had done its thing, 0.8 seconds in which the hand lay there.
  it("gives him his cards as his turn begins, and END TURN when the hand lies", () => {
    const { store, clock, emptyEnd } = fight();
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

  // Regression (2026-12-03): AGAIN started from the profile read at the run's start, losing the run just ended.
  it("shows Room 9 after a lost run, and AGAIN keeps the death in the profile", () => {
    const { store, clock } = testStore(noir, memoryStore());
    store.newRun("regular", { seed: 1 });
    lose({ store, clock });
    // Who struck the last blow is kept, for the title's doorway: one of the fight's own.
    expect(store.getSnapshot().encounter?.enemies.map((e) => e.enemy)).toContain(store.getSnapshot().profile.beatenBy?.enemy);
    store.newRun("regular");
    expect(store.getSnapshot().profile).toMatchObject({ runsPlayed: 1, deaths: [expect.anything()] });
  });
});
