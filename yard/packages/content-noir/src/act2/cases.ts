// Act 2's variant cases (act2-staged.md section 8; story v2 C3 moves Section Four to the spine and Last Call here): six
// ordinary cases and three elites, staged on the encounter model in Act 1's shape. Every ordinary case can be passed by
// fighting (rule 181) and pays 15 gold and a card; every elite pays 30 gold, a choice of 2 relics and a card, and is never
// passed (rule 182). The calendar's people (rule 185, special_police from day 5, strike_broken from day 9) are given per
// case.

import type { CaseDef, EnemyId, EnemySlot, Place } from "@yard/core";
import { caseId, leadId, stepKey, wayId } from "@yard/core";
import type { CaseRules } from "@yard/mechanics";
import { SHOT_OF_RYE } from "../cards/starter.ts";
import { LAST_WAVE_TURN, action, call, cycle, defeat, fleeAll, inOrder, later, rewrite, rewritten, says, saysOnHard, setFlag, step, symbols, together, wave } from "../dsl.ts";
import { GOON } from "../act1/enemies.ts";
import { eliteTake } from "../act1/cases.ts";
import { LETTER_FOUND } from "../act1/flags.ts";
import { EMIL_OSTROW, owes } from "../favors.ts";
import { COYLE_PAGES, HILL_SIGNED, PAYROLL_FIGURE, PLATES_READ, SPECIAL_POLICE, STRIKE_BROKEN, SURVEY_READ } from "./flags.ts";
import { BENNY, MEN_IN_THE_FORMS, OSTROW, ROSA } from "./people.ts";
import { BENNY_LUSK, BOOKKEEPER, BOOTLEGGER, BOUNCER, COYLE, DOCK_BOSS, FLATFOOT, GUS, MAN_AT_THE_SWITCH, PICKET_CAPTAIN, PRECINCT_DICK, SANDHOG, TAKEN, TAKEN_ON_HARD, TORPEDO } from "./enemies.ts";

export const MOLLY_B = caseId("crates_off_the_molly_b");
export const STEWARD = caseId("the_steward_in_the_footing");
export const ROSA_HEARS = caseId("rosa_hears_things");
export const HILL_ACCOUNT = caseId("the_hill_account");
export const GLASS_PLATES = caseId("glass_plates");
export const DEACONS_FURNACE = caseId("the_deacons_furnace");
export const POUR_NIGHT = caseId("pour_night");
export const BENNYS_ENVELOPE = caseId("bennys_envelope");

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });
const cast = (enemy: EnemyId, name: string): EnemySlot => ({ enemy, cast: { cast: "fixed", name }, ownStep: null });
/** Rule 185 from day 9: "Every ordinary case with people brings a Torpedo on turn 2, told a turn ahead." */
const day9Torpedo = wave([later(STRIKE_BROKEN, TORPEDO)], 2);

// ---------------------------------------------------------------------------
// A2-1. Crates Off the Molly B. (hint boot): the act's straight fight.

const SHIP_RAIL = wayId("ship_rail");
const narrows: Place = { plate: "bg/case/crates_off_the_molly_b", mirror: false, ways: [{ id: SHIP_RAIL, at: { x: 0.8, lift: 0.4, comes: { how: "jumps" } } }] };

/** What a crate does to whoever is under it. */
const A_CRATE = 12;

export const mollyB: CaseDef = {
  id: MOLLY_B, name: "Crates Off the Molly B.", act: 2, tier: "normal", street: false,
  mech: says(`Every turn a crate falls on whoever the hook is over: ${A_CRATE}. It goes along them, then to you. A step filled sends it on one.`, "The hook goes round", { pic: "under_the_hook", n: A_CRATE }, { rule: { id: "crane", hits: A_CRATE } }),
  place: narrows,
  opening: null,
  people: [],
  enemies: [slot(DOCK_BOSS), cast(PRECINCT_DICK, "the harbor dick"), later(SPECIAL_POLICE, BOOTLEGGER)],
  waves: [
    wave([slot(TORPEDO), later(STRIKE_BROKEN, TORPEDO)], 2, undefined, { via: SHIP_RAIL }),
    wave([slot(BOOTLEGGER), slot(TORPEDO), later(SPECIAL_POLICE, GOON)], LAST_WAVE_TURN.normal),
  ],
  scene: { name: "Pier Nine", pattern: null },
  // In order: the door stops the line, the crate shows what is in it, and the stencil says where it goes.
  beats: inOrder(
    step("the_loading_door", "The loading door", [symbols(3, "boot", "key")], { at: 0.32, pose: "force", faces: "left", subject: { thing: "the loading door", at: 0.2 } }),
    step("a_crate_cracked", "Crack a crate", [symbols(3, "boot", "lens")], { at: 0.32, pose: "boot", subject: { thing: "the crates in the net", at: 0.45 } }),
    step("the_stencil", "Where it's headed", [symbols(3, "lens", "book")], { at: 0.32, pose: "look", subject: { thing: "the crates in the net", at: 0.45 } }),
  ),
  optional: null, rival: null, onClose: [], followUps: [],
};

