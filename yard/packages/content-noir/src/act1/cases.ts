// Act 1's twelve variant cases (story part 2 section 8, A1-1 to A1-11): the
// wine cellar (wine-cellar.ts), both routes of the split lead A1-2, the chain
// (A1-3 to A1-5), Ninth Street, Tar Street, Sorkin, and the three elites.
// Ninth Street, Tar Street, Big Sal's office and the Ashworth study are part 1
// section 6.5's samples.
//
// Enemy lineups and waves are tuned so the first three turns sit in part 1
// section 3.3's Act 1 band (lint 8): where the story's lineup attacks all at
// once, later waves bring the same enemies in one at a time (they were the
// Scene's arrivals until encounter v2, 2026-12-04; a wave keeps the turn the
// Scene brought it on). Each case notes how it differs from the story.

import type { CaseDef, EnemyId, EnemySlot, Growth, Mark, Op, Place } from "@yard/core";
import { caseId, leadId, stepKey, trial, wayId } from "@yard/core";
import { BRAKEMAN, DOC, HOUSEKEEPER, LOTTIE, SORKIN_PERSON } from "./people.ts";
import { LAST_WAVE_TURN, action, call, cycle, damage, defeat, defeatOrLay, fleeAll, fleeCast, later, player, rewrite, rewritten, says, setFlag, inOrder, step, together, summon, symbols, wave } from "../dsl.ts";
import { CUFFLINK, JOE_NAMED, LETTER_BURNED, LETTER_FOUND, MARK_COPIED, RAGMAN_PAYING, RAGMAN_WARNED, SAL_PAGE, SORKIN_TICKETS, WORD_OUT } from "./flags.ts";
import { BUTLER, GOON, JUNGLE_BUZZARD, MACK, MUGGER, PICKPOCKET, RAGPICKER, RUNNER, SEWER_RAT, YARD_BULL } from "./enemies.ts";
import { BIG_SAL, PEACOAT, PROFESSOR } from "./elites.ts";
import { GROWS } from "./fights/fight.ts";

/** Act 1's enemy ids by story name, for the cases here and in street.ts. */
export const E = {
  sewerRat: SEWER_RAT,
  pickpocket: PICKPOCKET,
  mugger: MUGGER,
  jungleBuzzard: JUNGLE_BUZZARD,
  yardBull: YARD_BULL,
  ragpicker: RAGPICKER,
  peacoat: PEACOAT,
  professor: PROFESSOR,
} as const;

export const WATER_TOWER = caseId("chalk_on_the_water_tower");
export const GRAY_HOMBURG = caseId("the_gray_homburg");
export const CLEAN_HANDS = caseId("a_clean_pair_of_hands");
export const SORKIN = caseId("sorkin_writes_everything_down");
export const TWELVE_DOLLARS = caseId("twelve_dollars_and_a_watch");
export const CABLE_STREET_SCHOOL = caseId("the_school_on_cable_street");

// The chain's follow-up leads, named here so a case can list them without
// leads.ts and this file importing each other.
export const A1_4 = leadId("a1_4_gray_homburg");
export const A1_5 = leadId("a1_5_clean_pair_of_hands");

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });

export const NINTH_STREET = caseId("ninth_street_shakedown");
export const TAR_STREET = caseId("smoke_over_tar_street");
export const BIG_SAL_OFFICE = caseId("big_sals_back_office");
export const ASHWORTH_STUDY = caseId("ashworth_study");
export const ANCHOR = caseId("closing_time_at_the_anchor");

/**
 * Encounter v2 6.6, staged by hand (batch B2, 2026-12-04): the newsstand on
 * Ninth on a Friday. No step names the vendor, so he is not drawn. Two hoods, a
 * Mugger and a Pickpocket, lean on the stand; their collector waits across the
 * street by the telephone pole, a waiting figure (rule 184), and comes over with
 * his muscle as the last wave on turn 4 or 5 or the moment the hoods are down: a
 * Mack shown as their collector, whose razor bleeds you, and a Mugger. Encounter
 * v2 named a Goon and a Pickpocket; a Goon beside a Pickpocket reaches 13 after
 * a Grab, over lint 8's 12 for a wave alone. What they took asks lens or boot,
 * not encounter v2's lens or lips, so the lead's hint stays boot (rule 113: the
 * case is the combat lead). The way through by fighting is all four.
 */
const ninthStreetPlate: Place = { plate: "bg/case/ninth_street_shakedown", mirror: false, ways: [] };

/** By the telephone pole at the right, a step back so the pair stands side by side inside the picture (at 0.93 the second was cut by its edge). */
const BY_THE_POLE: Mark = { x: 0.9, lift: 0.08 };

export const ninthStreet: CaseDef = {
  id: NINTH_STREET, name: "Ninth Street Shakedown", act: 1, tier: "normal", street: false,
  place: ninthStreetPlate, opening: null, people: [],
  // Rule 185 (tune-attrition, 2026-12-05): from day 5 a corner boy leans on the stand with them and another comes with
  // the collector; from day 9 the collector's runner crosses over on turn 2, shown a turn ahead.
  enemies: [slot(MUGGER), slot(PICKPOCKET), later(WORD_OUT, GOON)],
  waves: [
    wave([later(RAGMAN_PAYING, PICKPOCKET)], 2),
    wave([{ enemy: MACK, cast: { cast: "fixed", name: "the collector" }, ownStep: null }, slot(MUGGER), later(WORD_OUT, GOON)], LAST_WAVE_TURN.normal, undefined, { waits: BY_THE_POLE }),
  ],
  scene: { name: "Ninth Street", pattern: null },
  // The owner, 2026-12-04 (BRIEF 5.4): "For each case you have to decide also whether the actions need to be done
  // concurrently or they can be done in parallel." In order: find what they took off the vendor before you run them
  // off, or the money leaves with them.
  beats: inOrder(
    // In the room: the hoods lean on the stand, and Augie spots the vendor's Friday money on one of them: he stands and
    // watches them (screen A4, 2026-12-05: `look`, art top-up 3; the crouch searched the pavement).
    step("what_they_took", "What they took", [symbols(2, "boot", "lens")], { at: 0.24, pose: "look", subject: { thing: "the stall", at: 0.36 } }),
    // In the room: Augie runs them off the corner, by talk or by boot, while their collector watches from the pole.
    // tune-attrition (2026-12-05): 5 (was 4): the expert closed it in two turns in 20% of its fights.
    step("run_them_off", "Run them off", [symbols(5, "boot", "lips")], { at: 0.34, pose: "boot" }),
  ),
  optional: null, rival: null, onClose: [], followUps: [],
};

