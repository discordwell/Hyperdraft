// Five Chairs (docs/yard/four-dollars/fights.md, 51), one of the act's openings: five men under hot towels in the barber
// shop at the Harrow Club, and one of them is Ashworth. They get up one a turn, from the left, and each one's shoes say who
// he is to whoever looks.

import type { ActionDef, EnemyDef, EnemyId, EnemySlot } from "@yard/core";
import { actionId, caseId, enemyId, leadId, stepKey } from "@yard/core";
import { FLATFOOT } from "../../act2/enemies.ts";
import { slot } from "../../act1/fights/fight.ts";
import type { Fight } from "../../act2/fight.ts";
import { action, apply, attack, cycle, deed, fleeAll, inOrder, player, says, step, stoppedBy, summon, symbols } from "../../dsl.ts";
import { GETS_UP } from "../enemies.ts";
import { BALL_EXHIBITS } from "../spine.ts";

const CASE = caseId("five_chairs");
const AMORY = enemyId("judge_amory");
const HAIG = enemyId("commissioner_haig");
const LINDAUER = enemyId("mr_lindauer");
const CARROW = enemyId("bishop_carrow");
const HIM = enemyId("ashworth_in_the_chair");
const BARBER = enemyId("the_club_barber");
const TRAY = stepKey("whose_gloves_are_on_the_tray");

/** Any card spent on a chair is a towel lifted, whoever is next to get up. */
const lifts = (a: ActionDef): ActionDef => stoppedBy({ symbol: "wild", does: { name: "Lift the towel", says: "And see who is under it." } }, a);
const dozes = lifts(action("under_a_towel", "Lies Back", []));
const RISES = actionId("gets_up_from_the_chair");

/** Who is under a towel, by the shoes that stick out of it. */
const chair = (id: string, shoes: string, who: EnemyId) => ({
  who,
  def: {
    id: enemyId(id), name: shoes, acts: [3], role: "hostage", hp: 1, untouchable: true, triggers: [],
    pattern: {
      actions: [dozes, lifts(action(RISES, "Gets Up", [{ op: "summon", enemy: who, count: 1, upTo: 1, inPlace: true }]))],
      opener: [], then: { kind: "cycle", order: [dozes.id] }, swaps: [], ruled: true,
    },
    traits: [{ id: "not_yours_to_hit", name: "Under a towel", says: "You can't hit a man under a towel. Spend any card on him and see who he is." }],
  } satisfies EnemyDef,
});
const CHAIRS = [
  chair("buckled_shoes", "Buckled Shoes", AMORY),
  chair("hobnailed_boots", "Hobnailed Boots", HAIG),
  chair("crocodile_shoes", "Crocodile Shoes", LINDAUER),
  chair("red_sandals", "Red Sandals", CARROW),
  chair("man_under_a_towel", "Gray Spats", HIM),
] as const;

/** What the razor takes, and how much more of it with each turn. */
const RAZOR = 10;
const CLOSER = 5;

const people: readonly EnemyDef[] = [
  ...CHAIRS.map((c) => c.def),
  { id: BARBER, name: "The Barber", named: true, acts: [3], role: "hitter", hp: 95, getsUp: GETS_UP, triggers: [], pattern: cycle([], [action("a_close_shave", "A Close Shave", [attack({ base: RAZOR, per: CLOSER, of: { count: "turn" } })], "knife")]) },
  { id: AMORY, name: "Judge Amory", named: true, acts: [3], role: "hitter", hp: 70, triggers: [], pattern: cycle([], [action("overruled", "Overruled", [attack(11)], "club")]), traits: [{ id: "contempt_of_court", name: "Contempt of court", says: "While he is up, lips on your cards count for nothing." }] },
  { id: HAIG, name: "Commissioner Haig", named: true, acts: [3], role: "support", hp: 70, triggers: [], pattern: cycle([], [action("blows_his_whistle", "Blows His Whistle", [summon(FLATFOOT, 1, 1)])]) },
  { id: LINDAUER, name: "Mr. Lindauer", named: true, acts: [3], role: "hitter", hp: 70, triggers: [], pattern: cycle([], [action("sizes_you_up", "Sizes You Up", [apply("exposed", 2, player)]), action("rings_for_the_valet", "Rings for the Valet", [attack(10)], "fist")]) },
  { id: CARROW, name: "Bishop Carrow", named: true, acts: [3], role: "support", hp: 1, untouchable: true, triggers: [], pattern: cycle([], [action("forgives_you", "Forgives You", [{ op: "heal", amount: 5 }])]), traits: [{ id: "not_yours_to_hit", name: "Not yours to hit", says: "He is a bishop, and he is on nobody's side." }] },
  { id: HIM, name: "Alderman Ashworth", named: true, acts: [3], role: "hostage", hp: 1, untouchable: true, triggers: [], pattern: cycle([], [action("lather_on_his_face", "Lather on His Face", [])]), traits: [{ id: "not_yours_to_hit", name: "Not yours to hit", says: "You came to hand him his papers." }] },
];

export const fiveChairs: Fight = {
  kase: {
    id: CASE, name: "Five Chairs", act: 3, tier: "normal", street: false,
    mech: says("One of these is Ashworth. Every turn the next man gets up. Any card you spend lifts a towel.", "Any card lifts a towel", { rule: { id: "chairs", under: Object.fromEntries(CHAIRS.map((c) => [c.def.id, c.who])), dozes: dozes.id, rises: RISES, he: HIM, find: TRAY, judge: AMORY, silences: "lips" } }),
    place: { plate: "bg/case/five_chairs", mirror: false, ways: [] },
    opening: null,
    people: [],
    enemies: [slot(BARBER), ...CHAIRS.map((c): EnemySlot => ({ ...slot(c.def.id), dealt: true }))],
    waves: [],
    scene: { name: "The Harrow Club", pattern: null },
    beats: inOrder(
      step(TRAY, "Whose gloves are on the tray", [symbols(3, "lens"), deed("lift his towel", "or his towel", { did: "rule" })], { at: 0.38, pose: "lens", subject: { thing: "the gloves on the tray", at: 0.565 } }),
      step("serve_the_papers", "Serve the papers", [symbols(7, "boot", "lips")], { at: 0.34, pose: "lips", startFrom: [{ flags: BALL_EXHIBITS, amount: 1, cap: 3 }], onFill: [fleeAll(HIM)] }),
      step("past_the_striped_pole", "Past the striped pole", [symbols(3, "boot", "key")], { at: 0.38, pose: "force", subject: { thing: "the door by the striped pole", at: 0.96 } }),
    ),
    optional: null, rival: null, onClose: [], followUps: [],
  },
  enemies: people,
  leads: [
    {
      opens: true,
      def: { id: leadId("a3_51_five_chairs"), act: 3, kind: "pool", title: "Five Chairs", lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: CASE }, reads: [...BALL_EXHIBITS] },
      says: "He takes a shave at the Harrow Club before the ball. They put a towel on you. They all look the same.",
      by: "bust/dot",
      story: { channel: "phone", circles: ["hill"] },
    },
  ],
  spot: { district: "crown_hill", spot: [0.74, 0.22] },
  story: {
    speaker: "bust/dot", knows: ["hill", "press"],
    cracked: ["You were in a barber's an hour, mister, and you still need a shave."],
    passed: ["The Harrow Club wants its towels back, mister."],
    hands: {},
  },
};
