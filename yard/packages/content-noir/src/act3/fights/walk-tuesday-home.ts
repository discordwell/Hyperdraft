// Walk Tuesday Home (docs/yard/four-dollars/fights.md, 72): every swing is at the old man beside you, and your Block
// covers him. Hit one of them and he turns on you for the turn, with nothing in front of you.

import type { EnemyDef } from "@yard/core";
import { caseId, enemyId, leadId } from "@yard/core";
import { GROWS, slot } from "../../act1/fights/fight.ts";
import type { Fight } from "../../act2/fight.ts";
import { action, also, attack, cycle, damage, inOrder, says, step, symbols, until, wave } from "../../dsl.ts";
import { OLD_TUESDAY, owes } from "../../favors.ts";
import { GETS_UP } from "../enemies.ts";
import { TUESDAY_TAKEN } from "../flags.ts";

const CASE = caseId("walk_tuesday_home");
const HIM = enemyId("old_tuesday");
const MAN = enemyId("lamplighter_after_tuesday");

const POLE = 12;

const turns = action("turns_on_you", "Turns on You", [attack(POLE)], "club");
const swings = until("hit", turns, action("swings_at_the_old_man", "Swings at the Old Man", [damage(POLE, { target: { sel: "named", enemy: HIM } })], "club"));

const people: readonly EnemyDef[] = [
  {
    id: HIM, name: "Old Tuesday", named: true, acts: [3], role: "hostage", hp: 40, untouchable: true, healthShows: true, triggers: [],
    traits: [{ id: "beside_you", name: "Beside you", says: "Your Block covers him, not you. If he goes down, they take him, and nobody pays." }],
    pattern: cycle([], [action("keeps_walking", "Keeps Walking", [])]),
  },
  { id: MAN, name: "Lamplighter", acts: [3], role: "hitter", hp: 48, getsUp: GETS_UP, triggers: [], pattern: also(cycle([], [swings]), turns) },
];

export const walkTuesdayHome: Fight = {
  kase: {
    id: CASE, name: "Walk Tuesday Home", act: 3, tier: "normal", street: false,
    mech: says("They only swing at Tuesday, and your Block covers him, not you. Hit one of them, and he swings at you.", "Your Block covers Tuesday", { rule: { id: "covers", who: HIM, falls: TUESDAY_TAKEN } }),
    grows: GROWS,
    place: { plate: "bg/case/the_jungle_under_the_viaduct", mirror: false, ways: [] },
    opening: { who: { by: "enemy", enemy: HIM }, says: "I'm not as fast as I was. I wasn't fast then." },
    people: [],
    enemies: [slot(HIM), slot(MAN)],
    // One more of them out of the dark, and one more.
    waves: [wave([slot(MAN)], 3), wave([slot(MAN)], 4)],
    scene: { name: "Under the Viaduct", pattern: null },
    beats: inOrder(
      // 6 on Hard.
      step("keep_walking", "Keep walking", [symbols(5, "boot", "lips")], { at: 0.2, pose: "boot" }),
      step("the_mission_door", "The mission door", [symbols(5, "key", "boot")], { at: 0.12, pose: "key", faces: "left", subject: { thing: "the mission door", at: 0.03 } }),
    ),
    optional: null, rival: null, onClose: [], followUps: [],
    pays: [{ when: [], says: "He's home", gold: { min: 10, max: 14 }, card: true, owes: OLD_TUESDAY }],
  },
  enemies: people,
  leads: [
    {
      def: { id: leadId("a3_72_walk_tuesday_home"), act: 3, kind: "pool", title: "Walk Tuesday Home", lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: CASE }, reads: [] },
      says: "Old Tuesday won't leave the viaduct, and there's three of them with poles going fire to fire, asking for him.",
      by: "bust/drifter",
      story: { channel: "chalk", circles: ["jungle"] },
    },
  ],
  spot: { district: "flats", spot: [0.16, 0.6] },
  story: {
    speaker: "bust/tuesday", knows: ["jungle", "rail", "flats"],
    cracked: ["That's twice you've walked me somewhere. I'll put a mark on your door. It means there's a good man here, but don't push it."],
    passed: ["You didn't have to hit them so hard. All right, you did."],
    hands: {},
  },
};
