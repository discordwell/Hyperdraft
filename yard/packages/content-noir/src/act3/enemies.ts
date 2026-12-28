// Act 3's enemies (act3-staged.md section 2): seven regulars (the shared Sewer Rat is Act 1's), three elites, and the
// Alderman behind the glass with his Reflection (story v2 C9 and C10, Her Mark 4c). Every number is the first pass's
// (section 1: regulars about x2.2 HP and x1.6 hits on Act 1; run-whole.md R6), sized to make sense, not tuned. The
// League's servants carry light; the house's things are shadow with one lit window. "Grows" is the maintainer's ruling
// 17: "an ordinary enemy left alive gets worse with time".

import type { ActionDef, EnemyDef, EnemyId, PatternDef } from "@yard/core";
import { enemyId, stepKey } from "@yard/core";
import { CHALKED_PALM } from "../cards/junk.ts";
import { LETTER_BURNED, LETTER_FOUND } from "../act1/flags.ts";
import { HESITATES, action, advance, allEnemies, also, apply, asksMore, atIt, attack, call, cycle, fill, gainBlock, onceFilled, onTheCase, player, self, summon, takesOff, throughBlock } from "../dsl.ts";

export const LAMPLIGHTER = enemyId("lamplighter");
export const MASKED_GUEST = enemyId("masked_guest");
export const USHER = enemyId("usher");
export const CHORISTER = enemyId("chorister");
export const HOLLOW_MAN = enemyId("hollow_man");
export const CART_PASSENGER = enemyId("cart_passenger");
export const GUEST_FROM_BELOW = enemyId("guest_from_below");
export const PALE_CRAWLER = enemyId("pale_crawler");
/** Story v2 C10 (the split's ruling 12): the Alderman's Reflection, out of the glass when his meter fills. */
export const ASHWORTHS_REFLECTION = enemyId("ashworths_reflection");
/** Story v2 C10 (the split's ruling 11): the last boss, behind the glass of his own house. */
export const ASHWORTH = enemyId("ashworth");
/** Story v2 C9 (the split's ruling 11): the Ashworths' butler, Act 1's man in the study, drawn on `char.butler`. */
export const GRAVES = enemyId("graves");
/** Who you let them take in The Client Wants to Go (fights/client.ts), as he is at the last case. */
export const LUND_MASKED = enemyId("caspar_lund_masked");
/** Big Sal, as he comes back when you told the man with the lamp where to find him (callers.ts). */
export const SAL_MASKED = enemyId("big_sal_masked");
export const VAIL = enemyId("vail");
export const PENHALLOW = enemyId("penhallow");

/**
 * Act 3's own rule (docs/yard/four-dollars/fights.md, rules 5 and 6): the people Ashworth has at the glass get up again,
 * half as strong, so clearing a room buys two turns and the case's steps end it.
 */
export const GETS_UP: NonNullable<EnemyDef["getsUp"]> = { after: 2, healthBps: 5000 };

// First pass (acts-build, 2026-12-06): Act 3's regulars at about 0.85 of section 2.1's HP and hits. The expert reached
// Act 3 in 63 of 100 runs and died before its boss in 27 of the 38 that did; Act 3's ordinary cases cost it 16 to 20 HP.
// Her Mark 5, Act 3 (2026-12-12): every regular's health, and Vail's and the Recorder's, a fifth more (rounded), hits as
// they were. The owner, BRIEF 5.10: "enemies gain significantly in health over each act"; the reference's built deck
// paid no more for an Act 3 fight than an Act 2 one (5.6 HP, 4.25 turns against 4.35). A quarter more health and hits
// was measured and refused: Act 3 survival -33 points on 12 runs, the act decided at its midpoint before the house.
// Graves is as he was: the Mirrors' length was the player's stall (notes/her-mark-5.act3.notes.md).
// Her Mark 5, the whole run (2026-12-12): every attack of Act 3's regulars and elites a quarter harder, rounded (the
// Lamplighter's pole 11, the Usher 11, the Chorister 11, the Dead Man 15, the Faceless Guest 9, the Pale Crawler 15,
// Graves 18, Vail 8 x 3, the Recorder 21; the house's two bosses as they were). Once the reference priced an energy it won
// 58% of Hard runs, its Act 3 elites cost it 5.4 HP (the elite band 14 to 21) and its Act 3 fights no more than Act 2's:
// power meets power (BRIEF 5.10). The Lamplighter's palm stays 5 and its lamp's 6 (at 6, The New Lamp's opening reads 25
// for a starter deck, over Act 3's ordinary band: lint 8).
// Since nobody swings on turn 1 (Tuning.firstInWait) a fight has one turn of blows fewer, so every regular's hits are a
// quarter harder again, and the elites', whose fights are long, as they were.
const brassPole = action("brass_pole", "Brass Pole", [attack(14)], "club");
/**
 * The chalk on your hand is a dead card for the rest of the act (rule 145: one a case), so it can be refused: Block the
 * blow and the palm stays clean (the owner, 2026-12-22: "It would be nice to be able to avoid taking them if we desire").
 * The blow is big enough that stopping it takes a good part of a hand: at 9 a careful player stopped it for little, and
 * Every Death in Harrow cost 12 HP on Hard where it had cost 15; at 12, here and in the Recorder's book, it costs 15.
 */
