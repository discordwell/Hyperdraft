// Act 2's variant cases (act2-staged.md section 8): six ordinary cases and three elites, staged on the encounter model
// in Act 1's shape. Every ordinary case can be passed by fighting (rule 181) and pays 15 gold and a card; every elite
// pays 30 gold, a choice of 2 relics and a card, and is never passed (rule 182). The calendar's people (rule 185,
// coyle_asking from day 5, dunne_paying from day 9) are given per case.

import type { CaseDef, EnemyId, EnemySlot, Place } from "@yard/core";
import { caseId, leadId, stepKey, wayId } from "@yard/core";
import { SHOT_OF_RYE } from "../cards/starter.ts";
import { LAST_WAVE_TURN, action, call, cycle, damage, defeat, fleeAll, inOrder, later, player, rewrite, rewritten, setFlag, step, symbols, together, wave } from "../dsl.ts";
import { GOON } from "../act1/enemies.ts";
import { eliteTake } from "../act1/cases.ts";
import { LETTER_FOUND } from "../flags.ts";
import { COYLE_ASKING, DUNNE_PAYING, PAYROLL_FIGURE, PLATES_READ, SURVEY_READ } from "./flags.ts";
import { HALE, MEN_IN_THE_FORMS, OSTROW, ROSA, SHIFT_BOSS, TRAPPED_SANDHOG } from "./people.ts";
import { BENNY_LUSK, BOOKKEEPER, BOOTLEGGER, BOUNCER, COYLE, FLATFOOT, GUS, PICKET_CAPTAIN, PRECINCT_DICK, SANDHOG, TORPEDO } from "./enemies.ts";

export const MOLLY_B = caseId("crates_off_the_molly_b");
export const STEWARD = caseId("the_steward_in_the_footing");
export const ROSA_HEARS = caseId("rosa_hears_things");
export const HILL_ACCOUNT = caseId("the_hill_account");
export const GLASS_PLATES = caseId("glass_plates");
export const SECTION_FOUR = caseId("section_four");
export const DEACONS_FURNACE = caseId("the_deacons_furnace");
export const POUR_NIGHT = caseId("pour_night");
export const BENNYS_ENVELOPE = caseId("bennys_envelope");

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });
const cast = (enemy: EnemyId, name: string): EnemySlot => ({ enemy, cast: { cast: "fixed", name }, ownStep: null });
const aimed = (enemy: EnemyId, step: string, name?: string): EnemySlot => ({ enemy, cast: name === undefined ? null : { cast: "fixed", name }, ownStep: stepKey(step) });
/** Rule 185 from day 9: "Every ordinary case with people brings a Torpedo on turn 2, told a turn ahead." */
const dunnesTorpedo = wave([later(DUNNE_PAYING, TORPEDO)], 2);

// ---------------------------------------------------------------------------
// A2-1. Crates Off the Molly B. (hint boot): the act's straight fight.

const SHIP_RAIL = wayId("ship_rail");
const narrows: Place = { plate: "bg/district/narrows", mirror: true, ways: [{ id: SHIP_RAIL, at: { x: 0.8, lift: 0.4 } }] };

export const mollyB: CaseDef = {
  id: MOLLY_B, name: "Crates Off the Molly B.", act: 2, tier: "normal", street: false,
  place: narrows,
  opening: { who: { by: "enemy", enemy: BOOTLEGGER, cast: "the dock boss" }, says: "Fish, mister. Canadian fish. Keep walking." },
  people: [],
  enemies: [cast(BOOTLEGGER, "the dock boss"), cast(PRECINCT_DICK, "the harbor dick"), later(COYLE_ASKING, BOOTLEGGER)],
  waves: [
    wave([slot(TORPEDO), later(DUNNE_PAYING, TORPEDO)], 2, undefined, { via: SHIP_RAIL }),
    wave([slot(BOOTLEGGER), slot(TORPEDO), later(COYLE_ASKING, GOON)], LAST_WAVE_TURN.normal),
  ],
  scene: { name: "Pier Nine", pattern: null },
  // In order: the door stops the line, the crate shows what is in it, and the stencil says where it goes.
  beats: inOrder(
    step("the_loading_door", "The loading door", [symbols(3, "boot", "key")], { at: 0.3, pose: "force", subject: { thing: "the loading door", at: 0.38 } }),
    step("a_crate_cracked", "A crate, cracked", [symbols(3, "boot", "lens")], { at: 0.24, pose: "boot" }),
    step("the_stencil", "The stencil", [symbols(3, "lens", "book")], { at: 0.22, pose: "look" }),
  ),
  optional: null, rival: null, onClose: [], followUps: [],
};

