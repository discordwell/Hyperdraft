// The `turnAround` operation (Mutual Friend). Unit: operations and text.
// Execute: the attack the chosen enemy is about to make lands on every other enemy, left to right, with his statuses and
// theirs as it would with yours (rules 64-67), and he Hesitates. What else he was about to do is lost with it. Nothing if
// he is not about to attack. Alone, he hits nobody.
// Text: its attack lands on every other enemy, not on you

import type { EnemyUid } from "../ids.ts";
import type { EncSim, OpModule } from "../rules.ts";
import { attacksIn } from "../engine/blows.ts";
import { dealHit } from "../engine/damage.ts";
import { intentAction } from "../engine/forecast.ts";
import { aboutToAttack } from "../engine/intents.ts";
import { touchable } from "../engine/lookup.ts";
import { selectEnemies } from "../engine/interpreter.ts";
import { hesitate } from "./changeIntent.ts";

/** The attack this one is about to make lands on these, left to right, and not on you. Nothing if he is about to do something else. */
export function swingAt(es: EncSim, uid: EnemyUid, at: readonly EnemyUid[]): void {
  const him = es.enc.enemies.find((e) => e.uid === uid);
  if (him === undefined || him.intent === null || !aboutToAttack(es, him)) return;
  const { def, ctx: his } = intentAction(es, { actor: "enemy", uid }, him.intent);
  const attacks = attacksIn(es, def.effect, his);
  for (const other of at)
    for (const a of attacks)
      for (let hit = 0; hit < a.times; hit++) dealHit(es, his.source, { unit: "enemy", uid }, { unit: "enemy", uid: other }, a.amount, true, a.flags);
}

export const turnAround: OpModule<"turnAround"> = {
  execute(op, ctx, es) {
    const uid = selectEnemies(es, op.target, ctx)[0];
    const him = es.enc.enemies.find((e) => e.uid === uid);
    if (him === undefined || him.intent === null || !aboutToAttack(es, him)) return;
    swingAt(es, him.uid, touchable(es).filter((e) => e.uid !== him.uid).map((e) => e.uid));
    if (es.enc.outcome === null) hesitate(es, him.uid);
  },
  text() {
    return "its attack lands on every other enemy, not on you";
  },
};
