// Nobody Move (docs/yard/four-dollars/fights.md, 32): a bank robber keeps the clerk in front of him for as long as he is
// calm, so a hit on him lands on her. Shake him, or get her out, and he stands alone. Lose her, and there is no relic.

import type { EnemyDef, EnemyId, EnemySlot } from "@yard/core";
import { caseId, enemyId, leadId } from "@yard/core";
import { eliteTake } from "../../act1/cases.ts";
import { action, always, apply, attack, cycle, defeat, fleeAll, says, step, stoppedBy, summon, symbols, together } from "../../dsl.ts";
import { TORPEDO } from "../enemies.ts";
import type { Fight } from "../fight.ts";

const NOBODY_MOVE = caseId("nobody_move");
const PIKE = enemyId("lonnie_pike");
const AGNES = enemyId("agnes_bloor");

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });

const people: readonly EnemyDef[] = [
  {
    // 146 on Hard.
    id: PIKE, name: "Lonnie Pike", acts: [2], role: "elite", hp: 132, triggers: [], behind: { enemy: AGNES, unless: "shaken" },
    traits: [{ id: "behind_her", name: "Behind Agnes", says: "Your hits on him land on Agnes. Shake him, and they land on him.", while: "covered" }],
    pattern: cycle([action("nobody_move", "Nobody Move", [])], [
      stoppedBy({ symbol: "lips" }, action("waves_it_at_you", "Waves It at You", [attack(22)], "gun")),
      action("shoots_the_ceiling", "Shoots the Ceiling", [attack(16), summon(TORPEDO, 1, 1)], "gun"),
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
    mech: says("Your hits on him land on Agnes. Shake him, and they land on him.", "Shake him to hit him"),
    place: { plate: "bg/case/the_hill_account", mirror: false, ways: [] },
    opening: { who: { by: "enemy", enemy: PIKE }, says: "I'm calm. Do I look calm? I'm calm." },
    people: [],
    enemies: [slot(AGNES), slot(PIKE)],
    waves: [],
    scene: { name: "The Savings Bank", pattern: null },
    // He is spoken to and she is walked out in either order; with him down, both are done.
    beats: [
      together(
        step("her_way_out", "Her way out", [symbols(4, "boot", "key"), defeat(PIKE)], { at: 0.16, pose: "key", onFill: [fleeAll(AGNES)] }),
        step("get_him_talking", "Get him talking", [symbols(4, "lips", "book"), defeat(PIKE)], { at: 0.3, pose: "lips", onFill: [apply("shaken", 2, { sel: "named", enemy: PIKE })], names: PIKE }),
        step("take_pike", "Beat Pike", [defeat(PIKE)], { at: 0.36, pose: "force" }),
      ),
    ],
    optional: null, rival: null, onClose: [eliteTake], followUps: [], spare: AGNES,
  },
  enemies: people,
  leads: [
    {
      def: { id: leadId("a2_32_nobody_move"), act: 2, kind: "elite", title: "Nobody Move", lifespan: 4, cold: { cold: "sour" }, target: { kind: "case", case: NOBODY_MOVE }, reads: [] },
      says: "Lonnie Pike's robbing the Savings Bank, and he won't come out. He's got Agnes Bloor in there.",
      by: "bust/cobbler",
      story: { channel: "phone" },
    },
  ],
  spot: { district: "lantern_row", spot: [0.42, 0.18] },
  story: {
    speaker: "bust/cobbler", knows: ["precinct"],
    cracked: ["Agnes went right back to her window. There was still a line."],
    hands: {},
  },
};
