// Election Night (docs/yard/four-dollars/fights.md, 30): the act's third boss. Three Hales step down out of their
// portraits, one after another, and each has learned how the last one was beaten. Every one of them has a step that sends
// him off, and all three are open from the start.

import type { ActionDef, EnemyDef, EnemyId, EnemySlot, NonEmpty, StepKey, Sym } from "@yard/core";
import { caseId, enemyId, stepKey } from "@yard/core";
import { action, attack, cycle, defeat, fleeAll, gainBlock, later, says, self, step, summon, symbols, together, wave } from "../../dsl.ts";
import { TORPEDO } from "../enemies.ts";
import type { Fight } from "../fight.ts";
import { RANG_BOSS } from "../flags.ts";

export const ELECTION_NIGHT = caseId("election_night");
export const HALE_1889 = enemyId("hale_1889");
export const HALE_1909 = enemyId("hale_1909");
export const HALE_1929 = enemyId("hale_1929");
const SPECIAL = enemyId("special_deputy");
export const FIRST_WARD = stepKey("recount_the_first_ward");
export const THE_THIRD = stepKey("recount_the_third");
export const THE_CUT = stepKey("recount_the_cut");

/** What one step asks. The one whose Hale steps down after a step was filled asks MORE than this. */
const RECOUNT = 8;
const MORE = 4;

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });
const hale = (id: EnemyId, name: string, pattern: NonEmpty<ActionDef>): EnemyDef => ({ id, name, acts: [2], role: "boss", hp: 100, triggers: [], pattern: cycle([], pattern) });
const recount = (key: StepKey, name: string, him: EnemyId, at: number, ...of: NonEmpty<Sym>) =>
  step(key, name, [symbols(RECOUNT, ...of), defeat(him)], { at, pose: of[0] === "lips" ? "lips" : "book", onFill: [fleeAll(him)], names: him });

const people: readonly EnemyDef[] = [
  hale(HALE_1889, "Hale, 1889", [
    action("the_cane", "The Cane", [attack(26)], "club"),
    action("swears_a_man_in", "Swears a Man In", [attack(20), summon(SPECIAL, 1, 1)], "club"),
  ]),
  hale(HALE_1909, "Hale, 1909", [
    action("the_gavel", "The Gavel", [attack(16, 2)], "club"),
    action("calls_for_order", "Calls for Order", [attack(20), gainBlock(14)], "club"),
  ]),
  hale(HALE_1929, "Hale, 1929", [
    action("into_the_microphone", "Into the Microphone", [attack(38)], "club"),
    action("both_hands", "Both Hands", [attack(20, 2)], "fist"),
    action("a_word_from_our_sponsor", "A Word from Our Sponsor", [attack(24), { op: "mend", amount: 15, target: self }], "club"),
  ]),
  {
    id: SPECIAL, name: "Special Officer", acts: [2], role: "minion", hp: 31, triggers: [],
    pattern: cycle([], [action("badge_and_stick", "Badge and Stick", [attack(12)], "club")]),
  },
];

export const electionNight: Fight = {
  kase: {
    id: ELECTION_NIGHT, name: "Election Night", act: 2, tier: "boss", street: false,
    mech: says(
      `Beat a Hale with your hands, and the next takes half from hits. Fill his step instead, and the next one's step asks ${MORE} more.`,
      "Each learns from the last",
      { rule: { id: "learns", men: [{ enemy: HALE_1889, step: FIRST_WARD }, { enemy: HALE_1909, step: THE_THIRD }, { enemy: HALE_1929, step: THE_CUT }], takesBps: 5000, more: MORE } },
    ),
    place: { plate: "bg/case/election_night", mirror: false, ways: [] },
    opening: { who: { by: "enemy", enemy: HALE_1889 }, says: "The count is wrong, sir. It has always been wrong in my favor." },
    people: [],
    enemies: [slot(HALE_1889), later(RANG_BOSS, TORPEDO)],
    waves: [wave([slot(HALE_1909)], null), wave([slot(HALE_1929)], null)],
    scene: { name: "The Rotunda", pattern: null },
    beats: [
      together(
        recount(FIRST_WARD, "Recount the First Ward", HALE_1889, 0.16, "lens", "book"),
        recount(THE_THIRD, "The Third", HALE_1909, 0.26, "lips", "boot"),
        recount(THE_CUT, "The Cut", HALE_1929, 0.36, "book", "key"),
      ),
    ],
    optional: null, rival: null, onClose: [], followUps: [],
  },
  enemies: people,
  leads: [],
  spot: { district: "crown_hill", spot: [0.86, 0.17] },
  story: { speaker: "bust/ninth_ward_voters", knows: [], cracked: ["I voted for him four times, and he still lost."], hands: {} },
};
