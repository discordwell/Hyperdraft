// What an enemy is about to do to you, hit by hit, from the move he shows (rules 47, 57): what the counts `blows` and
// `blow` read, and what Mutual Friend turns round. Unit: engine (U1).

import type { Effect } from "../ops.ts";
import type { EncSim } from "../rules.ts";
import type { EffectCtx, EnemyState } from "../state.ts";
import { attackNow } from "../ops/attack.ts";
import { hisHits } from "../ops/playsYours.ts";
import { statusTableOf } from "../statuses.ts";
import { foeDeals } from "../mechanic.ts";
import { computeHit, factorsOf, isAttack } from "./damage.ts";
import { intentAction } from "./forecast.ts";
import { aboutToAttack } from "./intents.ts";
import { evalAmount, evalCondition } from "./interpreter.ts";

export type Blow = { readonly amount: number; readonly times: number; readonly flags?: readonly string[] };

/** The attacks this effect would make as things stand, before anybody's statuses. */
export function attacksIn(es: EncSim, effect: Effect, ctx: EffectCtx): Blow[] {
  return effect.flatMap((op) => {
    if (op.op === "if") return attacksIn(es, evalCondition(es, op.cond, ctx) ? op.then : op.else, ctx);
    if (op.op === "playsYours") return [...hisHits(es, op)];
    if (op.op !== "attack") return [];
    const now = attackNow(es, op, ctx);
    return [{ amount: evalAmount(es, now.amount, ctx), times: evalAmount(es, now.times, ctx), ...(now.flags === undefined ? {} : { flags: now.flags }) }];
  });
}

/** His hits on you at the end of this turn, one number each, as they would land now and before your Block; none if he is not about to attack. */
export function blowsOf(es: EncSim, him: EnemyState): number[] {
  if (him.intent === null || !aboutToAttack(es, him)) return [];
  const { def, ctx } = intentAction(es, { actor: "enemy", uid: him.uid }, him.intent);
  const f = factorsOf(es, { unit: "enemy", uid: him.uid });
  return attacksIn(es, def.effect, ctx).flatMap((a) =>
    Array.from({ length: Math.max(0, a.times) }, () => computeHit(foeDeals(es, ctx.source, a.amount), him.statuses, es.enc.player.statuses, isAttack(ctx.source, "attack"), f, statusTableOf(es.game))),
  );
}
