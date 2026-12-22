// The store remembers the enemies of the fight on screen by uid (store.ts `knownEnemies`: a dying one's name, the figure
// a cast person is drawn as). Every fight numbers its enemies from 1 again, so what it remembered of the last fight is
// no one's in the next. Regression (the join's look, a trunk fault): a run played into the Jungle under the Viaduct drew
// the Jungle Buzzard, its enemy 1, at the height of an earlier fight's enemy 1 (40% taller, its intent chip with it),
// since the memory kept that enemy, and its figure, under the uid while the hit points matched.

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { legalAction, newRun, observe, seed, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { SKILLS, makeBot, parseFlags, publicModel, splitFlags } from "@yard/sim";
import { saveSession } from "../../src/shared/hooks/fixtures.ts";
import { testStore } from "./store-runs.ts";

describe("the store's memory of the enemies", () => {
  it("forgets the last fight's enemies when the next fight starts, so a new enemy 2 is never the old one", () => {
    // The expert's run on seed 1056003 (as `pnpm game:frames` records it): Ashworth's study has the footman, a Goon, as
    // enemy 2 (18 HP); Ninth Street, the next fight, a Pickpocket as enemy 2 (18 HP).
    const bot = makeBot(noir, parseFlags(splitFlags(SKILLS.expert.flags)).spec);
    bot.reset();
    let state: GameState = newRun(noir, { seed: seed(1056003), difficulty: "regular" });
    const decide = () => bot.decide(observe(noir, state), publicModel(noir, state)).key;
    const advance = (key: string) => {
      const legal = legalAction(noir, state, key)!;
      const r = step(noir, state, legal.action, { events: true });
      if (!r.ok) throw new Error(`refused ${key}`);
      state = r.state;
    };
    const caseOn = (s: GameState) => (s.screen.screen === "encounter" ? s.screen.enc.caseId : null);
    for (let n = 0; n < 400 && caseOn(state) !== "ashworth_study"; n++) advance(decide());
    expect(caseOn(state)).toBe("ashworth_study");
    const { store, clock } = testStore();
    store.load(saveSession(noir, structuredClone(state)));
    clock.advance(400);
    expect(store.getSnapshot().knownEnemies.get(2)).toMatchObject({ enemy: "goon", cast: "the footman" });
    // On through the study and its rewards into the next fight, by the store's own presses.
    for (let n = 0; n < 400 && caseOn(state) !== "ninth_street_shakedown"; n++) {
      const key = decide();
      expect(store.press(key), key).toBeNull();
      store.timeline.finish();
      clock.advance(400);
      advance(key);
    }
    expect(caseOn(state)).toBe("ninth_street_shakedown");
    const obs = store.getSnapshot().obs!;
    const standing = obs.screen.view === "encounter" ? obs.screen.enemies : [];
    expect(standing.find((e) => e.uid === 2)).toMatchObject({ enemy: "pickpocket" });
    for (const e of standing) expect(store.getSnapshot().knownEnemies.get(e.uid), `enemy ${e.uid}`).toMatchObject({ enemy: e.enemy, cast: e.cast, maxHp: e.maxHp });
    // The expert's two fights take 2.5 s alone on the doubled pool (2026-12-20); the default 5 s cut the test off
    // beside the suite's other files on a loaded machine.
  }, 30_000);
});
