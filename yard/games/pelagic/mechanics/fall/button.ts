// Her plain sources follow her deck by themselves: six of them, seven once the deck is a bigger one, in the colours its
// cards ask for. A special source is one of the six or seven and stands where a plain one would. She sets none of it.

import type { CardId, CardInstance, CardUid, Game, Sim } from "../../../../packages/core/src/index.ts";
import { cardId, createCard, deckCards, gainPlace } from "../../../../packages/core/src/index.ts";
import { BASIC } from "../../content/keys.ts";
import type { Colour, Pips } from "../types.ts";
import { COLOURS, COLOUR_WORD } from "../types.ts";
import { cardOf, idOf } from "./data.ts";
import { fallTuning } from "./tuning.ts";

type Held = Pick<CardInstance, "card" | "tier">;
export type Sources = Readonly<Record<Colour, number>>;

const none = (): Record<Colour, number> => ({ glow: 0, drift: 0, heat: 0 });
const total = (n: Sources): number => COLOURS.reduce((sum, c) => sum + n[c], 0);
/** The colour with the most of something, the first of two that are level. */
const most = (n: Sources): Colour => COLOURS.reduce((a, b) => (n[b] > n[a] ? b : a));

/** `n` things shared out by weight: each colour its whole part, the rest to the biggest parts left over. */
function shared(n: number, by: Sources): Record<Colour, number> {
  const out = none();
  const all = total(by);
  for (const c of COLOURS) out[c] = Math.floor((n * by[c]) / all);
  const left = [...COLOURS].sort((a, b) => ((n * by[b]) % all) - ((n * by[a]) % all));
  for (let i = 0; total(out) < n; i++) out[left[i]!] += 1;
  return out;
}

export const basicOf = (game: Game, card: CardId): Colour | null => {
  const c = cardOf(game, card);
  return c?.source?.basic === true ? c.colours[0]! : null;
};

/**
 * The plain sources a deck wants. They are shared out by the coloured mana its cards ask for, and no colour it asks for
 * gets fewer than its dearest card needs while another can spare one. Each special source then takes a plain one's place:
 * of its own colour, the one with the most of them, or of the commonest where it gives no colour the deck asks for. A
 * deck that asks for no colour keeps the colours it holds.
 */
export function plainSources(game: Game, deck: readonly Held[]): Sources {
  const asked = none();
  const dearest = none();
  const held = none();
  const special: (readonly Colour[])[] = [];
  let cards = 0;
  for (const inst of deck) {
    const card = cardOf(game, inst.card);
    if (card === null) continue;
    const basic = basicOf(game, inst.card);
    if (basic !== null) held[basic] += 1;
    else if (card.kind === "source") special.push(card.colours);
    else {
      cards += 1;
      const pips: Pips = card.faces[inst.tier > 0 ? 1 : 0].cost.pips;
      for (const c of COLOURS) {
        asked[c] += pips[c] ?? 0;
        dearest[c] = Math.max(dearest[c], pips[c] ?? 0);
      }
    }
  }
  const { few, more, from } = fallTuning(game).sources;
  const count = cards >= from ? more : few;
  const out = shared(count, total(asked) > 0 ? asked : total(held) > 0 ? held : { glow: 1, drift: 1, heat: 1 });
  const over = (c: Colour): number => out[c] - dearest[c];
  for (const c of COLOURS)
    while (over(c) < 0) {
      const spare = COLOURS.reduce((a, b) => (over(b) > over(a) ? b : a));
      if (over(spare) <= 0) break;
      out[spare] -= 1;
      out[c] += 1;
    }
  // Those of one colour first: a source of two can stand for either.
  for (const gives of [...special].sort((a, b) => a.length - b.length)) {
    if (total(out) === 0) break;
    const own = none();
    for (const c of gives) own[c] = out[c];
    out[total(own) > 0 ? most(own) : most(out)] -= 1;
  }
  return out;
}

/** The plain sources that come into a deck with a card, of the colours it asks for and nothing in the deck gives yet. */
export function sourcesWith(game: Game, deck: readonly Held[], card: Held): readonly { readonly colour: Colour; readonly n: number }[] {
  const given = new Set(deck.flatMap((x) => { const c = cardOf(game, x.card); return c?.kind === "source" ? c.colours : []; }));
  const want = plainSources(game, [...deck, card]);
  const pips = cardOf(game, card.card)?.faces[card.tier > 0 ? 1 : 0].cost.pips ?? {};
  return COLOURS.filter((c) => (pips[c] ?? 0) > 0 && !given.has(c) && want[c] > 0).map((colour) => ({ colour, n: want[colour] }));
}

/** The plain sources that leave a deck for a special one (`plainSources`). */
export function sourcesLeaving(game: Game, deck: readonly Held[], card: Held): readonly { readonly colour: Colour; readonly n: number }[] {
  if (cardOf(game, card.card)?.kind !== "source") return [];
  const want = plainSources(game, [...deck, card]);
  const held = (c: Colour): number => deck.filter((x) => basicOf(game, x.card) === c).length;
  return COLOURS.flatMap((colour) => (held(colour) > want[colour] ? [{ colour, n: held(colour) - want[colour] }] : []));
}

/** A card put in her deck between fights, told as a reward's is: the screen folds each step's events into the deck it shows. */
export function gainCard(sim: Sim, card: CardId, tier: number): CardUid {
  const run = sim.state.run;
  const uid = createCard(run, card, tier, "run", gainPlace(sim.state, run.nextCardUid));
  sim.log.emit({ e: "cardGained", card: uid, def: card, tier, lifetime: "run" });
  return uid;
}

/** A card taken out of her deck between fights, told as a removal's is. */
export function loseCard(sim: Sim, uid: CardUid): void {
  delete sim.state.run.deck[uid];
  sim.log.emit({ e: "cardRemoved", card: uid });
}

/** Makes her plain sources what the deck wants, `home` left out of it: some come and some go, the newest first. */
export function followDeck(sim: Sim, home: readonly number[]): void {
  const deck = deckCards(sim.state.run).filter((c) => !home.includes(c.uid));
  const want = plainSources(sim.game, deck);
  for (const c of COLOURS) {
    const held = deck.filter((x) => basicOf(sim.game, x.card) === c).sort((a, b) => b.uid - a.uid);
    for (const x of held.slice(0, Math.max(0, held.length - want[c]))) loseCard(sim, x.uid);
    for (let k = held.length; k < want[c]; k++) gainCard(sim, cardId(idOf(BASIC[c])), 0);
  }
}

/** Her sources in words, for the deck's page: "6 sources: 3 Glow, 2 Drift, 1 other". */
export function sourcesLine(game: Game, deck: readonly Held[]): string {
  const n = none();
  let other = 0;
  for (const x of deck) {
    const c = basicOf(game, x.card);
    if (c !== null) n[c] += 1;
    else if (cardOf(game, x.card)?.kind === "source") other += 1;
  }
  const parts = [...COLOURS.filter((c) => n[c] > 0).map((c) => `${n[c]} ${COLOUR_WORD[c]}`), ...(other > 0 ? [`${other} other`] : [])];
  return `${total(n) + other} sources: ${parts.join(", ")}`;
}
