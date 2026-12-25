// The store remembers the enemies of the fight on screen by uid (store.ts `knownEnemies`: a dying one's name, the figure
// a cast person is drawn as). Every fight numbers its enemies from 1 again, so what it remembered of the last fight is
// no one's in the next. Regression (the join's look, a trunk fault): a run played into the Jungle under the Viaduct drew
// the Jungle Buzzard, its enemy 1, at the height of an earlier fight's enemy 1 (40% taller, its intent chip with it),
// since the memory kept that enemy, and its figure, under the uid while the hit points matched.

import { describe, expect, it } from "vitest";
import { enemyUid, newRun, seed } from "@yard/core";
import { noir } from "@yard/content-noir";
import { oneBlowLeft, saveSession } from "../../src/shared/hooks/fixtures.ts";
import type { Store } from "../../src/shared/app/store.ts";
import { testStore } from "./store-runs.ts";

describe("the store's memory of the enemies", () => {
  it("forgets the last fight's enemies when the next fight starts, so a new enemy 1 is never the old one", () => {
    const { store, clock } = testStore();
    const press = (key: string) => {
      expect(store.press(key), key).toBeNull();
      store.timeline.finish();
      clock.advance(400);
    };
    const remembered = (s: Store) => {
      const o = s.getSnapshot().obs!;
      return o.screen.view === "encounter" ? { case: o.screen.case.id, standing: o.screen.enemies, known: s.getSnapshot().knownEnemies } : null;
    };
    // The run's first fight, with two of a kind left who fall at a blow each: the second wears another coat than the first.
    const state = oneBlowLeft(newRun(noir, { seed: seed(1), difficulty: "regular" }));
    if (state.screen.screen !== "encounter") throw new Error("no first fight");
    const [one] = state.screen.enc.enemies;
    state.screen.enc.enemies.push({ ...structuredClone(one!), uid: enemyUid(one!.uid + 1) });
    store.load(saveSession(noir, state));
    clock.advance(1000);
    const first = remembered(store)!;
    expect([...first.known.values()].map((k) => k.coat)).toEqual([0, 1]);
    // Both blows, the rewards, and the first lead that is a fight, all by the store's own presses.
    for (let n = 0; n < 60; n++) {
      const now = remembered(store);
      if (now !== null && now.case !== first.case) break;
      const legal = store.getSnapshot().obs!.legal;
      press((legal.find((l) => l.action.t === "follow" || (l.action.t === "play" && l.action.target !== null)) ?? legal[0]!).key);
    }
    const next = remembered(store)!;
    expect(next.case).not.toBe(first.case);
    expect(next.standing.map((e) => e.uid)).toContain(first.standing[1]!.uid);
    for (const e of next.standing) expect(next.known.get(e.uid), `enemy ${e.uid}`).toMatchObject({ enemy: e.enemy, cast: e.cast, maxHp: e.maxHp });
    // As a page opened on this fight has them, which never saw the one before: whom each is drawn as, and his coat.
    const fresh = testStore().store;
    fresh.load(saveSession(noir, structuredClone(store.currentSession()!["state"])));
    expect([...next.known]).toEqual([...remembered(fresh)!.known]);
  });
});
