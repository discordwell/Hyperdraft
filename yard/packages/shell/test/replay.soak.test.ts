// The press path under replay (SPEC §3.2 rule 4, §3.4): through whole random and greedy runs at every speed, with a
// skip now and then and a press during the player's own replay, the store's presented view ends every step on the
// engine's view of the newest state, the page draws the newest observation once the replay settles, and no fold fails.

import { describe, expect, it } from "vitest";
import { INERT_MS } from "../src/app/store.ts";
import { engine } from "./fixture/engine.ts";
import { choose, rand, testStore } from "./helpers.ts";

describe("the store's replays", () => {
  it("land on the engine's view after every step, at every speed and with skips", () => {
    for (const speed of ["normal", "fast", "instant"] as const)
      for (const policy of ["random", "greedy"] as const)
        for (let seed = 1; seed <= 8; seed++) {
          const { store, clock } = testStore({ speed });
          store.newRun("regular", { seed, mode: "fixture" });
          const r = rand(seed * 101);
          for (let i = 0; i < 300 && store.getSnapshot().legal.length > 0; i++) {
            const key = choose(policy, store.getSnapshot().legal, r);
            const res = store.press(key);
            if (res === "skipped" || res === "inert") {
              clock.advance(INERT_MS + 1);
              continue;
            }
            expect(res, key).toBeNull();
            if (r() < 0.3) store.skip();
            for (let t = 0; t < 5000 && store.getSnapshot().shell.busy && r() < 0.95; t += 37) clock.advance(37);
            if (!store.getSnapshot().shell.busy) {
              const s = store.currentSession()!;
              expect(engine.differ(store.replayer.view(), s.view())).toBeNull();
              expect(store.getSnapshot().model.shown).toBe(store.getSnapshot().obs);
            }
          }
          expect(store.errors).toEqual([]);
          expect(store.replayer.errors).toEqual([]);
        }
  });
});