// ---------------------------------------------------------------------------
// A2-2. The Steward in the Footing (hint key): starts the chain to A2-8.

const TRENCH_LADDER = wayId("trench_ladder");
const theFooting: Place = { plate: "bg/case/the_steward_in_the_footing", mirror: false, ways: [{ id: TRENCH_LADDER, at: { x: 0.9, lift: 0.3, comes: { how: "jumps" } } }] };
export const A2_8 = leadId("a2_8_glass_plates");

/**
 * Run-whole.md R10 (2026-12-06): the men walk off when talked to, but the delegate keeps calling, so the player kills
 * him first and talks once, or talks first and meets the men he calls back. The midpoint's reports silence their
 * callers; this talk does not.
 */
export const steward: CaseDef = {
  id: STEWARD, name: "The Steward's Report", act: 2, tier: "normal", street: false,
  place: theFooting,
  opening: null,
  people: [],
  enemies: [cast(PICKET_CAPTAIN, "the walking delegate"), slot(SANDHOG), cast(FLATFOOT, "the company cop")],
  // Nobody watches the clock here: what you do brings them, one as each step fills. On Hard both come once the men have
  // left, so the survey is read with two new men in the cut.
  waves: [day9Torpedo, wave([cast(SANDHOG, "the gang boss")], null, undefined, { via: TRENCH_LADDER }), wave([slot(TORPEDO)], null, undefined, { via: TRENCH_LADDER })],
  scene: { name: "The Cut", pattern: null },
  // Together, then in order: the office and the men are two jobs in one yard; the survey is read at the telescope on the trench's edge.
  beats: [
    together(
      step("the_site_office", "The site office", [symbols(2, "key")], { at: 0.12, pose: "key", subject: { thing: "the office door", at: { x: 0.21, lift: 0.42 } }, onFill: [call], hardOnFill: [] }),
      step("the_men_who_wont_say_his_name", "The men who won't say his name", [symbols(3, "lips")], { at: 0.3, pose: "lips", onFill: [fleeAll(SANDHOG), call], hardOnFill: [fleeAll(SANDHOG), { op: "call", waves: 2 }] }),
    ),
    together(step("the_survey", "The survey", [symbols(4, "lens", "book")], { at: 0.36, pose: "book", subject: { thing: "the surveyor's telescope", at: { x: 0.49, lift: 0.42 } } })),
  ],
  optional: null, rival: null, onClose: [setFlag(SURVEY_READ)], followUps: [A2_8],
};

// ---------------------------------------------------------------------------
// A2-3. Rosa Hears Things (hint lips): the act's drinking case.

const PEEPHOLE = wayId("peephole_door");
const backRoom: Place = { plate: "bg/case/rosa_hears_things", mirror: false, ways: [{ id: PEEPHOLE, at: { x: 0.94, lift: 0.15 } }] };

/** What a drink in Rosa's back room is. */
const A_DRINK = 2;

/**
 * The drinks are on you: whoever is standing as a turn of yours ends has one, and a man with a drink in him talks. So the
 * more of them you leave on their feet the sooner it is over, and the more it hurts and costs until then.
 *
 * Rosa pours every other turn, the jungle's bottle made a person (2026-12-04, drinking's third design: "a choice and
 * not a tax"). Beat 3's line is Hale on the radio behind Rosa's bar (run-whole.md R3): the third plant of "Hale is one man",
 * and the words his Act 3 intents are named from.
 */
