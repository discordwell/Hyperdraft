// The next run, shown on the last page of the one before it (app/store.ts `nextRun`): the run that is shown is the run that begins.

import { describe, expect, it } from "vitest";
import { memoryStore } from "../src/session/save.ts";
import { testStore } from "./helpers.ts";

/** Seeds one after another, as a browser would draw them. */
const draws = () => {
  let n = 40;
  return () => ++n;
};

describe("the next run", () => {
  it("is the one that begins, on either difficulty, and is shown the same however often it is asked for", () => {
    for (const difficulty of ["regular", "hard"] as const) {
      const { store } = testStore({ storage: memoryStore(), randomSeed: draws() });
      const shown = store.nextRun(difficulty);
      expect(store.nextRun(difficulty)).toEqual(shown);
      store.newRun(difficulty);
      expect(store.obs()).toEqual(shown);
    }
  });

  it("is the same on a page loaded again, which a newer build does before a run begins", () => {
    const storage = memoryStore(), shown = testStore({ storage, randomSeed: draws() }).store.nextRun();
    const { store } = testStore({ storage, randomSeed: () => 7 });
    expect(store.nextRun()).toEqual(shown);
    store.newRun("regular");
    expect(store.obs()).toEqual(shown);
  });

  it("is another one once it has begun, also where nothing can be stored", () => {
    for (const storage of [memoryStore(), null]) {
      const { store } = testStore({ storage, randomSeed: draws() });
      const first = store.nextRun();
      store.newRun("regular");
      expect(store.nextRun()).not.toEqual(first);
    }
  });

  it("is no run of a test's or of a seed that was named", () => {
    const { store } = testStore({ storage: memoryStore(), randomSeed: draws() });
    const shown = store.nextRun();
    store.newRun("regular", { mode: "fixture" });
    store.newRun("regular", { seed: 3 });
    expect(store.nextRun()).toEqual(shown);
  });
});
