// Whom you have pinned the case on (ops/pin.ts). The number is on the man (EnemyState.pinned); as he goes it is due
// (EncounterState.pinsDue), and the case's own settle places it once nothing his going fills is left to fill. Any end by
// damage counts, on their turn too, and so does a fall he gets up from; fleeing only where something of yours sent him.

import type { EncSim } from "../rules.ts";
import type { EffectSource, EnemyState } from "../state.ts";
import type { EnemyUid } from "../ids.ts";
import type { Op, PinOp } from "../ops.ts";
import { idiv } from "../math.ts";

/** How many wilds he is worth now. */
export const pinWorth = (e: Pick<EnemyState, "hp">, op: Pick<PinOp, "per">): number => idiv(Math.max(0, e.hp), op.per);

/** Whom a card that pins can be played on: those worth at least one. Null for a card that pins nobody. */
export function pinnable(targets: readonly EnemyState[], effect: readonly Op[]): EnemyUid[] | null {
  const op = effect.find((o) => o.op === "pin");
  return op === undefined || op.op !== "pin" ? null : targets.flatMap((e) => (pinWorth(e, op) > 0 ? [e.uid] : []));
}

/** Whether what was done to him is your doing: a card, a Habit, a relic, or somebody who owes you one, whose card it is. */
export const yourDoing = (source: EffectSource): boolean => source.src === "card" || source.src === "habit" || source.src === "relic";

/** He goes, and what he was pinned with is due; once for each pin, so whoever gets up again bears none. */
export function comesDue(es: EncSim, e: EnemyState): void {
  if (e.pinned === undefined) return;
  es.enc.pinsDue = [...(es.enc.pinsDue ?? []), { enemy: e.uid, n: e.pinned }];
  delete e.pinned;
}
