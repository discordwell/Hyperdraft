// Stand-ins for the run layer (unit U5) where the engine calls it: the case
// as played (no difficulty changes), enemy HP (the printed HP), and closing a
// case (recorded; the screen moves to the board).

import type { CaseDef, CaseTier, EnemyDef } from "../../../src/content.ts";
import type { CaseId } from "../../../src/ids.ts";
import type { EncSim, Game } from "../../../src/rules.ts";
import type { RunState } from "../../../src/state.ts";

export const closed: CaseId[] = [];

export const difficulty = {
  effectiveCase(game: Game, _run: RunState, id: CaseId, _soured: boolean): CaseDef {
    const def = game.content.cases[id];
    if (def === undefined) throw new Error(`no case ${id}`);
    return def;
  },
  enemyMaxHp(_game: Game, _run: RunState, _tier: CaseTier, enemy: EnemyDef): number {
    return enemy.hp;
  },
};

export const rewards = {
  closeCase(es: EncSim): void {
    closed.push(es.enc.caseId);
    es.state.screen = { screen: "board" };
  },
};
