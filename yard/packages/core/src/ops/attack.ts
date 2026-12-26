// The `attack` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: An enemy attack intent on the player: N hits of computeHit with the enemy's statuses (rules 64-67).
// Text, for example: attack for 2 (intent text: "Bite 2" comes from the action name plus this)
//
// The clause is "2 damage" or "3 damage twice", as section 6.4 writes intents
// ("Jostle (4 damage)"); the renderer prints an action that is one attack as
// "Bite 2". Several hits are one frame each, so the player can fall to 0 HP
// between them (rule 69). An enemy that is gone does nothing.

import type { EncSim, OpModule, TextCtx } from "../rules.ts";
import type { AttackOp } from "../ops.ts";
import type { EffectCtx } from "../state.ts";
import { computeHit, dealHit, hitFactors, isAttack } from "../engine/damage.ts";
import { statusesOf } from "../engine/statuses.ts";
import { statusTableOf } from "../statuses.ts";
import { actorOf, evalAmount, pushInOrder, selectEnemies } from "../engine/interpreter.ts";
import { hitsPhrase, quantity, words } from "../text/grammar.ts";
import { foeDeals, mechFoeAttack, mechHitWords } from "../mechanic.ts";

export const attack: OpModule<"attack"> = {
  execute(said, ctx, es) {
    const attacker = actorOf(ctx);
    if (attacker?.unit === "enemy" && selectEnemies(es, { sel: "self" }, ctx).length === 0) return;
    const op = attackNow(es, said, ctx);
    // The number of hits is read once, as the attack starts (rule 68).
    const hits = evalAmount(es, op.times, ctx);
    if (hits === 1) {
      dealHit(es, ctx.source, attacker, { unit: "player" }, foeDeals(es, ctx.source, evalAmount(es, op.amount, ctx)), isAttack(ctx.source, "attack"), op.flags);
      return;
    }
    const one = { ...op, times: 1 };
    pushInOrder(es, Array.from({ length: Math.max(0, hits) }, () => ({ op: one, ctx })));
  },
  text(said, tc) {
    const op = tc.combat === null ? said : attackNow(tc.combat.es, said, tc.combat.ctx);
    // A foe's hit that a module gives no times to land (`FoeRules.attack`: the Adder's heads that are gone) has no words.
    if (op.sized === true && op.times === 0) return "";
    const hits = hitsPhrase(tc, op.times);
    const size = sizedByWords(tc, op) ? "damage" : quantity(tc, op.amount, () => "damage", { fix: (n) => shownAttack(tc, n, op.landed) });
    return `${words(size, hits)}${hitWordsText(tc, op)}`;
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

/**
 * Whether a module's words tell the hit's size, which its move leaves at 0 until a fight gives it: "damage (as much as the
 * Shell you wear)". A game that sized the hit itself (`sized`) means its 0.
 */
export const sizedByWords = (tc: TextCtx, op: AttackOp): boolean => tc.combat === null && op.sized !== true && op.amount === 0 && hitWordsText(tc, op) !== "";

/** An attack as it lands now: as its move says it, or as a module sizes a foe's (mechanic.ts `FoeRules.attack`), read once. */
export function attackNow(es: EncSim, op: AttackOp, ctx: EffectCtx): AttackOp {
  if (ctx.source.src !== "enemy" || op.sized === true) return op;
  const now = mechFoeAttack(es, ctx.source.enemy, { amount: evalAmount(es, op.amount, ctx), times: evalAmount(es, op.times, ctx), flags: op.flags ?? [] });
  return now === null ? op : { ...op, ...now, sized: true };
}

/** Rule 47: the hit as it would land now on the player, before Block; the printed number outside combat, and of a blow that has landed. */
export function shownAttack(tc: TextCtx, amount: number, landed?: true): number {
  const combat = tc.combat;
  if (combat === null || landed === true) return amount;
  const { es, ctx } = combat;
  const attacker = actorOf(ctx);
  const attackerStatuses = attacker !== null && selectEnemies(es, { sel: "self" }, ctx).length > 0 ? statusesOf(es, attacker) : null;
  return computeHit(foeDeals(es, ctx.source, amount), attackerStatuses, es.enc.player.statuses, isAttack(ctx.source, "attack"), hitFactors(es.game.content.tuning), statusTableOf(es.game));
}
