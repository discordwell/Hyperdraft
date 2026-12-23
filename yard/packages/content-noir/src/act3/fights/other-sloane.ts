// The Other Mr. Sloane (docs/yard/four-dollars/fights.md, 58): somebody in your coat has been going round collecting your
// money, and he fights with your deck. The deck that wins by hitting for thirty is hit for thirty.

import type { EnemyDef, EnemyId, EnemySlot } from "@yard/core";
import { EVERYTHING, caseId, enemyId, leadId, stepKey } from "@yard/core";
import type { CaseRules } from "@yard/mechanics";
import { eliteTake } from "../../act1/cases.ts";
import type { Fight } from "../../act2/fight.ts";
import { action, cycle, defeat, exposes, heHesitates, onHard, onceFilled, saysOnHard, step, stoppedBy, symbols, takesOff, together } from "../../dsl.ts";

export const THE_OTHER_MR_SLOANE = caseId("the_other_mr_sloane");
const OTHER = enemyId("the_other_sloane");
const SIGNED = stepKey("which_of_us_signed_it");

/** How many of your coming cards he plays a turn, how many once somebody has looked at the two signatures, and what a card he has no use for hits for, thrown. */
const PLAYS = 3;
const AFTER = 2;
const THROWN = 8;
const THROWN_ON_HARD = 18;
const rule = (thrown: number): CaseRules => ({ says: { line: `He goes first: he takes the best cover in your deck and stands behind it. Then he plays your next three cards at you, and any that neither hits nor covers he throws: ${thrown}.`, short: "He plays your next cards" }, rule: { id: "goes_first", who: OTHER } });

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });
const plays = (n: number, throws: number) => [{ op: "playsYours" as const, n, throws }];
/** He puts your name to it: what you have on who signed is his. Your own license stops him. */
const signs = stoppedBy({ symbol: "book" }, onHard([...plays(1, THROWN_ON_HARD), takesOff(EVERYTHING, SIGNED)], action("signs_your_name", "Signs Your Name", [...plays(1, THROWN), takesOff(EVERYTHING, SIGNED)], "fist")));
const three = onHard(plays(PLAYS, THROWN_ON_HARD), action("does_what_youd_do", "Does What You'd Do", plays(PLAYS, THROWN), "fist"));
const two = onHard(plays(AFTER, THROWN_ON_HARD), action("does_most_of_it", "Does Most of It", plays(AFTER, THROWN), "fist"));

const people: readonly EnemyDef[] = [
  {
    id: OTHER, name: "The Other Mr. Sloane", named: true, acts: [3], role: "elite", hp: 150, getsUp: { after: 2, healthBps: 5000 }, triggers: [],
    pattern: cycle([three], [signs, three, three], [onceFilled(SIGNED, three, two), onceFilled(SIGNED, signs, two)]),
  },
];

export const otherSloane: Fight = {
  kase: {
    id: THE_OTHER_MR_SLOANE, name: "The Other Mr. Sloane", act: 3, tier: "elite", street: false,
    mech: saysOnHard(rule(THROWN), rule(THROWN_ON_HARD)),
    place: { plate: "bg/case/the_other_mr_sloane", mirror: false, ways: [] },
    opening: null,
    people: [],
    enemies: [slot(OTHER)],
    waves: [],
    scene: { name: "Your Own Office", pattern: null },
    faceUp: PLAYS,
    beats: [
      together(
        step(SIGNED, "Which of us signed it", [symbols(4, "lips", "book")], { at: 0.2, pose: "book" }),
        step("the_open_drawer", "The open drawer", [symbols(4, "boot", "key")], { at: 0.22, pose: "force", faces: "left", subject: { thing: "the filing cabinet", at: 0.07 }, onFill: [heHesitates(OTHER), exposes(OTHER, 3)] }),
        step("defeat_the_other", "Defeat the other Sloane", [defeat(OTHER)], { at: 0.36, pose: "boot", names: OTHER }),
      ),
    ],
    optional: null, rival: null, onClose: [eliteTake], followUps: [],
  },
  enemies: people,
  leads: [
    {
      def: { id: leadId("a3_58_the_other_mr_sloane"), act: 3, kind: "elite", title: "The Other Mr. Sloane", lifespan: 4, cold: { cold: "sour" }, target: { kind: "case", case: THE_OTHER_MR_SLOANE }, reads: [] },
      says: "Big Sal says he paid you an hour ago. You signed for it.",
      by: "bust/nell",
      pin: "bust/nell",
      story: { channel: "phone" },
    },
  ],
  spot: { district: "flats", spot: [0.38, 0.44] },
  story: {
    speaker: "bust/nell", head: "bust/the_other_sloane", knows: ["docks", "flats"],
    cracked: [],
    hands: {},
  },
};