/**
 * Encounter v2 6.3, staged by hand (2026-12-04): the third-floor hall of 112 Tar Street, stairs at the left, fire
 * across the wall, the broken window over the fire escape and Lottie's door at the right. No enemies, so no waves
 * (lint 19), and cards that target an enemy cannot be played (rule 71). The owner, 2026-12-02 (BRIEF 1.4):
 * "Sometimes there are no enemies and a clock instead: a burning building that deals damage until the symbols are
 * done." The owner, 2026-12-04 (BRIEF 5.4): "I don't want a timer." So the fire burns every enemy turn and its number
 * changes only when something happens in the picture: more from the moment the door is open, since the open
 * door draws the fire (rule 139). What grows is the smoke, on his draw, and the same door lets it out.
 */
// A hand without Block pays; no person in it, so the calendar (rule 185) does not size it.
const SMOKE = 4;
const FLAMES = 8;
const fire = action("fire", "Smoke", [damage(SMOKE, { target: player })], "flame");
const fireThroughTheDoor = action("fire_through_the_door", "Flames", [damage(FLAMES, { target: player })], "flame");

export const tarStreet: CaseDef = {
  id: TAR_STREET, name: "Smoke Over Tar Street", act: 1, tier: "normal", street: false,
  place: { plate: "bg/case/smoke_over_tar_street", mirror: false, ways: [] },
  // Whoever else is in the hall, the house is what he fights: nobody's fall gets Lottie out.
  shut: true,
  mech: says(`Each turn the smoke takes 1 more card from your draw, and from turn 2 it hits for ${SMOKE}. Open her door and that stops, but the fire hits for ${FLAMES}.`, "1 more card gone each turn", { pic: "smoke", n: "−1" }, { rule: { id: "the_smoke", opens: stepKey("the_jammed_door") } }),
  // From behind the door: who is left in there if he goes.
  opening: null,
  people: [],
  enemies: [],
  waves: [],
  // The fire burns through the ceiling at the left, over the stairs.
  // The fire at the burnt wall under the burning ceiling, below the case band's strip, so its chip stands on it
  // (screen M3: at lift 0.58 the spot was behind the band and the chip hung from it by its tail).
  scene: { name: "The Fire", pattern: cycle([], [fire], [{ when: { swap: "stepFilled", step: stepKey("the_jammed_door") }, from: fire, to: fireThroughTheDoor }]), at: { x: 0.3, lift: 0.5 } },
  // In order: he must find her before the door, and get the door open before the window. With no enemies he uses the
  // whole hall.
  beats: [
    together(step("find_her", "Find her", [symbols(2, "lens", "lips")], { at: 0.12, pose: "lens", subject: { thing: "the foot of the stairs", at: 0.18 } })),
    // His shoulder to the door, a boot step on an object (the maintainer's ruling 4). 2, so that on the thin hand the smoke
    // leaves him it can still go in one turn; from then on he draws all he ever did, and the flames come for him.
    together(step("the_jammed_door", "The jammed door", [symbols(2, "boot", "key")], { at: 0.8, pose: "force", subject: { thing: "Lottie's door", at: 0.9 } })),
    // Lottie in the doorway, coughing; Augie under the window calls her to it and out (screen look 3, defect 7,
    // 2026-12-05: his force pose at 0.7 shoved at Lottie, not at the window high over his head).
    // tune-attrition (2026-12-05): 3 (was 2), so the fire burns a turn longer.
    { steps: [step("out_the_window", "Out the window", [symbols(3, "boot", "key")], { at: 0.62, pose: "lips", subject: { person: LOTTIE } })], people: [{ who: LOTTIE, at: 0.86 }] },
  ],
  optional: null, rival: null, onClose: [], followUps: [],
};

/** The office behind the storefront: the desk across the middle, with Sal behind it and the ledger on it. */
const salsOffice: Place = { plate: "bg/case/big_sals_back_office", mirror: false, ways: [] };
const goon = slot(GOON);

/**
 * The elite's take (rules 43, 96). teeth (2026-12-06, BRIEF 5.11, the owner: "If you're powerful you end up taking more
 * risks and by taking those risks you sort of increase your expected power"; act1-tuned and the breakers found an elite
 * was death rather than a bet a ready deck takes): an elite holds something worth taking (Big Sal's cash box, the
 * Professor's stash of lifts, the Peacoat's watch money), so closing its case pays a second card choice, of three rares,
 * after its relic and its own card. A run finds its deck's power by betting on an elite, and Hard's forced elite gives
 * every run one such offer. The elite's fight is unchanged. Measured in notes/teeth.notes.md. Every elite case of every act
 * gives it (the maintainer's ruling, 2026-12-07, teeth-check: rule 100 promises the take for every elite case). It
 * offers a power first (extra loose, the one tuning since 2026-12-08; the maintainer's ruling, 2026-12-07, teeth-check:
 * with the powers uncommon, a take of three rares never offered one).
 */
export const eliteTake: Op = { op: "reward", grant: { grant: "card", tier: "power" } };

/**
 * Encounter v2 6.4, staged by hand (2026-12-04), with the maintainer's ruling 3 (36 HP, the first step 2 symbols,
 * Shakedown 8). The door is the opening: Augie stands inside, two Goons at the right, and Sal waits behind his desk
 * (the maintainer's ruling 2), a waiting figure until his wave comes in (rule 184). Talking terms across the desk
 * while his boys lean on you is the talk that happens in a fight; when it fills Sal stands (the call, rule 176), or
 * the moment both Goons are down (rule 180). Then the camera turns round (the reverse shot) so the desk and its
 * ledger are on Augie's side, and Sal and the ledger are done together. His collectors, a Goon and a Mugger, are the
 * last wave on turn 5 or 6, and they come back each time the room is cleared until the ledger is read (rule 182): an
 * elite is never passed.
 */
