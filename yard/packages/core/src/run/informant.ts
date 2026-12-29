// Somebody who can be asked for a kind of card between fights, for money (content `Informant`). The player says a word, and
// as many cards as a fight offers, each with that word in its own text, are laid out, one to take. It is the one way to
// look for a card, where every other offer is whatever comes. No day goes and nobody else waits; each time in a run costs
// more than the last, so it is weighed against what else the money buys. What was laid out and left does not lie there the
// very next time.

import type { Action, ActionKey, LegalAction } from "../actions.ts";
import type { ByRarity, Content, Informant } from "../content.ts";
import type { Game, Sim } from "../rules.ts";
import type { HubOffer } from "../mechanic.ts";
import type { CardId } from "../ids.ts";
import type { CardOffer, RunState } from "../state.ts";
import { deckCards } from "../engine/lookup.ts";
import { mechOfferCards } from "../mechanic.ts";
import { rngKeys } from "../rng-keys.ts";
import { drawWeighted, rollBelow } from "../rng.ts";
import { cardTextAt } from "../text/render.ts";
import { sumSaid, wordsOf } from "../text/words.ts";
import { callerNow } from "./callers.ts";
import { economyValue } from "./economy.ts";
import type { RewardCard } from "./rewards.ts";
import { gainGold, ofUse, offerTier, openGifts, rewardCards } from "./rewards.ts";

type Word = Informant["words"][number];

const says = (game: Game, card: RewardCard, tier: number, word: Word): boolean => {
  const text = cardTextAt({ game, combat: null }, card, tier);
  return word.forms.some((f) => new RegExp(`\\b${f}\\b`).test(text));
};

const saying = new WeakMap<Content, Map<string, readonly RewardCard[]>>();
/** The cards that have the word in their own text as they are found. */
export function cardsSaying(game: Game, word: Word): readonly RewardCard[] {
  const known = saying.get(game.content) ?? new Map<string, readonly RewardCard[]>();
  saying.set(game.content, known);
  let cards = known.get(word.id);
  if (cards === undefined) known.set(word.id, (cards = rewardCards(game).filter((c) => says(game, c, 0, word))));
  return cards;
}

export const askAct = (word: string): string => `ask:${word}`;
/** Whether an action asks for a word: for the sim's players, most of whom do not know that they can (sim goes.ts, genre-draft.ts). */
export const isAsking = (a: Action): boolean => a.t === "mech" && a.payload.startsWith(askAct(""));
const timesAsked = (run: Pick<RunState, "informant">): number => run.informant?.times ?? 0;

/** What the next word costs, or null in a game with nobody to ask. */
export function askPrice(game: Game, run: Pick<RunState, "informant">): number | null {
  const price = game.content.informant?.price;
  return price === undefined ? null : price.base + price.step * timesAsked(run);
}

const wordOf = (game: Game, id: string): Word => {
  const word = game.content.informant?.words.find((w) => w.id === id);
  if (word === undefined) throw new Error(`nobody can be asked for ${id}`);
  return word;
};

/** What is said once the word is named: its price, what the next will cost, and how much is short. */
export function saysOf(game: Game, run: Pick<RunState, "gold" | "informant">, id: string): string {
  const { says, price } = game.content.informant!, now = askPrice(game, run)!, w = wordsOf(game);
  const fill: Readonly<Record<string, string>> = { word: wordOf(game, id).word, price: sumSaid(w, now), next: sumSaid(w, now + price.step), short: sumSaid(w, Math.max(0, now - run.gold)) };
  return (run.gold < now ? says.short : says.named).replace(/\{(\w+)\}/g, (_, k: string) => fill[k]!);
}

/** What is laid out for a word asked for as the `nth` of the run, from 0, and remembered. A card that comes made better and lost the word by it comes plain. */
export function laidOutFor(game: Game, run: RunState, id: string, nth: number): CardOffer[] {
  const word = wordOf(game, id);
  const odds: ByRarity<number> = game.content.informant!.odds;
  const key = rngKeys.informant(id, nth);
  const again = (run.informant?.laid ?? []).filter((c) => !Object.values(run.deck).some((x) => x.card === c));
  const out: CardOffer[] = [];
  for (let i = 0; i < economyValue(game, run, "offerSize"); i++) {
    const laid: CardId[] = out.map((o) => o.card);
    const may = ofUse(game, deckCards(run), laid, mechOfferCards(game, run, [...cardsSaying(game, word)], laid).filter((c) => !laid.includes(c.id)));
    const news = may.filter((c) => !again.includes(c.id));
    const card = drawWeighted(run.seed, key, 2 * i, news.length > 0 ? news : may, (c) => c.id, (c) => odds[c.rarity]);
    if (card === undefined) break;
    const tier = offerTier(game, run, card.rarity, () => rollBelow(run.seed, key, 2 * i + 1, 10000));
    out.push({ card: card.id, tier: says(game, card, tier, word) ? tier : 0 });
  }
  run.informant = { times: nth + 1, laid: out.map((o) => o.card) };
  return out;
}

/** What he can be asked now, a word each: none without the money. The run policy of the sim leaves them all: a word is asked for by a player that knows what it wants. */
export function askOffers(game: Game, run: RunState): readonly HubOffer[] {
  const { informant } = game.content;
  const price = askPrice(game, run);
  if (informant === undefined || price === null || run.gold < price) return [];
  const n = economyValue(game, run, "offerSize");
  return informant.words.map((w) => ({ payload: askAct(w.id), name: `Ask ${informant.name} for ${w.word}`, price: sumSaid(wordsOf(game), price), gives: `1 of ${n} cards that say ${w.word}`, leave: { worth: 0 } }));
}

/** Pays and lays the cards out; false where `payload` is no word to ask for. */
export function askFor(sim: Sim, payload: string): boolean {
  const run = sim.state.run;
  const word = sim.game.content.informant?.words.find((w) => askAct(w.id) === payload);
  if (word === undefined) return false;
  const price = askPrice(sim.game, run)!;
  if (run.gold < price) throw new Error(`${payload} costs ${price}, and there is ${run.gold}`);
  gainGold(sim, -price);
  openGifts(sim, [{ choice: "asked", word: word.id, nth: timesAsked(run) }]);
  return true;
}

/** Whom one can ask, what the next word costs, and each word with how many cards say it; `key` null while there is not the money. Nobody while a caller waits for his answer. */
export type InformantView = { readonly name: string; readonly by: string; readonly at: string; /** What is said as he comes. */ readonly says: string; readonly price: number; readonly lays: number; readonly words: readonly { readonly id: string; readonly word: string; readonly cards: number; /** What is said once it is named. */ readonly says: string; readonly key: ActionKey | null }[] };

export function informantView(game: Game, run: RunState, legal: readonly LegalAction[]): { readonly informant?: InformantView } {
  const { informant } = game.content;
  const price = askPrice(game, run);
  if (informant === undefined || price === null || callerNow(game, run) !== null) return {};
  const keyOf = (id: string): ActionKey | null => legal.find((l) => l.action.t === "mech" && l.action.payload === askAct(id))?.key ?? null;
  return { informant: { name: informant.name, by: informant.by, at: informant.at, says: informant.says.comes, price, lays: economyValue(game, run, "offerSize"), words: informant.words.map((w) => ({ id: w.id, word: w.word, cards: cardsSaying(game, w).length, says: saysOf(game, run, w.id), key: keyOf(w.id) })) } };
}
