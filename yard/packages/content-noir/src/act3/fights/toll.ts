// The Toll on Hill Road (docs/yard/four-dollars/fights.md, 66): five gates and nobody to fight. At each a man behind the
// bars asks for something, and you pick what it is: your health, your money, or the best card you are holding.

import type { CaseStepDef, EnemyDef, SymbolsGoal } from "@yard/core";
import { SYMBOLS, caseId, enemyId, leadId } from "@yard/core";
import type { CaseRules } from "@yard/mechanics";
import { slot } from "../../act1/fights/fight.ts";
import type { Fight } from "../../act2/fight.ts";
import { action, attack, cycle, inOrder, saysOnHard, step, stoppedBy, symbols } from "../../dsl.ts";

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

const GROWS = `His toll grows by ${RISES} each turn, and his price by $${DEARER} each time you pay it.`;
const ONE_A_TURN = { short: "Spending opens one gate a turn", sign: { pic: "gate", n: 1 } } as const;
const RULE: CaseRules = {
  says: { line: "Every gate has a toll. Take the hit, pay the money, or give him your dearest card, and he keeps it. Spending opens one gate a turn. Fill opens more.", more: GROWS, ...ONE_A_TURN },
  rule: { id: "gates" },
};
/** On Hard no cheap card will do for him once the best of the hand is played. */
const RULE_ON_HARD: CaseRules = {
  says: {
    line: "Every gate has a toll. Take the hit, pay the money, or give him your best card, and he keeps it.",
    more: `He wants the best one you begin the turn with: play it, and he takes no other. ${GROWS} Spending opens one gate a turn, and Fill opens more.`,
    ...ONE_A_TURN,
  },
  rule: { id: "gates", best: true },
};

const any = (n: number): SymbolsGoal => symbols(n, ...(SYMBOLS as readonly [(typeof SYMBOLS)[number], ...(typeof SYMBOLS)[number][]]));
const gate = (id: string, name: string, at: number): CaseStepDef => step(id, name, [any(GATE)], { at, pose: "key", subject: { thing: "the gatepost", at: 0.38 } });

const people: readonly EnemyDef[] = [
  {
    id: GATEKEEPER, name: "The Man at the Gate", acts: [3], role: "hostage", hp: 1, untouchable: true, triggers: [],
    traits: [{ id: "not_yours_to_hit", name: "Behind the bars", says: "You can't reach him. What he takes, he keeps." }],
    pattern: cycle([], [stoppedBy({ gold: PRICE, more: DEARER, orCard: true }, action("the_toll", "The Toll", [attack({ base: TOLL, per: RISES, of: { count: "turn" } })], "flame"))]),
  },
];

export const toll: Fight = {
  kase: {
    id: CASE, name: "The Toll on Hill Road", act: 3, tier: "normal", street: false,
    mech: saysOnHard(RULE, RULE_ON_HARD),
    place: { plate: "bg/case/the_toll_on_hill_road", mirror: false, ways: [] },
    opening: null,
    people: [],
    enemies: [slot(GATEKEEPER)],
    waves: [],
    scene: { name: "Hill Road", pattern: null },
    beats: inOrder(
      gate("the_first_gate", "The first gate", 0.32),
      gate("the_second_gate", "The second gate", 0.33),
      gate("the_third_gate", "The third gate", 0.34),
      gate("the_fourth_gate", "The fourth gate", 0.35),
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
      says: "Envelope for the top of the Hill Road, forty dollars when it's there. Five gates.",
      by: "bust/fulton_kid",
      story: { channel: "door", circles: ["hill"] },
    },
  ],
  spot: { district: "crown_hill", spot: [0.82, 0.78] },
  story: {
    speaker: "bust/fulton_kid", knows: ["hill"],
    cracked: [],
    hands: {},
  },
};