/**
 * A hard case taken early catches its man before he is ready, and each day it is left he gets readier: the board says
 * how ready today and tomorrow (core `LeadView.ready`).
 */
export const GETS_READY: Growth = { days: [3, 9], healthBps: [3000, 10000] };

export const bigSalOffice: CaseDef = {
  id: BIG_SAL_OFFICE, name: "Big Sal's Back Office", act: 1, tier: "elite", street: false,
  grows: GETS_READY,
  mech: says("Sal counts his money on a turn you don't hit him: 10 Block and 4 Grit.", "Hit Sal, or he counts his money", { pic: "grit", n: "+4" }),
  place: salsOffice,
  opening: null,
  people: [],
  // tune-fights (2026-12-06): one boy at the door, not two (with Call the Boys up to 1, elites.ts), and Sal gets up from
  // behind his desk on turn 2 if the talk or his boy's fall has not brought him sooner: two Goons and a Sal who kept two
  // in the room cost the expert 41 HP and a quarter of its runs at full health (18.1 HP and 1% now).
  enemies: [goon],
  waves: [
    wave([slot(BIG_SAL)], 2, undefined, { waits: { x: 0.5, lift: 0.1 } }),
    // His collector comes too once the Ragman is paying for it, on day 9.
    wave([goon, later(RAGMAN_PAYING, MUGGER)], LAST_WAVE_TURN.elite),
  ],
  scene: { name: "Sal's Office", pattern: null },
  beats: [
    // The maintainer's ruling 12, 2026-12-04: "Talk terms, or put Sal down." A talk with Sal fills only while Sal is
    // there, so the step also fills when he is defeated, and its call then brings his collectors.
    together(step("talk_terms", "Talk terms", [defeat(BIG_SAL), symbols(2, "lips", "key")], { at: 0.24, pose: "lips", onFill: [call], names: BIG_SAL })),
    // The owner, 2026-12-02 (BRIEF 1.4): "Elite encounters: defeat the elite and also resolve the symbols." Together:
    // the ledger is read while Sal still swings, or Sal put down first.
    {
      steps: [
        // Read out, it sends his boys home, and he calls no more of them (elites.ts).
        step("the_ledger", "The ledger", [symbols(4, "lens", "book")], { at: 0.33, pose: "book", subject: { thing: "the ledger on the desk", at: 0.41 }, onFill: [fleeAll(GOON), fleeAll(MUGGER)] }),
        // 0.38: clear of the five the office can hold by Augie's width (lint 20).
        step("defeat_big_sal", "Defeat Big Sal", [defeat(BIG_SAL)], { at: 0.38, pose: "boot" }),
      ],
      place: { ...salsOffice, mirror: true },
    },
  ],
  // Story v2 C1 (Her Mark 4d): Ida's page, torn out of the ledger as the close shows it, is an exhibit at the Ball.
  optional: null, rival: null, onClose: [eliteTake, setFlag(SAL_PAGE)], followUps: [],
};

/** The Alderman's study: a curtained window at the left, the fireplace at the centre, the bookcase at the right. */
const study: Place = { plate: "bg/case/ashworth_study", mirror: false, ways: [] };

/**
 * Encounter v2 6.6, staged by hand (batch B2, 2026-12-04): the house route of
 * A1-2. Getting past the housekeeper happened in the kitchen passage, so her
 * warning is the opening line, a voice. The Butler feeds the Alderman's papers
 * to the fire (a rival: his Feeds the Fire fills the meter, lint 18), and on his
 * second action he turns the lamps down, so Search the study asks for lens
 * alone, feeding the fire as he does (enemies.ts; it was the room's own act on
 * turn 2, a turn count with no one doing it). Stop him and you save the light
 * and the letter; race him and the meter of 4 fills on enemy turn 4. A footman (a Goon) stands with him. The Alderman's driver (a Mugger) is
 * the last wave on turn 4 or 5, harder than the gardener; encounter v2's Goon
 * would match the first wave, not exceed it. The plate has no writing desk, so
 * the letter is in the bookcase's locked cabinet, reached by the reverse shot.
 * The way through by fighting kills the Butler, which also saves the letter.
 */
export const ashworthStudy: CaseDef = {
  id: ASHWORTH_STUDY, name: "The Ashworth Study", act: 1, tier: "normal", street: false,
  place: study,
  opening: null,
  people: [],
  // The footman stands with the butler, and what Augie finds brings the Alderman's driver.
  grows: GROWS,
  mech: says("The butler won't fight you. Every second turn he rings for a Goon, unless you spend a key on him.", "A key for the bell, or a Goon", { pic: "bell" }),
  enemies: [slot(BUTLER), { enemy: GOON, cast: { cast: "fixed", name: "the gardener" }, ownStep: null }],
  waves: [wave([{ enemy: MUGGER, cast: { cast: "fixed", name: "the Ashworths' driver" }, ownStep: null }], null)],
  scene: { name: "The Study", pattern: null },
  // The owner, 2026-12-04 (BRIEF 5.4): "For each case you have to decide also whether the actions need to be done
  // concurrently or they can be done in parallel." In order: the search finds where the letter is kept, and then the
  // lock on it.
  beats: [
    // In the room: the Butler feeds papers to the fire while Augie goes through the study, the gardener on him.
    together(step("search_the_study", "Search the study", [symbols(5, "lens", "key")], { at: 0.26, pose: "lens", subject: { thing: "the hearth", at: 0.37 }, onFill: [call] })),
    // In the room: the camera turns round to the bookcase, and Augie picks the cabinet's lock under it.
    { steps: [step("the_locked_cabinet", "The locked cabinet", [symbols(3, "key")], { at: 0.14, pose: "key", subject: { thing: "the cabinet", at: 0.19 } })], place: { ...study, mirror: true } },
  ],
  // 2026-12-06, BRIEF 5.14 (the owner: "the fact that they have no impact AND that you say they have no impact is truly,
  // worst of all possible worlds ... I'd like it if you had a small benefit from all of them"): every optional step pays
  // something small now, its story flag kept beside it.
  optional: { key: stepKey("pocket_the_cufflink"), name: "Pocket the cufflink", goal: symbols(1, "key"), reward: [{ op: "reward", grant: { grant: "gold", amount: 10 } }, setFlag(CUFFLINK)] },
  rival: {
    name: "The butler burns the letter",
    meter: 2,
    advancedBy: [BUTLER],
    // With the letter in the fire, what it said is pieced together from the Alderman's other papers in the cabinet.
    result: [rewrite("the_locked_cabinet", rewritten("The locked cabinet", [symbols(4, "book")])), setFlag(LETTER_BURNED)],
  },
  onClose: [{ op: "if", cond: { cond: "flag", flag: LETTER_BURNED, set: false }, then: [setFlag(LETTER_FOUND)], else: [] }],
  followUps: [],
};

