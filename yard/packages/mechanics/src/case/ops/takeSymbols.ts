// The `takeSymbols` operation (The Murder Weapon). Unit: case track.
// Execute: pauses for any number of symbols off the open steps, one at a time (tear.ts); the `torn` count reads how many, of
// this blow alone where the card's words are done twice. A card that will hit nobody takes none, nor one with nobody left to hit,
// and with nothing on the open steps nothing is asked.
// Text: empty any number of circles on the open steps; in a case where any symbol goes on somebody himself in the end
// (lays.ts): , but not on Captain Royce. Regressions (a first player, 2026-12-25): only the card held over the Ragman said
// it, and two turns of symbols laid on him for it were lost; (a newcomer, 2026-12-28): between the cases it said "but not on
// a person", and he had seen circles on steps alone.

import type { OpModule } from "@yard/core";
import { beginStepChoice, enemyDef, hitsNobody, midSentence, progressSteps } from "@yard/core";
import { TEAR, torable } from "../tear.ts";

export const takeSymbols: OpModule<"takeSymbols"> = {
  execute(_op, ctx, es) {
    delete es.enc.turnState.torn;
    if (hitsNobody(ctx) || !es.enc.enemies.some((e) => e.uid === ctx.target)) return;
    beginStepChoice(es, { id: "case", ev: TEAR }, torable(es));
  },
  text(_op, tc) {
    const es = tc.combat?.es;
    const his = es === undefined ? [] : progressSteps(es.enc.progress).flatMap((s) => (s.filled ? [] : s.def.goals)).flatMap((g) => (g.goal === "defeat" && g.symbolWorth !== undefined && typeof g.enemy === "string" ? [g.enemy] : []));
    const who = his[0] === undefined ? null : midSentence(enemyDef(tc.game.content, his[0]).name);
    return `empty any number of circles on the open steps${who === null ? "" : `, but not on ${who}`}`;
  },
};