const chalkYourPalm = action("chalk_your_palm", "Chalk Your Palm", [attack(12), throughBlock({ op: "addJunk", card: CHALKED_PALM, to: "discard" })], "fist");
/** Told as he comes in and shown again on his first turn, so there is a turn to kick it out of his hand before anybody swings by its light. */
export const HOLDS_THE_LAMP = onTheCase("boot", action("holds_the_lamp_on_you", "Holds the Lamp on You", [apply("exposed", 2, player)]));
/** Advance 1 on its case's meter; with no meter, a Flare: so a Lamplighter is never two quiet turns (lint 16). */
const lightALamp = action("light_a_lamp", "Light a Lamp", [{ op: "if", cond: { cond: "hasMeter" }, then: [advance(1)], else: [attack(8)] }], "flame");
export const HOLD_THE_NOTE = action("hold_the_note", "Hold the Note", [apply("grit", 1, allEnemies)]);
export const HYMNAL = action("hymnal", "Hymnal", [attack(14)], "club");
const strikes = action("strikes", "Strikes", [attack(11), apply("grit", 2, self)], "reach");
const stands = action("stands", "Just Stands There", []);
const showYouOut = action("show_you_out", "Show You Out", [attack(17), apply("grit", 1, self)], "club");

/** An Usher, by the name a room of his own gives him. */
export const usherOf = (id: EnemyId): EnemyDef => ({
  id, name: "Usher", acts: [3], role: "bruiser", hp: 46, getsUp: GETS_UP,
  pattern: cycle([showYouOut, action("hush", "Hush", [attack(21)], "club")], [showYouOut]),
  triggers: [],
});

export const act3Enemies: readonly EnemyDef[] = [
  // Grows: each lights the case's lamps, and each chalks your palm once.
  { id: LAMPLIGHTER, name: "Lamplighter", acts: [3], role: "hitter", hp: 41, getsUp: GETS_UP, pattern: also(cycle([brassPole, chalkYourPalm], [lightALamp, brassPole]), HOLDS_THE_LAMP), triggers: [] },
  // Never attacks; keeps the room staffed: kill a Lamplighter and he rings for another. Up to 1 Lamplighter, was 2
  // (2026-12-07, the join; the owner, BRIEF 5.13: "It's more like there was one guy who was calling two dudes and that's kind of crazy. It just feels like the numbers are getting out of hand").
  {
    id: MASKED_GUEST, name: "Masked Guest", acts: [3], role: "support", hp: 38, getsUp: GETS_UP,
    pattern: cycle([], [action("ring_for_the_staff", "Ring for the Staff", [summon(LAMPLIGHTER, 1, 1)]), action("shield", "Shield", [{ op: "gainBlock", amount: 12, target: { sel: "leftOfSelf" } }])]),
    triggers: [],
  },
  // Grows: 1 Grit a swing. He swings first, so a case that opens with him hits on turn 1; Hush is always his second action,
  // and the hardest he hits.
  usherOf(USHER),
  // Grows: every enemy +1 Grit every other turn (act3-staged.md section 2.1: 40 HP, Hymnal 9; the committed sample was 34 and 6).
  { id: CHORISTER, name: "Chorister", acts: [3], role: "support", hp: 48, getsUp: GETS_UP, pattern: cycle([HOLD_THE_NOTE], [HYMNAL, HOLD_THE_NOTE]), triggers: [] },
  // Grows: nothing. He waits, and the people around him grow. He leaves when named (the Man in the Rain's step).
  { id: HOLLOW_MAN, name: "Dead Man", acts: [3], role: "wall", hp: 96, getsUp: GETS_UP, pattern: cycle([stands], [action("reaches", "Reaches for You", [attack(19)], "reach"), stands]), triggers: [] },
  // He was paid for. He got off again.
  { id: CART_PASSENGER, name: "Passenger", acts: [3], role: "minion", hp: 30, getsUp: GETS_UP, pattern: cycle([], [action("wants_to_go_home", "Wants to Go Home", [attack(9)], "reach")]), triggers: [] },
  // A Tenant. Grows: +2 Grit a strike. Rule 140: when any step fills, it goes back into the dark.
  {
    id: GUEST_FROM_BELOW, name: "Faceless Guest", acts: [3], role: "tenant", hp: 31, getsUp: GETS_UP,
    pattern: cycle([], [strikes]),
    triggers: [{ on: "anyStepFilled", when: null, effect: [{ op: "flee", target: self }] }],
  },
  { id: LUND_MASKED, name: "Caspar Lund", named: true, acts: [3], role: "hitter", hp: 60, getsUp: GETS_UP, pattern: cycle([], [action("so_sorry_about_this", "So Sorry About This", [attack(12)], "club")]), triggers: [] },
  { id: SAL_MASKED, name: "Big Sal", named: true, acts: [3], role: "hitter", hp: 60, getsUp: GETS_UP, pattern: cycle([], [action("nothing_personal_sloane", "Nothing Personal, Sloane", [attack(12)], "fist")]), triggers: [] },
  // Grows: Bleeding on you.
  {
    id: PALE_CRAWLER, name: "Pale Crawler", acts: [3], role: "bruiser", hp: 50,
    // First pass, sized on the expert's 60 dev runs (acts-build, 2026-12-06): 1 Bleeding a Bite (section 2.1 said 2): two
    // Crawlers opening the Spur killed 4 of 5.
    pattern: cycle([], [action("bite_and_bleed", "Bite", [attack(19), apply("bleeding", 1, player)], "bite"), action("into_the_dark", "Sinks into the Coal", [gainBlock(15)])]),
    triggers: [],
  },
  // Counted with the boss (act3-staged.md section 2.2): his meter stands him up out of the glass. Story v2 C10: Hale's
  // Shadow's built numbers, on the Alderman's figure silvered by the client.
  {
    id: ASHWORTHS_REFLECTION, name: "Ashworth's Reflection", acts: [3], role: "boss", hp: 70,
    pattern: cycle([], [action("long_arm", "Lunge", [attack(16), apply("grit", 1, self)], "reach"), action("stand_over_you", "Stand Over You", [apply("exposed", 3, player)])]),
    triggers: [],
  },
];