/** The docks route of A1-2: Fritz Haller is the one Goon shown under his name (rules 35, 146). */
const HALLER = "Fritz Haller";

/**
 * Encounter v2 6.6, staged by hand (batch B2, 2026-12-04): the docks route of
 * A1-2, the owner's "go to the docks and beat it out of him" (BRIEF 1.4). The
 * bar, its counter along the left and the wheel and anchor on the wall. Haller
 * drinks alone at the end of the bar and opens it with his line. His two friends
 * come back at closing time as the last wave on turn 4 or 5: two stevedores
 * (Muggers), the Anchor's regulars of Two Drunks Swinging. Encounter v2 named two
 * Goons, whose punches after a Grab show 14, over lint 8's 12 for a wave alone.
 * The old Defeat Haller step goes (lint 15); the pass is the owner's "beat it out
 * of him", and Corner Haller also fills when Haller is put down (lint 21,
 * ruling 12), which clears the room and brings his friends at once, so whoever
 * is asked who wants the letter is someone standing there. Passing by fighting
 * sets letter_found as cracking does: Haller had already lifted it.
 */
export const anchor: CaseDef = {
  id: ANCHOR, name: "Closing Time at the Anchor", act: 1, tier: "normal", street: false,
  place: { plate: "bg/case/closing_time_at_the_anchor", mirror: false, ways: [] },
  opening: null,
  people: [],
  // tune-attrition (2026-12-05): Haller drinks "with two friends until they close the place around him" (the lead), so
  // one sits with him from the start and, from day 5 (rule 185), the other; from day 9 the barman comes over the bar on
  // turn 2. At closing the dockers come in. Haller alone closed in one turn in 11% of the expert's fights.
  // Haller is a Mugger (he was a Goon): 32 HP, so the Defeat way is a fight and not a turn's work.
  enemies: [{ enemy: MUGGER, cast: { cast: "fixed", name: HALLER }, ownStep: null }, slot(PICKPOCKET), later(WORD_OUT, PICKPOCKET)],
  waves: [
    wave([later(RAGMAN_PAYING, MUGGER)], 2),
    wave([slot(MUGGER), slot(PICKPOCKET), later(WORD_OUT, PICKPOCKET)], LAST_WAVE_TURN.normal),
  ],
  scene: { name: "The Anchor", pattern: null },
  // The owner, 2026-12-04 (BRIEF 5.4): "For each case you have to decide also whether the actions need to be done
  // concurrently or they can be done in parallel." In order: he is cornered before anyone says who wants the letter.
  beats: inOrder(
    // In the room: Augie backs Haller into the end of the bar, by talk or by fist, or puts him down.
    // tune-attrition (2026-12-05): his friends stand with him, so Augie works it at 0.34 (was 0.46), clear of a row of four (lint 20).
    step("corner_haller", "Corner Haller", [defeat({ cast: HALLER }), symbols(3, "boot", "lips")], { at: 0.34, pose: "boot", names: { cast: HALLER } }),
    // In the room: Haller, or the friends back at closing time, are made to say who wants the Alderman's letter.
    // 4, not encounter v2's 3: with 3, Haller put down on turn 1 and his friends asked in the same spend closed the case in
    // one turn in 21% of the expert's fights, before his friends had acted (measured, game2-b2 notes).
    // tune-attrition (2026-12-05): 5 (was 4), so the case is not cracked in two turns.
    step("who_wants_the_letter", "Get the letter", [symbols(5, "boot", "lips")], { at: 0.32, pose: "lips" }),
  ),
  optional: null, rival: null,
  onClose: [setFlag(LETTER_FOUND)],
  followUps: [],
};

/** The Kessler yards at night: the water tower with the chalk mark on a leg at the left, the yard office and the fence at the right. */
const YARD_OFFICE = wayId("yard_office");
const yards: Place = { plate: "bg/case/chalk_on_the_water_tower", mirror: false, ways: [{ id: YARD_OFFICE, at: { x: 0.8, lift: 0.4, comes: { how: "door", by: { x: 0.85, lift: 0.11 } } } }] };
/** The bull on the yard gate, whom the fence step names (rules 35, 37, 146). */
const GATE_BULL = "the gate bull";

/** What the brakeman's drink costs you, and how many of the yard's men his songs can have standing there. */
const A_DRINK = 6, YARD_MEN = 3;

/**
 * A1-3, chain 1 of 3. Encounter v2 6.6, staged by hand (batch B2, 2026-12-04),
 * on its own plate. The brakeman's talk happened at the bar, so his line is the
 * opening voice, and he stands here with his bottle: a drink a turn buys what he
 * remembers of the mark, and each time he sings, and one more of the yard's men
 * comes running. The gate bull lanterns up at the stranger by the tower, and a
 * Ragpicker goes through the boots the vanished men left. The fence is through
 * the gate bull or over it, the maintainer's ruling 5 ("The Water Tower asks for
 * kills"): Defeat the gate bull, or 3 of boot or key. The mark read, the yard
 * boss comes out of the office: whoever has not kept a boot or a key for the
 * fence meets him with everybody the songs have brought.
 */