// ---------------------------------------------------------------------------
// A2-2. The Steward in the Footing (hint key): starts the chain to A2-8.

const TRENCH_LADDER = wayId("trench_ladder");
const cutMirrored: Place = { plate: "bg/district/cut", mirror: true, ways: [{ id: TRENCH_LADDER, at: { x: 0.92, lift: 0.3 } }] };
export const A2_8 = leadId("a2_8_glass_plates");

/**
 * Run-whole.md R10 (2026-12-06): the men walk off when talked to, but the delegate keeps calling, so the player kills
 * him first and talks once, or talks first and meets the men he calls back. The midpoint's reports silence their
 * callers; this talk does not.
 */
export const steward: CaseDef = {
  id: STEWARD, name: "The Steward in the Footing", act: 2, tier: "normal", street: false,
  place: cutMirrored,
  opening: { who: { by: "enemy", enemy: PICKET_CAPTAIN, cast: "the walking delegate" }, says: "Site's closed. Local Twelve men only." },
  people: [],
  enemies: [cast(PICKET_CAPTAIN, "the walking delegate"), slot(SANDHOG), { ...cast(FLATFOOT, "the dig's cop"), ifFlag: COYLE_ASKING }],
  waves: [
    dunnesTorpedo,
    // Lint 8 (a wave on its own): the shift boss is a Sandhog, not section 8's Goon, whose Grab under a Spray shows 34.
    wave([cast(SANDHOG, "the shift boss"), cast(TORPEDO, "Dunne's gunman"), later(COYLE_ASKING, PICKET_CAPTAIN)], LAST_WAVE_TURN.normal, undefined, { via: TRENCH_LADDER }),
  ],
  scene: { name: "The Cut", pattern: null },
  // Together, then in order: the office and the men are two jobs in one yard; the survey is inside the office.
  beats: [
    together(
      step("the_site_office", "The site office", [symbols(2, "key")], { at: 0.06, pose: "key", subject: { thing: "the office door", at: 0.14 } }),
      step("the_men_who_wont_say_his_name", "The men who won't say his name", [symbols(3, "lips")], { at: 0.3, pose: "lips", onFill: [fleeAll(SANDHOG)] }),
    ),
    together(step("the_survey", "The survey", [symbols(4, "lens", "book")], { at: 0.12, pose: "book", faces: "left", subject: { thing: "the drafting table", at: 0.06 } })),
  ],
  optional: null, rival: null, onClose: [setFlag(SURVEY_READ)], followUps: [A2_8],
};

// ---------------------------------------------------------------------------
// A2-3. Rosa Hears Things (hint lips): the act's drinking case.

const PEEPHOLE = wayId("peephole_door");
const backRoom: Place = { plate: "bg/case/rosa_hears_things", mirror: false, ways: [{ id: PEEPHOLE, at: { x: 0.94, lift: 0.15 } }] };

/**
 * Rosa pours every other turn, the jungle's bottle made a person (2026-12-04, drinking's third design: "a choice and
 * not a tax"). The Bouncer bars the tell and the Bookkeeper cooks the figure on turn 1, where the player can see who
 * did it. Beat 3's line is Hale on the radio behind Rosa's bar (run-whole.md R3): the third plant of "Hale is one man",
 * and the words his Act 3 intents are named from.
 */
