// The price tag in a plain room of Act 3, on Hard (docs/yard/only-skating/hard-round-3.md): Attendants has it, and no other since
// 2027-01-01 (the owner, of small losses of health: "we can have it occasionally but it's annoying so we should have it be limited").
// The kind of trick a room is made for costs nothing there, and every other kind has its price, which she pays with the first
// of it each turn. The tag hangs all fight, whatever becomes of what the place's own row asks. A row says which kind is its own
// (`SpotRow.priced`); the price, the words, what is paid for this turn and what a card of hers would pay are all from here.

import type { EncSim } from "../../../../packages/core/src/index.ts";
import { andList, capitalize } from "../../../../packages/core/src/index.ts";
import type { BarRead, Kind, LineState, Priced, PriceTag } from "../types.ts";
import { KINDS } from "../types.ts";
import { KIND_WORD } from "./say.ts";
import type { SpotRow } from "./spot-verbs.ts";
import { isHard, placeCostsHer } from "./spot-verbs.ts";

/** The health the first trick of each kind that isn't the room's own costs her, each turn. */
export const PRICE = 3;

type Room = Pick<SpotRow, "priced"> | null;
/** The kinds that have their price in a room; none where it has no tag. */
const pricedIn = (row: Room, hard: boolean): readonly Kind[] => (!hard || row?.priced === undefined ? [] : KINDS.filter((k) => k !== row.priced));
/** The kinds she has paid for this turn. */
const paidNow = (es: EncSim, s: LineState): readonly Kind[] => (s.paidKinds?.turn === es.enc.turn ? s.paidKinds.kinds : []);

/** The tag as it hangs on the map (`at` null) and in the fight, with its words; undefined where there is none. */
export function priceTag(row: Room, hard: boolean, at: { readonly es: EncSim; readonly s: LineState } | null): PriceTag | undefined {
  const kinds = pricedIn(row, hard), paid = at === null ? [] : paidNow(at.es, at.s);
  return kinds.length === 0 ? undefined : {
    own: row!.priced!,
    costs: PRICE,
    due: kinds.some((k) => !paid.includes(k)),
    // "Every kind of trick but grinds costs you 3 health a turn" was read as 3 for all of them together (somebody new, 2026-12-28).
    rule: `Your ${andList(kinds.map((k) => `first ${KIND_WORD[k].one}`))} of a turn cost you ${PRICE} health each.`,
    says: `${capitalize(KIND_WORD[row!.priced!].many)} are free here, and Block doesn't help.`,
  };
}

/** What a trick with these symbols would pay, laid now, and whether that is all she has; or null for nothing: nor does it once Bail Money has caught her this turn. */
export function owesFor(es: EncSim, s: LineState, row: Room, put: BarRead): Priced | null {
  const paid = paidNow(es, s), kinds = s.bailed ? [] : pricedIn(row, isHard(es)).filter((k) => put[k] > 0 && !paid.includes(k));
  const costs = kinds.length * PRICE;
  return costs === 0 ? null : { kinds, costs, fatal: costs >= es.run.hp };
}

/** A trick has joined the line in her own turn: she pays for each kind of it that has its price and isn't paid for. */
export function paysFor(es: EncSim, s: LineState, row: Room): void {
  // None where the trick has landed already: Kick Out answers whoever hits her for laying it (The Great No's No Hand Tricks).
  const put = s.cards.at(-1)?.put, owes = put === undefined ? null : owesFor(es, s, row, put);
  if (owes === null) return;
  // Written anew and never changed in place: a copy of the fight shares what it does not write.
  s.paidKinds = { turn: es.enc.turn, kinds: [...paidNow(es, s), ...owes.kinds] };
  placeCostsHer({ es, s }, owes.costs);
}
