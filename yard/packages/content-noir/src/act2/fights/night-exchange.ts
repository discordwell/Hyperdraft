// The Night Exchange (docs/yard/four-dollars/fights.md, 26): five turns at a switchboard with nobody to fight. Three
// lines light each turn and go dead as it ends; what you catch is what you are paid, and two of them you had better not miss.

import type { Effect, RewardGrant, Sym } from "@yard/core";
import { caseId, flagId, leadId, personId, stepKey } from "@yard/core";
import { inOrder, says, step, symbols, together } from "../../dsl.ts";
import { LOCAL_12, owes } from "../../favors.ts";
import type { Fight } from "../fight.ts";

const NIGHT_EXCHANGE = caseId("the_night_exchange");
export const A2_26 = leadId("a2_26_the_night_exchange");
const OPAL = personId("opal_finch");

/** Crown Hill rang for somebody and nobody told the paper, so there is one more man at the act's midpoint, or at its boss. */
export const RANG_THURSDAY = flagId("crown_hill_rang_thursday");
export const RANG_ELECTION = flagId("crown_hill_rang_election");
const CROWN_HILL_1 = "crown_hill_the_first_time";
const CROWN_HILL_2 = "crown_hill_again";

const pay = (grant: RewardGrant): Effect => [{ op: "reward", grant }];
const gold = (amount: number): Effect => pay({ grant: "gold", amount });
/** A line on the board: who is on it, what it takes to answer, and what they give you for it. */
const line = (key: string, name: string, n: number, accepts: [Sym, ...Sym[]], onFill: Effect) => step(key, name, [symbols(n, ...accepts)], { at: 0.4, pose: "key", onFill });

export const nightExchange: Fight = {
  kase: {
    id: NIGHT_EXCHANGE, name: "The Night Exchange", act: 2, tier: "normal", street: false,
    mech: says("Three lines light each turn and go dead when it ends. Spend a line's symbol to take the call.", "These lines go dead when the turn ends", {
      rule: {
        id: "lines",
        rings: { [CROWN_HILL_1]: RANG_THURSDAY, [CROWN_HILL_2]: RANG_ELECTION },
        warns: { [CROWN_HILL_1]: "Let Crown Hill ring, and it's one more man at the midpoint", [CROWN_HILL_2]: "Let Crown Hill ring, and it's one more man at the boss" },
      },
    }),
    place: { plate: "bg/case/the_night_exchange", mirror: false, ways: [] },
    opening: { who: { by: "person", person: OPAL }, says: "Number, please. I'm on my smoke, hon. You take it." },
    people: [{ who: OPAL, at: 0.1 }],
    enemies: [],
    waves: [],
    scene: { name: "Harrow Telephone, Third Floor", pattern: null },
    beats: [
      together(
        line("rosa_at_midnight", "Rosa", 1, ["lips"], gold(10)),
        line("nell_pacek", "Nell Pacek", 1, ["key"], [{ op: "heal", amount: 6 }]),
        line("a_wrong_number", "A wrong number", 1, ["boot"], gold(3)),
      ),
      together(
        line(CROWN_HILL_1, "Crown Hill 1", 1, ["lens"], []),
        line("sorkin", "Sorkin, who owes you", 1, ["key"], gold(12)),
        line("the_ledgers_night_desk", "The Ledger's night desk", 1, ["book"], pay({ grant: "deck", does: "upgrade", n: 1 })),
      ),
      together(
        line("doc_hennessy", "Doc Hennessy", 2, ["lens", "book"], pay({ grant: "deck", does: "remove", n: 1 })),
        line("rosa_at_two", "Rosa again", 1, ["lips"], gold(10)),
        line("a_drunk", "A drunk, singing", 1, ["boot"], gold(3)),
      ),
      together(
        line(CROWN_HILL_2, "Crown Hill 1", 1, ["book"], []),
        line("gorski", "Gorski", 2, ["lips", "boot"], [owes(LOCAL_12)]),
        // She says thank you.
        line("a_girl_crying", "A girl, crying", 1, ["lips"], []),
      ),
      together(
        line("a_line_cut_off_in_1921", "A line cut off in 1921", 3, ["lens", "key", "book"], pay({ grant: "card", tier: "rare" })),
        line("rosa_at_four", "Rosa, closing up", 1, ["lips"], gold(10)),
        line("the_time_lady", "The time lady", 1, ["boot", "lens", "lips", "key", "book"], gold(2)),
      ),
    ],
    optional: null, rival: null, onClose: [], followUps: [],
    pays: [{ when: [], says: "A night's work", gold: 0, card: true }],
  },
  people: [{ id: OPAL, name: "Opal Finch" }],
  flags: [
    { id: RANG_THURSDAY, meaning: "Crown Hill rang on Thursday night and you let it ring. One more man is at the midpoint." },
    { id: RANG_ELECTION, meaning: "Crown Hill rang about the election and you let it ring. One more man stands with the act's boss." },
  ],
  leads: [
    {
      def: { id: A2_26, act: 2, kind: "pool", title: "The Night Exchange", lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: NIGHT_EXCHANGE }, reads: [] },
      opens: true,
      says: "The night girl wants a smoke, mister. Five turns at her board, and whoever rings, rings for you.",
      by: "bust/dot",
      story: { channel: "phone" },
    },
  ],
  spot: { district: "lantern_row", spot: [0.53, 0.61] },
  story: {
    speaker: "bust/dot", knows: ["hill", "press"],
    cracked: ["Somebody rang from a line that was cut off in 1921. She says that's Tuesdays."],
    hands: {},
  },
};
