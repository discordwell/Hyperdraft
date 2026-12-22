// Five Chairs (docs/yard/four-dollars/fights.md, 51), one of the act's openings: five men under hot towels in the barber
// shop at the Harrow Club, and one of them is Ashworth.

import type { EnemyDef } from "@yard/core";
import { caseId, enemyId, leadId, stepKey } from "@yard/core";
import { FLATFOOT } from "../../act2/enemies.ts";
import { slot } from "../../act1/fights/fight.ts";
import type { Fight } from "../../act2/fight.ts";
import { action, apply, attack, call, cycle, deed, fleeAll, inOrder, player, says, step, stoppedBy, summon, symbols, wave } from "../../dsl.ts";
import { GETS_UP, GUEST_FROM_BELOW } from "../enemies.ts";
import { BALL_EXHIBITS } from "../spine.ts";

const CASE = caseId("five_chairs");
const TOWEL = enemyId("man_under_a_towel");
const AMORY = enemyId("judge_amory");
const HAIG = enemyId("commissioner_haig");
const LINDAUER = enemyId("mr_lindauer");
const CARROW = enemyId("bishop_carrow");
const HIM = enemyId("ashworth_in_the_chair");
const BARBER = enemyId("the_club_barber");
const TRAY = stepKey("whose_gloves_are_on_the_tray");

const dozes = stoppedBy({ symbol: "wild", does: { name: "Lift the towel", says: "And see who is under it." } }, action("under_a_towel", "Lies Back", []));
/** What the razor takes, and how much more of it with each turn. */
const RAZOR = 8;
const CLOSER = 5;

const people: readonly EnemyDef[] = [
  { id: TOWEL, name: "Man Under a Towel", acts: [3], role: "hostage", hp: 1, untouchable: true, triggers: [], pattern: cycle([], [dozes]), traits: [{ id: "not_yours_to_hit", name: "Under a towel", says: "You can't hit a man under a towel. Spend any card on him and see who he is." }] },
  { id: BARBER, name: "The Barber", named: true, acts: [3], role: "hitter", hp: 65, getsUp: GETS_UP, triggers: [], pattern: cycle([], [action("a_close_shave", "A Close Shave", [attack({ base: RAZOR, per: CLOSER, of: { count: "turn" } })], "knife")]) },
  { id: AMORY, name: "Judge Amory", named: true, acts: [3], role: "hitter", hp: 48, triggers: [], pattern: cycle([], [action("overruled", "Overruled", [attack(11)], "club")]), traits: [{ id: "contempt_of_court", name: "Contempt of court", says: "While he is up, lips on your cards count for nothing." }] },
  { id: HAIG, name: "Commissioner Haig", named: true, acts: [3], role: "support", hp: 48, triggers: [], pattern: cycle([], [action("blows_his_whistle", "Blows His Whistle", [summon(FLATFOOT, 1, 1)])]) },
  { id: LINDAUER, name: "Mr. Lindauer", named: true, acts: [3], role: "hitter", hp: 48, triggers: [], pattern: cycle([], [action("sizes_you_up", "Sizes You Up", [apply("exposed", 2, player)]), action("rings_for_the_valet", "Rings for the Valet", [attack(10)], "fist")]) },
  { id: CARROW, name: "Bishop Carrow", named: true, acts: [3], role: "support", hp: 1, untouchable: true, triggers: [], pattern: cycle([], [action("forgives_you", "Forgives You", [{ op: "heal", amount: 5 }])]), traits: [{ id: "not_yours_to_hit", name: "Not yours to hit", says: "He is a bishop, and he is on nobody's side." }] },
  { id: HIM, name: "Alderman Ashworth", named: true, acts: [3], role: "hostage", hp: 1, untouchable: true, triggers: [], pattern: cycle([], [action("lather_on_his_face", "Lather on His Face", [])]), traits: [{ id: "not_yours_to_hit", name: "Not yours to hit", says: "You came to hand him his papers." }] },
];

export const fiveChairs: Fight = {
  kase: {
    id: CASE, name: "Five Chairs", act: 3, tier: "normal", street: false,
    mech: says("One of these is Ashworth. Any card you spend lifts a towel. Enough lens at the tray, and you know which chair.", "Any card lifts a towel", { rule: { id: "chairs", towel: TOWEL, dozes: dozes.id, five: [HIM, AMORY, HAIG, LINDAUER, CARROW], he: HIM, find: TRAY, judge: AMORY, silences: "lips" } }),
    place: { plate: "bg/case/five_chairs", mirror: false, ways: [] },
    opening: null,
    people: [],
    enemies: [slot(BARBER), slot(TOWEL), slot(TOWEL), slot(TOWEL), slot(TOWEL), slot(TOWEL)],
    // Out of the mirrors he goes into, one and then one more.
    waves: [wave([slot(GUEST_FROM_BELOW)], null), wave([slot(GUEST_FROM_BELOW)], null)],
    scene: { name: "The Harrow Club", pattern: null },
    beats: inOrder(
      step(TRAY, "Whose gloves are on the tray", [symbols(2, "lens"), deed("lift his towel", "or his towel", { did: "rule" })], { at: 0.38, pose: "lens", subject: { thing: "the gloves on the tray", at: 0.565 } }),
      step("serve_the_papers", "Serve the papers", [symbols(6, "boot", "lips")], { at: 0.34, pose: "lips", startFrom: [{ flags: BALL_EXHIBITS, amount: 1, cap: 3 }], onFill: [fleeAll(HIM), call, { op: "delay", effect: [call] }] }),
      step("past_the_striped_pole", "Past the striped pole", [symbols(3, "boot", "key")], { at: 0.4, pose: "force", subject: { thing: "the door by the striped pole", at: 0.96 } }),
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
  story: { speaker: "augie", knows: ["hill", "press"], cracked: [], passed: [], hands: {} },
};
