// The Old Man's Last Box (docs/yard/four-dollars/fights.md, 36): a bank that failed, two in the morning, and an old man who
// wants to open one more. The box opens in one turn or not at all, but he holds one pin more at every try; the watchman looks in, and after him the police do.

import type { EnemyDef, EnemyId, EnemySlot } from "@yard/core";
import { caseId, enemyId, leadId, stepKey } from "@yard/core";
import { action, always, apply, attack, cycle, says, self, step, stoppedBy, summon, symbols, together, wave } from "../../dsl.ts";
import { PRECINCT_DICK } from "../enemies.ts";
import { MERCHANTS_LETTERS } from "../../exhibits.ts";
import { JIMMY_ZELENKO } from "../../favors.ts";
import type { Fight } from "../fight.ts";

const LAST_BOX = caseId("the_old_mans_last_box");
const HOYT = enemyId("perley_hoyt");
const JIMMY = enemyId("jimmy_zelenko");
const BOX = stepKey("the_box");

/** How many of the police stand in the vault at once. They come two at a time: one alone was never any trouble. */
const AT_ONCE = 4;

const quiet = action("not_a_sound", "Not a Sound", []);
const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });

const people: readonly EnemyDef[] = [
  // He stands at the box as one of the room's people, so it is never an empty room and Hoyt keeps to his rounds.
  {
    id: JIMMY, name: "Jimmy Zelenko", acts: [2], role: "hostage", hp: 20, named: true, triggers: [], untouchable: true,
    traits: [{ id: "listens", name: "Forty years on safes", says: "After every try that falls short he holds one more pin, and it stays up." }],
    pattern: always("puts_his_ear_to_it", "Puts His Ear to It", []),
  },
  {
    id: HOYT, name: "Perley Hoyt", acts: [2], role: "hostage", hp: 40, named: true, triggers: [], untouchable: true,
    traits: [{ id: "not_yours_to_hit", name: "Not yours to hit", says: "He's seventy-one, and it's an honest job." }],
    pattern: cycle([], [
      stoppedBy({ symbol: "lips" }, action("his_nightstick", "His Nightstick", [attack(20)], "club")),
      action("goes_on_his_rounds", "Goes On His Rounds", [{ op: "flee", target: self }]),
    ]),
  },
];

export const lastBox: Fight = {
  kase: {
    id: LAST_BOX, name: "The Old Man's Last Box", act: 2, tier: "normal", street: false,
    mech: says("The box opens all in one turn. Fall short and the pins drop, but Jimmy holds one more each time.", "All in one turn", { rule: { id: "pins", step: BOX } }),
    place: { plate: "bg/case/the_old_mans_last_box", mirror: false, ways: [] },
    opening: { who: { by: "enemy", enemy: JIMMY }, says: "Shh. She's telling me about herself." },
    people: [],
    enemies: [slot(JIMMY)],
    waves: [wave([slot(HOYT)], 3)],
    // He is easily told; the ones who come after him are not, and they keep coming, surer of themselves every turn.
    scene: { name: "The Merchants' Vault", at: { x: 0.92, lift: 0.3 }, pattern: cycle([quiet, quiet], [action("a_light_in_the_bank", "A Light in the Bank", [summon(PRECINCT_DICK, 2, AT_ONCE), apply("grit", 2, { sel: "named", enemy: PRECINCT_DICK })])]) },
    beats: [together(step(BOX, "The box", [symbols(6, "key", "lens")], { at: 0.38, pose: "key" }))],
    optional: null, rival: null, onClose: [], followUps: [],
    pays: [{
      when: [], says: "What was in it", gold: { min: 0, max: 0 }, card: false,
      gives: [{ grant: "oneOf", of: [{ gives: "gold", n: 50 }, { gives: "relic" }, { gives: "exhibit", flag: MERCHANTS_LETTERS, owes: JIMMY_ZELENKO }] }],
    }],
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
