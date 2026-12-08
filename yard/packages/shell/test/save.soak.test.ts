// A reload restores the moment (SPEC §16): after every step of random and greedy fixture runs, the save written loads
// to the same observation and the same legal actions.

import { describe, expect, it } from "vitest";
import { memoryStore, readSlot } from "../src/session/save.ts";
import { Session, expectOf } from "../src/session/session.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { engine } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { choose, rand } from "./helpers.ts";

describe("saves", () => {
  it("restore the exact moment after every step", () => {
    for (const policy of ["random", "greedy"] as const)
      for (let seed = 1; seed <= 20; seed++) {
        const store = memoryStore();
        const s = Session.newRun(tiny, { seed, difficulty: "regular", variant: null }, { mode: "run", store, profile: engine.profiles.fresh });
        const r = rand(seed);
        for (let i = 0; i < 200 && s.legal().length > 0; i++) {
          s.act(choose(policy, s.legal(), r));
          const o = readSlot<TinyShape>(store, expectOf(tiny));
          if (o.kind !== "ok") throw new Error(`seed ${seed}: ${o.kind}`);
          const back = Session.resume(tiny, o.envelope, { store: null });
          expect(back.obs()).toEqual(s.obs());
          expect(back.legal().map((l) => l.key)).toEqual(s.legal().map((l) => l.key));
        }
      }
  });
});
