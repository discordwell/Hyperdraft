// The `attack` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: An enemy attack intent on the player: N hits of computeHit with the enemy's statuses (rules 64-67).
// Text, for example: attack for 2 (intent text: "Bite 2" comes from the action name plus this)
//
// The clause is "2 damage" or "3 damage twice", as section 6.4 writes intents
// ("Jostle (4 damage)"); the renderer prints an action that is one attack as
// "Bite 2". Several hits are one frame each, so the player can fall to 0 HP
// between them (rule 69). An enemy that is gone does nothing.

import type { OpModule, TextCtx } from "../rules.ts";
import { computeHit, dealHit, hitFactors, isAttack } from "../engine/damage.ts";
import { statusesOf } from "../engine/statuses.ts";
import { statusTableOf } from "../statuses.ts";
import { actorOf, evalAmount, pushInOrder, selectEnemies } from "../engine/interpreter.ts";
import { hitsPhrase, quantity, words } from "../text/grammar.ts";
import { foeDeals, mechHitWords } from "../mechanic.ts";

export const attack: OpModule<"attack"> = {
  execute(op, ctx, es) {
    const attacker = actorOf(ctx);
    if (attacker?.unit === "enemy" && selectEnemies(es, { sel: "self" }, ctx).length === 0) return;
    // The number of hits is read once, as the attack starts (rule 68).
    const hits = evalAmount(es, op.times, ctx);
    if (hits === 1) {
      dealHit(es, ctx.source, attacker, { unit: "player" }, foeDeals(es, ctx.source, evalAmount(es, op.amount, ctx)), isAttack(ctx.source, "attack"), op.flags);
      return;
    }
    const one = { ...op, times: 1 };
    pushInOrder(es, Array.from({ length: Math.max(0, hits) }, () => ({ op: one, ctx })));
  },
  text(op, tc) {
    const hits = hitsPhrase(tc, op.times);
    return `${words(quantity(tc, op.amount, () => "damage", { fix: (n) => shownAttack(tc, n) }), hits)}${hitWordsText(tc, op)}`;
  },
};

/**
 * The hit's words from the game's modules, in brackets after its number: " (reaches past your walls)"; "" with none
 * (T5 r1 finding F1). On a fight's intent the modules are given the fight and the foe that hits (Mechanic.hitWords `at`).
 */
export function hitWordsText(tc: TextCtx, op: { readonly flags?: readonly string[] }): string {
  const actor = tc.combat === null ? null : actorOf(tc.combat.ctx);
  const at = tc.combat !== null && actor?.unit === "enemy" ? { es: tc.combat.es, enemy: actor.uid } : undefined;
  const said = mechHitWords(tc.game, op.flags, at);
  return said.length === 0 ? "" : ` (${said.join("; ")})`;
}

/** Rule 47: the hit as it would land now on the player, before Block; the printed number outside combat. */
export function shownAttack(tc: TextCtx, amount: number): number {
  const combat = tc.combat;
  if (combat === null) return amount;
  const { es, ctx } = combat;
  const attacker = actorOf(ctx);
  const attackerStatuses = attacker !== null && selectEnemies(es, { sel: "self" }, ctx).length > 0 ? statusesOf(es, attacker) : null;
  return computeHit(foeDeals(es, ctx.source, amount), attackerStatuses, es.enc.player.statuses, isAttack(ctx.source, "attack"), hitFactors(es.game.content.tuning), statusTableOf(es.game));
}
