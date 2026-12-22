// What a run of Last Train is planned from beside its pack (packages/wiki/src/plan/core.ts `OwnPlan`): what a Pick-up
// brings, what an Unknown is, and what happens on the way in Act 1. The words and the numbers are the train's own.

import { moneyWord, wordsOf } from "../../../packages/core/src/index.ts";
import type { OwnPlan } from "../../../packages/wiki/src/plan/core.ts";
import { game } from "../content/index.ts";
import { pickUpOffer } from "../mechanics/train/offers.ts";
import { numberWord } from "../mechanics/train/say.ts";
import { trainTuning } from "../mechanics/train/tuning.ts";
import { runParts } from "./parts.ts";

const t = trainTuning(game);
const money = moneyWord(wordsOf(game));
const price = game.content.economy.cardPrice;
const deal = game.content.map!.kinds["deal"]!;

export const own: OwnPlan = {
  stops: {
    pickup: { gives: [pickUpOffer(false, t.pickUpAtCap, money).gives!, `With ${numberWord(t.cap)} carriages you get ${t.pickUpAtCap} ${money} instead.`] },
    deal: {
      gives: ["You see what it is when you reach it."],
      hidden: [{ title: "What an Unknown is", lines: [`${deal.word}. Sell one card out of your deck: ${price.common} ${money} for a common one or one you started with, ${price.uncommon} for an uncommon one, ${price.rare} for a rare one.`] }],
    },
  },
  hidden: { 1: [{ title: "What happens on the way", lines: runParts()[0]!.lines.filter((l) => l.startsWith("On row ")).map((l) => l.replace("On row ", "At stop ")) }] },
};
