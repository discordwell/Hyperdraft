// What a run of Everybody Back In is planned from beside its pack (packages/wiki/src/plan/core.ts `OwnPlan`): what a cell
// pays, what a room pays more for, what Ruth's page does to a card, and what waits at the front gate. The words and the
// numbers are the cage's own (mechanics/cage), the acts' (content) and the maps' as the game lays them.

import type { ActNo, CaseDef, Game } from "../../../packages/core/src/index.ts";
import { caseAt, dealOnEntry, makeMap, mulBps, nextStops } from "../../../packages/core/src/index.ts";
import { layActs, layings } from "../../../packages/wiki/src/plan/core-acts.ts";
import type { OwnPlan } from "../../../packages/wiki/src/plan/core.ts";
import { shareWords } from "../../../packages/wiki/src/plan/core.ts";
import { rolls } from "../../../packages/wiki/src/plan/held.ts";
import type { Count, Hidden } from "../../../packages/wiki/src/plan/plan.ts";
import { game } from "../content/index.ts";
import { foeId } from "../content/act3/index.ts";
import { caseDataOf, keyStepIn } from "../mechanics/cage/data.ts";
import { oneHandOf } from "../mechanics/cage/one-hand.ts";
import { ringSays } from "../mechanics/cage/ring.ts";
import { stepOf } from "../mechanics/cage/steps.ts";
import { CAGE } from "../mechanics/types.ts";
import { bagFree, cellOf, hardCard, listedAnd, numberWord, waiting } from "./pack.ts";
import { letIn, ONE_HAND_ROOMS, oneHandPays, stepPays } from "./parts.ts";

const { cases, economy, map, enemies } = game.content;
const ACTS = game.content.acts.map((a) => a.act);
const LAST = ACTS.at(-1)!;
const lower = (s: string): string => s.charAt(0).toLowerCase() + s.slice(1);
const bare = (s: string): string => s.replace(/\.$/, "");
const between = ({ least, most }: Pick<Count, "least" | "most">): string => (least === most ? `${most}` : `${least} to ${most}`);
/** The kinds of stop the map shows as Unknown. */
const UNKNOWN_KINDS = new Set(Object.entries(map!.kinds).flatMap(([kind, k]) => (k.hidden === true ? [kind] : [])));

const CELLS = `Each cell you shut pays prize money by the heads in it: ${[1, 2, 3, 4, 5].map((n) => `${cellOf(n)} for ${numberWord(n)}`).join(", ")}. A Special Guest counts as more than one.`;

/** What the sum of a way leaves out, which was read as the most it pays (a run planned from the page, 2026-12-23: 53 to 63 said, 171 and 300 earned). */
const PAID_BY_CELL = "what the cells you shut pay";

/**
 * How many Hard fights stand in a run, and how many of them one way passes. They are counted on the maps the plan's own
 * figures are (core-acts.ts), on fewer of them, for a map of this game takes a while to lay (test/run-plan.test.ts holds the
 * two to one count).
 */
const HARD = (() => {
  const acts = [...layActs(game, layings(game).slice(0, 40)).values()];
  const sum = (of: (l: (typeof acts)[number]) => Count): Pick<Count, "least" | "most"> => acts.map(of).reduce((a, b) => ({ least: a.least + b.least, most: a.most + b.most, mean: 0 }));
  return { stand: sum((l) => l.holds["hard"]!), way: sum((l) => l.passes!["hard"]!) };
})();
const HARD_STAND = `${between(HARD.stand)} Hard fights stand`;

/**
 * What going past a Hard fight does, in the open: 2026-12-22, a reader who planned a Hard run found it behind a press
 * alone, and how many wait on no page.
 */
const PAST: readonly string[] = [
  `Take any other stop on its row, whether or not your path led to it, and its thing goes on ahead to the front gate at the end of Act ${LAST}. ${letIn(game)}`,
  `${HARD_STAND} in the ${numberWord(ACTS.length)} acts and one way passes ${between(HARD.way)} of them, so at least ${HARD.stand.least - HARD.way.most} go on ahead.`,
];

/** The same at the last boss, where a reader looked for it (2026-12-22): how many stand before him, and how many of them come in there. */
const BEFORE_LAST = `${HARD_STAND} before the last boss. The ones you went past, ${between({ least: HARD.stand.least - HARD.way.most, most: HARD.stand.most - HARD.way.least })} of them, wait at the front gate and join his fight.`;

/** His look into the bag, which the page left out: a run planned from it brought 30 cards to a boss that lets in 25 free (2026-12-23). */
const BAG = `The last boss counts your deck, ${hardCard} too on Hard: for each card over ${bagFree}, each of its hits lands 1 harder.`;
/** A card at work, which only his own page says and nowhere what it is (2026-12-23). */
const KEYS = `${ringSays(keyStepIn(game, Object.values(cases).find((c) => c.act === LAST && c.tier === "boss")!.id))} A card at work is one you played that says "This fight".`;

/**
 * How often an Unknown is a fight, by act, out of 1: a room one hand long shows no cards (mechanics/cage/pays.ts
 * `cageOffer`), and the plan had every Unknown show them (2026-12-22). Counted over whole runs walked through the maps as
 * the game lays them, any way on as likely: what an Unknown is hangs on the one before it, in the act before too
 * (content/map.ts `PLAN.some`, `apart`).
 */
