// Sources and mana.

import type { EncSim } from "../../../../../packages/core/src/index.ts";
import type { Cause, Colour, FallState, Source } from "../../types.ts";
import { FALL_EV } from "../../types.ts";
import { cardByUid, wordsOf } from "../data.ts";
import { countFight } from "../ledger.ts";
import { runLine } from "../play.ts";
import type { Named } from "../queue.ts";
import { NOTHING_NAMED, atOnce, happen, tell } from "../queue.ts";
import { moveCard } from "./card.ts";

/** The flag of a pool that is empty and stays so: from her turn's end, and as a fight opens, until the pool is filled for the turn that starts. */
export const SHUT = "manashut";
/** The mana that waits for the pool to be filled: what is held over from the last turn (Coffinfish), and what is gained while the pool is shut. */
export const WAITS = "heldmana";

/** Regression (who played a run by hand, 2026-12-23): the Cork's 2 mana, gained as a fight opened, were gone before she could spend them. */
export function gain(es: EncSim, s: FallState, n: number, cause: Cause, colour?: Colour): void {
  if (n <= 0) return;
  if (s.flags[SHUT] === 1) s.flags[WAITS] = (s.flags[WAITS] ?? 0) + n;
  else s.mana[colour ?? "any"] += n;
  tell(es, s, FALL_EV.mana, n, { cause });
}

/** The flag for the food that became mana as this turn started (Oil Flask): put away as the next begins, for the flags of a turn go only after that. */
export const FOOD_MANA = "foodmana";
/** All the food on the sand turns into mana of any colour (Oil Flask): nobody has eaten it, and nobody Vents it. */
export function foodToMana(es: EncSim, s: FallState, cause: Cause): void {
  const n = s.fall;
  if (n === 0) return;
  s.fall = 0;
  s.flags[FOOD_MANA] = (s.flags[FOOD_MANA] ?? 0) + n;
  tell(es, s, FALL_EV.paid, n, { cause });
  gain(es, s, n, cause);
}

/** The flag of a fight for how many turns of hers her sources skip from the next on (King Tide), and that of a turn they skip. */
export const DRY = "dry";
export const DRY_NOW = "turn.dry";

/** The flag of the turn a colour gives her no mana in: the hunter has blinded her to it (own.ts `blinds`). */
export const BLIND = "own.blind.";
export const blindTo = (es: EncSim, s: FallState, c: Colour): boolean => s.flags[`${BLIND}${c}`] === es.enc.turn;

/**
 * What a source gives, into the pool: a source of two colours keeps its mana until a cost chooses one of them (mana.ts). Of
 * a colour she is blind to it gives none; one of two gives the other then, and there is nothing left to choose. On a dry
 * turn no source gives, one laid in it neither.
 */
export function gives(es: EncSim, s: FallState, x: Source): void {
  if (s.flags[DRY_NOW] === 1) {
    x.rested = true;
    return;
  }
  const seen = x.colours.filter((c) => !blindTo(es, s, c));
  if (x.colours.length > 2) s.mana.any += 1;
  else if (seen.length === x.colours.length && seen.length === 2) return;
  else {
    if (seen.length === 1) s.mana[seen[0]!] += 1;
    x.rested = seen.length < x.colours.length;
  }
}

/**
 * A source goes down, from wherever it lies and however it is laid. It counts, and gives its mana unless its card says not
 * this turn; those who hear it answer, and then it does what it does when it is laid.
 */
export function lay(es: EncSim, s: FallState, card: number, cause: Cause, named: Named = NOTHING_NAMED): boolean {
  const c = cardByUid(es, card);
  if (c === null || c.data.kind !== "source" || s.sources.some((x) => x.card === card)) return false;
  moveCard(es, s, card, "floor", cause);
  const x: Source = { card, colours: c.data.colours, laid: es.enc.turn, rested: c.data.source?.rested === true };
  s.sources.push(x);
  if (!x.rested) gives(es, s, x);
  const who = { c: card };
  tell(es, s, FALL_EV.lay, card, { who, cause });
  atOnce(es, s, { what: "lays", who, n: 1, cause });
  for (const line of wordsOf(es.game, c.key, 0).on.laid ?? []) runLine(es, s, line, { uid: card }, named, { by: "card", key: c.key, id: card });
  return true;
}

/** A laid source sinks to the spent pile, or goes back to her hand. Mana it gave this turn stays hers. */
export function unlay(es: EncSim, s: FallState, card: number, to: "spent" | "hand", cause: Cause): boolean {
  const i = s.sources.findIndex((x) => x.card === card);
  if (i < 0) return false;
  const [x] = s.sources.splice(i, 1);
  if (!x!.rested && x!.colours.length === 2) s.mana.any += 1;
  moveCard(es, s, card, to, cause);
  const who = { c: card };
  tell(es, s, FALL_EV.unlay, card, { who, cause });
  if (to === "spent") happen(es, s, { what: "sourcesinks", who, n: 1, cause });
  return true;
}
