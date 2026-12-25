// The players that measure the game (players/): what they must not do, or every number they give is wrong.

import { expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { actionKey, createLog, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { publicModel } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { PILOTS } from "../players/run.ts";

/** Less than the 24 she loses if she plays nothing. */
const HP = 5;

// 2026-12-23: a life with little hope was worth less to them than death, so they ended turns in which three Plates would have saved them. Of eleven deaths in one room five were such.
it("whoever knows the game does not die with the Plates in the hand that stop the blow", () => {
  let state = newRun(game, { seed: seed(4), difficulty: "regular", deck: Array.from({ length: 5 }, () => ({ card: "plate", upgraded: false })) } as never);
  state.run.act = 3 as never;
  state.run.relics = [];
  state.run.hp = HP;
  startEncounter({ game, state, log: createLog(false) }, { caseId: "a3_seam" as never, soured: false, street: null });
  const p = PILOTS["knows"]!();
  for (let n = 0; n < 9 && state.screen.screen === "encounter" && state.screen.enc.turn === 1; n++) {
    const move = p.fight(game, state, observe(game, state), () => 0);
    const done = step(game, state, observe(game, state).legal.find((l) => l.key === (typeof move === "string" ? move : actionKey(move)))!.action);
    if (!done.ok) throw new Error("refused");
    state = done.state;
  }
  // Three Gentlemen deal 33, and she walks in with 9 Shell. Three Plates stop 21 more.
  expect([state.screen.screen, state.run.hp]).toEqual(["encounter", HP - 3]);
});

// Regression (2026-12-24): the King's Tongue drew its orders anew from the seed each time it was asked, so that whoever thought on a copy of the fight, which has a seed of its own, kept orders the page did not show.
it("a copy with all that is hidden dealt again shows the page's own foes, whatever stands there and for eight turns", () => {
  const shown = (state: GameState): unknown => {
    const { screen } = observe(game, state);
    return screen.view === "encounter" ? screen.enemies.map((e) => [e.enemy, e.hp, e.block, e.intent, e.traits]) : null;
  };
  for (const { id, act } of Object.values(game.content.cases)) {
    let state = newRun(game, { seed: seed(6), difficulty: "hard", deck: Array.from({ length: 5 }, () => ({ card: "plate", upgraded: false })) } as never);
    Object.assign(state.run, { act, relics: [], hp: 9000, maxHp: 9000 });
    startEncounter({ game, state, log: createLog(false) }, { caseId: id, soured: false, street: null });
    for (let turn = 1; turn <= 8 && state.screen.screen === "encounter"; turn++) {
      const { sample } = publicModel(game, state);
      expect([shown(sample(1)), shown(sample(2))], `${id}, turn ${turn}`).toEqual([shown(state), shown(state)]);
      const ended = step(game, state, observe(game, state).legal.find((l) => l.key.startsWith("end"))!.action);
      if (!ended.ok) throw new Error("refused");
      state = ended.state;
    }
  }
});
