// Which cards a run is offered. The lean of the offers: from her third card on, a card of either of the two builds she
// holds most of comes up 1.6 times as often as another card of its rarity, after a fight and at a Find. The shop's shelf
// does not lean. What the rarities come at is the economy's `offerOdds`. A card whose row names an act (`from`) is offered
// nowhere before it.

import type { Mechanic, RunState } from "../../../packages/core/src/index.ts";
import { deckCards } from "../../../packages/core/src/index.ts";
import type { Build, CardKey } from "./cards/index.ts";
import { CARDS, buildOf } from "./cards/index.ts";

/** `weight` to `other`: a card of a build the offers lean to against any other. `from`: how many cards beside the ones she started with. `builds`: to how many builds. */
export const LEAN = { weight: 8, other: 5, from: 3, builds: 2 } as const;

/** The cards any train can use, and the ones she starts with, make no build. */
const NO_BUILD: ReadonlySet<Build> = new Set<Build>(["starter", "tools"]);

/** The builds the offers lean to for this run: those she holds the most cards of, and of two held alike the one she took from last. */
export function leansTo(run: RunState): readonly Build[] {
  const found = deckCards(run).flatMap((c) => (Object.hasOwn(CARDS, c.card) ? [buildOf(c.card as string as CardKey)] : [])).filter((b) => b !== "starter");
  if (found.length < LEAN.from) return [];
  const builds = found.filter((b) => !NO_BUILD.has(b));
  const many = (b: Build): number => builds.filter((x) => x === b).length;
  return [...new Set(builds)].sort((a, b) => many(b) - many(a) || builds.lastIndexOf(b) - builds.lastIndexOf(a)).slice(0, LEAN.builds);
}

/** A card's weight among those of its rarity (core `Mechanic.offerWeight`). */
export const offerWeight: NonNullable<Mechanic["offerWeight"]> = (_game, run, card) => (leansTo(run).includes(buildOf(card as string as CardKey)) ? LEAN.weight : LEAN.other);

/** Whether a run may be offered a card in the act it is in, after a fight, in a shop or at a stop (core `Mechanic.offersCard`). */
export const offersCard: NonNullable<Mechanic["offersCard"]> = (_game, run, card) => run.act >= (CARDS[card as string as CardKey]?.from ?? 1);
