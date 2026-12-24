// The foes that come in during a fight: which they are (`cameLate`), and where one stands in the line when it is not the back: a Hall Miner in front of the King,
// behind the rest of the rank, whoever brings him in. The place goes with the arrival (core `Arrival.at`), so its event
// tells it. Regression (2026-12-22, a run played through in the browser): he was put at the back and moved to the front
// after, which no event told, so the page's replay ended with the two the wrong way round.

import type { EncSim, EnemyId, EnemyUid } from "../../../../../packages/core/src/index.ts";
import { KINGS, act3FoeId } from "../../../content/act3/foes.ts";

/** The origins core gives those a fight opens with (engine/encounter.ts): the case's slots, and who joins or is sent. */
const OPENS_WITH = /^(?:s\d+|joined|sent)$/;

/**
 * The foes standing that were not there when the fight began, front to back (Ambush: "every foe that came in this
 * fight"): in with a later wave, called in by another, up from the dead, or out of the rock. Regression (a fresh player,
 * 2026-12-22): only those the noise woke counted, and Ambush did nothing to a wave of which the log says it comes in.
 */
export const cameLate = (es: EncSim): EnemyUid[] => es.enc.enemies.filter((e) => !OPENS_WITH.test(e.origin)).map((e) => e.uid);

/** The kind each of these stands in front of. */
const BEFORE: Readonly<Record<string, readonly EnemyId[]>> = { [act3FoeId("hallminer")]: KINGS };

/** The part of an `Arrival` that says where one of this kind stands as it comes in; empty for the back of the line. */
export function placeOf(es: EncSim, enemy: EnemyId): { readonly at?: number } {
  const other = BEFORE[enemy];
  const at = other === undefined ? -1 : es.enc.enemies.findIndex((e) => other.includes(e.enemy));
  return at === -1 ? {} : { at };
}
