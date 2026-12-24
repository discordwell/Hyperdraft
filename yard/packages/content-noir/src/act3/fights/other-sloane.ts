// The Other Mr. Sloane (docs/yard/four-dollars/fights.md, 58): somebody in your coat has been going round collecting your
// money, he fights with your deck, and nobody can tell which of you your Block is for until it is settled who signed.

import type { EnemyDef, EnemyId, EnemySlot } from "@yard/core";
import { SYMBOLS, caseId, enemyId, leadId, stepKey } from "@yard/core";
import type { CaseRules } from "@yard/mechanics";
import { eliteTake } from "../../act1/cases.ts";
import type { Fight } from "../../act2/fight.ts";
import { action, cycle, defeat, exposes, onHard, saysOnHard, step, symbols, together } from "../../dsl.ts";

export const THE_OTHER_MR_SLOANE = caseId("the_other_mr_sloane");
const OTHER = enemyId("the_other_sloane");
const SIGNED = stepKey("which_of_us_signed_it");
const DRAWER = stepKey("the_open_drawer");
const OUTSIDE = stepKey("defeat_the_other");

/** How many of your coming cards he plays each turn, and what a card he has no use for hits for, thrown. */
const PLAYS = 2;
const PLAYS_ON_HARD = 3;
const THROWN = 5;
const THROWN_ON_HARD = 10;
/** How much it takes to have him out of the door on his feet. */
const OUT = 10;
const rule = (thrown: number): CaseRules => ({ says: { line: `Your Block covers him, not you, until it's settled which of you signed. He plays your next cards at you, without your Grit, and any that neither hits nor covers he throws: ${thrown}.`, short: "Your Block covers him", sign: { pic: "beside_you" } }, rule: { id: "covers", who: OTHER, until: SIGNED } });

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });
const plays = (n: number, throws: number) => [{ op: "playsYours" as const, n, throws }];
/** What you would do: your next cards, at you, every turn from the second on, as they are printed: he has your cards and not your Grit, which in every hit of a Flurry made the one turn that could end somebody whole. Nothing stops his hand but what stops anybody's: a card of yours that makes him Hesitate, or the floor. What lies on top as your turn ends is yours to choose. */
const does = onHard(plays(PLAYS_ON_HARD, THROWN_ON_HARD), action("does_what_youd_do", "Does What You'd Do", plays(PLAYS, THROWN), "fist"));

const people: readonly EnemyDef[] = [
  {
    id: OTHER, name: "The Other Mr. Sloane", named: true, acts: [3], role: "elite", hp: 150, getsUp: { after: 2, healthBps: 5000 }, triggers: [],
    pattern: cycle([], [does]),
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
    faceUp: "his",
    beats: [
      together(
        step(SIGNED, "Which of us signed it", [symbols(4, "lips", "book")], { at: 0.2, pose: "book", subject: { thing: "the desk", at: 0.35 }, onFill: [{ op: "mech", id: "case", ev: "settled", n: 1 }] }),
        step(DRAWER, "The open drawer", [symbols(4, "boot", "key")], { at: 0.22, pose: "force", faces: "left", subject: { thing: "the filing cabinet", at: 0.07 }, onFill: [exposes(OTHER, 3)] }),
      ),
      // Two men with one name, and yours is the one that holds: you beat him, or you go on until he has nothing left to say.
      // You stay on your own side of the desk: his cards lie between you, and nearer to him they have no room.
      { steps: [step(OUTSIDE, "Throw him out", [defeat(OTHER), symbols(OUT, ...SYMBOLS)], { at: 0.23, pose: "boot", names: OTHER })] },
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
