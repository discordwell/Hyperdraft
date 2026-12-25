// The lean of the offers: from her third card on, a card of either of the two builds she holds most of comes up 1.6 times
// as often as another card of its rarity, after a fight and at a Find. The shop's shelf does not lean. What the rarities
// come at is the economy's `offerOdds`.
//
// A deck that holds a card that uses Heat and none that makes any leans to the makers besides, whatever build they are of.

import type { Mechanic, RunState } from "../../../packages/core/src/index.ts";
import { deckCards } from "../../../packages/core/src/index.ts";
import type { Build, CardKey } from "./cards/index.ts";
import { CARDS, buildOf } from "./cards/index.ts";
import { makesHeat, usesHeat } from "../mechanics/train/feeds.ts";

/** `weight` to `other`: a card of a build the offers lean to against any other. `from`: how many cards beside the ones she started with. `builds`: to how many builds. `maker`: how many times its weight a card that makes Heat has while the deck wants one. */
export const LEAN = { weight: 8, other: 5, from: 3, builds: 2, maker: 3 } as const;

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

/** Whether the deck has a card that uses Heat, and none that makes it. */
export function wantsHeat(run: RunState): boolean {
  const held = deckCards(run).flatMap((c) => (Object.hasOwn(CARDS, c.card) ? [c.card as string as CardKey] : []));
  return held.some(usesHeat) && !held.some(makesHeat);
}

/** The builds the last deck asked about leans to: a page asks it of the same deck for every card of the pool. */
let last: { readonly cards: readonly string[]; readonly builds: readonly Build[] } | null = null;
function leaning(run: RunState): readonly Build[] {
  const cards = deckCards(run).map((c) => c.card as string);
  if (last === null || last.cards.length !== cards.length || cards.some((c, i) => c !== last!.cards[i])) last = { cards, builds: leansTo(run) };
  return last.builds;
}

/** A card's weight among those of its rarity (core `Mechanic.offerWeight`). */
export const offerWeight: NonNullable<Mechanic["offerWeight"]> = (_game, run, id) => {
  const key = id as string as CardKey;
  return (leaning(run).includes(buildOf(key)) ? LEAN.weight : LEAN.other) * (makesHeat(key) && wantsHeat(run) ? LEAN.maker : 1);
};
