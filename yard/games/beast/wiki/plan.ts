// What a run of Everybody Back In is planned from beside its pack (packages/wiki/src/plan/core.ts `OwnPlan`): what a cell
// pays, what a room pays more for, what Ruth's page does to a card, and what waits at the front gate. The words and the
// numbers are the cage's own (mechanics/cage), the acts' (content) and the maps' as the game lays them.

import type { CaseDef, Game, RunState } from "../../../packages/core/src/index.ts";
import { mulBps } from "../../../packages/core/src/index.ts";
import { layAct, layings } from "../../../packages/wiki/src/plan/core-acts.ts";
import type { OwnPlan } from "../../../packages/wiki/src/plan/core.ts";
import { shareWords } from "../../../packages/wiki/src/plan/core.ts";
import type { Count, Hidden } from "../../../packages/wiki/src/plan/plan.ts";
import { game } from "../content/index.ts";
import { foeId } from "../content/act3/index.ts";
import { caseDataOf } from "../mechanics/cage/data.ts";
import { paysWords, stepOf } from "../mechanics/cage/steps.ts";
import { CAGE } from "../mechanics/types.ts";
import { cellOf, numberWord, share } from "./pack.ts";
import { letIn, oneHandPays, someOneHand } from "./parts.ts";

const { cases, economy, map, enemies } = game.content;
const ACTS = game.content.acts.map((a) => a.act);
const LAST = ACTS.at(-1)!;
const lower = (s: string): string => s.charAt(0).toLowerCase() + s.slice(1);
const bare = (s: string): string => s.replace(/\.$/, "");

const CELLS = `Each cell you shut pays prize money by how many are in it: ${[1, 2, 3, 4].map((n) => `${cellOf(n)} for ${numberWord(n)}`).join(", ")}.`;

/**
 * What going past a Hard fight does, in the open: 2026-12-22, a reader who planned a Hard run found it behind a press
 * alone, and how many wait on no page. How many stand and how many one way passes is counted on the maps the plan's own
 * figures are (core-acts.ts), on fewer of them, for a map of this game takes a while to lay (test/run-plan.test.ts holds the
 * two to one count).
 */
const PAST: readonly string[] = (() => {
  const runs = layings(game).slice(0, 40);
  const acts = ACTS.map((a) => layAct(game, runs, a));
  const sum = (of: (l: (typeof acts)[number]) => Count): Pick<Count, "least" | "most"> => acts.map(of).reduce((a, b) => ({ least: a.least + b.least, most: a.most + b.most, mean: 0 }));
  const stand = sum((l) => l.holds["hard"]!);
  const way = sum((l) => l.passes!["hard"]!);
  return [
    `Take any other stop on its row, whether or not your path led to it, and its thing goes on ahead to the front gate at the end of Act ${LAST}. ${letIn(game)}`,
    `${stand.least === stand.most ? stand.most : `${stand.least} to ${stand.most}`} Hard fights stand in the ${numberWord(ACTS.length)} acts and one way passes ${way.least} to ${way.most} of them, so at least ${stand.least - way.most} go on ahead.`,
  ];
})();

/** What a room pays more for (mechanics/cage/steps.ts), in a line under its name; one a hand long, all it pays. */
function more(c: CaseDef): string[] {
  const hand = oneHandPays(game, c.id);
  if (hand !== null) return [`${c.name}: one hand long. ${hand}`];
  const step = stepOf(game, c.id);
  if (step === null) return [];
  const pays = step.pays === "tip" ? "the name of a Fight ahead, or one more card to pick" : paysWords(game, { maxHp: economy.maxHp } as RunState, step.pays);
  return [step.judge.judge === "or-prize" ? `${c.name}: give up its prize money for ${pays}.` : `${c.name}: ${lower(bare(step.does))}, for ${pays}.`];
}
const UNKNOWN = new Set<string>(Object.values(map!.kinds).flatMap(({ hidden, does }) => (hidden === true && does.does === "fight" ? (does.cases ?? []) : [])));
/** The same for the Unknown rooms or for the others, each act's in a drawer of its own: it names who waits there. */
const drawers = (unknown: boolean): Hidden[] =>
  ACTS.flatMap((act) => {
    const lines = Object.values(cases).filter((c) => c.act === act && UNKNOWN.has(c.id) === unknown).flatMap(more);
    return lines.length === 0 ? [] : [{ title: `What ${unknown ? "each Unknown pays for" : "a room pays more for"} in Act ${act}`, lines }];
  });

/** The game with no room paying more for anything: the plan counts none of it, and a dealt fight, won unfought, would be paid for some. */
function plainly(): Game {
  const bareCase = (c: CaseDef): CaseDef => {
    const { step: _step, ...cage } = caseDataOf(game, c.id);
    return { ...c, mech: { ...c.mech, [CAGE]: cage } } as CaseDef;
  };
  return { ...game, content: { ...game.content, cases: Object.fromEntries(Object.entries(cases).map(([id, c]) => [id, bareCase(c)])) as typeof cases } };
}

const HANDS = someOneHand(game)!;
/** 2026-12-22, the same reader: the page gave every Unknown a choice of cards, and these rooms' own prizes to none. */
const ONE_HAND = `${share(HANDS.bps).replace(/^./, (c) => c.toUpperCase())} the time it is a room one hand long, until you have met ${numberWord(HANDS.most)} in a run. That pays what its own signs say, and no other prize money or cards.`;

const [first, second] = (["gate_one", "gate_two"] as const).map((k) => enemies[foeId(k)]!);

export const own: OwnPlan = {
  steps: { card: ["As found", "Made better"] },
  stops: {
    fight: { gives: [CELLS, "Some rooms pay a little more for one thing done there."], hidden: drawers(false) },
    hard: { gives: [CELLS, ...PAST] },
    odd: { gives: ["It is always a fight. You see which one when you reach it.", ONE_HAND, CELLS], hidden: drawers(true) },
    rest: { instead: true, gives: [`Sleep, and heal ${shareWords(economy.restHeal)} of your full health (${mulBps(economy.maxHp, economy.restHeal)} as you start), or Ruth makes ${numberWord(economy.studyUpgrades)} of your cards better.`] },
    stores: { gives: ["No fight. You may leave both."] },
    boss: { gives: [CELLS] },
  },
  hidden: {
    [LAST]: [{ title: "What the last boss does", lines: [`${first!.name} has ${first!.hp} nerve. Shut him in, and the turn after he unlocks his own cell and comes back with ${second!.hp}.`] }],
  },
  taken: "What a room pays more for is not counted, and a room one hand long is counted as a fight that shows its cards.",
  deal: { game: plainly() },
};
