// What a run of Last Train is planned from beside its pack (packages/wiki/src/plan/core.ts `OwnPlan`): who stands at a
// Pick-up, what a Wreck holds, what an Unknown can be, and what happens on the way in Act 1. The words and the numbers are
// the road's own (mechanics/road/), read for a new run.

import { moneyWord, wordsOf } from "../../../packages/core/src/index.ts";
import type { OwnPlan } from "../../../packages/wiki/src/plan/core.ts";
import { game } from "../content/index.ts";
import { numberWord } from "../mechanics/train/say.ts";
import { trainTuning } from "../mechanics/train/tuning.ts";
import { offersSaid, ridersSaid, unknownsSaid, wreckSaid } from "./road.ts";
import { runParts } from "./parts.ts";

const t = trainTuning(game);
const money = moneyWord(wordsOf(game));

export const own: OwnPlan = {
  stops: {
    pickup: {
      gives: ["Two riders, and you stop for one of them. She brings one more carriage and her help, for the rest of the run.", "The one you leave stands at the act's next Pick-up.", `With ${numberWord(t.cap)} carriages you get ${t.pickUpAtCap} ${money} in place of the carriage.`],
      hidden: [{ title: "Who the riders are", lines: ridersSaid() }],
    },
    find: { gives: wreckSaid() },
    unknown: {
      gives: ["You see what it is when you reach it. None comes twice in a run, but for the Devil with an offer."],
      hidden: [
        { title: "What an Unknown can be", lines: unknownsSaid() },
        { title: "What the Devil offers", lines: offersSaid() },
      ],
    },
  },
  hidden: { 1: [{ title: "What happens on the way", lines: runParts()[0]!.lines.filter((l) => l.startsWith("On row ")).map((l) => l.replace("On row ", "At stop ")) }] },
};
