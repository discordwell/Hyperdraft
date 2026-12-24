// The `takeSymbols` operation (The Murder Weapon). Unit: case track.
// Execute: pauses for any number of symbols off the open steps, one at a time (tear.ts); the `torn` count reads how many, of
// this blow alone where the card's words are done twice. A card that will hit nobody takes none, nor one with nobody left to hit,
// and with nothing on the open steps nothing is asked.
// Text: take any number of symbols off the open steps; while any symbol goes on a man himself (lays.ts): , but not off Captain Royce

import type { OpModule } from "@yard/core";
import { beginStepChoice, enemyDef, hitsNobody, midSentence, onHimself, openSteps } from "@yard/core";
import { TEAR, torable } from "../tear.ts";

export const takeSymbols: OpModule<"takeSymbols"> = {
  execute(_op, ctx, es) {
    delete es.enc.turnState.torn;
    if (hitsNobody(ctx) || !es.enc.enemies.some((e) => e.uid === ctx.target)) return;
    beginStepChoice(es, { id: "case", ev: TEAR }, torable(es));
  },
  text(_op, tc) {
    const es = tc.combat?.es;
    const him = es === undefined ? undefined : openSteps(es.enc.progress).find((s) => onHimself(s.def) !== null)?.def.goals[0];
    const kept = him?.goal !== "defeat" || typeof him.enemy !== "string" ? "" : `, but not off ${midSentence(enemyDef(tc.game.content, him.enemy).name)}`;
    return `take any number of symbols off the open steps${kept}`;
  },
};
