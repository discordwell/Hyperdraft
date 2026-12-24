// Nobody Move (docs/yard/four-dollars/fights.md, 32): a bank robber keeps the clerk in front of him for as long as he is
// calm. A hit on him then lands on her and shakes him, so the rest of that turn's hits are his. Shake him with a card, or
// get her out, and she takes none. Lose her, and there is no relic.

import type { EnemyDef, EnemyId, EnemySlot } from "@yard/core";
import { caseId, enemyId, leadId } from "@yard/core";
import { eliteTake } from "../../act1/cases.ts";
import { action, always, apply, attack, cycle, defeat, fleeAll, says, step, stoppedBy, summon, symbols, together } from "../../dsl.ts";
import { TORPEDO } from "../enemies.ts";
import type { Fight } from "../fight.ts";

const NOBODY_MOVE = caseId("nobody_move");
const PIKE = enemyId("lonnie_pike");
const AGNES = enemyId("agnes_bloor");

/** The rule, read before the first card and on him while he stands behind her. Two lines on a phone: a third lies under the cards of whoever owes you one. */
const RULE = "Until he's Shaken, your hit on him lands on Agnes, and shakes him.";

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });

const people: readonly EnemyDef[] = [
  {
    id: PIKE, name: "Lonnie Pike", acts: [2], role: "elite", hp: 132, triggers: [], behind: { enemy: AGNES, unless: "shaken", flinch: 1 },
    traits: [{ id: "behind_her", name: "Behind Agnes", says: RULE, while: "covered" }],
    pattern: cycle([], [
      stoppedBy({ symbol: "lips" }, action("waves_it_at_you", "Waves It at You", [attack(22)], "gun")),
      action("shoots_the_ceiling", "Shoots the Ceiling", [attack(18), summon(TORPEDO, 1, 1)], "gun"),
      stoppedBy({ symbol: "lips" }, action("loses_his_temper", "Loses His Temper", [attack(28)], "gun")),
    ]),
  },
  {
    id: AGNES, name: "Agnes Bloor", acts: [2], role: "hostage", hp: 20, named: true, triggers: [],
    traits: [{ id: "keep_her_alive", name: "Keep her alive", says: "If she goes down, this case pays no relic." }],
    pattern: always("hands_up", "Keeps Her Hands Up", []),
  },
];

export const nobodyMove: Fight = {
  kase: {
    id: NOBODY_MOVE, name: "Nobody Move", act: 2, tier: "elite", street: false,
    mech: says(RULE, "Shake him to hit him", { pic: "shaken" }, { rule: { id: "in_front", who: AGNES } }),
    place: { plate: "bg/case/nobody_move", mirror: false, ways: [] },
    opening: null,
    people: [],
    enemies: [slot(AGNES), slot(PIKE)],
    waves: [],
    scene: { name: "The Savings Bank", pattern: null },
    // He is spoken to and she is walked out in either order; with him down, both are done.
    beats: [
      together(
        step("her_way_out", "Her way out", [symbols(4, "boot", "key"), defeat(PIKE)], { at: 0.16, pose: "key", subject: { thing: "the teller's cage", at: 0.2 }, onFill: [fleeAll(AGNES)] }),
        step("get_him_talking", "Get him talking", [symbols(4, "lips", "book"), defeat(PIKE)], { at: 0.3, pose: "lips", onFill: [apply("shaken", 2, { sel: "named", enemy: PIKE })], names: PIKE }),
        step("take_pike", "Beat Pike", [defeat(PIKE)], { at: 0.36, names: PIKE }),
      ),
    ],
    optional: null, rival: null, onClose: [eliteTake], followUps: [], spare: AGNES,
  },
  enemies: people,
  leads: [
    {
      def: { id: leadId("a2_32_nobody_move"), act: 2, kind: "elite", title: "Nobody Move", lifespan: 4, cold: { cold: "sour" }, target: { kind: "case", case: NOBODY_MOVE }, reads: [] },
      says: "Lonnie Pike's robbing the Savings Bank, and he's got Agnes Bloor, the teller, in there with him.",
      by: "bust/cobbler",
      story: { channel: "phone" },
    },
  ],
  spot: { district: "lantern_row", spot: [0.42, 0.18] },
  story: {
    speaker: "bust/cobbler", head: "bust/lonnie_pike", knows: ["precinct"],
    cracked: [],
    hands: {},
  },
};
