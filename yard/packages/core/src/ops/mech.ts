// The `mech` operation: a word to a game's module. An enemy's (X4b; mechanic.ts Mechanic.enemyOp): delve's rime, a
// foe's move that freezes the course's blocks with no hit. A card's (ask T3-card-mech; Mechanic.cardOp): the third
// game's bars, days and pot, with the enemy the card was aimed at (ask T3-card-aim).
// Execute: the module the op names does `ev` with `n` as read now; a risk module's under the L62 comparison. A card's
// operation with a `target` does nothing once its enemy is gone (rule 70), and is done with none where the module plays
// the card at nobody (Mechanic.atNobody).
// Text: the module's words for it ("rimes 1 block", "put up 3 bars"): a card's in the player's voice, an enemy's in its.

import type { Game, OpModule, TextCtx } from "../rules.ts";
import type { MechOp } from "../ops.ts";
import type { WordHit } from "../mechanic.ts";
import { mechAtNobody, mechCardOp, mechCardOpText, mechEnemyOp, mechEnemyOpHit, mechEnemyOpNow, mechEnemyOpText, mechOwnOp, mechOwnOpText, modulesOf } from "../mechanic.ts";
import { evalAmount, selectEnemies } from "../engine/interpreter.ts";
import { enemyByUid } from "../engine/lookup.ts";
import { quantity, voiceOf } from "../text/grammar.ts";
import { shownAttack } from "./attack.ts";

export const mech: OpModule<"mech"> = {
  execute(op, ctx, es) {
    const n = evalAmount(es, op.n, ctx);
    if (mechOwnOp(es, op, n, ctx)) return;
    if (ctx.source.src !== "card") return mechEnemyOp(es, op, n, ctx.source.src === "enemy" ? ctx.source.enemy : null);
    const target = selectEnemies(es, { sel: "chosen" }, ctx)[0] ?? null;
    if (op.target !== undefined && target === null && (ctx.target !== null || !mechAtNobody(es, ctx.source.card))) return;
    mechCardOp(es, op, n, { card: ctx.source.card, target, ...(ctx.how === undefined ? {} : { how: ctx.how }) });
  },
  text(op, tc) {
    const own = mechOwnOpText(tc.game, op);
    if (own !== null) return own;
    if (voiceOf(tc) === "it" || !takesCards(tc.game, op.id)) return mechEnemyOpText(tc.game, op, shownNow(op, tc));
    return mechCardOpText(tc.game, op, (noun) => quantity(tc, op.n, noun), tc.relics ?? tc.combat?.es.run.relics);
  },
};

/** The number of a foe's word on the fight this text is of (Mechanic.enemyOp `now`), and what it lands for where it is a hit's (`hit`); absent off a fight and for no foe's word, where it is as written. */
function shownNow(op: MechOp, tc: TextCtx): { n: number; lands?: number; says?: WordHit["says"] } | undefined {
  const by = tc.combat?.ctx.source;
  if (tc.combat === null || by?.src !== "enemy" || enemyByUid(tc.combat.es, by.enemy) === null) return undefined;
  const n = mechEnemyOpNow(tc.combat.es, op, evalAmount(tc.combat.es, op.n, tc.combat.ctx), by.enemy);
  const hit = mechEnemyOpHit(tc.combat.es, op, n, by.enemy);
  return hit === null ? { n } : { n, lands: hit.n > 0 ? shownAttack(tc, hit.n) : 0, ...(hit.says === undefined ? {} : { says: hit.says }) };
}

/** Whether the module a mech operation names takes a card's operation (`cardOp`). */
const takesCards = (game: Game, id: string): boolean => modulesOf(game).some((m) => m.id === id && m.cardOp !== undefined);
