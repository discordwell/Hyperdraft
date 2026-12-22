// Where a foe that comes in during a fight stands in the line when it is not the back: a Hall Miner in front of the King,
// behind the rest of the rank, whoever brings him in. The place goes with the arrival (core `Arrival.at`), so its event
// tells it. Regression (2026-12-22, a run played through in the browser): he was put at the back and moved to the front
// after, which no event told, so the page's replay ended with the two the wrong way round.

import type { EncSim, EnemyId } from "../../../../../packages/core/src/index.ts";
import { act3FoeId } from "../../../content/act3/foes.ts";

/** The kind each of these stands in front of. */
const BEFORE: Readonly<Record<string, EnemyId>> = { [act3FoeId("hallminer")]: act3FoeId("stowe") };

/** The part of an `Arrival` that says where one of this kind stands as it comes in; empty for the back of the line. */
export function placeOf(es: EncSim, enemy: EnemyId): { readonly at?: number } {
  const other = BEFORE[enemy];
  const at = other === undefined ? -1 : es.enc.enemies.findIndex((e) => e.enemy === other);
  return at === -1 ? {} : { at };
}