export const waterTower: CaseDef = {
  id: WATER_TOWER, name: "Chalk on the Water Tower", act: 1, tier: "normal", street: false,
  place: yards,
  opening: null,
  // The brakeman with his bottle at the left, so his line comes from someone in the picture (VOICE.md rule 1; the words
  // build's screen look, 2026-12-09: he talked with no figure on stage).
  people: [{ who: BRAKEMAN, at: 0.05 }],
  // Nobody watches the clock here: the mark read, the yard boss comes out of the office.
  grows: GROWS,
  mech: says(`Buy the brakeman a drink for $${A_DRINK}: it fills 1 of “The chalk mark” and brings one more man to the fight.`, "Each drink brings a man", { pic: "arrive", n: "+1" }, {
    gold: { price: A_DRINK, steps: [stepKey("the_mark_by_matchlight")], onceATurn: true }, rule: { id: "he_sings", brings: GOON, upTo: YARD_MEN },
  }),
  enemies: [{ enemy: YARD_BULL, cast: { cast: "fixed", name: GATE_BULL }, ownStep: null }, slot(RAGPICKER), { enemy: GOON, cast: { cast: "fixed", name: "the yard man" }, ownStep: null }],
  waves: [wave([{ enemy: MUGGER, cast: { cast: "fixed", name: "the yard boss" }, ownStep: null }], null, undefined, { via: YARD_OFFICE })],
  scene: { name: "The Water Tower", pattern: null },
  // The owner, 2026-12-04 (BRIEF 5.4): "For each case you have to decide also whether the actions need to be done
  // concurrently or they can be done in parallel." In order: the mark is what he came to read, and the fence is the
  // way out once he has it.
  beats: [
    // In the room: Augie strikes a match at the tower leg and reads the chalk while the gate bull comes at him. The chalk
    // is at eye height on the left leg, so he stands and reads it, turned to it (screen A4, 2026-12-05: `look`, painted
    // facing left by art top-up 3; the crouch read the ground under it).
    // 5: more than a turn's reading, so that what the brakeman remembers is worth his drink and his song.
    together(step("the_mark_by_matchlight", "The chalk mark", [symbols(5, "lens", "book")], { at: 0.36, pose: "look", faces: "left", subject: { thing: "the chalk mark", at: { x: 0.29, lift: 0.4 } }, onFill: [call] })),
    // In the room: the camera turns round to the fence, and Augie goes over it, or through the gate bull.
    // The reverse shot puts the fence at his left: over it he faces left; through the gate bull is his Defeat way.
    { steps: [step("over_the_fence", "Over the fence", [defeat({ cast: GATE_BULL }), symbols(3, "boot", "key")], { at: 0.3, pose: "force", faces: "left", subject: { thing: "the fence", at: 0.15 } })], place: { ...yards, mirror: true, ways: [] } },
  ],
  // 2026-12-06, BRIEF 5.14 (the owner: "the fact that they have no impact AND that you say they have no impact is truly,
  // worst of all possible worlds ... I'd like it if you had a small benefit from all of them"): every optional step pays
  // something small now, its story flag kept beside it.
  optional: { key: stepKey("copy_it_into_the_notebook"), name: "Copy it into the notebook", goal: symbols(1, "book"), reward: [{ op: "heal", amount: 3 }, setFlag(MARK_COPIED)] },
  rival: null, onClose: [], followUps: [A1_4],
};

/** The Narrows' pier wall with the warehouse door in it, mirrored so the door is on Augie's side. */
const pierWall: Place = { plate: "bg/district/narrows", mirror: true, ways: [] };
/** Inside: the crates, and the open crate of hand mirrors on the stack, mirrored so it is on Augie's side and the padlocked door at the right. */
const WAREHOUSE_DOOR = wayId("warehouse_door");
const warehouse: Place = { plate: "bg/case/the_gray_homburg", mirror: true, ways: [{ id: WAREHOUSE_DOOR, at: 0.87 }] };

/**
 * A1-4, chain 2 of 3. Encounter v2 6.6, staged by hand (batch B2, 2026-12-04).
 * Beat 1 is outside, at the warehouse door in the pier wall, rats coming out
 * from under the pier; when the padlock gives, the picture changes to the
 * warehouse and the rats are inside with him. The Scene's rats come one a turn,
 * up to 4, the case's own pressure, a swarm that grows. The Packard's driver, a
 * big man (a Mugger), comes back for the crates as the last wave on turn 4 or 5,
 * in by the door. The crates ask 3 (story 2): the case was 6 symbols that closed in one
 * turn 18% of the time (core2-check). The bill of lading asks book alone, not
 * book or lips: nobody in the warehouse can be talked to, and the lead's hint
 * stays book (rule 113). The way through by fighting is every rat standing and
 * the driver at once.
 */
