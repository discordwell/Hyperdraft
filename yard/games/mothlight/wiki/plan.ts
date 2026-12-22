// What a run of Mothlight is planned from beside its pack (packages/wiki/src/plan/core.ts `OwnPlan`): what the wreck
// gives, and what is in the dark water. The words and the numbers are the road's own (content/road.ts).

import type { ActNo, GameState } from "../../../packages/core/src/index.ts";
import { moneyWord, wordsOf } from "../../../packages/core/src/index.ts";
import type { OwnPlan } from "../../../packages/wiki/src/plan/core.ts";
import { game } from "../content/index.ts";
import { AMBUSH_FLAME, choices, wreck } from "../content/road.ts";
import { answersAt, choiceHere } from "../mechanics/road.ts";

const acts = game.content.acts.map((a) => a.act);
const inActs = (says: (act: ActNo) => string): string[] => acts.map((act) => `Act ${act}: ${says(act)}.`);
const wreckGold = wreck.answers.flatMap((a) => a.does).find((change) => change.do === "gold")!.n;

/** The answers to the choice he stands at, each with the relic or the card it gives, or null where none. */
function answersHere({ run }: GameState): readonly { readonly payload: string; readonly relic: string | null; readonly card: boolean }[] {
  const road = run.mech?.["wick"] ?? null;
  const here = choiceHere(run, road);
  return here === null ? [] : answersAt(game, run, road, here.stop, here.choice).map((a) => ({ payload: a.id, relic: a.lines.find((l) => l.relic !== undefined)?.relic ?? null, card: a.lines.some((l) => l.card !== undefined) }));
}
const atWreck = (state: GameState): boolean => choiceHere(state.run, state.run.mech?.["wick"] ?? null)?.choice.id === wreck.id;

export const own: OwnPlan = {
  stops: {
    wreck: { instead: true, gives: [`Or ${wreckGold} ${moneyWord(wordsOf(game))} in place of a relic.`], offers: [{ how: "choose", draws: [{ pool: "found", times: 2 }] }] },
    dark: {
      name: "Dark water: a choice", instead: true,
      gives: ["Two or three answers, each saying what it gives and what it costs.", "A lit lantern names the choice before you sail to it."],
      hidden: [{ title: "The choices in the dark water", lines: inActs((act) => choices.filter((c) => c.act === act).map((c) => c.name).join(", ")) }],
    },
    ambush: { name: "Dark water: an ambush", gives: [`Each foe starts with Flame: ${acts.map((act) => `${AMBUSH_FLAME[act]} in Act ${act}`).join(", ")}.`] },
  },
  taken: "A card or a relic that an answer in the dark water gives is left out.",
  deal: {
    lays: (state) => (atWreck(state) ? { free: answersHere(state).flatMap((a) => (a.relic === null ? [] : [`r:${a.relic}`])), sale: [] } : null),
    takes: (state, ways, pick) => {
      const gives = new Set(answersHere(state).filter((a) => (atWreck(state) ? a.relic === null : a.relic !== null || a.card)).map((a) => a.payload));
      const may = ways.filter((w) => w.t !== "mech" || !gives.has(String(w.payload).split(":")[0]!));
      return (may.length > 0 ? may : ways)[pick(may.length > 0 ? may.length : ways.length)]!;
    },
  },
};
