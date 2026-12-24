// A won run's save is offered on the title, and CONTINUE opens its ending (ask G2-won-reload: a reload on the second
// game's won ending offered New run and Settings and no Continue, so its pictures and summary could not be reached
// again); a lost run's is not, its last page's only control going back to the title (ask T7-title-pages).

import { describe, expect, it } from "vitest";
import type { Kept } from "../src/app/early.ts";
import { titleOf } from "../src/app/early-draw.tsx";
import type { GameClient, GameShape } from "../src/game.ts";
import { boxOf } from "../src/layout/screens.ts";
import { memoryStore } from "../src/session/save.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { choose, rand, testStore } from "./helpers.ts";
import type { Store } from "../src/app/store.ts";

/** Plays a run on the page's own store to its end with `policy`, and returns how it ended. */
function playOut(store: Store<TinyShape>, clock: { advance(ms: number): void }, seed: number, policy: "greedy" | "random"): "won" | "lost" | null {
  const r = rand(seed);
  for (let i = 0; i < 600; i++) {
    const s = store.getSnapshot();
    if (s.legal.length === 0) return s.obs?.result ?? null;
    store.press(choose(policy, s.legal, r));
    // Past the moment after a replay the player did not start, when presses are not taken.
    clock.advance(1_000);
  }
  return null;
}

describe("a reload on a run's ending", () => {
  it("offers a won run's save and opens its ending; offers no lost run's", () => {
    const ends: Partial<Record<"won" | "lost", boolean>> = {};
    for (let seed = 1; seed <= 40 && (ends.won === undefined || ends.lost === undefined); seed++) {
      const storage = memoryStore();
      const { store, clock } = testStore({ storage, speed: "instant" });
      store.newRun("regular", { seed });
      const got = playOut(store, clock, seed, seed % 2 === 0 ? "greedy" : "random");
      if (got === null || ends[got] !== undefined) continue;
      const again = testStore({ storage, speed: "instant" }).store;
      const { save } = again.getSnapshot().shell;
      const offered = save.kind === "ok";
      ends[got] = offered;
      // The title is told it is won, so that it can say what is left of it.
      if (save.kind === "ok") expect(save.won).toBe(true);
      if (got === "won") {
        expect(again.continueRun()).toBe(true);
        expect(again.getSnapshot().obs?.result).toBe("won");
        expect(again.game.views.route(again.getSnapshot().model, again.getSnapshot().shell).view).toBe("ending");
      }
    }
    expect(ends).toEqual({ won: true, lost: false });
  });
});

// Regression (2026-12-22, from play): after a win CONTINUE stood first on the title, and all it did was play
// the ending again.
describe("the title over a saved run", () => {
  const buttons = (save: Kept["save"], size: { w: number; h: number }): string[] => {
    const fit = boxOf(size, tiny.forms ?? ["desk", "phone"]);
    if (!fit.ok) throw new Error("no box");
    const html = titleOf(tiny as unknown as GameClient<GameShape>, { save, runs: 1, streak: save === "won", device: null })(fit.box);
    return [...html.matchAll(/<button\b[^>]*>(.*?)<\/button>/gs)].map((m) => m[1]!.replace(/<small\b.*?<\/small>|<[^>]*>/gs, "").trim()).slice(0, 3);
  };

  it("goes back to one that goes on, and over one that is won begins the next first and says what is left of the other", () => {
    expect(buttons(true, { w: 1440, h: 900 })).toEqual(["Continue", "Regular", "Hard"]);
    expect(buttons("won", { w: 1440, h: 900 })).toEqual(["Regular", "Hard", "SEE THE ENDING"]);
    expect(buttons(false, { w: 1440, h: 900 }).slice(0, 2)).toEqual(["Regular", "Hard"]);
  });
});