export const grayHomburg: CaseDef = {
  id: GRAY_HOMBURG, name: "The Packard on Pier Nine", act: 1, tier: "normal", street: false,
  place: pierWall, opening: null, people: [],
  // Two rats and the Packard's lookout under the pier; the padlock off, its driver comes back, and the crates open, a dock
  // walloper with him.
  grows: GROWS,
  mech: says("The tide's coming in. End a turn without filling any of “The crates” and it takes 1 back.", "The tide takes 1 off the crates", { pic: "water", n: "−1" }, { rule: { id: "the_tide", step: stepKey("the_crates") } }),
  enemies: [slot(E.sewerRat), slot(E.sewerRat), { enemy: GOON, cast: { cast: "fixed", name: "the lookout" }, ownStep: null }],
  waves: [
    wave([{ enemy: MUGGER, cast: { cast: "fixed", name: "the Packard's driver" }, ownStep: null }], null, undefined, { via: WAREHOUSE_DOOR }),
    wave([slot(GOON)], null, undefined, { via: WAREHOUSE_DOOR }),
  ],
  scene: { name: "Under the Pier", pattern: null },
  // The owner, 2026-12-04 (BRIEF 5.4): "For each case you have to decide also whether the actions need to be done
  // concurrently or they can be done in parallel." In order: the door before the room behind it, and the bill of
  // lading is in the crate with the mirrors.
  beats: [
    // In the room: rats boil out from under the pier while Augie works the new padlock on the old door.
    together(step("the_new_padlock", "The new padlock", [symbols(2, "key")], { at: 0.36, pose: "key", subject: { thing: "the shed door", at: 0.41 }, onFill: [call] })),
    // In the room: inside the warehouse, Augie prises the crates open and finds silver plate and hand mirrors: the crates
    // are stacked at his left, under the crate of mirrors (screen A4, 2026-12-05: `lens.left`, art top-up 3).
    { steps: [step("the_crates", "The crates", [symbols(3, "lens", "book")], { at: 0.16, pose: "lens", faces: "left", subject: { thing: "the crates", at: 0.06 }, onFill: [call] })], place: warehouse },
    // In the room: in the crate with the mirrors he reads the bill of lading: "C.I.L., by hand".
    together(step("the_bill_of_lading", "The shipping papers", [symbols(2, "book")], { at: 0.24, pose: "book", faces: "left", subject: { thing: "the crate of mirrors", at: { x: 0.12, lift: 0.4 } } })),
  ],
  optional: null, rival: null, onClose: [], followUps: [A1_5],
};

/** The morgue, mirrored so the slab with the dead man's coat is on Augie's side and the coal hatch at the right. */
const COAL_HATCH = wayId("coal_hatch");
const morgue: Place = { plate: "bg/case/a_clean_pair_of_hands", mirror: true, ways: [{ id: COAL_HATCH, at: { x: 0.93, lift: 0.05 } }] };

/**
 * A1-5, chain 3 of 3. Encounter v2 6.6, staged by hand (batch B2, 2026-12-04).
 * The coal door happened on the way in, so Doc's line opens it, a voice with
 * his bust. A Ragpicker is at the coat; a second comes in by the coal hatch on
 * turn 2, so their hooks alternate (5, 5, 5), and the last wave is two more
 * back for the coat on turn 4 or 5, whose hooks land together for 10 and whose
 * Rags put two Bruises in your discard. The lead's hint becomes lens by rule
 * 113 with the coal door gone from the track. Closing it names the dead man;
 * the way through by fighting is all four pickers.
 */
export const cleanHands: CaseDef = {
  id: CLEAN_HANDS, name: "No Name on the Tag", act: 1, tier: "normal", street: false,
  place: morgue,
  opening: null,
  people: [],
  // Two pickers at the coat, and the lining open, one more down the coal hatch.
  grows: GROWS,
  mech: says("Their sacks hold the dead man's things: each Ragpicker you put down fills 1 of the open step.", "A Ragpicker down fills 1", { pic: "his_sack", n: "+1" }, { rule: { id: "the_sacks", who: RAGPICKER } }),
  enemies: [slot(E.ragpicker), slot(E.ragpicker)],
  waves: [wave([slot(E.ragpicker)], null, undefined, { via: COAL_HATCH })],
  scene: { name: "The Morgue", pattern: null },
  // The owner, 2026-12-04 (BRIEF 5.4): "For each case you have to decide also whether the actions need to be done
  // concurrently or they can be done in parallel." In order: what is sewn into the lining is what tells him who the
  // man was.
  beats: inOrder(
    // In the room: Augie slits the dead man's coat lining at the slab while a picker hooks at him for it.
    step("the_coat_lining", "The coat lining", [symbols(2, "lens")], { at: 0.3, pose: "lens", subject: { thing: "the folded cloth on the slab", at: { x: 0.34, lift: 0.15 } }, onFill: [call] }),
    // In the room: under the drawers, Augie puts the lining's scrap, the chalked palms and the clean nails to a name.
    step("who_he_was", "Who he was", [symbols(5, "lips", "book")], { at: 0.2, pose: "book" }),
  ),
  optional: null, rival: null,
  // The name is what the case is for. Fists fill three of it, and the last of the pickers down leaves nobody to ask.
  onClose: [{ op: "if", cond: { cond: "passed" }, then: [], else: [setFlag(JOE_NAMED)] }],
  followUps: [],
  pays: [
    { when: [{ cond: "passed" }], says: "Nobody knows who he was", gold: { min: 3, max: 7 }, card: false },
    { when: [], says: "He has his name back", gold: { min: 14, max: 22 }, card: true },
  ],
};

/** The pawnshop's back room, mirrored so the brass-labelled ticket drawers are on Augie's side and Sorkin's desk at the right. */
const backRoom: Place = { plate: "bg/case/sorkin_writes_everything_down", mirror: true, ways: [] };

/**
 * A1-8. Encounter v2 6.6, staged by hand (batch B2, 2026-12-04). Sorkin stands
 * behind his desk, out of the fight (rule 184), and his denial is the opening
 * line. A Ragpicker and the Ragman's runner are in the back room; the runner
 * slips for the door (Advance 1, meter 3, result ragman_warned), a person you
 * can stop, and a Pickpocket comes in the back on turn 2 (incoming 5, 4, 5).
 * Two Ragpickers come back from their rounds as the last wave on turn 4 or 5,
 * hooks together for 10. A reader who closes by turn 3 still beats the runner.
 * Passing by fighting sets sorkin_tickets as cracking does and stops the runner
 * on the way, but a brawl in the back room is heard uptown, and the Ragman is
 * warned all the same (the maintainer's ruling 18, 2026-12-04, his own choice,
 * marked for the owner: "a consequence of the loud way, not a reward for it";
 * the owner, BRIEF 5.4: "If you beat them you don't get anything extra"). Before
 * it, only losing the runner race warned him, and the Roofs were met in 0 to
 * 1.5% of runs.
 */