export const rosaHearsThings: CaseDef = {
  id: ROSA_HEARS, name: "Rosa Hears Things", act: 2, tier: "normal", street: false,
  mech: says(`Drinks are on you: $${A_DRINK} a man, every turn. Each drink puts 1 on the case.`, "Drinks are on you", { pic: "pour" }, { rule: { id: "rounds", price: A_DRINK } }),
  place: backRoom,
  opening: null,
  people: [{ who: ROSA, at: 0.06 }],
  enemies: [slot(BOUNCER), slot(BOOKKEEPER), cast(PRECINCT_DICK, "the sergeant"), later(SPECIAL_POLICE, BOOTLEGGER)],
  // Lint 8 (a wave on its own): Coyle's boys are a Torpedo and a Bootlegger; two Torpedoes spraying show 32.
  waves: [day9Torpedo, wave([slot(TORPEDO), slot(BOOTLEGGER), later(SPECIAL_POLICE, TORPEDO)], LAST_WAVE_TURN.normal, undefined, { via: PEEPHOLE })],
  scene: {
    name: "Rosa's Back Room",
    pattern: cycle([], [action("a_round_from_rosa", "A Round", [{ op: "addCard", card: SHOT_OF_RYE, upgraded: false, temporary: true }]), action("wipes_the_bar", "Wipes the Bar", [])]),
    at: 0.06,
  },
  // In order: he drinks to sit in, reads the man once he is drunk enough, and then takes the figure off him.
  beats: [
    together(step("keep_up_with_him", "Drink with him", [symbols(4, "lips")], { at: 0.18, pose: "drink", subject: { thing: "the table", at: 0.35 } })),
    { steps: [step("read_his_tell", "Read his tell", [symbols(5, "lens", "lips")], { at: 0.24, pose: "look" })] },
    { steps: [step("the_payroll_figure", "The payroll figure", [symbols(5, "book")], { at: 0.3, pose: "book" })] },
  ],
  // Story v3 10.3 (story v2 BUILD R7): every optional step pays something small; Rosa hears where the act's next elite
  // will be, and tells it for one day only (the hot tip, ops/tip.ts).
  optional: { key: stepKey("rosas_tip"), name: "Rosa's tip", goal: symbols(1, "lips"), reward: [{ op: "tip" }] },
  rival: null, onClose: [setFlag(PAYROLL_FIGURE)], followUps: [],
};

// ---------------------------------------------------------------------------
// A2-4. The Hill Account (hint book): read through a wall.

const SIDE_DOOR = wayId("side_door");
const bank: Place = { plate: "bg/case/the_hill_account", mirror: false, ways: [{ id: SIDE_DOOR, at: { x: 0.95, lift: 0.15 } }] };

/** Beat 3's line is Augie's over the slip (run-whole.md R3): the lamps' third plant, with its cover story spoken. */
export const hillAccount: CaseDef = {
  id: HILL_ACCOUNT, name: "The Hill Account", act: 2, tier: "normal", street: false,
  place: bank,
  opening: null,
  people: [],
  // Everybody is here when you walk in, and nobody comes later.
  enemies: [cast(BOUNCER, "the night man"), slot(PRECINCT_DICK), slot(TORPEDO), { ...cast(FLATFOOT, "the beat cop"), ifFlag: SPECIAL_POLICE }],
  waves: [{ ...day9Torpedo, via: SIDE_DOOR }],
  scene: { name: "The Savings Bank", pattern: null },
  // In order: the books are in the cage, and the name is in the books.
  beats: [
    together(step("the_tellers_cage", "The teller's cage", [symbols(2, "key")], { at: 0.1, pose: "key", subject: { thing: "the teller's cage", at: 0.16 } })),
    together(step("the_deposit_books", "The deposit books", [symbols(4, "book")], { at: 0.18, pose: "book", subject: { thing: "the books in the vault", at: { x: 0.52, lift: 0.18 } }, startProgress: [{ flag: LETTER_FOUND, amount: 1 }] })),
    { steps: [step("the_signature", "Who signed for it", [symbols(3, "lens", "book")], { at: 0.22, pose: "lens", subject: { thing: "the teller's counter", at: { x: 0.25, lift: 0.15 } } })] },
  ],
  // Story v2 C6: the signature Augie copies is an exhibit the Ball reads (C8, Act 3).
  optional: null, rival: null, onClose: [setFlag(HILL_SIGNED)], followUps: [],
};