const fightsAtUnknown: (act: ActNo) => number = (() => {
  let by: ReadonlyMap<ActNo, number> | undefined;
  const count = (): ReadonlyMap<ActNo, number> => {
    const met = new Map(ACTS.map((a) => [a, { all: 0, fights: 0 }]));
    layings(game).slice(0, 200).forEach((run, i) => {
      const next = rolls(i);
      for (const act of ACTS) {
        run.act = act;
        const at = met.get(act)!;
        const map = (run.map = makeMap(game, run, act));
        for (let on = nextStops(map); on.length > 0; on = nextStops(map)) {
          const stop = on[Math.floor(next() * on.length)]!;
          map.at = stop.id;
          map.taken.push(stop.id);
          if (!UNKNOWN_KINDS.has(stop.kind)) continue;
          const room = dealOnEntry(game, run, map, stop) ?? caseAt(map, stop)!;
          map.dealt = { ...map.dealt, [stop.id]: room };
          run.closed.push(room);
          at.all++;
          if (oneHandOf(game, room) === null) at.fights++;
        }
      }
    });
    return new Map([...met].map(([act, { all, fights }]) => [act, fights / all]));
  };
  return (act) => (by ??= count()).get(act)!;
})();

/** What a room pays more for (mechanics/cage/steps.ts), in a line under its name; one a hand long, all it pays. */
function more(c: CaseDef): string[] {
  const hand = oneHandPays(game, c.id);
  if (hand !== null) return [`${c.name}: one hand long. ${hand}`];
  const step = stepOf(game, c.id);
  if (step === null) return [];
  const pays = stepPays(game, step.pays);
  return [step.judge.judge === "or-prize" ? `${c.name}: give up its prize money for ${pays}.` : `${c.name}: ${lower(bare(step.does))}, for ${pays}.`];
}
const UNKNOWN = new Set<string>(Object.values(map!.kinds).flatMap(({ hidden, does }) => (hidden === true && does.does === "fight" ? (does.cases ?? []) : [])));
/** The same for the Unknown rooms or for the others, each act's in a drawer of its own: it names who waits there. */
const drawers = (unknown: boolean): Hidden[] =>
  ACTS.flatMap((act) => {
    const lines = Object.values(cases).filter((c) => c.act === act && UNKNOWN.has(c.id) === unknown).flatMap(more);
    return lines.length === 0 ? [] : [{ title: `What ${unknown ? "each Unknown pays for" : "a room pays more for"} in Act ${act}`, lines }];
  });

/**
 * The game as its runs are dealt to hold the plan against. No room pays more for anything: the plan counts none of it, and a
 * dealt fight, won unfought, would be paid for some. And a room one hand long shows no cards, as in the game, which counts
 * a page's cards by the cage where the deal counts what the plan does (core-deal.ts `pagesAsCounted`). And every trophy may
 * come, for the plan counts those that wait for a maker (mechanics/cage/offers.ts) as if he held one. Told of the wait by
 * `Pool.leans`, the odds of any trophy ran for minutes in the reader's browser, every one of the pool being told apart by
 * what came of it (2026-12-23; test/run-plan.test.ts holds them to the pools core draws).
 */
function plainly(): Game {
  const bareCase = (c: CaseDef): CaseDef => {
    const { step: _step, ...cage } = caseDataOf(game, c.id);
    const pays: CaseDef["pays"] = oneHandOf(game, c.id) === null ? c.pays : [{ when: [], says: "", gold: 0, card: false }];
    return { ...c, ...(pays === undefined ? {} : { pays }), mech: { ...c.mech, [CAGE]: cage } } as CaseDef;
  };
  const { offersRelic: _waits, ...defining } = game.rules.mechanics.defining;
  return {
    ...game,
    rules: { ...game.rules, mechanics: { ...game.rules.mechanics, defining } },
    content: { ...game.content, cases: Object.fromEntries(Object.entries(cases).map(([id, c]) => [id, bareCase(c)])) as typeof cases },
  };
}

const [first, second] = (["gate_one", "gate_two"] as const).map((k) => enemies[foeId(k)]!);

export const own: OwnPlan = {
  steps: { card: ["As found", "Made better"] },
  stops: {
    fight: { mayPay: PAID_BY_CELL, gives: [CELLS, "Some rooms pay a little more for one thing done there."], hidden: drawers(false) },
    hard: { mayPay: PAID_BY_CELL, gives: [CELLS, ...PAST] },
    odd: { gives: [ONE_HAND_ROOMS, "You see which it is when you reach it.", CELLS.replace(/^Each/, "In a fight, each")], hidden: drawers(true) },
    rest: { instead: true, gives: [`Sleep, and heal ${shareWords(economy.restHeal)} of your full health (${mulBps(economy.maxHp, economy.restHeal)} as you start), or Ruth makes ${numberWord(economy.studyUpgrades)} of your cards better.`] },
    stores: { gives: ["No fight. You may leave both."] },
    boss: { mayPay: PAID_BY_CELL, gives: [CELLS, BEFORE_LAST, BAG] },
  },
  hidden: {
    [LAST]: [{ title: "What the last boss does", lines: [`${first!.name} has ${first!.hp} nerve. Shut him in, and the turn after he unlocks his own cell and comes back with ${second!.hp}.`, KEYS] }],
  },
  page: (_draws, _tier, act, stop) => (UNKNOWN_KINDS.has(stop) ? { chance: fightsAtUnknown(act) } : {}),
  taken: `What a room pays more for is not counted. A room one hand long shows no cards, and the trophies it puts up are not counted. ${listedAnd(waiting.map((w) => w.name))} are counted as if you already had what each waits for.`,
  deal: { game: plainly() },
};
