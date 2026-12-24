// The client's Store as the page makes it, with a manual clock and no storage but what it is given,
// for tests that render screens or check the press path.

import type { Game } from "@yard/core";
import { noir } from "@yard/content-noir";
import { Store } from "../../src/shared/app/store.ts";
import type { KeyValueStore } from "../../src/shared/session/save.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";

export function testStore(game: Game = noir, storage: KeyValueStore | null = null): { readonly store: Store; readonly clock: ManualClock } {
  const clock = new ManualClock();
  const store = new Store({ game, clock, storage, strict: true, randomSeed: () => 1 });
  store.setSettings({ speed: "instant" });
  return { store, clock };
}
