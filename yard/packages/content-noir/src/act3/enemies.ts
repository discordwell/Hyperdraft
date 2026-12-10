// Act 3's enemies (act3-staged.md section 2): seven regulars (the shared Sewer Rat is Act 1's), Hale's Shadow, three
// elites and Mayor Hale. Every number is the first pass's (section 1: regulars about x2.2 HP and x1.6 hits on Act 1;
// run-whole.md R6), sized to make sense, not tuned. The League's servants carry light; the Landlord's things are shadow
// with one lit window. "Grows" is the maintainer's ruling 17: "an ordinary enemy left alive gets worse with time".

import type { ActionDef, EnemyDef, PatternDef, StepGrowth } from "@yard/core";
import { enemyId, stepKey } from "@yard/core";
import { CHALKED_PALM } from "../cards/junk.ts";
import { LETTER_BURNED, LETTER_FOUND } from "../flags.ts";
import { HYMN_BROKEN, OCTOBER_STRUCK } from "./flags.ts";
import { action, advance, allEnemies, apply, attack, cycle, gainBlock, player, self, summon } from "../dsl.ts";

export const LAMPLIGHTER = enemyId("lamplighter");
export const MASKED_GUEST = enemyId("masked_guest");
export const USHER = enemyId("usher");
export const CHORISTER = enemyId("chorister");
export const HOLLOW_MAN = enemyId("hollow_man");
export const GUEST_FROM_BELOW = enemyId("guest_from_below");
export const PALE_CRAWLER = enemyId("pale_crawler");
export const HALES_SHADOW = enemyId("hales_shadow");
export const ASHWORTH = enemyId("ashworth");
export const VAIL = enemyId("vail");
export const PENHALLOW = enemyId("penhallow");
export const HALE_BOSS = enemyId("hale");

/** The boss case's step whose fill turns Hale's pattern and the Landlord's (rule 139). */
export const SMASH_THE_BLACK_LAMP = stepKey("smash_the_black_lamp");

/** Rule 142: the Usher's Hush, "its case's step asks 1 more, once". */
const HUSHED: StepGrowth = { grow: 1 };

// First pass (acts-build, 2026-12-06): Act 3's regulars at about 0.85 of section 2.1's HP and hits. The expert reached
// Act 3 in 63 of 100 runs and died before its boss in 27 of the 38 that did; Act 3's ordinary cases cost it 16 to 20 HP.
const brassPole = action("brass_pole", "Brass Pole", [attack(9)], "club");
/** Rule 145 (run-whole.md R7): the first Chalked Palm an encounter adds stays the act, any later one leaves with the encounter. */
const chalkYourPalm = action("chalk_your_palm", "Chalk Your Palm", [attack(5), { op: "addJunk", card: CHALKED_PALM, to: "discard" }], "fist");
/** Advance 1 on its case's meter; with no meter, a Flare: so a Lamplighter is never two quiet turns (lint 16). */
const lightALamp = action("light_a_lamp", "Light a Lamp", [{ op: "if", cond: { cond: "hasMeter" }, then: [advance(1)], else: [attack(6)] }], "flame");
export const HOLD_THE_NOTE = action("hold_the_note", "Hold the Note", [apply("grit", 1, allEnemies)]);
export const HYMNAL = action("hymnal", "Hymnal", [attack(9)], "club");
const stands = action("stands", "Just Stands There", []);
const showYouOut = action("show_you_out", "Show You Out", [attack(9), apply("grit", 1, self)], "club");

