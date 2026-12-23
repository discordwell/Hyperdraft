// Every fight of the game as it goes on if she only ends her turns, for what must hold on the page of each.

import { createLog, legalActions, newRun, seed, startEncounter, step } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import type { Tried } from "../engine.tsx";
import { engine } from "../engine.tsx";
import { encounterOf } from "../table.tsx";

/** Six turns of each with so many foes or more, Soft and in Shell. */
export const fights = (foes: number): readonly { readonly id: string; readonly seen: readonly Tried[] }[] => Object.keys(game.content.cases as object).flatMap((id) => {
  const seen: Tried[] = [];
  let state = newRun(game, { seed: seed(1), difficulty: "hard" });
  state.run.act = Number(/^a(\d)/.exec(id)?.[1] ?? 1) as typeof state.run.act;
  startEncounter({ game, state, log: createLog(false) }, { caseId: id as never, soured: false, street: null });
  for (let turn = 1; turn <= 6 && state.screen.screen === "encounter"; turn++) {
    state.run.hp = state.run.maxHp;
    for (const block of [0, 20]) {
      state.screen.enc.player.block = block;
      const o = engine.observe(state) as Tried;
      if ((encounterOf(o)?.enemies.length ?? 0) >= foes) seen.push(o);
    }
    const end = legalActions(game, state).find((x) => x.action.t === "endTurn"), r = end === undefined ? null : step(game, state, end.action);
    if (r === null || !r.ok) break;
    state = r.state;
  }
  return seen.length === 0 ? [] : [{ id, seen }];
});
