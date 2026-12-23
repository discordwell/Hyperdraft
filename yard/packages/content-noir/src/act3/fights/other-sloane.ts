// The Other Mr. Sloane (docs/yard/four-dollars/fights.md, 58): somebody in your coat has been going round collecting your
// money, and he fights with your deck. The deck that wins by hitting for thirty is hit for thirty.

import type { EnemyDef, EnemyId, EnemySlot } from "@yard/core";
import { EVERYTHING, SYMBOLS, caseId, enemyId, leadId, stepKey } from "@yard/core";
import type { CaseRules } from "@yard/mechanics";
import { eliteTake } from "../../act1/cases.ts";
import type { Fight } from "../../act2/fight.ts";
import { action, cycle, defeat, exposes, heHesitates, onHard, onceFilled, onTheCase, saysOnHard, step, symbols, takesOff, together } from "../../dsl.ts";

export const THE_OTHER_MR_SLOANE = caseId("the_other_mr_sloane");
const OTHER = enemyId("the_other_sloane");
const SIGNED = stepKey("which_of_us_signed_it");
const DRAWER = stepKey("the_open_drawer");
const OUTSIDE = stepKey("defeat_the_other");

/** How many of your coming cards he plays as he takes a step from you, how many in the turns between, and what a card he has no use for hits for, thrown. */
const PLAYS = 3;
const BETWEEN = 2;
const THROWN = 8;
const THROWN_ON_HARD = 18;
/** How much it takes to have him out of the door on his feet. */
const OUT = 10;
const rule = (thrown: number): CaseRules => ({ says: { line: `He goes first: he takes the best cover in your deck and stands behind it. Then he plays your next cards at you, and any that neither hits nor covers he throws: ${thrown}.`, short: "He plays your next cards", sign: { pic: "taken" } }, rule: { id: "goes_first", who: OTHER } });

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });
const plays = (n: number, throws: number) => [{ op: "playsYours" as const, n, throws }];
/** All three of your cards, and with the other hand a step of yours is his: all that stood on it. */
const takes = (step: typeof SIGNED, id: string, name: string) => onHard([...plays(PLAYS, THROWN_ON_HARD), takesOff(EVERYTHING, step)], action(id, name, [...plays(PLAYS, THROWN), takesOff(EVERYTHING, step)], "fist"));
/** He puts your name to it: what you have on who signed is his. With that settled he goes for the drawer, and with both settled he sits down again at your desk. A boot stops him each time: he is at it two turns running, and what fills a step changes which one he is at, so the symbol told the turn before has to hold for all three. */
const signs = onTheCase("boot", takes(SIGNED, "signs_your_name", "Signs Your Name"));
const shuts = onTheCase("boot", takes(DRAWER, "shuts_the_drawer", "Shuts the Drawer"));
const sits = onTheCase("boot", takes(OUTSIDE, "sits_back_down", "Sits Back Down"));
const two = onHard(plays(BETWEEN, THROWN_ON_HARD), action("does_what_youd_do", "Does What You'd Do", plays(BETWEEN, THROWN), "fist"));

const people: readonly EnemyDef[] = [
  {
    id: OTHER, name: "The Other Mr. Sloane", named: true, acts: [3], role: "elite", hp: 150, getsUp: { after: 2, healthBps: 5000 }, triggers: [],
    pattern: cycle([], [signs, signs, two], [onceFilled(SIGNED, signs, shuts), onceFilled(DRAWER, shuts, sits)]),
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
        step(DRAWER, "The open drawer", [symbols(4, "boot", "key")], { at: 0.22, pose: "force", faces: "left", subject: { thing: "the filing cabinet", at: 0.07 }, onFill: [heHesitates(OTHER), exposes(OTHER, 3)] }),
      ),
      // Two men with one name, and yours is the one that holds: you beat him, or you go on until he has nothing left to say.
      { steps: [step(OUTSIDE, "Throw him out", [defeat(OTHER), symbols(OUT, ...SYMBOLS)], { at: 0.36, pose: "boot", names: OTHER })] },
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