export const rosaHearsThings: CaseDef = {
  id: ROSA_HEARS, name: "Rosa Hears Things", act: 2, tier: "normal", street: false,
  place: backRoom,
  opening: { who: { by: "enemy", enemy: BOOKKEEPER }, says: "Deal the stranger in. His money spends." },
  people: [{ who: ROSA, at: 0.06 }],
  enemies: [aimed(BOUNCER, "read_his_tell"), aimed(BOOKKEEPER, "the_payroll_figure"), cast(PRECINCT_DICK, "the sergeant"), later(COYLE_ASKING, BOOTLEGGER)],
  // Lint 8 (a wave on its own): Coyle's boys are a Torpedo and a Bootlegger; two Torpedoes spraying show 32.
  waves: [dunnesTorpedo, wave([slot(TORPEDO), cast(BOOTLEGGER, "Coyle's bagman"), later(COYLE_ASKING, TORPEDO)], LAST_WAVE_TURN.normal, undefined, { via: PEEPHOLE })],
  scene: {
    name: "Rosa Pours",
    pattern: cycle([], [action("a_round_from_rosa", "A Round", [{ op: "addCard", card: SHOT_OF_RYE, upgraded: false, temporary: true }]), action("wipes_the_bar", "Wipes the Bar", [])]),
    at: 0.06,
  },
  // In order: he drinks to sit in, reads the man once he is drunk enough, and then takes the figure off him.
  beats: [
    together(step("keep_up_with_him", "Keep up with him", [symbols(2, "lips")], { at: 0.18, pose: "drink" })),
    { steps: [step("read_his_tell", "Read his tell", [symbols(3, "lens", "lips")], { at: 0.24, pose: "look" })], line: { who: { by: "person", person: ROSA }, says: "He's on his fourth. Watch his left hand." } },
    { steps: [step("the_payroll_figure", "The payroll figure", [symbols(3, "book")], { at: 0.3, pose: "book" })], line: { who: { by: "person", person: HALE }, says: "Harrow endures. Harrow improves. Harrow remembers its own." } },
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
  opening: { who: { by: "enemy", enemy: BOUNCER, cast: "the night man" }, says: "Bank's closed. I went ten rounds with Greb once." },
  people: [],
  enemies: [aimed(BOUNCER, "the_deposit_books", "the night man"), slot(PRECINCT_DICK), { ...cast(FLATFOOT, "the beat cop"), ifFlag: COYLE_ASKING }],
  waves: [dunnesTorpedo, wave([slot(TORPEDO), slot(BOOTLEGGER), later(COYLE_ASKING, PRECINCT_DICK)], LAST_WAVE_TURN.normal, undefined, { via: SIDE_DOOR })],
  scene: { name: "The Savings Bank", pattern: null },
  // In order: the books are in the cage, and the name is in the books.
  beats: [
    together(step("the_tellers_cage", "The teller's cage", [symbols(2, "key")], { at: 0.1, pose: "key", subject: { thing: "the teller's cage", at: 0.16 } })),
    together(step("the_deposit_books", "The deposit books", [symbols(4, "book")], { at: 0.18, pose: "book", startProgress: [{ flag: LETTER_FOUND, amount: 1 }] })),
    { steps: [step("the_signature", "The signature", [symbols(3, "lens", "book")], { at: 0.22, pose: "lens" })], line: { who: { by: "augie" }, says: "The Civic Improvement League. Rich men who like the old lamps." } },
  ],
  optional: null, rival: null, onClose: [], followUps: [],
};

// ---------------------------------------------------------------------------
// A2-8. Glass Plates (hint lens; the follow-up of A2-2)

const STAIR_DOOR = wayId("stair_door");
const darkroom: Place = { plate: "bg/case/glass_plates", mirror: false, ways: [{ id: STAIR_DOOR, at: { x: 0.97, lift: 0.1 } }] };

/** A beat whose two steps are one job: one half develops the evidence, the other keeps it from being smashed. */
export const glassPlates: CaseDef = {
  id: GLASS_PLATES, name: "Glass Plates", act: 2, tier: "normal", street: false,
  place: darkroom,
  opening: { who: { by: "person", person: OSTROW }, says: "They broke the door. They want my plates." },
  people: [{ who: OSTROW, at: 0.04 }],
  enemies: [slot(PRECINCT_DICK), slot(PICKET_CAPTAIN), later(COYLE_ASKING, SANDHOG)],
  waves: [dunnesTorpedo, wave([cast(BOOTLEGGER, "the man with the kerosene"), slot(TORPEDO), later(COYLE_ASKING, GOON)], LAST_WAVE_TURN.normal, undefined, { via: STAIR_DOOR })],
  scene: { name: "The Darkroom", pattern: null },
  beats: [
    together(
      step("develop_the_plate", "Develop the plate", [symbols(3, "lens", "book")], { at: 0.14, pose: "lens", faces: "left", subject: { thing: "the trays", at: 0.08 } }),
      step("keep_them_off_the_line", "Keep them off the line", [symbols(3, "boot", "lips")], { at: 0.3, pose: "boot" }),
    ),
    {
      steps: [step("read_the_bearings", "Read the bearings", [symbols(3, "lens")], { at: 0.18, pose: "look", faces: "left", subject: { thing: "the plate under the safelight", at: 0.05 } })],
      line: { who: { by: "person", person: OSTROW }, says: "Eighteen eighty-nine. The mayor's grandfather. Spitting image." },
    },
  ],
  optional: null, rival: null, onClose: [setFlag(PLATES_READ)], followUps: [],
};

// ---------------------------------------------------------------------------
// A2-9. Section Four (hint key; no enemies)

// First pass: 9 then 5 (section 8's 7 then 4 sat under Act 2's floor of 9, lint 8).
const fall = action("the_fall", "The Fall", [damage(9, { target: player })], "earth");

/**
 * The owner, 2026-12-04 (BRIEF 5.4): "I don't want a timer." The inverse of Tar Street: the heading hurts less once the
 * set is shored (rule 139). No enemies, no waves, no way through by fighting (lints 14 and 19).
 */
export const sectionFour: CaseDef = {
  id: SECTION_FOUR, name: "Section Four", act: 2, tier: "normal", street: false,
  place: { plate: "bg/case/section_four", mirror: false, ways: [] },
  opening: { who: { by: "person", person: SHIFT_BOSS }, says: "Four men under it. They're still tapping." },
  people: [{ who: TRAPPED_SANDHOG, at: 0.72 }],
  enemies: [],
  waves: [],
  scene: { name: "The Fall", pattern: cycle([], [fall], [{ when: { swap: "stepFilled", step: stepKey("shore_the_set") }, from: fall, to: action("settling", "Settling", [damage(5, { target: player })], "earth") }]), at: { x: 0.6, lift: 0.3 } },
  // Together, then in order: shoring and listening are two jobs in one heading; the digging needs both.
  beats: [
    together(
      step("shore_the_set", "Shore the set", [symbols(3, "key")], { at: 0.34, pose: "force", subject: { thing: "the cracked set", at: 0.42 } }),
      step("the_tapping", "The tapping", [symbols(3, "lens", "lips")], { at: 0.52, pose: "lens", subject: { person: TRAPPED_SANDHOG } }),
    ),
    together(step("dig_them_out", "Dig them out", [symbols(4, "boot", "key")], { at: 0.62, pose: "force", subject: { thing: "the fall", at: 0.72 } })),
  ],
  optional: null, rival: null, onClose: [], followUps: [],
};

// ---------------------------------------------------------------------------
// A2-5. The Deacon's Furnace (elite, early; hint lens)

const furnace: Place = { plate: "bg/case/the_deacons_furnace", mirror: false, ways: [] };

/** A buffer elite: Coyle hits every other turn and his Sermon grows everyone around him, so the order of the kills is the case. */
export const deaconsFurnace: CaseDef = {
  id: DEACONS_FURNACE, name: "The Deacon's Furnace", act: 2, tier: "elite", street: false,
  place: furnace,
  opening: { who: { by: "enemy", enemy: COYLE }, says: "How doth the city sit solitary. Feed the fire, boys." },
  people: [],
  enemies: [cast(BOOTLEGGER, "the stoker"), aimed(BOOKKEEPER, "the_pages_that_havent_burned"), slot(PRECINCT_DICK)],
  waves: [wave([slot(COYLE)], 2, undefined, { waits: { x: 0.9, lift: 0.1 } }), wave([cast(TORPEDO, "his choir"), slot(TORPEDO)], LAST_WAVE_TURN.elite)],
  scene: { name: "The Bottling Plant", pattern: null },
  beats: [
    // First pass (lint 8 with fast fills): the dock no longer calls Coyle, who comes on turn 2 or to a cleared room; a dock
    // filled on turn 1 brought him beside his stoker, his bookkeeper's Bootlegger and the dick, at 44 on turn 3.
    together(step("the_loading_dock", "The loading dock", [symbols(3, "lens", "key")], { at: 0.08, pose: "key" })),
    {
      steps: [
        step("the_pages_that_havent_burned", "The pages that haven't burned", [symbols(4, "lens", "book")], { at: 0.14, pose: "lens", faces: "left", subject: { thing: "the furnace mouth", at: 0.06 } }),
        step("defeat_leland_coyle", "Defeat Leland Coyle", [defeat(COYLE)], { at: 0.36, pose: "boot" }),
      ],
      place: { ...furnace, mirror: true },
      line: { who: { by: "enemy", enemy: COYLE }, says: "Ashes to ashes, Mr. Sloane." },
    },
    together(step("out_of_the_fire", "Out of the fire", [symbols(3, "boot", "lens")], { at: 0.2, pose: "look" })),
  ],
  optional: null, rival: null, onClose: [eliteTake], followUps: [],
};

// ---------------------------------------------------------------------------
// A2-6. Pour Night (elite, late; hint boot)

const GET_THE_MEN_OUT = "get_the_men_out_of_the_forms";

/** An elite who is the race: every Pour is shown a turn ahead and makes the last step larger (lint 18: only Gus pours). */
export const pourNight: CaseDef = {
  id: POUR_NIGHT, name: "Pour Night", act: 2, tier: "elite", street: false,
  place: { plate: "bg/case/pour_night", mirror: false, ways: [] },
  opening: { who: { by: "enemy", enemy: GUS }, says: "Ten o'clock. I ain't never been late for a pour." },
  people: [{ who: MEN_IN_THE_FORMS, at: { x: 0.1, lift: 0.04 } }],
  enemies: [slot(GUS), slot(SANDHOG), cast(PRECINCT_DICK, "the inspector Gus paid")],
  waves: [wave([slot(PICKET_CAPTAIN), slot(TORPEDO)], LAST_WAVE_TURN.elite)],
  scene: { name: "The Cut at Night", pattern: null },
  // In order to beat 3, then together: over the fence, then who is in the forms, then the men and Gus at once.
  beats: [
    together(step("over_the_site_fence", "Over the site fence", [symbols(3, "boot", "key")], { at: 0.14, pose: "force", subject: { thing: "the site fence", at: 0.2 } })),
    together(step("the_night_roster", "The night roster", [symbols(3, "lens", "lips")], { at: 0.26, pose: "look", onFill: [fleeAll(SANDHOG)] })),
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

/** An old friend who pours you a drink before he hits you (his opener, a temporary Bourbon). The Bell's floor again. */
export const bennysEnvelope: CaseDef = {
  id: BENNYS_ENVELOPE, name: "Benny's Envelope", act: 2, tier: "elite", street: false,
  place: { plate: "bg/case/last_call_at_the_gilded_bell", mirror: false, ways: [] },
  opening: { who: { by: "enemy", enemy: BENNY_LUSK }, says: "Sit down, Augie. Let's talk about your pension." },
  people: [],
  enemies: [slot(FLATFOOT), slot(FLATFOOT), slot(PRECINCT_DICK)],
  waves: [wave([slot(BENNY_LUSK)], 2, undefined, { waits: { x: 0.88, lift: 0.08 } }), wave([cast(FLATFOOT, "the squad car"), slot(PRECINCT_DICK)], LAST_WAVE_TURN.elite)],
  scene: { name: "The Bell", pattern: null },
  // Together, then together: the envelope and the men behind it are one look at one table; then the man and the way out.
  beats: [
    together(
      step("the_envelope", "The envelope", [symbols(3, "lips", "key")], { at: 0.24, pose: "key", onFill: [call] }),
      step("count_the_men", "Count the men", [symbols(3, "lens", "key")], { at: 0.2, pose: "look" }),
    ),
    {
      steps: [
        step("defeat_benny_lusk", "Defeat Benny Lusk", [defeat(BENNY_LUSK)], { at: 0.36, pose: "boot" }),
        step("out_of_the_bell", "Out of the Bell", [symbols(4, "boot", "key")], { at: 0.1, pose: "force", faces: "left", subject: { thing: "the kitchen door", at: 0.03 } }),
      ],
      line: { who: { by: "enemy", enemy: BENNY_LUSK }, says: "Three kids, Augie. You got a flask." },
    },
  ],
  optional: null, rival: null, onClose: [eliteTake], followUps: [],
};

export const act2VariantCases: readonly CaseDef[] = [mollyB, steward, rosaHearsThings, hillAccount, glassPlates, sectionFour, deaconsFurnace, pourNight, bennysEnvelope];
