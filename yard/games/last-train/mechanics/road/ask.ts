// A stop that asks which one: the card left on the Devil's siding, those a preacher takes, what the Auction buys, and what Death
// is given for his favour. Each lists what it may be told now, with what comes of it, and takes one at a time.

import type { CardUid, Game, RelicId, RunState, Sim } from "../../../../packages/core/src/index.ts";
import { cardDef, deckCards, removableAt } from "../../../../packages/core/src/index.ts";
import type { RoadAsk, TrainRun } from "../types.ts";
import type { Bill } from "./bills.ts";
import { billOn, billWords, nail, namesOf, nextBilled } from "./bills.ts";
import type { At } from "./steps.ts";
import { changeMost, dropCard, dropFitting, earn, money, oneOfEach } from "./state.ts";
import { owing, owedWords } from "./terms.ts";
import { billWorth, fits, leaves, moneyWorth, once } from "./worth.ts";

export type AskChoice = { readonly it: string; readonly name: string; readonly price: string; readonly gives: string; readonly worth: number; readonly bill?: Bill };
type AskRow = {
  /** What the choice that asks says of itself, before. */
  readonly says: (at: At, most?: number) => string;
  readonly asks?: (at: At) => string;
  readonly choices: (at: At) => AskChoice[];
  /** Why the choice that asks can't be taken where there is nothing to tell it. */
  readonly none: string;
  readonly does: (sim: Sim, r: TrainRun, it: string) => TrainRun;
  /** What she says to stop, once she has told it one, where it takes more. */
  readonly enough?: string;
};

/** What a card costs at the Cash Cow's, by its rarity; a starter is priced as a common, her cheapest. */
export function cardPrice(game: Game, run: RunState, uid: CardUid): number {
  const { rarity } = cardDef(game.content, run.deck[uid]!.card);
  const prices = game.content.economy.cardPrice;
  return rarity === "starter" ? prices.common : rarity === "special" ? 0 : prices[rarity];
}
/** What she gives for one of yours: half, an odd sum rounded up, so 8 for one of 15. */
export const halfPrice = (game: Game, run: RunState, uid: CardUid): number => Math.ceil(cardPrice(game, run, uid) / 2);

/**
 * The cards of the deck a stop may take: none that is junk or that its definition keeps, and none the shop's removal would not
 * take (core `removableAt`). Regression (A1 fixer, verifier finding 4): on a deck of one Headbutt and four Braces the
 * siding bought the Headbutt, and left a deck with no attack.
 */
export function takeable(game: Game, run: RunState): CardUid[] {
  const deck = deckCards(run);
  const may = removableAt(game, deck);
  return deck.flatMap((c, i) => {
    const def = cardDef(game.content, c.card);
    return def.type === "junk" || def.kept === true || may[i] !== true ? [] : [c.uid];
  });
}

/** Those of them somebody pays for: none the player started with, which leave a deck only at the price of a removal. */
export const sellable = (game: Game, run: RunState): CardUid[] => takeable(game, run).filter((uid) => !["starter", "special"].includes(cardDef(game.content, run.deck[uid]!.card).rarity));

const RANK = ["rare", "uncommon", "common", "starter", "special"];
/** Those cards, one of each name and tier, best first. */
export function listed(game: Game, run: RunState, uids: readonly CardUid[] = takeable(game, run)): { readonly uid: CardUid; readonly label: string }[] {
  const rank = (uid: CardUid): number => RANK.indexOf(cardDef(game.content, run.deck[uid]!.card).rarity);
  return oneOfEach(game, run, uids).sort((a, b) => rank(a.uid) - rank(b.uid) || a.label.localeCompare(b.label) || a.uid - b.uid);
}

const isFitting = (it: string): boolean => !/^\d+$/.test(it);
const fittingName = (game: Game, id: string): string => game.content.relics[id as never]!.name;
/** What a fitting costs at the Cash Cow's. She never sells a boss's, and gives a rare one's price for it. */
const fittingPrice = (game: Game, id: string): number => {
  const prices = game.content.economy.relicPrice;
  return (prices as Readonly<Record<string, number>>)[game.content.relics[id as never]!.rarity] ?? prices.rare;
};
/** The fittings on the train that a stop may take. */
const fittings = (run: RunState): string[] => [...run.relics];
const taken = (sim: Sim, it: string): void => (isFitting(it) ? dropFitting(sim, it) : dropCard(sim, Number(it) as CardUid));

