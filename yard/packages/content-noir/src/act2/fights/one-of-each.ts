// One of Each (docs/yard/four-dollars/fights.md, 48): five people have to get through the door of the polling place, and
// no two of them are the same symbol. The ward heeler votes the same dead man again, in a new hat, whenever nobody is
// left to vote for him.

import type { EnemyDef, EnemyId, EnemySlot } from "@yard/core";
import { caseId, enemyId, leadId, personId } from "@yard/core";
import { action, always, attack, cycle, says, step, summon, symbols, together, wave } from "../../dsl.ts";
import { FLATFOOT } from "../enemies.ts";
import { GROWS } from "../../act1/fights/fight.ts";
import type { Fight } from "../fight.ts";

const ONE_OF_EACH = caseId("one_of_each");
const ZUCKER = enemyId("honest_abe_zucker");
const REPEATER = enemyId("repeater");
const VOTERS = personId("ninth_ward_voters");

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });

const people: readonly EnemyDef[] = [
  {
    id: ZUCKER, name: "Honest Abe Zucker", acts: [2], role: "caller", hp: 48, named: true, triggers: [],
    pattern: cycle([], [
      action("stands_you_a_drink", "Stands You a Drink", [{ op: "addDrunk", n: 1 }]),
      action("votes_a_dead_man", "Votes a Dead Man", [summon(REPEATER, 1, 1)]),
    ]),
  },
  { id: REPEATER, name: "Repeater", acts: [2], role: "minion", hp: 22, triggers: [], pattern: always("cuts_the_line", "Cuts the Line", [attack(15)], "fist") },
];

/** The five at the door, each a step of its own that one symbol fills. */
const voter = (key: string, name: string, sym: "boot" | "lens" | "lips" | "key" | "book", at: number) => step(key, name, [symbols(1, sym)], { at, pose: sym === "boot" ? "boot" : sym });

export const oneOfEach: Fight = {
  kase: {
    id: ONE_OF_EACH, name: "One of Each", act: 2, tier: "normal", street: false, grows: GROWS,
    mech: says("Five voters, five different symbols.", "Five voters, five symbols"),
    place: { plate: "bg/case/the_school_on_cable_street", mirror: false, ways: [] },
    opening: { who: { by: "enemy", enemy: ZUCKER }, says: "He's voted here since he died." },
    people: [{ who: VOTERS, at: { x: 0.08, lift: 0.07 } }],
    enemies: [slot(ZUCKER), slot(REPEATER), slot(REPEATER)],
    waves: [wave([slot(FLATFOOT)], 3), wave([slot(FLATFOOT), slot(REPEATER)], [5, 6])],
    scene: { name: "The Polling Place", pattern: null },
    beats: [
      together(
        voter("the_stevedore", "The stevedore", "boot", 0.3),
        voter("the_schoolteacher", "The schoolteacher", "lens", 0.26),
        voter("the_widow", "The widow", "lips", 0.22),
        voter("the_locksmith", "The locksmith", "key", 0.18),
        voter("the_printer", "The printer", "book", 0.14),
      ),
      together(
        step("strike_the_dead", "Strike the dead from the list", [symbols(3, "lens", "book")], { at: 0.3, pose: "book" }),
        step("past_the_heeler", "Walk them out past Zucker", [symbols(3, "boot", "lips")], { at: 0.36, pose: "lips" }),
      ),
    ],
    optional: null, rival: null, onClose: [{ op: "reward", grant: { grant: "deck", does: "remove", n: 1 } }], followUps: [],
  },
  enemies: people,
  people: [{ id: VOTERS, name: "The Ninth Ward" }],
  leads: [
    {
      def: { id: leadId("a2_48_one_of_each"), act: 2, kind: "pool", title: "One of Each", lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: ONE_OF_EACH }, reads: [] },
      says: "Five of us went to register, and they sent us home. My dead husband got in fine.",
      by: "bust/landlady",
      story: { channel: "door", circles: ["flats", "precinct"] },
    },
  ],
  spot: { district: "flats", spot: [0.36, 0.52] },
  story: {
    speaker: "bust/landlady", knows: ["flats", "precinct"],
    cracked: ["All five of us, and they had to say our names out loud."],
    passed: ["All five of us, and they had to say our names out loud."],
    hands: {},
  },
};
