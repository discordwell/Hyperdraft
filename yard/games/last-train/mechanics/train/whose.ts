// What a rider's own carriage does for the card on it (content/riders.ts `Carriage`), by whose each place of a fight's train
// is (types.ts `TrainState.whose`, counted by carriages.ts `whoseCarriages`).
//
// The rules belong to the place: a card that is moved takes none along, and where the places themselves move, each takes its
// rule with it (places.ts `takeAway`, foe-words/move.ts `turnRound`). side.ts `sideOf` puts them after the side of the card
// that stands there, for everyone who reads what a carriage does. Asked here is only what is said of a place with no card
// coupled on it yet, and which words they say.

import type { RiderKey } from "../../content/riders.ts";
import { RIDERS, RIDER_KEYS } from "../../content/riders.ts";
import type { Act, Rule, TrainCtx, TrainState, Whose } from "../types.ts";
import { at, hearsOf } from "../types.ts";

const NONE: readonly Rule[] = [];
const hearsWon = (r: Rule): boolean => r.do === "on" && hearsOf(r).includes("won");
/** The rules of each rider's carriage: the card's on it, and those a won fight is heard by, which are the run's. */
const SPLIT = Object.fromEntries(
  RIDER_KEYS.map((key) => {
    const rules = RIDERS[key].carriage?.rules ?? NONE;
    return [key, { card: rules.filter((r) => !hearsWon(r)), run: rules.filter(hearsWon) }];
  }),
) as unknown as Readonly<Record<RiderKey, { readonly card: readonly Rule[]; readonly run: readonly Rule[] }>>;
const rulesOf = (w: Whose | undefined): readonly Rule[] => (w === undefined ? NONE : SPLIT[w.rider].card);

/** What a rider's own carriage does as a fight is won, once for all of hers: no carriage hears that, so the run does (bolted.ts). */
export const runRules = (rider: RiderKey): readonly Rule[] => SPLIT[rider].run;

/** The rules of the carriage at this place; none for a plain one. */
export const placeRules = (s: Pick<TrainState, "whose">, flatcar: number): readonly Rule[] => rulesOf(s.whose?.[at(flatcar)]);

/** Tells the page that a rule does something, where it is one of this place's and not the card's own: the place's sign lights up then. */
export function tellsTheirs(ctx: TrainCtx, rule: Act, card: number, flatcar: number): void {
  if (placeRules(ctx.s, flatcar).some((r) => r === rule)) ctx.port.emit("theirs", 0, { card, flatcar });
}

/** Those of every place, each place's its own list. */
export const allPlaceRules = (whose: TrainState["whose"]): readonly (readonly Rule[])[] => (whose === undefined ? [] : Object.values(whose).map(rulesOf));

/** Each side with a rider's rules after it, once made: what holds is asked for at every step of a search. */
const joined = new WeakMap<readonly Act[], Map<RiderKey, readonly Act[]>>();

/** A side with the rules of the place its card stands on after it. */
export function withPlace(side: readonly Act[], w: Whose | undefined): readonly Act[] {
  const rules = rulesOf(w);
  if (w === undefined || rules.length === 0) return side;
  let by = joined.get(side);
  if (by === undefined) joined.set(side, (by = new Map()));
  let both = by.get(w.rider);
  if (both === undefined) by.set(w.rider, (both = [...side, ...rules]));
  return both;
}