const REPENTING = 5;
const FAVOUR = { run: true } as const;

export const ASK_ROWS: Readonly<Record<RoadAsk["of"], AskRow>> = {
  siding: {
    says: () => "He pays you twice what the card is worth. He nails a bill of sale to a card you keep: the one that has activated most.",
    asks: () => "a card and a bill of sale",
    none: "You have no card to leave and another for his bill.",
    choices: ({ game, run, r }) =>
      listed(game, run).flatMap(({ uid, label }) => {
        const on = nextBilled(game, run, r, 1, uid);
        if (on.length === 0) return [];
        const pays = 2 * cardPrice(game, run, uid);
        return [{ it: String(uid), name: `Leave ${label}`, price: `a bill of sale on ${namesOf(game, run, on)}`, gives: `Get ${pays} ${money(game)}. ${billWords(game, run, on)}`, worth: moneyWorth(run, pays) + leaves(game, run, uid) + billWorth(game, run, on), bill: billOn(game, run, on) }];
      }),
    does: (sim, r, it) => {
      const pays = 2 * cardPrice(sim.game, sim.state.run, Number(it) as CardUid);
      taken(sim, it);
      return nail(sim, earn(sim, r, pays), 1);
    },
  },
  repent: {
    says: (_at, most = 3) => `Take up to ${most} cards out of your deck. Each costs ${REPENTING} health for good.`,
    none: "You have nothing left to give up.",
    choices: ({ game, run }) =>
      run.maxHp <= REPENTING + 1 ? [] : listed(game, run).map(({ uid, label }) => ({ it: String(uid), name: `Give up ${label}`, price: `${REPENTING} health for good`, gives: `${label} leaves your deck.`, worth: leaves(game, run, uid) - once(run, REPENTING * 1.3) })),
    does: (sim, r, it) => {
      taken(sim, it);
      changeMost(sim, -REPENTING);
      return r;
    },
    enough: "That's enough repenting",
  },
  sell: {
    says: () => "She buys any fitting for its full price, and any card for half, but none you started with. Sell her as many as you like.",
    none: "You have nothing to sell.",
    choices: ({ game, run }) => [
      ...fittings(run).map((id) => ({ it: id, name: `Sell ${fittingName(game, id)}`, price: "", gives: `Get ${fittingPrice(game, id)} ${money(game)}.`, worth: moneyWorth(run, fittingPrice(game, id)) - fits(game, run, id as RelicId) })),
      ...listed(game, run, sellable(game, run)).map(({ uid, label }) => ({ it: String(uid), name: `Sell ${label}`, price: "", gives: `Get ${halfPrice(game, run, uid)} ${money(game)}.`, worth: moneyWorth(run, halfPrice(game, run, uid)) + leaves(game, run, uid) })),
    ],
    does: (sim, r, it) => {
      const pays = isFitting(it) ? fittingPrice(sim.game, it) : halfPrice(sim.game, sim.state.run, Number(it) as CardUid);
      taken(sim, it);
      return earn(sim, r, pays);
    },
    enough: "That's everything",
  },
  favour: {
    says: ({ game }) => `Give him a rare card or a fitting. ${owedWords(game, "deaths_favour", FAVOUR)}`,
    asks: () => "a rare card or a fitting",
    none: "You have no rare card and no fitting.",
    choices: ({ game, run }) => {
      const gives = owedWords(game, "deaths_favour", FAVOUR);
      const rares = takeable(game, run).filter((uid) => cardDef(game.content, run.deck[uid]!.card).rarity === "rare");
      const worth = once(run, 20);
      return [
        ...listed(game, run, rares).map(({ uid, label }) => ({ it: String(uid), name: `Give him ${label}`, price: "", gives, worth: worth + leaves(game, run, uid) })),
        ...fittings(run).map((id) => ({ it: id, name: `Give him ${fittingName(game, id)}`, price: "", gives, worth: worth - fits(game, run, id as RelicId) })),
      ];
    },
    does: (sim, r, it) => {
      taken(sim, it);
      return owing(r, "deaths_favour", FAVOUR);
    },
  },
};