const aLongLook = action("a_long_look", "Look You Over", [apply("shaken", 2, player)]);
const crescendo = action("crescendo", "Crescendo", [attack(8, 3)], "club");
export const DOWNBEAT = action("downbeat", "Downbeat", [apply("grit", 1, allEnemies)]);
export const DOWNBEAT_ALONE = action("downbeat_alone", "Nobody Sings", [apply("grit", 2, self)]);
/** Story v2 C9: Graves's knife, twice in his cycle. */
const ringForHelp = action("ring_for_help", "Ring for Help", [summon(GUEST_FROM_BELOW, 1, 1)]);
const enterIt = action("enter_it_in_the_book", "Enter It in the Book", [attack(12), throughBlock({ op: "addJunk", card: CHALKED_PALM, to: "drawTop" }), apply("grit", 1, self)], "club");
/**
 * On Hard he has the October book open as you walk in (cases.ts everyDeath): let him read you your page and you see the
 * others, and it takes so long that the first of those who call on him later is in. Once you have found the books
 * yourself there is nothing to read you.
 */
export const FINDS_YOUR_PAGE = onTheCase("lips", action("finds_your_page", "Finds Your Page", [{ op: "fill", n: 3, on: "open" }, call]));
const carvingKnife = action("carving_knife", "Carving Knife", [attack(18)], "knife");

/** The new man at Tuesday's fire (act2/enemies.ts `act2OnTheCase` says what he is for): every question to the old man, he answers. Once Tuesday has talked he goes back into the dark, as they all do when a step fills. */
export const MAN_AT_THE_FIRE = enemyId("man_at_the_fire");
export const act3OnTheCase: readonly EnemyDef[] = [
  {
    id: MAN_AT_THE_FIRE, name: "The New Man", named: true, acts: [3], role: "tenant", hp: 31, getsUp: GETS_UP,
    pattern: atIt(cycle([], [onTheCase("lips", action("answers_for_tuesday", "Answers for Tuesday", [asksMore(2, "ask_tuesday_about_him")])), strikes, strikes])),
    triggers: [{ on: "anyStepFilled", when: null, effect: [{ op: "flee", target: self }] }],
  },
];

