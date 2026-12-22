// What a run of Last Train is planned from beside its pack (packages/wiki/src/plan/core.ts `OwnPlan`): who stands at a
// Pick-up, what a Wreck holds, what an Unknown can be, and what happens on the way in Act 1. The words and the numbers are
// the road's own (mechanics/road/), read for a new run.

import type { GameState } from "../../../packages/core/src/index.ts";
import { moneyWord, stopAt, wordsOf } from "../../../packages/core/src/index.ts";
import type { OwnPlan } from "../../../packages/wiki/src/plan/core.ts";
import type { Draw, Pool } from "../../../packages/wiki/src/plan/plan.ts";
import type { StepOf } from "../content/events/rows.ts";
import { WRECK } from "../content/events/wreck.ts";
import { game } from "../content/index.ts";
import { fittingsOf } from "../mechanics/road/steps.ts";
import { trainRunOf } from "../mechanics/road/state.ts";
import { ROAD_ACT, stopNow } from "../mechanics/road/stops.ts";
import { numberWord } from "../mechanics/train/say.ts";
import { trainTuning } from "../mechanics/train/tuning.ts";
import { offersSaid, ridersSaid, unknownsSaid, wreckSaid } from "./road.ts";
import { runParts } from "./parts.ts";

const t = trainTuning(game);
const money = moneyWord(wordsOf(game));

/** What a Wreck lays before him: every fitting of its choices, drawn alike from those of its rarities. */
const wreck = WRECK.flatMap((c) => c.steps.flatMap((s) => (s.do === "fitting" && s.n !== "any" ? [{ choice: c.key, step: s as StepOf<"fitting"> & { readonly n: number } }] : [])));
const pools: Record<string, Pool> = Object.fromEntries(
  wreck.map(({ choice, step }) => [`wreck:${choice}`, { leaves: "owned", holds: Object.values(game.content.relics).flatMap((d) => (step.of.some((x) => x === d.rarity) && d.place === undefined ? [{ id: `r:${d.id}`, ...(d.acts === undefined ? {} : { acts: d.acts }) }] : [])) }]),
);
const draws = wreck.map(({ choice, step }): Draw => ({ pool: `wreck:${choice}`, times: step.n }));

/** The fittings of the Wreck a dealt run stands at, before it answers. */
function atWreck({ run }: GameState): readonly string[] | null {
  const [r, stop] = [trainRunOf(run), run.map === undefined ? null : stopAt(run.map)];
  if (r === null || stop === null || stopNow(game, run)?.kind !== "wreck") return null;
  return wreck.flatMap(({ choice, step }) => fittingsOf({ game, run, r, stop: stop.id, choice }, step));
}

export const own: OwnPlan = {
  pools,
  stops: {
    pickup: {
      gives: ["Two riders, and you stop for one of them. She brings one more carriage and her help, for the rest of the run.", "The one you leave stands at the act's next Pick-up.", `With ${numberWord(t.cap)} carriages you get ${t.pickUpAtCap} ${money} in place of the carriage.`],
      hidden: [{ title: "Who the riders are", lines: ridersSaid() }],
    },
    find: { gives: wreckSaid(), offers: [{ how: "choose", draws }] },
    unknown: {
      gives: ["You see what it is when you reach it. None comes twice in a run, but for the Devil with an offer."],
      hidden: [
        { title: "What an Unknown can be", lines: unknownsSaid() },
        { title: "What the Devil offers", lines: offersSaid() },
      ],
    },
  },
  hidden: { 1: [{ title: "What happens on the way", lines: runParts()[0]!.lines.filter((l) => l.startsWith("On row ")).map((l) => l.replace("On row ", "At stop ")) }] },
  taken: "What an Unknown can give is not counted.",
  deal: {
    lays: (state) => {
      const fittings = atWreck(state);
      return fittings === null ? null : { free: fittings.map((id) => `r:${id}`), sale: [] };
    },
    // He takes one of a Wreck's fittings, each as likely, and nothing at an Unknown, whose gifts the odds leave out.
    takes: (state, ways, pick) => {
      const of = (key: string) => ways.find((w) => w.t === "mech" && w.payload === `${ROAD_ACT}${key}`);
      const kind = stopNow(game, state.run)?.kind;
      const any = ways[pick(ways.length)]!;
      if (kind === "pickup" || kind === undefined) return any;
      if (kind !== "wreck") return of("on") ?? any;
      const each = wreck.flatMap(({ choice, step }) => Array.from({ length: step.n }, () => choice));
      return of(each[pick(each.length)]!) ?? any;
    },
  },
};
