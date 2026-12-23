// The Toll on Hill Road (docs/yard/four-dollars/fights.md, 66): five gates and nobody to fight. At each a man behind the
// bars asks for something, and you pick what it is: your health, your money, or the best card you are holding.

import type { CaseStepDef, EnemyDef, SymbolsGoal } from "@yard/core";
import { SYMBOLS, caseId, enemyId, leadId } from "@yard/core";
import { slot } from "../../act1/fights/fight.ts";
import type { Fight } from "../../act2/fight.ts";
import { action, attack, cycle, inOrder, says, step, stoppedBy, symbols } from "../../dsl.ts";

const CASE = caseId("the_toll_on_hill_road");
const GATEKEEPER = enemyId("the_man_at_the_gate");

/** What a gate does to somebody who does not pay: so much, and so much more with each turn. */
const TOLL = 15;
const RISES = 5;
/** What he takes to let you by, and how much dearer it gets each time. */
const PRICE = 12;
const DEARER = 6;
/** What a gate asks. */
const GATE = 2;

const any = (n: number): SymbolsGoal => symbols(n, ...(SYMBOLS as readonly [(typeof SYMBOLS)[number], ...(typeof SYMBOLS)[number][]]));
const gate = (id: string, name: string, at: number): CaseStepDef => step(id, name, [any(GATE)], { at, pose: "key" });

const people: readonly EnemyDef[] = [
  {
    id: GATEKEEPER, name: "The Man at the Gate", acts: [3], role: "hostage", hp: 1, untouchable: true, triggers: [],
    traits: [{ id: "behind_the_bars", name: "Behind the bars", says: "You can't reach him. What he takes, he keeps." }],
    pattern: cycle([], [stoppedBy({ gold: PRICE, more: DEARER, orCard: true }, action("the_toll", "The Toll", [attack({ base: TOLL, per: RISES, of: { count: "turn" } })], "flame"))]),
  },
];

export const toll: Fight = {
  kase: {
    id: CASE, name: "The Toll on Hill Road", act: 3, tier: "normal", street: false,
    mech: says("Every gate has a toll. Take the hit, pay the gold, or give him your dearest card, and he keeps it. Spending opens one gate a turn. Fill opens more.", "Spending opens one gate a turn", { rule: { id: "gates" } }),
    place: { plate: "bg/case/the_toll_on_hill_road", mirror: false, ways: [] },
    opening: { who: { by: "enemy", enemy: GATEKEEPER }, says: "Evening. And what did you bring us?" },
    people: [],
    enemies: [slot(GATEKEEPER)],
    waves: [],
    scene: { name: "Hill Road", pattern: null },
    beats: inOrder(
      gate("the_first_gate", "The first gate", 0.2),
      gate("the_second_gate", "The second gate", 0.24),
      gate("the_third_gate", "The third gate", 0.28),
      gate("the_fourth_gate", "The fourth gate", 0.32),
      gate("the_last_gate", "The last gate", 0.36),
    ),
    // The cards he pays with are already worked on.
    optional: null, rival: null, onClose: [{ op: "reward", grant: { grant: "upgraded", n: 3 } }], followUps: [],
    pays: [{ when: [], says: "All the way up", gold: { min: 40, max: 50 }, card: true }],
  },
  enemies: people,
  leads: [
    {
      def: { id: leadId("a3_66_the_toll_on_hill_road"), act: 3, kind: "pool", title: "The Toll on Hill Road", lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: CASE }, reads: [] },
      says: "Envelope for the top of the Hill Road, forty dollars when it's there. Five gates. The last boy came back without his name.",
      by: "bust/fulton_kid",
      story: { channel: "door", circles: ["hill"] },
    },
  ],
  spot: { district: "crown_hill", spot: [0.82, 0.78] },
  story: {
    speaker: "bust/fulton_kid", knows: ["hill"],
    cracked: ["You still got your name? Say it. Go on, say it."],
    hands: {},
  },
};
