// What the stops between the fights hold, as the wiki lists it: the riders, a Wreck, each happening of the Unknown stops and
// the Devil's offers, every choice with what it asks and gives in the road's own words (mechanics/road/steps.ts), as a new run
// reads them.

import type { RunState } from "../../../packages/core/src/index.ts";
import { newRun, seed } from "../../../packages/core/src/index.ts";
import { story } from "../bible/story.ts";
import { EVENTS, EVENT_KEYS } from "../content/events/index.ts";
import { OFFERS, OFFER_KEYS } from "../content/events/offers.ts";
import type { Choice } from "../content/events/rows.ts";
import { WRECK } from "../content/events/wreck.ts";
import { game } from "../content/index.ts";
import { RIDERS, RIDER_KEYS } from "../content/riders.ts";
import type { At } from "../mechanics/road/steps.ts";
import { asksWords, givesWords } from "../mechanics/road/steps.ts";
import { trainRunOf } from "../mechanics/road/state.ts";
import { carriedWords } from "../mechanics/road/terms.ts";

/** A new run, at the start of an act, that has met no stop: what a choice says there names no fitting and no card. */
function at(act: 1 | 2 | 3): At {
  const run: RunState = { ...newRun(game, { seed: seed(1), difficulty: "regular" }).run, act };
  return { game, run, r: trainRunOf(run)!, stop: null, choice: "" };
}

/** "Haul a carriage out (9 health): one more carriage." */
const said = (act: 1 | 2 | 3, c: Pick<Choice, "name" | "steps">): string => {
  const asks = asksWords(at(act), c.steps);
  return `${c.name}${asks === "" ? "" : ` (${asks})`}: ${givesWords(at(act), c.steps)}`;
};

export const ridersSaid = (): string[] => RIDER_KEYS.map((k) => `Act ${RIDERS[k].act}. ${RIDERS[k].name}${RIDERS[k].health === undefined ? "" : ` (${RIDERS[k].health} health)`}: ${carriedWords(game, RIDERS[k])}`);
export const wreckSaid = (): string[] => WRECK.map((c) => said(1, c));
export const offersSaid = (): string[] => OFFER_KEYS.map((k) => said(2, OFFERS[k]));
export const unknownsSaid = (): string[] =>
  EVENT_KEYS.flatMap((k) => {
    const { act, choices } = EVENTS[k];
    const title = story.scenes.find((s) => s.key === k)!.title;
    // A choice worded by what the run did is listed as it is without that.
    return choices.filter((c) => c.was === undefined).map((c) => `Act ${act}. ${title}. ${said(act, c)}`);
  });