// ---------------------------------------------------------------------------
// A2-8. Glass Plates (hint lens; the follow-up of A2-2)

const STAIR_DOOR = wayId("stair_door");
const darkroom: Place = { plate: "bg/case/glass_plates", mirror: false, ways: [{ id: STAIR_DOOR, at: { x: 0.97, lift: 0.1 } }] };

/** A beat whose two steps are one job: one half develops the evidence, the other keeps it from being smashed. */
export const glassPlates: CaseDef = {
  id: GLASS_PLATES, name: "Glass Plates", act: 2, tier: "normal", street: false,
  place: darkroom,
  opening: null,
  people: [{ who: OSTROW, at: 0.04 }],
  enemies: [slot(MAN_AT_THE_SWITCH), slot(PICKET_CAPTAIN), later(SPECIAL_POLICE, SANDHOG)],
  waves: [day9Torpedo, wave([cast(BOOTLEGGER, "the man with the kerosene"), slot(TORPEDO), later(SPECIAL_POLICE, GOON)], LAST_WAVE_TURN.normal, undefined, { via: STAIR_DOOR })],
  scene: { name: "The Darkroom", pattern: null },
  beats: [
    together(
      step("develop_the_plate", "Develop the pictures", [symbols(3, "lens", "book")], { at: 0.14, pose: "lens", faces: "left", subject: { thing: "the trays", at: 0.08 } }),
      step("keep_them_off_the_line", "Keep them off the plates", [symbols(3, "boot", "lips")], { at: 0.3, pose: "boot" }),
    ),
    {
      steps: [step("read_the_bearings", "The old plate", [symbols(3, "lens")], { at: 0.18, pose: "look", faces: "left", subject: { thing: "the plate under the safelight", at: 0.05 } })],
      line: { who: { by: "person", person: OSTROW }, says: "That's the mayor's grandfather, at the flood in 1889. Spitting image, isn't he?" },
    },
  ],
  // Whoever only beats them has saved the plates, and not the man's work.
  optional: null, rival: null, onClose: [setFlag(PLATES_READ), { op: "if", cond: { cond: "passed" }, then: [], else: [owes(EMIL_OSTROW)] }], followUps: [],
};

// ---------------------------------------------------------------------------
// A2-10. Last Call at the Gilded Bell (story v2 C3: Act 2's cold open until the plan moved it to the pool)

export const LAST_CALL_AT_THE_GILDED_BELL = caseId("last_call_at_the_gilded_bell");
const FRONT_DOOR = wayId("front_door");
const bellFloor: Place = { plate: "bg/case/last_call_at_the_gilded_bell", mirror: false, ways: [{ id: FRONT_DOOR, at: { x: 0.96, lift: 0.1 } }] };

/**
 * Act2-staged.md section 4, with run-whole.md R2 (2026-12-06), as story v2 C3 moves it to the pool: its numbers as built,
 * and Dot gone from it. The coat check is worked at the coat room's half door at the left, where Rosa's briefcase is.
 * Benny stands at the front door, a bystander with no line (R2). The raid is in already.
 */
export const lastCallAtTheGildedBell: CaseDef = {
  id: LAST_CALL_AT_THE_GILDED_BELL, name: "Last Call at the Gilded Bell", act: 2, tier: "normal", street: false,
  place: bellFloor,
  // The words table (2026-12-09) moves Strand's warning to Section Four, Act 2's cold open, and the profile's swap with
  // it (client LineBubble.tsx); here the bouncer at the coat room's half door says what he wants (BUILD-WORDS W2).
  opening: null,
  people: [{ who: BENNY, at: { x: 0.96, lift: 0.1 } }],
  enemies: [slot(BOUNCER), cast(PRECINCT_DICK, "the dry squad dick"), slot(FLATFOOT)],
  // Coyle's gun is waiting for somebody to come out of the coat room.
  waves: [wave([slot(TORPEDO)], null, undefined, { via: FRONT_DOOR })],
  scene: { name: "The Gilded Bell", pattern: null },
  // In order: the briefcase first, then the way out.
  beats: [
    together(step("the_coat_check", "The coat check", [symbols(4, "lens", "lips")], { at: 0.24, pose: "lens", faces: "left", subject: { thing: "the coat room's half door", at: 0.12 }, onFill: [call] })),
    { steps: [step("out_the_back", "Out the back", [symbols(4, "boot", "key")], { at: 0.1, out: 0.03, pose: "force", faces: "left", subject: { thing: "the kitchen door", at: 0.03 } })] },
  ],
  optional: null, rival: null, onClose: [], followUps: [],
};