export const sorkin: CaseDef = {
  id: SORKIN, name: "Sorkin Writes Everything Down", act: 1, tier: "normal", street: false,
  place: backRoom,
  opening: null,
  // The owner, 2026-12-04 (BRIEF 5.4): "If someone's mentioned in the background ... they should have slight
  // animation ... while still being clear that they're not interactable with."
  // At his desk's end beside the drawers, left of the fight's row: at 0.54 the Ragpicker stood in front of him.
  people: [{ who: SORKIN_PERSON, at: 0.47 }],
  // Rule 185 (tune-attrition, 2026-12-05): from day 5 a picker's muscle is in the back room and another comes with the
  // last pickers; from day 9 the Ragman's collector comes in with the Pickpocket on turn 2.
  enemies: [slot(E.ragpicker), slot(RUNNER), later(WORD_OUT, GOON)],
  waves: [
    wave([slot(E.pickpocket), later(RAGMAN_PAYING, MUGGER)], 2),
    wave([slot(E.ragpicker), slot(E.ragpicker), later(WORD_OUT, GOON)], LAST_WAVE_TURN.normal),
  ],
  scene: { name: "The Back Room", pattern: null },
  // The owner, 2026-12-04 (BRIEF 5.4): "For each case you have to decide also whether the actions need to be done
  // concurrently or they can be done in parallel." In order: the silver buyer's name is in the tickets.
  beats: inOrder(
    // In the room: Augie pulls drawer after drawer of tickets while the runner edges for the door.
    step("twenty_eight_years_of_tickets", "Sorkin's tickets", [symbols(3, "book")], { at: 0.3, pose: "book", subject: { thing: "the ticket drawers", at: 0.42 } }),
    // In the room: Augie finds who buys the Ragman's silver: "A charity. Melts it down for soup kitchens." He reads it
    // off a ticket from the drawers over the counter (screen A4, 2026-12-05: `book`; the crouch searched the floor).
    step("the_silver_buyer", "Who buys the silver", [symbols(3, "lens", "book")], { at: 0.36, pose: "book", subject: { thing: "the ticket drawers", at: 0.44 } }),
  ),
  optional: null,
  rival: { name: "The runner reaches the Ragman", meter: 3, advancedBy: [RUNNER], result: [setFlag(RAGMAN_WARNED)] },
  // Ruling 18 (2026-12-04, the maintainer's choice, flagged for the owner): passed by fighting, the Ragman hears of it.
  onClose: [setFlag(SORKIN_TICKETS), { op: "if", cond: { cond: "passed" }, then: [setFlag(RAGMAN_WARNED)], else: [] }],
  followUps: [],
};

/** Under the Kessler Viaduct: the lamp at the left, shuttered arches, and the iron steps up to the viaduct at the right. */
const viaduct: Place = { plate: "bg/case/twelve_dollars_and_a_watch", mirror: false, ways: [] };
/** Where the Peacoat laughs on the viaduct steps until he comes down (rule 184). */
// At the top of the lower flight by the steel tower, right of the crowd's row: halfway up at 0.76 he stood behind the
// second dip, his tell over the dip's chip (screen M3).
const ON_THE_STEPS = { x: 0.9, lift: 0.15 };

/**
 * A1-10, the late elite. Encounter v2 6.6, staged by hand (batch B3,
 * 2026-12-04). Payday under the viaduct: two dips work the payday crowd, and
 * the Peacoat, who opened the Harrow Ledger's night clerk for twelve dollars and
 * a watch, laughs on the viaduct steps, a waiting figure (rule 184), and says the
 * opening line from there. He comes down on turn 2, told on turn 1, or at once if
 * the crowd is cleared (rule 180); called by the crowd step on turn 1 his Two
 * Swings would land beside both Jostles, over the elite band. The Peacoat is the
 * fight's question: he swings twice and then laughs it off, each laugh 2 Grit, so
 * his swings grow every other turn and his Block comes on the turns he does not
 * swing. His shipmates off the boat, two Goons, are the last wave on turn 5 or 6,
 * and they come back each time the room is cleared until who paid him is out
 * (rule 182): an elite is never passed.
 */
export const twelveDollars: CaseDef = {
  id: TWELVE_DOLLARS, name: "Twelve Dollars and a Watch", act: 1, tier: "elite", street: false,
  grows: GETS_READY,
  mech: says("Every hit of the Peacoat's that gets through your Block gives him 1 Grit.", "Blood gives him Grit", { pic: "draws_blood", n: "+1" }, { rule: { id: "draws_blood", who: PEACOAT, grit: 1 } }),
  place: viaduct,
  opening: null,
  people: [],
  // Before the Ragman pays for it, on day 9, he has one dip and one shipmate with him.
  enemies: [slot(E.pickpocket), later(RAGMAN_PAYING, E.pickpocket)],
  waves: [wave([slot(E.peacoat)], 2, undefined, { waits: ON_THE_STEPS }), wave([goon, later(RAGMAN_PAYING, GOON)], LAST_WAVE_TURN.elite)],
  scene: { name: "Under the Viaduct", pattern: null },
  beats: [
    // In the room: the payday crowd presses round the steps, two dips working it, and Augie shoves through toward the
    // Peacoat. In order: he has to be through the crowd before he can get at the man on the steps. He stands and reads
    // the crowd (screen A4, 2026-12-05: `look`, art top-up 3).
    together(step("through_the_payday_crowd", "Through the payday crowd", [symbols(3, "lens", "key")], { at: 0.24, pose: "look" })),
    // In the room: Augie and the Peacoat at the foot of the steps, the dips still working the crowd. Together, the
    // owner, 2026-12-02 (BRIEF 1.4): "Elite encounters: defeat the elite and also resolve the symbols." Who paid him is
    // beaten or talked out of him while he swings, or, once he is down, out of the shipmates who come back each time the
    // room is cleared (rule 182), so the question always has someone to be put to.
    {
      steps: [
        // tune-fights (2026-12-06): 4 (was 3), so the question is put while he swings: at 3 it filled on turn 2.7 and the
        // expert spent turns 3 to 7 on the Peacoat alone, putting nothing on the case in 40% of its turns (26% at 4). At 5
        // a deck of only book could not close it (lint 1). The case keeps section 3.3's 6 to 8 symbols.
        step("who_paid_him", "Ask who paid him", [symbols(4, "boot", "lips")], { at: 0.34, pose: "boot" }),
        // 0.38: clear of the five the viaduct can hold by Augie's width (lint 20).
        step("defeat_the_peacoat", "Defeat the Peacoat", [defeat(E.peacoat)], { at: 0.38, pose: "boot" }),
      ],
    },
  ],
  optional: null, rival: null, onClose: [eliteTake], followUps: [],
};

