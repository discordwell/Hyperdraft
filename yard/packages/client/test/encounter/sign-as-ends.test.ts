// What stands over a man or for the room while END TURN plays: what it said with the cards laid (store.ts `afterCommit`).

import { beforeAll, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { firstTurnSession } from "../../src/shared/hooks/fixtures.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, enc } from "./helpers.ts";

beforeAll(assets);

// Regression (Tar Street, 2026-12-25): the fire's sign said 8 with the cards laid that open Lottie's door, 4 from END TURN on, and 8 came off him.
it("says of the fire what comes off him, on the turn that opens the door to it", () => {
  const { store, clock } = testStore();
  store.load(firstTurnSession(noir, "smoke_over_tar_street", { seed: 3, cards: ["sweet_talk", "snoop", "jab", "jab", "duck", "duck", "jab", "jab", "duck", "sweet_talk"] }));
  const session = store.currentSession()!;
  const fire = (key: string) => session.planOf(key)!.actors.find((a) => a.uid === null)!.intent;
  /** The end of a turn with two cards laid that does what is asked: this turn's, or the first later one's that has it. */
  const ends = (does: (key: string) => boolean): string => {
    for (let turn = 0; turn < 6; turn++) {
      const hand = enc(store).hand.map((c) => c.uid);
      const key = hand.flatMap((a) => hand.flatMap((b) => (a === b ? [] : (session.endTurnKey([a, b], false) ?? [])))).find(does);
      if (key !== undefined) return key;
      played("endTurn:");
    }
    throw new Error("no turn has it");
  };
  const played = (key: string): void => {
    expect(store.press(key)).toBeNull();
    store.timeline.finish();
    clock.advance(1000);
  };
  played(ends((k) => session.planOf(k)!.landing.filled.length > 0));
  const key = ends((k) => fire(k)!.text !== enc(store).scene.intent!.text);
  store.setSettings({ speed: "normal" });
  const said = fire(key)!.text;
  const hp = store.getSnapshot().view!.hp;
  expect(store.press(key)).toBeNull();
  const signs = new Set<string | undefined>();
  while (store.getSnapshot().view!.hp === hp) {
    signs.add(store.getSnapshot().intents.get("scene")?.text);
    clock.advance(20);
  }
  expect([...signs]).toEqual([said]);
  expect(said).toContain(String(hp - store.getSnapshot().view!.hp));
});