export const act3Elites: readonly EnemyDef[] = [
  // Story v2 C9, the first pass (Her Mark 4c): Graves in Ashworth's Mirrors, 100 HP, the elite's built size. Grows: Bar the
  // Door, once in every four. run-whole.md R4 (2026-12-06): letter_found makes him hesitate (his master's letter in your
  // hand), letter_burned lets him open on Grit (the papers burned, nothing left to hide); the two never both hold.
  {
    id: GRAVES, name: "Graves", acts: [3], role: "elite", hp: 100, getsUp: GETS_UP,
    pattern: cycle([aLongLook], [carvingKnife, action("turn_away", "Bar the Door", [gainBlock(18), apply("grit", 2, self)]), carvingKnife, ringForHelp], [
      onceFilled("break_it", ringForHelp),
      { when: { swap: "flag", flag: LETTER_FOUND }, from: aLongLook, to: HESITATES },
      { when: { swap: "flag", flag: LETTER_BURNED }, from: aLongLook, to: action("nothing_to_hide", "Stand Firm", [apply("grit", 2, self)]) },
    ]),
    triggers: [],
  },
  // Grows: Downbeat, once in every four. The Choir's Break the hymn swaps it for Downbeat, Alone (run-whole.md R10).
  {
    id: VAIL, name: "Honoria Vail", acts: [3], role: "elite", hp: 120, getsUp: GETS_UP,
    pattern: cycle([], [crescendo, DOWNBEAT, crescendo, action("rest", "Rest", [])], [{ when: { swap: "stepFilled", step: stepKey("break_the_hymn") }, from: DOWNBEAT, to: DOWNBEAT_ALONE }]),
    triggers: [],
  },
  // Grows: every other action. His book puts a dead card on top of your next draw, if it gets through your Block.
  {
    id: PENHALLOW, name: "The County Recorder", acts: [3], role: "elite", hp: 144, getsUp: GETS_UP,
    pattern: also(cycle([], [action("strike_through", "Strike Through", [attack(21)], "knife"), enterIt], [onceFilled("the_october_ledgers", FINDS_YOUR_PAGE), onceFilled("the_signature", enterIt)]), FINDS_YOUR_PAGE),
    triggers: [],
  },
];

/** Rule 193 (story v2 C10): his meter's action, which the chant answers. */
const hisReflectionStirs = action("his_reflection_stirs", "His Reflection Stirs", [advance(1), apply("grit", 1, self)]);
const hideInTheDark = action("hide_in_the_dark", "Hide in the Dark", [gainBlock(18)]);
/** They are his windows. One you had open is shut again, unless you have the words ready; with them all open he only cuts. */
const glassEdge = action("glass_edge", "Glass Edge", [attack(14), apply("grit", 1, self)], "knife");
const shutsAWindow = onTheCase("lips", action("shuts_a_window", "Shuts a Window", [attack(10), takesOff(3, "open_the_windows"), apply("grit", 1, self)], "knife"));
const callAGuest = action("call_a_guest", "Call a Guest", [summon(GUEST_FROM_BELOW, 1, 2)]);

/**
 * Story v2 C10, the first pass (Her Mark 4c): Alderman Ashworth behind the glass, 260 HP. Unanswered he stirs his
 * Reflection on his 1st and 4th actions, so it steps out on his 7th (the rival's 3 boxes). Each piece the kit holds
 * answers one action for the whole encounter (rules 139, 193): the chant both stirrings, the candle the dark, the bell
 * the guest he calls; each answered action is a plain 6. He gains Grit at least once in every three actions, answered
 * or not (lint 17).
 */
export const act3Boss: readonly EnemyDef[] = [
  {
    id: ASHWORTH, name: "Alderman Ashworth", acts: [3], role: "boss", hp: 260,
    pattern: cycle([], [hisReflectionStirs, shutsAWindow, hideInTheDark, hisReflectionStirs, action("show_you_yourself", "Make You Look", [attack(8), apply("shaken", 2, player), apply("exposed", 2, player), apply("grit", 1, self)], "reach"), callAGuest], [
      { when: { swap: "piece", kind: "chant" }, from: hisReflectionStirs, to: action("the_hymn_holds_it_back", "The Hymn Holds It Back", [attack(6)], "knife"), says: "Ashworth's reflection never steps out of the glass" },
      { when: { swap: "piece", kind: "candle" }, from: hideInTheDark, to: action("the_candle_finds_him", "The Candle Finds Him", [attack(6)], "knife"), says: "Ashworth never Blocks" },
      onceFilled("open_the_windows", shutsAWindow, glassEdge),
      { when: { swap: "piece", kind: "bell" }, from: callAGuest, to: action("the_house_is_quiet", "The House Is Quiet", [attack(6)], "knife"), says: "Ashworth never calls anybody in" },
    ]),
    triggers: [],
  },
];
