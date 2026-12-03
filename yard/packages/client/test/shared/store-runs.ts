// Plays runs through the client's Store, as the page does, with a manual clock
// and no storage, for tests that render screens or check the press path.

import { noir } from "@yard/content-noir";
import { rand, randomPolicy } from "@yard/sim";
import { Store } from "../../src/shared/app/store.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";

export function testStore(): { readonly store: Store; readonly clock: ManualClock } {
  const clock = new ManualClock();
  const store = new Store({ game: noir, clock, storage: null, strict: true, randomSeed: () => 1 });
  store.setSettings({ speed: "instant" });
  return { store, clock };
}

/** Plays random legal actions through store.press, calling `visit` at each state before acting. */
export function walkStore(seed: number, steps: number, visit: (store: Store, i: number) => void): void {
  const { store, clock } = testStore();
  store.newRun("regular", { seed, mode: "fixture" });
  clock.advance(1000);
  const r = rand(seed * 31 + 7);
  for (let i = 0; i < steps; i++) {
    const snap = store.getSnapshot();
    if (snap.screen === "room9") store.dismissRoom9();
    const obs = snap.obs;
    if (obs === null || obs.screen.view === "over") return;
    visit(store, i);
    const key = randomPolicy(r, obs.legal).key;
    const refused = store.press(key);
    if (refused !== null) throw new Error(`seed ${seed} step ${i}: ${key} refused: ${refused}`);
    // Past the 300 ms in which commit buttons ignore presses (SPEC §6.10).
    clock.advance(400);
  }
}
