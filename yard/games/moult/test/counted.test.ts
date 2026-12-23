// What the page counts from a step's events is what the engine has. The Queue's next suit and Loy in her cast changed a
// foe's health without a word in the log, so the page showed 26 where there were 37, and jumped (2026-12-23). Every fight is
// played here at random, the foes low enough that they fall, climb, get up and change.

import { expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { createLog, foldEvents, legalActions, newRun, projectView, seed, startEncounter, statusTableOf, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";

const FIGHTS = Object.values(game.content.cases).map((c) => c.id as string);

it.each(FIGHTS)("%s: the page's count holds", (id) => {
  for (const n of [1, 2, 3]) {
    let state: GameState = newRun(game, { seed: seed(n), difficulty: "hard", deck: Array.from({ length: 12 }, (_, i) => ({ card: i % 3 === 0 ? "plate" : "cut", upgraded: false })) } as never);
    Object.assign(state.run, { act: Number(id.slice(1, 2)), hp: 900, maxHp: 900 });
    startEncounter({ game, state, log: createLog(false) }, { caseId: id as never, soured: false, street: null });
    let roll = n * 7919;
    for (let i = 0; i < 60 && state.screen.screen === "encounter"; i++) {
      const { enc } = state.screen;
      enc.player.energy = Math.max(enc.player.energy, 2);
      for (const e of enc.enemies) e.hp = Math.min(e.hp, 14);
      const all = legalActions(game, state), does = all.filter(({ action }) => action.t !== "endTurn");
      roll = (roll * 48271) % 2147483647;
      const { action } = i % 5 === 4 || does.length === 0 ? all.find((l) => l.action.t === "endTurn")! : does[roll % does.length]!;
      const went = step(game, state, action);
      if (!went.ok) throw new Error(`refused: ${JSON.stringify(action)}`);
      const count = foldEvents(projectView(state), went.events, statusTableOf(game)).encounter?.enemies ?? null, real = projectView(went.state).encounter?.enemies ?? null;
      expect(count === null || real === null ? null : count.map((e) => [e.uid, e.hp, e.block]), JSON.stringify(action)).toEqual(real === null || count === null ? null : real.map((e) => [e.uid, e.hp, e.block]));
      state = went.state;
    }
  }
});
