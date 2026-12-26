// What a run won on Hard adds to the next (the owner, 2026-12-26: "that's actually fine if each hard win is adding an additional rule, but it
// needs to be revealed to the player that they're doing ascension runs!"). The shell keeps the level (packages/shell/src/session/harder.ts); what
// is said to him on every page is what `hard()`, `runLevel()` and the save say here.

import { expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { rand } from "../../../../packages/shell/test/helpers.ts";
import client from "../index.tsx";

/** The game with foes that fall to a blow and a health that does not go, so that chance wins the night. */
const easy: typeof client = {
  ...client,
  engine: {
    ...client.engine,
    step: (was, key) => {
      const s = structuredClone(was) as GameState;
      s.run.hp = s.run.maxHp;
      if (s.screen.screen === "encounter") for (const e of s.screen.enc.enemies) e.hp = Math.min(e.hp, 1);
      return client.engine.step(s, key);
    },
  },
};

it("a run won on the hardest that is open opens one rule more, which the next one there plays; he may take them off, and a saved run keeps its own", () => {
  const storage = memoryStore(), page = () => new Store({ randomSeed: () => 1, game: easy, clock: new ManualClock(), storage, replayer: fakeReplayer }), store = page();
  const begun = (s: typeof store, on: "regular" | "hard"): string | undefined => (s.newRun(on, { seed: 3, intro: false }), s.runLevel()?.name);
  const wins = (store: ReturnType<typeof page>): void => {
    const r = rand(7);
    for (let i = 0; i < 4000 && store.getSnapshot().legal.length > 0; i++) {
      const { legal } = store.getSnapshot();
      store.press(legal[Math.floor(r() * legal.length)]!.key);
      store.settleNow();
    }
    expect(store.ended()?.won).toBe(true);
  };
  expect(begun(store, "hard")).toBeUndefined();
  expect(store.hard()).toBeNull();
  wins(store);
  expect(store.ended()?.end?.opened).toBe(1);
  expect(store.hard()).toMatchObject({ at: 1, open: 1, fresh: true });
  expect(begun(store, "regular")).toBeUndefined();
  expect(begun(store, "hard")).toBe("Hard +1");
  wins(store);
  expect(store.past.last[0]).toMatchObject({ won: true, level: 1 });
  expect(store.hard()?.rules.map((x) => x.variant)).toEqual(client.harder!.slice(0, 2).map((x) => x.variant));
  expect(begun(store, "hard")).toBe("Hard +2");
  // Down to one, on this page and on the next, while the run that is saved has both.
  const next = page();
  next.stepHard(-1);
  expect(page().hard()).toMatchObject({ at: 1, open: 2, fresh: false });
  expect(next.continueRun()).toBe(true);
  expect(next.runLevel()?.name).toBe("Hard +2");
  expect(begun(next, "hard")).toBe("Hard +1");
  // Won with fewer than are open, it opens nothing, and he stays where he went down to.
  wins(next);
  expect(next.ended()?.end?.opened).toBeUndefined();
  expect(page().hard()).toMatchObject({ at: 1, open: 2, fresh: false });
}, 60_000);
