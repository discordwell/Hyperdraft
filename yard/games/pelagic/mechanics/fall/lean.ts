// What a card reward offers. The rarity is rolled first (core); among the cards of it, one in the colours of the cards she
// has taken comes likelier. In Act 1 one place of a page holds a card a build starts with, and once she owns enough cards
// of one build, every other page keeps a place for another of it. Which place that is, is rolled, so nothing on the page
// says so. The other half of a pair she holds one half of comes likelier too (pairs.ts).

import type { CardId, Game, OfferPlace, RunState } from "../../../../packages/core/src/index.ts";
import { cardDef, deckCards } from "../../../../packages/core/src/index.ts";
import type { Build, Colour, FallCard } from "../types.ts";
import { COLOURS } from "../types.ts";
import { cardOf, idOf } from "./data.ts";
import { pairWeight } from "./pairs.ts";
import { fallTuning } from "./tuning.ts";

/** How likely a card is by its colours: the cards she has taken are of all of them, of some of them or it has none, of none. */
export const LEAN = { all: 3, some: 2, none: 1 } as const;
const BRISTLEMOUTH = idOf("bristlemouth");

/**
 * The colours of the cards she has taken, at home or not. Before the first she has every one: what she started with and the
 * plain sources that follow it are nobody's choice, and they have no Heat, so by them a build of Heat came a third as often.
 */
export function colourLean(game: Game, run: RunState): ReadonlySet<Colour> {
  const out = new Set<Colour>();
  for (const inst of deckCards(run)) {
    const card = cardOf(game, inst.card);
    if (card === null || card.source?.basic === true || cardDef(game.content, inst.card).rarity === "starter") continue;
    for (const c of card.colours) out.add(c);
  }
  return out.size === 0 ? new Set(COLOURS) : out;
}

function lean(card: FallCard, held: ReadonlySet<Colour>): number {
  const have = card.colours.filter((c) => held.has(c)).length;
  if (card.colours.length === 0) return LEAN.some;
  return have === card.colours.length ? LEAN.all : have > 0 ? LEAN.some : LEAN.none;
}

/** How likely a card is on any page of this run: by its colours, and Bristlemouth many times as likely once she owns one. */
export function cardWeight(game: Game, run: RunState, card: CardId, colours: ReadonlySet<Colour> = colourLean(game, run)): number {
  const data = cardOf(game, card);
  if (data === null) return 1;
  const owns = card === BRISTLEMOUTH && deckCards(run).some((c) => c.card === BRISTLEMOUTH);
  return lean(data, colours) * (owns ? fallTuning(game).offers.bristlemouth : 1) * pairWeight(game, run, card);
}

const starts = new WeakMap<Game, ReadonlySet<Build>>();
/** The builds some card in the game starts. A card names all it is good in, those too whose own cards are not in the game yet. */
function buildsIn(game: Game): ReadonlySet<Build> {
  let known = starts.get(game);
  if (known === undefined) starts.set(game, (known = new Set(Object.values(game.content.cards).flatMap((c) => ((d) => (d?.starts === true ? d.builds.slice(0, 1) : []))(cardOf(game, c.id))))));
  return known;
}

/** The builds she owns enough cards of, each with how many. The cards she started with count for none, and no build that nothing in the game starts. */
export function buildsHeld(game: Game, run: RunState): readonly { readonly build: Build; readonly n: number }[] {
  const n = new Map<Build, number>();
  for (const inst of deckCards(run)) {
    if (cardDef(game.content, inst.card).rarity === "starter") continue;
    for (const b of cardOf(game, inst.card)?.builds ?? []) n.set(b, (n.get(b) ?? 0) + 1);
  }
  return [...n].filter(([b, k]) => k >= fallTuning(game).offers.of && buildsIn(game).has(b)).map(([build, k]) => ({ build, n: k })).sort((a, b) => (a.build < b.build ? -1 : 1));
}

/** The page's own rolls (core `OfferPlace.roll`), each a number of its own. */
const ROLL = { start: 0, again: 1, place: 2, build: 3 } as const;

/** What a place of a page is kept for: a card a build starts with, another card of a build, or nothing. */
export function keptFor(game: Game, run: RunState, at: OfferPlace): { readonly starts: true } | { readonly build: Build } | null {
  // A boss's page is three rares.
  if (at.tier === "boss" || at.tier === "rare" || at.tier === "power") return null;
  const start = run.act === 1 ? at.roll(ROLL.start, at.of) : null;
  if (at.place === start) return { starts: true };
  const held = buildsHeld(game, run);
  const others = Array.from({ length: at.of }, (_, i) => i).filter((i) => i !== start);
  if (held.length === 0 || others.length === 0 || at.roll(ROLL.again, 100) >= fallTuning(game).offers.again) return null;
  if (at.place !== others[at.roll(ROLL.place, others.length)]) return null;
  let left = at.roll(ROLL.build, held.reduce((n, b) => n + b.n, 0));
  for (const b of held) if ((left -= b.n) < 0) return { build: b.build };
  return null;
}

/** A card's weight at a place of a reward's page: 0 where the place is kept for another kind of card. */
export function leanWeight(game: Game, run: RunState, card: CardId, at: OfferPlace): number {
  const kept = keptFor(game, run, at);
  const data = cardOf(game, card);
  if (kept !== null && "starts" in kept) return data?.starts === true ? 1 : 0;
  if (kept !== null && data?.builds.includes(kept.build) !== true) return 0;
  return cardWeight(game, run, card);
}