/** Stanley Kowalczyk, the Pickpocket the School on Cable Street's step names (rule 146's fixed cast). */
const STANLEY = "Stanley Kowalczyk";
/**
 * Cable Street in the Flats, mirrored: the brick front with the area steps down to the school's cellar door at the right,
 * behind the lookouts who keep it, so the Professor comes up behind his class and never crosses Augie (game2-check: at
 * 0.08 on the unmirrored plate he came in at the left edge and walked across him).
 */
const CELLAR_DOOR = wayId("cellar_door");
const cableStreet: Place = { plate: "bg/district/flats", mirror: true, ways: [{ id: CELLAR_DOOR, at: 0.9 }] };
/** The school: the barred window and the lamp at the left, the coat hung with bells over the bench, the blackboard at the right. */
const school: Place = { plate: "bg/case/the_school_on_cable_street", mirror: false, ways: [] };

/**
 * A1-11, the Hard-only elite. Encounter v2 6.6, staged by hand (batch B3,
 * 2026-12-04). Augie has trailed the pack from the fish market to Cable
 * Street; the trailing happened before the confrontation, so it is his opening
 * line, and the fight starts at the area steps (the owner, 2026-12-04: "it might
 * make sense to simply start the confrontation afterwards"). Three of the
 * Professor's pack keep watch, one of them Stanley Kowalczyk; the Professor
 * comes up the area steps on turn 2, told on turn 1, or at once if his lookouts
 * are down (rule 180), and he rotates his class (Class Is in Session brings a
 * Pickpocket while none stands: tune-summons, 2026-12-06, the owner's BRIEF
 * 5.13), so the last dip put down is a dip replaced.
 * Through the cellar door the picture changes to the school, and the boy and the
 * teacher are done together. The class letting in, two Pickpockets up to 3, are
 * the last wave on turn 5 or 6, back each time the room is cleared (rule 182).
 * Encounter v2's Trail the pack (2 of lens or lips) and The cellar door (2 of key)
 * are the opening and one step, Past the lookouts, 3 of lips or key, so the lead's
 * hint stays lips (rule 113); Talk Stanley out asks 3, not 2, so the case keeps
 * section 3.3's 6 to 8 symbols. Encounter v2 had the Professor wait below until the
 * door opened; three lookouts alone show 12, 0, 12, under the elite band's
 * average of 9, and with him up the steps on turn 2 they show 12, 8, 12.
 */
export const cableStreetSchool: CaseDef = {
  id: CABLE_STREET_SCHOOL, name: "The School on Cable Street", act: 1, tier: "elite", street: false,
  grows: GETS_READY,
  mech: trial("school") ? says("The Professor takes half of every hit while a boy is standing. Put one down and he gets up again, until you talk Stanley out.", "His boys first: he takes half", { pic: "behind_his_boys" }, { rule: { id: "behind_his_boys", who: PROFESSOR, boys: PICKPOCKET, talk: stepKey("talk_stanley_out") } }) : says("The Professor takes half of every hit while one of his boys is standing.", "His boys first: he takes half", { pic: "behind_his_boys" }, { rule: { id: "behind_his_boys", who: PROFESSOR, boys: PICKPOCKET } }),
  place: cableStreet,
  // BUILD-WORDS W2 (2026-12-09): Stanley says it at the cellar door, never Augie.
  opening: null,
  people: [],
  enemies: [{ ...slot(E.pickpocket), cast: { cast: "fixed", name: STANLEY } }, later(WORD_OUT, E.pickpocket), later(RAGMAN_PAYING, E.pickpocket)],
  waves: [wave([slot(E.professor)], 2, undefined, { via: CELLAR_DOOR }), wave([slot(E.pickpocket), later(RAGMAN_PAYING, E.pickpocket)], LAST_WAVE_TURN.elite, 3)],
  scene: { name: "The Cellar School", pattern: null },
  beats: [
    // In the room: the lookouts between Augie and the area steps go for him, and he talks his way past them or slips the
    // cellar door's lock. In order: the boy and the teacher are below, through that door.
    together(step("past_the_lookouts", "Past the lookouts", [symbols(3, "lips", "key")], { at: 0.2, pose: "lips" })),
    // In the room: the cellar school, the coat hung with bells over the bench, the Professor at his blackboard and the
    // boy among his class. Together, the owner, 2026-12-02 (BRIEF 1.4): "Elite encounters: defeat the elite and also
    // resolve the symbols." The maintainer's ruling 12, 2026-12-04: "A step that names a person fills only while that
    // person is there, or has a second way. Applies to Talk Stanley out." Talked out, the boy walks; put down, the talk is
    // over too.
    {
      steps: [
        step("talk_stanley_out", "Talk Stanley out", trial("school") ? [symbols(3, "lips")] : [defeat({ cast: STANLEY }), symbols(2, "lips")], { at: 0.3, pose: "lips", names: { cast: STANLEY }, onFill: trial("school") ? [fleeAll(E.pickpocket)] : [fleeCast(E.pickpocket, STANLEY)] }),
        step("defeat_the_professor", "Defeat the Professor", [defeatOrLay(E.professor)], { at: 0.36, pose: "boot" }),
      ],
      place: school,
    },
  ],
  optional: null, rival: null, onClose: [eliteTake], followUps: [],
};

/** Every Act 1 variant case but the wine cellar, in story order. */
export const act1VariantCases: readonly CaseDef[] = [anchor, ashworthStudy, waterTower, grayHomburg, cleanHands, ninthStreet, tarStreet, sorkin, bigSalOffice, twelveDollars, cableStreetSchool];
