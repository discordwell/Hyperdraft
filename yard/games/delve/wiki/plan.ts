// What a run of Delve! is planned from beside its pack (packages/wiki/src/plan/core.ts `OwnPlan`): the ore in a fight's
// seam and what Keld raises a card for, what a Rest's raise reaches, and what an Event may be. The words and the numbers
// are the course's own (mechanics/course) and the events' (content/events.ts).

import type { CardId, CaseTier } from "../../../packages/core/src/index.ts";
import { rewardCards } from "../../../packages/core/src/index.ts";
import type { OwnPlan } from "../../../packages/wiki/src/plan/core.ts";
import { EVENTS, EVENT_BY_ID, walksOn } from "../content/events.ts";
import { game } from "../content/index.ts";
import { cardData, caseData } from "../mechanics/course/data.ts";
import { outPayload } from "../mechanics/course/digsite.ts";
import { forgePrice } from "../mechanics/course/forge.ts";
import { isWall } from "../mechanics/course/ops/counts.ts";
import { courseTuning } from "../mechanics/course/tuning.ts";
import { tierName } from "../mechanics/course/words.ts";
import type { CourseRun } from "../mechanics/types.ts";
import { COURSE } from "../mechanics/types.ts";
import { eventLine } from "./index.ts";

const t = courseTuning(game);
const ACTS = game.content.acts.map((a) => a.act);
const LAST = ACTS.at(-1)!;
const metal = (act: number): number => t.seamMetal[act - 1]!;
const joined = (all: readonly string[]): string => `${all.slice(0, -1).join(", ")} and ${all.at(-1)}`;
const inActs = (of: (act: number) => string): string => joined(ACTS.map((act) => `${of(act)} in Act ${act}`));

/** The seams of a tier's fights: each act's own, and by its name each fight whose seam holds more or less. The last act's names stay shut. */
function seams(tier: CaseTier): string {
  const others = Object.values(game.content.cases).flatMap((c) => {
    const seam = caseData(game, c.id)?.seam;
    if (c.tier !== tier || c.act === LAST || seam === undefined || (seam.metal === metal(c.act) && seam.ore === t.seamOre[c.act - 1])) return [];
    return [`“${c.name}” has ${seam.ore}${seam.metal === metal(c.act) ? "" : ` ${tierName(seam.metal)}`}.`];
  });
  return [`There is ore to dig: ${inActs((act) => `${t.seamOre[act - 1]} ${tierName(metal(act))}`)}.`, ...others].join(" ");
}

/** Whether a card is one the course's draw brings likelier (tuning `wallOffers`). */
const walls = (id: CardId): boolean => ((d) => d !== null && isWall(d))(cardData(game, id));

export const own: OwnPlan = {
  // A fight's page weighs its walls (the course's `offerWeight`); the Trader's shelf does not. Their weight is said on the run's page (index.ts).
  pools: { cards: { holds: rewardCards(game).map(({ id }) => ({ id: `c:${id}`, ...(walls(id) ? { weight: t.wallOffers } : {}) })) } },
  page: () => ({}),
  stops: {
    hollow: {
      gives: [
        seams("normal"),
        `Between stops Keld raises a card one tier for ${joined(t.seamMetal.map((m) => `${forgePrice(t, m)} ${tierName(m)}`)).replace(" and ", " or ")} ore, no higher than the ore's own metal, and as often as you can pay.`,
      ],
    },
    vein: { gives: [seams("elite")] },
    bunk: { gives: [`Keld raises it one tier, no higher than ${inActs((act) => tierName(metal(act)))}.`] },
    // Drawn evenly from the act's own that the run has not met and can do something at (mechanics/course/events.ts `drawable`).
    bench: {
      gives: ["None comes twice in a run, and none comes that you could do nothing at."],
      hidden: ACTS.map((act) => {
        const all = EVENTS.filter((e) => e.acts.some((a) => a === act));
        return { title: `What an Event may be in Act ${act}, 1 in ${all.length} each`, lines: all.map((e) => eventLine(e, act)) };
      }),
    },
  },
  // By then he holds ore of the last seams, so what a forge does with it is still offered (course/offers.ts).
  late: (run) => ({ ...run, mech: { ...run.mech, [COURSE]: { ore: { [metal(LAST)]: 1 } } satisfies CourseRun } }),
  taken: "What an Event gives is not counted.",
  deal: {
    // He walks on from every Event, for the plan counts nothing of what one gives.
    takes: (_state, acts, pick) => {
      const may = acts.filter((a) => {
        const [verb, event = "", i] = a.t === "mech" ? a.payload.split(":") : [];
        const def = verb === "event" ? EVENT_BY_ID.get(event) : undefined;
        if (def?.dig !== undefined) return a.t === "mech" && a.payload === outPayload(event);
        const choice = def?.choices[Number(i)];
        return choice === undefined || walksOn(choice);
      });
      return may[pick(may.length)]!;
    },
  },
};