export const act3Enemies: readonly EnemyDef[] = [
  // Grows: each lights the case's lamps, and each chalks your palm once.
  { id: LAMPLIGHTER, name: "Lamplighter", acts: [3], role: "hitter", hp: 34, pattern: cycle([brassPole, chalkYourPalm], [lightALamp, brassPole]), triggers: [] },
  // Never attacks; keeps the room staffed: kill a Lamplighter and he rings for another. Up to 1 Lamplighter, was 2
  // (2026-12-07, the join; the owner, BRIEF 5.13: "It's more like there was one guy who was calling two dudes and that's kind of crazy. It just feels like the numbers are getting out of hand").
  {
    id: MASKED_GUEST, name: "Masked Guest", acts: [3], role: "support", hp: 32,
    pattern: cycle([], [action("ring_for_the_staff", "Ring for the Staff", [summon(LAMPLIGHTER, 1, 1)]), action("shield", "Shield", [{ op: "gainBlock", amount: 12, target: { sel: "leftOfSelf" } }])]),
    triggers: [],
  },
  // Grows: 1 Grit a swing. He swings first, so a case that opens with him hits on turn 1; Hush is always his second action.
  {
    id: USHER, name: "Usher", acts: [3], role: "bruiser", hp: 38,
    pattern: cycle([showYouOut, action("hush", "Hush", [{ op: "rewriteStep", step: { step: "own" }, to: HUSHED }])], [showYouOut]),
    triggers: [],
  },
  // Grows: every enemy +1 Grit every other turn (act3-staged.md section 2.1: 40 HP, Hymnal 9; the committed sample was 34 and 6).
  { id: CHORISTER, name: "Chorister", acts: [3], role: "support", hp: 40, pattern: cycle([HOLD_THE_NOTE], [HYMNAL, HOLD_THE_NOTE]), triggers: [] },
  // Grows: nothing. He waits, and the people around him grow. He leaves when named (the Man in the Rain's step).
  { id: HOLLOW_MAN, name: "Dead Man", acts: [3], role: "wall", hp: 80, pattern: cycle([stands], [action("reaches", "Reaches for You", [attack(12)], "reach"), stands]), triggers: [] },
  // A Tenant. Grows: +2 Grit a strike. Rule 140: when any step fills, it goes back into the dark.
  {
    id: GUEST_FROM_BELOW, name: "Faceless Guest", acts: [3], role: "tenant", hp: 26,
    pattern: cycle([], [action("strikes", "Strikes", [attack(7), apply("grit", 2, self)], "reach")]),
    triggers: [{ on: "anyStepFilled", when: null, effect: [{ op: "flee", target: self }] }],
  },
  // Grows: Bleeding on you.
  {
    id: PALE_CRAWLER, name: "Pale Crawler", acts: [3], role: "bruiser", hp: 42,
    // First pass, sized on the expert's 60 dev runs (acts-build, 2026-12-06): 1 Bleeding a Bite (section 2.1 said 2): two
    // Crawlers opening the Spur killed 4 of 5.
    pattern: cycle([], [action("bite_and_bleed", "Bite", [attack(12), apply("bleeding", 1, player)], "bite"), action("into_the_dark", "Sinks into the Coal", [gainBlock(15)])]),
    triggers: [],
  },
  // Counted with the boss (act3-staged.md section 2.2): the Long Night stands him up off the floor.
  {
    id: HALES_SHADOW, name: "Ashworth's Reflection", acts: [3], role: "boss", hp: 70,
    pattern: cycle([], [action("long_arm", "Lunge", [attack(16), apply("grit", 1, self)], "reach"), action("stand_over_you", "Stand Over You", [apply("exposed", 3, player)])]),
    triggers: [],
  },
];

const aLongLook = action("a_long_look", "Look You Over", [apply("shaken", 2, player)]);
// First pass, sized on the expert's 60 dev runs (acts-build, 2026-12-06): 14 (section 2.3 said 16), and 100 HP (110): his case cost the expert 37 HP a fight over 10 turns.
const glassEdge = action("glass_edge", "Glass Edge", [attack(14)], "knife");
const crescendo = action("crescendo", "Crescendo", [attack(6, 3)], "club");
export const DOWNBEAT = action("downbeat", "Downbeat", [apply("grit", 1, allEnemies)]);
export const DOWNBEAT_ALONE = action("downbeat_alone", "Nobody Sings", [apply("grit", 2, self)]);

