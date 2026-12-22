// The Old Man's Last Box (docs/yard/four-dollars/fights.md, 36): a bank that failed, two in the morning, and an old man who
// wants to open one more. The box opens in one turn or not at all, the watchman looks in, and after him the police do.

import type { EnemyDef, EnemyId, EnemySlot } from "@yard/core";
import { SYMBOLS, caseId, enemyId, leadId, stepKey } from "@yard/core";
import { action, always, attack, cycle, says, self, step, stoppedBy, summon, symbols, together, wave } from "../../dsl.ts";
import { FLATFOOT } from "../enemies.ts";
import { JIMMY_ZELENKO } from "../../favors.ts";
import type { Fight } from "../fight.ts";

const LAST_BOX = caseId("the_old_mans_last_box");
const HOYT = enemyId("perley_hoyt");
const JIMMY = enemyId("jimmy_zelenko");
const BOX = stepKey("the_box");

/** How often Jimmy can listen. Each time, the box asks one less. */
const LISTENS = 3;

/** How many of the police stand in the vault at once. */
const AT_ONCE = 3;

const quiet = action("not_a_sound", "Not a Sound", []);
const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });

const people: readonly EnemyDef[] = [
  // He stands at the box as one of the room's people, so it is never an empty room and Hoyt keeps to his rounds.
  {
    id: JIMMY, name: "Jimmy Zelenko", acts: [2], role: "hostage", hp: 20, named: true, triggers: [], untouchable: true,
    traits: [{ id: "listens", name: "Forty years on safes", says: "Let him listen, and the box asks 1 less. Three times at the most." }],
    pattern: always("puts_his_ear_to_it", "Puts His Ear to It", []),
  },
  {
    id: HOYT, name: "Perley Hoyt", acts: [2], role: "hostage", hp: 40, named: true, triggers: [], untouchable: true,
    traits: [{ id: "not_yours_to_hit", name: "Not yours to hit", says: "He's seventy-one, and it's an honest job." }],
    pattern: cycle([], [
      stoppedBy({ symbol: "lips" }, action("his_nightstick", "His Nightstick", [attack(30)], "club")),
      action("goes_on_his_rounds", "Goes On His Rounds", [{ op: "flee", target: self }]),
    ]),
  },
];

export const lastBox: Fight = {
  kase: {
    id: LAST_BOX, name: "The Old Man's Last Box", act: 2, tier: "normal", street: false,
    mech: says("The box opens all in one turn, or the pins drop. Each time Jimmy listens, it asks 1 less.", "All in one turn", { rule: { id: "pins", step: BOX, listens: LISTENS } }),
    place: { plate: "bg/case/sorkins_vault", mirror: false, ways: [] },
    opening: { who: { by: "enemy", enemy: JIMMY }, says: "Shh. She's telling me about herself." },
    people: [],
    enemies: [slot(JIMMY)],
    waves: [wave([slot(HOYT)], 4)],
    // He is easily told; the ones who come after him are not, and they keep coming.
    scene: { name: "The Merchants' Vault", pattern: cycle([quiet, quiet, quiet], [action("a_light_in_the_bank", "A Light in the Bank", [summon(FLATFOOT, 1, AT_ONCE)])]) },
    beats: [together(step(BOX, "The box", [symbols(6, "key", "lens")], { at: 0.45, pose: "key" }))],
    optional: { key: stepKey("let_jimmy_listen"), name: "Let Jimmy listen", goal: symbols(2, ...(SYMBOLS as readonly [(typeof SYMBOLS)[number], ...(typeof SYMBOLS)[number][]])), reward: [], does: "the box asks 1 less" },
    rival: null, onClose: [], followUps: [],
    pays: [{ when: [], says: "What was in it", gold: { min: 45, max: 60 }, card: false, owes: JIMMY_ZELENKO }],
  },
  enemies: people,
  leads: [
    {
      def: { id: leadId("a2_36_the_old_mans_last_box"), act: 2, kind: "pool", title: "The Old Man's Last Box", lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: LAST_BOX }, reads: [] },
      says: "I opened half the safes in this town, son. The Merchants' went bust with one I never got to.",
      by: "bust/drifter",
      story: { channel: "door", circles: ["flats", "precinct"] },
    },
  ],
  spot: { district: "flats", spot: [0.29, 0.13] },
  story: {
    speaker: "bust/drifter", knows: ["flats", "precinct"],
    cracked: ["Forty years I wondered. Let's not count it here."],
    hands: {},
  },
};