// ---------------------------------------------------------------------------
// A2-5. The Deacon's Furnace (elite, early; hint lens)

const furnace: Place = { plate: "bg/case/the_deacons_furnace", mirror: false, ways: [] };

const PAGES = stepKey("the_pages_that_havent_burned");
/** How many of the pages can burn. */
const BURNS = 3;

/** A buffer elite: Coyle hits every other turn and his Sermon grows everyone around him, so the order of the kills is the case. */
export const deaconsFurnace: CaseDef = {
  id: DEACONS_FURNACE, name: "Coyle's Furnace", act: 2, tier: "elite", street: false,
  mech: says(`Put nothing on the pages in a turn, and one more burns. It asks 1 more, up to ${BURNS}.`, "Leave the pages, and one burns", { pic: "stove" }, { rule: { id: "burning", step: PAGES, most: BURNS } }),
  // His Sermon grows his choir as it is: with the act's whole growth on him too he cost half as much again as the other hard cases.
  grows: { days: [2, 9], healthBps: [9000, 15000] },
  goesOn: "Coyle's fall doesn't end it: the plant is on fire, and you still have to get out.",
  place: furnace,
  opening: null,
  people: [],
  enemies: [cast(BOOTLEGGER, "the stoker"), slot(BOOKKEEPER), slot(PRECINCT_DICK)],
  waves: [wave([slot(COYLE)], 2, undefined, { waits: { x: 0.9, lift: 0.1 } }), wave([cast(TORPEDO, "his choir"), slot(TORPEDO)], LAST_WAVE_TURN.elite)],
  scene: { name: "The Bottling Plant", pattern: null },
  beats: [
    // First pass (lint 8 with fast fills): the dock no longer calls Coyle, who comes on turn 2 or to a cleared room; a dock
    // filled on turn 1 brought him beside his stoker, his bookkeeper's Bootlegger and the dick, at 44 on turn 3.
    together(step("the_loading_dock", "The loading dock", [symbols(3, "lens", "key")], { at: 0.08, pose: "key", subject: { thing: "the dock's shutter", at: 0.18 } })),
    {
      steps: [
        step(PAGES, "The pages that haven't burned", [symbols(4, "lens", "book")], { at: 0.14, pose: "lens", faces: "left", subject: { thing: "the furnace mouth", at: 0.06 } }),
        step("defeat_leland_coyle", "Defeat Leland Coyle", [defeat(COYLE)], { at: 0.36, pose: "boot" }),
      ],
      place: { ...furnace, mirror: true }
    },
    together(step("out_of_the_fire", "Out of the fire", [symbols(3, "boot", "lens")], { at: 0.2, pose: "look", subject: { thing: "the bottles on the belt", at: 0.4 } })),
  ],
  // Story v2 C6: the pages that did not burn are an exhibit the Ball reads (C8, Act 3), set after the elite's take.
  optional: null, rival: null, onClose: [eliteTake, setFlag(COYLE_PAGES)], followUps: [],
};

// ---------------------------------------------------------------------------
// A2-6. Pour Night (elite, late; hint boot)

const GET_THE_MEN_OUT = "get_the_men_out_of_the_forms";

