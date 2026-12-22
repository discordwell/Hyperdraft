// What a run of Last Train is planned from beside its pack (packages/wiki/src/plan/core.ts `OwnPlan`): what a Pick-up
// brings, what an Unknown is, and what happens on the way in Act 1. The words and the numbers are the train's own.

import { moneyWord, wordsOf } from "../../../packages/core/src/index.ts";
import type { Game } from "../../../packages/core/src/index.ts";
import type { OwnPlan } from "../../../packages/wiki/src/plan/core.ts";
import { game } from "../content/index.ts";
import { LEAN } from "../content/lean.ts";
import { pickUpOffer } from "../mechanics/train/offers.ts";
import { numberWord } from "../mechanics/train/say.ts";
import { trainTuning } from "../mechanics/train/tuning.ts";
import { runParts } from "./parts.ts";

const t = trainTuning(game);
const money = moneyWord(wordsOf(game));
const price = game.content.economy.cardPrice;
const deal = game.content.map!.kinds["deal"]!;

/** What the lean of the offers comes to (content/lean.ts). */
const times = LEAN.weight / LEAN.other;
const { offerWeight: _lean, ...unleaning } = game.rules.mechanics.defining;
/** The game with offers that do not lean, which the odds leave out. */
const even: Game = { ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, defining: unleaning } } };

export const own: OwnPlan = {
  page: () => ({ note: `Once you've found ${numberWord(LEAN.from)} cards, those of the ${numberWord(LEAN.builds)} builds you hold most come up ${times} times as often as others of their rarity.` }),
  stops: {
    pickup: { gives: [pickUpOffer(false, t.pickUpAtCap, money).gives!, `With ${numberWord(t.cap)} carriages you get ${t.pickUpAtCap} ${money} instead.`] },
    deal: {
      gives: ["You see what it is when you reach it."],
      hidden: [{ title: "What an Unknown is", lines: [`${deal.word}. Sell one card out of your deck: ${price.common} ${money} for a common one or one you started with, ${price.uncommon} for an uncommon one, ${price.rare} for a rare one.`] }],
    },
  },
  taken: "That cards of the builds you hold most come up more often is not counted.",
  deal: { game: even },
  hidden: { 1: [{ title: "What happens on the way", lines: runParts()[0]!.lines.filter((l) => l.startsWith("On row ")).map((l) => l.replace("On row ", "At stop ")) }] },
};
