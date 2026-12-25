// The Night Exchange (docs/yard/four-dollars/fights.md, 26): five turns at a switchboard with nobody to fight. Three
// lines light each turn and go dead as it ends; what you catch is what you are paid, and two of them you had better not miss.

import type { Count, Effect, RewardGrant, Sym } from "@yard/core";
import { caseId, leadId, personId } from "@yard/core";
import type { CaseRules } from "@yard/mechanics";
import { action, attack, cycle, onHard, saysOnHard, step, symbols, together } from "../../dsl.ts";
import { LOCAL_12, owes } from "../../favors.ts";
import type { Fight } from "../fight.ts";
import { RANG_BOSS, RANG_MIDPOINT } from "../flags.ts";

const NIGHT_EXCHANGE = caseId("the_night_exchange");
export const A2_26 = leadId("a2_26_the_night_exchange");
const OPAL = personId("opal_finch");

const CROWN_HILL_1 = "crown_hill_the_first_time";
const CROWN_HILL_2 = "crown_hill_again";

/** What a line you leave ringing does to your ear. */
const LOUD = 8;
const LOUD_ON_HARD = 12;
const ringing: Count = { count: "mech", id: "case", of: "line left ringing" };
const rings = (loud: number): Effect => [attack({ base: 0, per: loud, of: ringing })];

const rule = (loud: number): CaseRules => ({
  says: {
    line: `Three lines light each turn. Fill one to take the call. From turn 2, each one you leave ringing hits you for ${loud}.`,
    short: `${loud} for each line left ringing`,
    sign: { pic: "clock" },
  },
  rule: {
    id: "lines",
    rings: { [CROWN_HILL_1]: RANG_MIDPOINT, [CROWN_HILL_2]: RANG_BOSS },
    warns: { [CROWN_HILL_1]: "Let Crown Hill ring, and it's one more man at the midpoint", [CROWN_HILL_2]: "Let Crown Hill ring, and it's one more man at the boss" },
  },
});

const pay = (grant: RewardGrant): Effect => [{ op: "reward", grant }];
const gold = (amount: number): Effect => pay({ grant: "gold", amount });
/** A line on the board: who is on it, what it takes to answer, and what they give you for it. */
const line = (key: string, name: string, n: number, accepts: [Sym, ...Sym[]], onFill: Effect) => step(key, name, [symbols(n, ...accepts)], { at: 0.4, pose: "key", subject: { thing: "the switchboard", at: 0.44 }, onFill });

export const nightExchange: Fight = {
  kase: {
    id: NIGHT_EXCHANGE, name: "The Night Exchange", act: 2, tier: "normal", street: false,
    mech: saysOnHard(rule(LOUD), rule(LOUD_ON_HARD)),
    place: { plate: "bg/case/the_night_exchange", mirror: false, ways: [] },
    opening: null,
    people: [{ who: OPAL, at: 0.1 }],
    enemies: [],
    waves: [],
    scene: { name: "Harrow Telephone, Third Floor", pattern: cycle([], [onHard(rings(LOUD_ON_HARD), action("rings_in_your_ear", "Rings in Your Ear", rings(LOUD), "reach"))]) },
    beats: [
      together(
        line("rosa_at_midnight", "Rosa", 2, ["lips", "book"], gold(12)),
        line("nell_pacek", "Nell Pacek", 2, ["key", "lens"], pay({ grant: "maxHp", amount: 2 })),
        line("a_wrong_number", "A wrong number", 1, ["boot"], gold(3)),
      ),
      together(
        line(CROWN_HILL_1, "Crown Hill 1", 2, ["lens", "lips"], []),
        line("sorkin", "Sorkin, who owes you", 1, ["key"], gold(12)),
        line("the_ledgers_night_desk", "The Ledger's night desk", 2, ["book", "boot"], pay({ grant: "deck", does: "upgrade", n: 1 })),
      ),
      together(
        line("doc_hennessy", "Doc Hennessy", 2, ["lens", "book"], pay({ grant: "deck", does: "remove", n: 1 })),
        line("rosa_at_two", "Rosa again", 2, ["lips", "key"], gold(12)),
        line("a_drunk", "A drunk, singing", 1, ["boot"], gold(3)),
      ),
      together(
        line(CROWN_HILL_2, "Crown Hill 1", 2, ["book", "key"], []),
        line("gorski", "Gorski", 2, ["lips", "boot"], [owes(LOCAL_12)]),
        // She says thank you.
        line("a_girl_crying", "A girl, crying", 1, ["lips"], []),
      ),
      together(
        line("a_line_cut_off_in_1921", "A line cut off in 1921", 3, ["lens", "key", "book"], pay({ grant: "card", tier: "rare" })),
        line("rosa_at_four", "Rosa, closing up", 2, ["lips", "boot"], gold(12)),
        line("the_time_lady", "The time lady", 1, ["boot", "lens", "lips", "key", "book"], gold(2)),
      ),
    ],
    optional: null, rival: null, onClose: [], followUps: [],
    pays: [{ when: [], says: "A night's work", gold: 0, card: true }],
  },
  people: [{ id: OPAL, name: "Opal Finch" }],
  leads: [
    {
      def: { id: A2_26, act: 2, kind: "pool", title: "The Night Exchange", lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: NIGHT_EXCHANGE }, reads: [] },
      opens: true,
      says: "Take the night girl's board for five turns, mister. Whoever rings, rings for you.",
      by: "bust/dot",
      story: { channel: "phone", circles: ["lantern", "street"] },
    },
  ],
  spot: { district: "lantern_row", spot: [0.53, 0.61] },
  story: {
    speaker: "bust/dot", knows: ["hill", "press"],
    cracked: [],
    hands: {},
  },
};
