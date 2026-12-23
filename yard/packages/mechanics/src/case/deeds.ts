// Deeds (docs/yard/four-dollars/fights.md, part 5; core content.ts DeedGoal): a step filled by something done, and what
// has been done of it, seen here for every fight: a blow, a man left with little, a man down on his turn, a busy turn.
// A room's own rule counts its own with `didDeed`.

import type { Deed, DeedGoal, EncSim, EnemyId, StepState } from "@yard/core";
import { openSteps } from "@yard/core";
import { settle } from "./steps.ts";

export const deedOf = (s: StepState): DeedGoal | undefined => s.def.goals.find((g): g is DeedGoal => g.goal === "deed");

/** Marks a deed done once more on every open step that asks for one like it; `last` is what it came to. Then the case reads itself again. */
function did(es: EncSim, asks: (d: Deed) => boolean, last: number): void {
  if (es.enc.outcome !== null) return;
  let any = false;
  for (const s of openSteps(es.enc.progress)) {
    const goal = deedOf(s);
    if (goal === undefined || !asks(goal.deed)) continue;
    s.deeds = { times: (s.deeds?.times ?? 0) + 1, last };
    any = true;
  }
  if (any) settle(es);
}

/** The room's own rule says it was done. */
export const didDeed = (es: EncSim, last: number): void => did(es, (d) => d.did === "rule", last);

/** A hit of yours on one of them has landed, `amount` before his Block. */
export function sawBlow(es: EncSim, enemy: EnemyId, amount: number): void {
  did(es, (d) => d.did === "blow" && d.enemy === enemy && amount >= d.atLeast, amount);
}

/** One of them went down. */
export function sawDown(es: EncSim, enemy: EnemyId): void {
  did(es, (d) => d.did === "downOn" && d.enemy === enemy && d.turn === es.enc.turn, es.enc.turn);
}

/** Your turn is ending, the pitch placed. */
export function sawTurn(es: EncSim): void {
  for (const e of [...es.enc.enemies]) did(es, (d) => d.did === "leaves" && d.enemy === e.enemy && e.hp >= 1 && e.hp <= d.atMost && (d.alone !== true || es.enc.enemies.length === 1), e.hp);
  did(es, (d) => d.did === "busy" && es.enc.turnState.played >= d.cards, es.enc.turnState.played);
}
