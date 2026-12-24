// Undo on Hard (SPEC §6.9; game.ts `Engine.undoable`; Regular's goes further, way.test.ts): it takes back only steps that showed nothing hidden, a step that showed
// something clears what could be taken back, and a step taken again after an undo lands where it did.

import { describe, expect, it } from "vitest";
import { Session } from "../src/session/session.ts";
import { engine } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { choose, rand } from "./helpers.ts";

describe("undo", () => {
  it("takes back only steps that revealed nothing, and a redo matches", () => {
    let undone = 0;
    for (const policy of ["random", "greedy"] as const)
      for (let seed = 1; seed <= 30; seed++) {
        const s = Session.newRun(tiny, { seed, difficulty: "hard", variant: null }, { mode: "fixture", store: null, profile: engine.profiles.fresh });
        const r = rand(seed * 31);
        for (let i = 0; i < 200 && s.legal().length > 0; i++) {
          const before = s.obs();
          const key = choose(policy, s.legal(), r);
          const c = s.act(key);
          if (!c.ok) throw new Error(c.reason);
          const after = s.obs();
          if (c.committed.action.t !== "play") expect(s.undoDepth(), key).toBe(0);
          if (s.undoDepth() > 0 && r() < 0.4) {
            expect(s.undo()).toBe(true);
            expect(s.obs()).toEqual(before);
            expect(s.act(key).ok).toBe(true);
            expect(s.obs()).toEqual(after);
            undone++;
          }
        }
      }
    expect(undone).toBeGreaterThan(20);
  });
});
