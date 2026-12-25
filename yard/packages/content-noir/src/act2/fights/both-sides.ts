// Both Sides of the Street (docs/yard/four-dollars/fights.md, 28): the last day before the vote, and the picket and the
// police are fighting each other. A Special you hit comes for you; one you talk down keeps losing to the strikers. And a
// truck is coming down the street at all of them.

import type { ActionDef, EnemyDef, EnemyId, EnemySlot } from "@yard/core";
import { caseId, enemyId, stepKey } from "@yard/core";
import type { CaseRules } from "@yard/mechanics";
import { action, attack, cycle, damage, saysOnHard, step, symbols, together, until, untilRuled, wave } from "../../dsl.ts";
import type { Fight } from "../fight.ts";
import { DUNNE } from "../people.ts";

export const BOTH_SIDES = caseId("both_sides_of_the_street");
const STRIKER = enemyId("striker");
export const SPECIAL = enemyId("special");
const STRAKE = enemyId("captain_strake");

/** The men on the picket, and the specials who come for them: each has a name, so that each can be swung at. */
const PICKET = ["Stan Novak", "Big Joe Kral"] as const;
const DEPUTIES = ["Moss", "Crane", "Tate"] as const;
/** What the truck does to you and to each striker, for each turn it has been coming. */
const TRUCK = 5;
const STOP_IT = stepKey("stop_the_truck");
/** What the paper pays for the story, by how many of the picket are standing at the end of it. */
const PAYS = [15, 30, 45] as const;

const cast = (enemy: EnemyId, name: string): EnemySlot => ({ enemy, cast: { cast: "fixed", name }, ownStep: null });
const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });
/** A swing at one man of the other side. */
const at = (enemy: EnemyId, name: string | null, n: number, id: string, called: string): ActionDef =>
  action(`${id}_${(name ?? enemy).toLowerCase().replaceAll(" ", "_")}`, called, [damage(n, { target: name === null ? { sel: "named", enemy } : { sel: "named", enemy, cast: name } })], "club");

const picketSign = [...DEPUTIES.map((d) => at(SPECIAL, d, 10, "picket_sign", "Picket Sign")), at(STRAKE, null, 10, "picket_sign", "Picket Sign")] as const;
const axeHandle = PICKET.map((p) => at(STRIKER, p, 10, "axe_handle", "Axe Handle"));
const holdsTheLine = action("holds_the_line", "Holds the Line", []);
const comes = action("comes_for_you", "Comes for You", [attack(10)], "club");
const hard = { base: 0, per: TRUCK, of: { count: "turn" } } as const;
const comesOn = action("comes_on", "Comes On", [attack(hard), damage(hard, { target: { sel: "named", enemy: STRIKER } })], "reach");
const movesOf = (names: readonly string[], actions: readonly ActionDef[]) => Object.fromEntries(names.map((n, i) => [n, actions[i]!.id]));

const people: readonly EnemyDef[] = [
  { id: STRIKER, name: "Striker", acts: [2], role: "hostage", hp: 52, untouchable: true, healthShows: true, triggers: [], traits: [{ id: "not_yours_to_hit", name: "Not yours to hit", says: "He's on the picket. If he falls, the story pays less." }], pattern: untilRuled(holdsTheLine, ...picketSign) },
  { id: SPECIAL, name: "Special", acts: [2], role: "bruiser", hp: 60, triggers: [], pattern: untilRuled(until("hit", comes, axeHandle[0]!), ...axeHandle.slice(1).map((a) => until("hit", comes, a)), comes) },
  { id: STRAKE, name: "Captain Strake", named: true, acts: [2], role: "bruiser", hp: 60, triggers: [], pattern: untilRuled(action("rides_you_down", "Rides You Down", [attack(13)], "club")) },
];

/** What a card that costs nothing draws on Hard: nobody on a picket line works for nothing. */
const STONE = 8;
const SIDES = {
  id: "two_sides", third: { until: STOP_IT, short: "The truck is coming", sign: { pic: "truck", n: `+${TRUCK}` } },
  sides: [
    { who: STRIKER, against: [SPECIAL, STRAKE], at: { ...movesOf(DEPUTIES, picketSign), [STRAKE]: picketSign[DEPUTIES.length]!.id }, alone: holdsTheLine.id },
    { who: SPECIAL, against: [STRIKER], at: movesOf(PICKET, axeHandle), alone: comes.id, spare: comes.id },
  ],
} as const;
const THE_TRUCK = `Until you stop the truck it hits you and the strikers, ${TRUCK} harder each turn.`;
const RULE: CaseRules = { says: { line: `A Special you hit comes for you. ${THE_TRUCK}`, short: "A Special you hit comes for you", sign: { pic: "fist" } }, rule: SIDES };
const RULE_ON_HARD: CaseRules = {
  says: { line: `Nobody works for nothing on this street: each card you play that costs nothing gets a stone thrown at you for ${STONE}.`, more: `A Special you hit comes for you. ${THE_TRUCK}`, short: "A card for nothing draws a stone", sign: { pic: "fist" } },
  rule: { ...SIDES, stone: STONE },
};

const standing = (n: number) => [{ cond: "compare" as const, of: { count: "enemiesNamed" as const, enemy: STRIKER }, atLeast: n }];

export const bothSides: Fight = {
  kase: {
    id: BOTH_SIDES, name: "Both Sides of the Street", act: 2, tier: "normal", street: false,
    // It is always the day before the vote, so nobody has had longer to get ready.
    grows: { days: [2, 9], healthBps: [10000, 10000] },
    mech: saysOnHard(RULE, RULE_ON_HARD),
    place: { plate: "bg/case/both_sides_of_the_street", mirror: false, ways: [] },
    opening: null,
    people: [{ who: DUNNE, at: 0.05 }],
    enemies: [cast(STRIKER, PICKET[0]), cast(STRIKER, PICKET[1]), cast(SPECIAL, DEPUTIES[0]), cast(SPECIAL, DEPUTIES[1])],
    waves: [wave([cast(SPECIAL, DEPUTIES[2])], 3), wave([slot(STRAKE)], 5)],
    scene: { name: "The Truck", pattern: cycle([], [comesOn], [{ when: { swap: "stepFilled", step: STOP_IT }, from: comesOn, to: action("stopped", "Stopped", []) }]) },
    beats: [
      together(
        step("read_walts_report", "Read Walt's report out loud", [symbols(4, "lips", "book")], { at: 0.24, pose: "book" }),
        step(STOP_IT, "Stop the truck", [symbols(4, "boot", "key")], { at: 0.32, pose: "force", subject: { thing: "the truck", at: 0.45 } }),
      ),
      together(step("get_gorskis_name_on_it", "Get Gorski's name on it", [symbols(3, "book", "lips")], { at: 0.2, pose: "book", line: { who: { by: "person", person: DUNNE }, says: "Sit down in Number Nine, then. I'll let the lake in." } })),
    ],
    optional: null, rival: null, onClose: [], followUps: [],
    pays: [
      { when: standing(2), says: "Both strikers standing", gold: PAYS[2], card: true },
      { when: standing(1), says: "One of them standing", gold: PAYS[1], card: true },
      { when: [], says: "Neither", gold: PAYS[0], card: true },
    ],
  },
  enemies: people,
  leads: [],
  spot: { district: "flats", spot: [0.33, 0.33] },
  story: {
    speaker: "bust/shift_boss", knows: ["cut", "street"],
    cracked: ["We're going down to sit in Number Nine until election day. Nobody digs for Hale till then."],
    hands: {},
  },
};