/** An elite who is the race: every Pour is shown a turn ahead and makes the last step larger (lint 18: only Gus pours). */
export const pourNight: CaseDef = {
  id: POUR_NIGHT, name: "Pour Night", act: 2, tier: "elite", street: false,
  place: { plate: "bg/case/pour_night", mirror: false, ways: [] },
  opening: null,
  people: [{ who: MEN_IN_THE_FORMS, at: { x: 0.1, lift: 0.04 } }],
  enemies: [slot(GUS), slot(SANDHOG), cast(PRECINCT_DICK, "Gus's detective")],
  waves: [wave([slot(PICKET_CAPTAIN), slot(TORPEDO)], LAST_WAVE_TURN.elite)],
  scene: { name: "The Cut at Night", pattern: null },
  // In order to beat 3, then together: over the fence, then who is in the forms, then the men and Gus at once.
  beats: [
    together(step("over_the_site_fence", "Over the site fence", [symbols(3, "boot", "key")], { at: 0.14, pose: "force", subject: { thing: "the site fence", at: 0.2 } })),
    together(step("the_night_roster", "Find the three", [symbols(3, "lens", "lips")], { at: 0.26, pose: "look", onFill: [fleeAll(SANDHOG)] })),
    together(
      step(GET_THE_MEN_OUT, "Get the men out of the forms", [symbols(4, "boot", "key")], { at: 0.18, pose: "force", faces: "left", subject: { thing: "the forms", at: 0.1 } }),
      step("defeat_gus", "Defeat Gus", [defeat(GUS)], { at: 0.36, pose: "boot" }),
    ),
  ],
  optional: null,
  rival: { name: "The pour", meter: 3, advancedBy: [GUS], result: [rewrite(GET_THE_MEN_OUT, rewritten("Get the men out of the forms", [symbols(6, "boot", "key")]))] },
  onClose: [eliteTake], followUps: [],
};

// ---------------------------------------------------------------------------
// A2-7. Benny's Envelope (elite, Hard; hint key)

/** The envelope with the Grit he has from it: the slow turn is on his chips. */
const goSlow = (grit: number): CaseRules => ({ says: { line: `Take what Benny gives you: 1 less energy and 1 card spent next turn, and he hits ${grit} harder.`, short: `Take it: he hits ${grit} harder`, sign: { pic: "envelope", n: `+${grit}` } }, rule: { id: "bought" } });

/** What it does to you on Hard to show him the same thing twice in a turn (mechanics rooms/again.ts). */
const SEEN_IT = 3;
const KNOWS_YOU: CaseRules = {
  says: { line: `Benny has told them all your tricks: each card with a symbol you've already played this turn hits you for ${SEEN_IT}.`, more: `Wilds don't count. ${goSlow(TAKEN_ON_HARD).says!.line}`, short: `A symbol twice hits you for ${SEEN_IT}`, ahead: `A symbol you play twice in a turn hits you for ${SEEN_IT}`, sign: { pic: "envelope", n: `−${SEEN_IT}` } },
  rule: { id: "bought", again: SEEN_IT },
};

/** An old friend who pours you a drink before he hits you (his opener, a temporary Bourbon), in a private room at the back of the Bell. */
export const bennysEnvelope: CaseDef = {
  id: BENNYS_ENVELOPE, name: "Benny's Envelope", act: 2, tier: "elite", street: false,
  mech: saysOnHard(goSlow(TAKEN), KNOWS_YOU),
  place: { plate: "bg/case/bennys_envelope", mirror: false, ways: [] },
  opening: null,
  people: [],
  enemies: [slot(FLATFOOT), slot(FLATFOOT), slot(PRECINCT_DICK)],
  waves: [wave([slot(BENNY_LUSK)], 2, undefined, { waits: { x: 0.88, lift: 0.08 } }), wave([cast(FLATFOOT, "Benny's driver"), slot(PRECINCT_DICK)], LAST_WAVE_TURN.elite)],
  scene: { name: "The Gilded Bell", pattern: null },
  // Together, then together: the envelope and the men behind it are one look at one table; then the man and the way out.
  beats: [
    together(
      step("the_envelope", "The envelope", [symbols(3, "lips", "key")], { at: 0.36, pose: "key", subject: { thing: "the envelope on the table", at: 0.52 }, onFill: [call] }),
      step("count_the_men", "The men behind him", [symbols(3, "lens", "key")], { at: 0.2, pose: "look" }),
    ),
    {
      steps: [
        step("defeat_benny_lusk", "Defeat Benny Lusk", [defeat(BENNY_LUSK)], { at: 0.36, pose: "boot" }),
        step("out_of_the_bell", "His men out the back", [symbols(4, "boot", "key")], { at: 0.1, pose: "force", faces: "left", subject: { thing: "the kitchen door", at: 0.03 }, onFill: [fleeAll(FLATFOOT), fleeAll(PRECINCT_DICK)] }),
      ],
    },
  ],
  optional: null, rival: null, onClose: [eliteTake], followUps: [],
};

export const act2VariantCases: readonly CaseDef[] = [mollyB, steward, rosaHearsThings, hillAccount, glassPlates, lastCallAtTheGildedBell, deaconsFurnace, pourNight, bennysEnvelope];
