// What a landing throws away, in two or three words on the bar of whoever it is on, right over LAND, and in a sentence under the pointer: what the
// place would have given for it, or what is over of it and goes nowhere though somebody still stands there.
// Regression (a stranger's run, 2027-01-01): a second card she had landed for went with the man who was to leave it, and 1700 of 2502 went nowhere at
// the Two Brothers; she saw the one on the map afterwards and the other in no place.

import { capitalize } from "../../../packages/core/src/index.ts";
import { payOf } from "../mechanics/line/spot-verbs.ts";
import type { Landing, SpotPay, SpotTrickView } from "../mechanics/types.ts";

export type Lost = { readonly short: string; readonly says: string };

/** What a place pays, as short as a bar has room for. */
function short(p: SpotPay): string {
  switch (p.pays) {
    case "coin": return `${p.n} coin lost`;
    case "card": return "Card lost";
    case "rare": return "Rare card lost";
    case "part": return "Part lost";
    case "most": return `+${p.n} health lost`;
    default: return "Trick lost";
  }
}

/** `trick`: the place's, where this landing on `foe` is the end of it undone; `standing`: who still stands after it, by uid. */
export function lostBy(foe: number, landing: Landing, trick: Pick<SpotTrickView, "pays" | "on" | "sign"> | null, either: boolean, standing: readonly number[]): Lost | null {
  // Of two who each leave something, he is not the one who would have.
  const pay = trick === null ? undefined : trick.pays[either ? Math.max(0, trick.on.findIndex((uid) => uid !== foe)) : 0];
  if (pay !== undefined) return { short: short(pay), says: pay.pays === "here" ? "The place's trick is lost with it." : `${capitalize(payOf(pay).words)} is lost with it.` };
  const over = landing.deals - landing.takes, dry = standing.some((uid) => uid !== foe && landing.hurts[uid] === undefined);
  return over > 0 && dry && landing.fells.includes(foe) ? { short: `${over} lost`, says: `${over} of it is lost: here what's left of a landing goes on to nobody.` } : null;
}