export const act3Elites: readonly EnemyDef[] = [
  // Grows: Turn Away, once in every four. run-whole.md R4 (2026-12-06): letter_found makes him hesitate ("He's reading his
  // own letter in your hand"), letter_burned lets him open on Grit ("Ashworth's papers burned. He has nothing left to
  // fear."); the two never both hold.
  {
    id: ASHWORTH, name: "Alderman Ashworth", acts: [3], role: "elite", hp: 100,
    pattern: cycle([aLongLook], [glassEdge, action("turn_away", "Bar the Door", [gainBlock(18), apply("grit", 2, self)]), glassEdge, action("show_you_yourself", "Make You Look", [apply("shaken", 2, player), apply("exposed", 2, player)])], [
      { when: { swap: "flag", flag: LETTER_FOUND }, from: aLongLook, to: action("hesitate", "Hesitate", []) },
      { when: { swap: "flag", flag: LETTER_BURNED }, from: aLongLook, to: action("nothing_to_hide", "Stand Firm", [apply("grit", 2, self)]) },
    ]),
    triggers: [],
  },
  // Grows: Downbeat, once in every four. The Choir's Break the hymn swaps it for Downbeat, Alone (run-whole.md R10).
  {
    id: VAIL, name: "Honoria Vail", acts: [3], role: "elite", hp: 100,
    pattern: cycle([], [crescendo, DOWNBEAT, crescendo, action("rest", "Rest", [])], [{ when: { swap: "stepFilled", step: stepKey("break_the_hymn") }, from: DOWNBEAT, to: DOWNBEAT_ALONE }]),
    triggers: [],
  },
  // Grows: every other action. His book puts a dead card on top of your next draw.
  {
    id: PENHALLOW, name: "The County Recorder", acts: [3], role: "elite", hp: 120,
    pattern: cycle([], [action("strike_through", "Strike Through", [attack(17)], "knife"), action("enter_it_in_the_book", "Enter It in the Book", [{ op: "addJunk", card: CHALKED_PALM, to: "drawTop" }, apply("grit", 1, self)])]),
    triggers: [],
  },
];

const opensTheBook = action("opens_the_book", "Opens the Book", [advance(1), apply("grit", 1, self)]);
const recite = action("recite", "Recite", [advance(1), gainBlock(15)]);
const recitesAStruckName = action("recites_a_struck_name", "Recites a Struck Name", [gainBlock(15)]);
export const HARROW_ENDURES = action("harrow_endures", "Harrow Endures", [advance(1), apply("grit", 1, self)]);
export const HARROW_ENDURES_ALONE = action("harrow_endures_alone", "Harrow Endures, Alone", [apply("grit", 1, self)]);
const sashOfOffice = action("sash_of_office", "Sash of Office", [apply("shaken", 2, player), apply("exposed", 2, player)]);
const harrowRemembers = action("harrow_remembers", "Harrow Remembers", [attack(12, 2), apply("grit", 1, self)], "club");

/**
 * Act3-staged.md section 2.4: Mayor Ambrose Hale, 280 HP (run-whole.md R6: kept). Unhindered he advances the Long Night
 * on enemy turns 1, 3, 4, 6 and 7. The black lamp smashed turns Recite and Harrow Endures, and each of its swaps also
 * covers that action's flag or case form (act3-staged.md section 2.4's implementation note). Talking Dot down (the case's optional, a swapAction) leaves Harrow Endures with no Advance; hymn_broken
 * makes him wait for a hymn that does not come; october_struck strikes his Recite's Advance. He gains Grit at least
 * once in every three actions in every form (lint 17).
 */
export const act3Boss: readonly EnemyDef[] = [
  {
    // First pass (acts-build, 2026-12-06): 250 and Gavel 18 (section 2.4 said 280 and 20; run-whole.md R6 kept 280): both
    // forms killed 14 of 20 expert runs that reached them.
    id: HALE_BOSS, name: "Mayor Hale", acts: [3], role: "boss", hp: 250,
    pattern: cycle([opensTheBook], [action("gavel", "Gavel", [attack(18)], "club"), recite, HARROW_ENDURES], [
      { when: { swap: "flag", flag: HYMN_BROKEN }, from: opensTheBook, to: action("hesitate", "Hesitate", []) },
      { when: { swap: "flag", flag: OCTOBER_STRUCK }, from: recite, to: recitesAStruckName },
      { when: { swap: "stepFilled", step: SMASH_THE_BLACK_LAMP }, from: recite, to: sashOfOffice },
      { when: { swap: "stepFilled", step: SMASH_THE_BLACK_LAMP }, from: HARROW_ENDURES, to: harrowRemembers },
      // Its case form too (Talk Dot down's swapAction): a lamp smashed after Dot was talked down left Harrow Endures,
      // Alone on show (the wiki's simulated fights, 2026-12-06, the first to reach that order).
      { when: { swap: "stepFilled", step: SMASH_THE_BLACK_LAMP }, from: HARROW_ENDURES_ALONE, to: harrowRemembers },
      // A swap changes a shown intent at once (rule 139), from the action shown: so the lamp's covers the flag and case forms.
      { when: { swap: "stepFilled", step: SMASH_THE_BLACK_LAMP }, from: recitesAStruckName, to: sashOfOffice },
    ]),
    triggers: [],
  },
];
