// Regression (2026-12-03, VERIFY-client defect 4): the E key took its own path
// past END TURN's guards (SPEC §6.8). In the first encounter of a first run it
// ended the turn at once with nothing staged, where a click asks "End without
// spending?"; on a turn that kills, it did nothing however often it was
// pressed, so a keyboard player could not end that turn. E now goes through
// the button's path: the first press arms, the second sends.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { encounterKey } from "../../src/encounter/keys.ts";
import type { Store } from "../../src/shared/app/store.ts";
import { exampleSession } from "../../src/shared/hooks/fixtures.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, enc, render, tagsWith } from "./helpers.ts";

/** What a player reads: the marked words in a sentence are elements of their own. */
const textOf = (markup: string): string => markup.replace(/<[^>]+>/g, "");
const press = (store: Store, key: string): boolean => encounterKey({ key, altKey: false } as KeyboardEvent, store, store.getSnapshot());

function firstRun() {
  const t = testStore();
  t.store.newRun("regular", { seed: 1, coldOpen: "somebodys_been_in_her_room" });
  t.clock.advance(1000);
  t.store.timeline.finish();
  t.clock.advance(400);
  return t;
}

describe("E on a guarded end of turn", () => {
  it("asks first in the first encounter, and a second E is END ANYWAY", async () => {
    await assets();
    const { store, clock } = firstRun();
    const turn = enc(store).turn;
    expect(press(store, "e")).toBe(true);
    expect(enc(store).turn).toBe(turn);
    expect(store.getSnapshot().endArmed).toBe("ask");
    expect(textOf(render(store))).toContain("End without spending? Your hand is discarded.");
    // Esc is BACK.
    store.cancel();
    expect(store.getSnapshot().endArmed).toBeNull();
    press(store, "e");
    press(store, "e");
    clock.advance(400);
    store.timeline.finish();
    expect(enc(store).turn).toBe(turn + 1);
  });

  // Regression (2026-12-06, hub look): the arm lapsed after 3 seconds, so a player who read "THIS KILLS YOU. PRESS
  // AGAIN" before pressing again only armed it again, and at 5 HP facing 15 two presses never ended the turn.
  it("arms on a turn that kills and sends on the second E however long the player reads; Esc takes it back", async () => {
    await assets();
    const { store, clock } = testStore();
    store.load(exampleSession(noir, "run-lost", "start"));
    clock.advance(400);
    press(store, "e");
    expect(store.getSnapshot().endArmed).toBe("kills");
    expect(render(store)).toContain("THIS KILLS YOU. PRESS AGAIN");
    store.cancel();
    expect(store.getSnapshot().endArmed).toBeNull();
    press(store, "e");
    clock.advance(10_000);
    // Any emit rebuilds the snapshot.
    store.setStatus(null);
    expect(store.getSnapshot().endArmed).toBe("kills");
    const markup = render(store);
    // Armed, the one control carrying the end of turn is the danger button that sends it.
    const key = store.endTurnKey()!.replace(/"/g, "&quot;");
    expect(tagsWith(markup, { "data-action-key": key })).toHaveLength(1);
    press(store, "e");
    store.timeline.finish();
    expect(store.getSnapshot().obs!.screen.view).toBe("over");
  });
});
