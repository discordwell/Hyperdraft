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

import type { CaseDef, EnemyId, EnemySlot } from "@yard/core";
import { caseId, leadId, stepKey } from "@yard/core";
import { LAST_WAVE_TURN, action, always, cycle, damage, defeat, placeholderLastWave, player, rewrite, rewritten, setFlag, inOrder, step, together, summon, symbols, ownPlate, wave } from "../dsl.ts";
import { CUFFLINK, JOE_NAMED, LETTER_BURNED, LETTER_FOUND, MARK_COPIED, RAGMAN_WARNED, SORKIN_TICKETS } from "../flags.ts";
import { BUTLER, GOON, JUNGLE_BUZZARD, MUGGER, PICKPOCKET, RAGPICKER, RUNNER, SEWER_RAT, YARD_BULL } from "./enemies.ts";
import { BIG_SAL, PEACOAT, PROFESSOR } from "./elites.ts";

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
const quiet = action("quiet", "Quiet", []);

export const NINTH_STREET = caseId("ninth_street_shakedown");
export const TAR_STREET = caseId("smoke_over_tar_street");
export const BIG_SAL_OFFICE = caseId("big_sals_back_office");
export const ASHWORTH_STUDY = caseId("ashworth_study");
export const ANCHOR = caseId("closing_time_at_the_anchor");

export const ninthStreet: CaseDef = {
  id: NINTH_STREET, name: "Ninth Street Shakedown", act: 1, tier: "normal", street: false,
  place: ownPlate(NINTH_STREET), opening: null, people: [],
  enemies: [slot(MUGGER), slot(PICKPOCKET)],
  waves: [placeholderLastWave("normal", [slot(MUGGER), slot(PICKPOCKET)])],
  scene: { name: "Ninth Street", pattern: null },
  beats: inOrder(step("run_them_off", "Run them off", [symbols(5, "boot", "lips")])),
  optional: null, rival: null, onClose: [], followUps: [],
};

/** "Fire: 2 damage to you" on turn 1, and 2 more each turn after: 2 × the turn number. */
export const tarStreet: CaseDef = {
  id: TAR_STREET, name: "Smoke Over Tar Street", act: 1, tier: "normal", street: false,
  place: ownPlate(TAR_STREET), opening: null, people: [],
  enemies: [],
  waves: [],
  scene: { name: "The Fire", pattern: always("fire", "Fire", [damage({ base: 0, per: 2, of: { count: "turn" } }, { target: player })], "flame") },
  beats: inOrder(
    step("find_her", "Find her", [symbols(2, "lens", "lips")]),
    step("the_jammed_door", "The jammed door", [symbols(2, "boot", "key")]),
    step("out_the_window", "Out the window", [symbols(2, "boot", "key")]),
  ),
  optional: null, rival: null, onClose: [], followUps: [],
};

/**
 * Part 1 section 6.5: Big Sal and a Goon. Tuned for lint 8 (elite 9 to 14):
 * with one Goon turns 1 to 3 averaged 8.45, so a second of his boys comes in
 * from the door as wave 2, on turn 2 (Call the Boys then adds none while two
 * stand).
 */
export const bigSalOffice: CaseDef = {
  id: BIG_SAL_OFFICE, name: "Big Sal's Back Office", act: 1, tier: "elite", street: false,
  place: ownPlate(BIG_SAL_OFFICE), opening: null, people: [],
  enemies: [slot(BIG_SAL), slot(GOON)],
  waves: [wave([slot(GOON)], 2), placeholderLastWave("elite", [slot(GOON)])],
  scene: { name: "The Back Office", pattern: null },
  // Rule 183: the ledger is read while Sal still swings, or Sal put down first (encounter v2 6.4). The owner, 2026-12-02 (BRIEF 1.4):
  // "Elite encounters: defeat the elite and also resolve the symbols."
  beats: [
    together(step("past_the_door", "Past the door", [symbols(3, "lips", "key")])),
    together(step("defeat_big_sal", "Defeat Big Sal", [defeat(BIG_SAL)]), step("the_ledger", "The ledger", [symbols(3, "lens", "book")])),
  ],
  optional: null, rival: null, onClose: [], followUps: [],
};

export const ashworthStudy: CaseDef = {
  id: ASHWORTH_STUDY, name: "The Ashworth Study", act: 1, tier: "normal", street: false,
  place: ownPlate(ASHWORTH_STUDY), opening: null, people: [],
  enemies: [slot(BUTLER), slot(GOON)],
  waves: [placeholderLastWave("normal", [slot(GOON)])],
  scene: {
    name: "The Study",
    // On turn 2 the lights go out; otherwise nothing.
    pattern: cycle([quiet, action("lights_out", "The lights go out", [rewrite("search_the_study", rewritten("Search the study", [symbols(3, "lens")]))])], [quiet]),
  },
  beats: inOrder(
    step("past_the_housekeeper", "Past the housekeeper", [symbols(1, "lips", "key")]),
    step("search_the_study", "Search the study", [symbols(3, "lens", "book")]),
    step("the_writing_desk", "The writing desk", [symbols(2, "key")]),
  ),
  optional: { key: stepKey("pocket_the_cufflink"), name: "Pocket the cufflink", goal: symbols(1, "key"), reward: [setFlag(CUFFLINK)] },
  rival: {
    name: "The letter burns",
    meter: 4,
    advancedBy: [BUTLER],
    result: [rewrite("the_writing_desk", rewritten("The writing desk", [symbols(3, "book")])), setFlag(LETTER_BURNED)],
  },
  onClose: [{ op: "if", cond: { cond: "flag", flag: LETTER_BURNED, set: false }, then: [setFlag(LETTER_FOUND)], else: [] }],
  followUps: [],
};

/** The docks route of A1-2. "Defeat Haller" names the one Goon shown as Fritz Haller (rules 35, 146). */
const HALLER = "Fritz Haller";

/**
 * Story: 3 Goons, the first shown as Fritz Haller. Tuned for lint 8 (normal 4
 * to 8): any two Goons in step show 10 or more, and 3 showed 15 to 21, so
 * Haller drinks alone and his two friends come back to the bar at closing
 * time, the last wave (it was the Scene's on enemy turn 3).
 */
export const anchor: CaseDef = {
  id: ANCHOR, name: "Closing Time at the Anchor", act: 1, tier: "normal", street: false,
  place: ownPlate(ANCHOR), opening: null, people: [],
  enemies: [{ enemy: GOON, cast: { cast: "fixed", name: HALLER }, ownStep: null }],
  waves: [wave([slot(GOON), slot(GOON)], LAST_WAVE_TURN.normal)],
  scene: { name: "The Anchor", pattern: null },
  beats: inOrder(
    step("through_his_friends", "Through his friends", [symbols(3, "boot")]),
    step("defeat_haller", "Defeat Haller", [defeat({ cast: HALLER })]),
    step("who_wants_the_letter", "Who wants the letter", [symbols(2, "boot", "lips")]),
  ),
  optional: null, rival: null,
  onClose: [setFlag(LETTER_FOUND)],
  followUps: [],
};

/**
 * A1-3, chain 1 of 3. Story: 2 Yard Bulls, and 1 more on turn 3. Two bulls in
 * step club together (0, 16, 0), so one starts on the board, the second comes
 * out of the yard office on turn 2 and the third is the last wave (they were
 * the Scene's on enemy turns 1 and 3): incoming 0, 8, 8.
 */
export const waterTower: CaseDef = {
  id: WATER_TOWER, name: "Chalk on the Water Tower", act: 1, tier: "normal", street: false,
  place: ownPlate(WATER_TOWER), opening: null, people: [],
  enemies: [slot(E.yardBull)],
  waves: [wave([slot(E.yardBull)], 2), wave([slot(E.yardBull)], LAST_WAVE_TURN.normal)],
  scene: { name: "The Yard Office", pattern: null },
  beats: inOrder(
    step("the_mark_by_matchlight", "The mark, by matchlight", [symbols(2, "lens", "book")]),
    step("the_brakeman", "The brakeman", [symbols(1, "lips")]),
    step("over_the_fence", "Over the fence", [symbols(3, "boot", "key")]),
  ),
  optional: { key: stepKey("copy_it_into_the_notebook"), name: "Copy it into the notebook", goal: symbols(1, "book"), reward: [setFlag(MARK_COPIED)] },
  rival: null, onClose: [], followUps: [A1_4],
};

/** A1-4, chain 2 of 3, as the story writes it: 2 Sewer Rats, and 1 a turn up to 4 (incoming 4, 6, 8). */
export const grayHomburg: CaseDef = {
  id: GRAY_HOMBURG, name: "The Gray Homburg", act: 1, tier: "normal", street: false,
  place: ownPlate(GRAY_HOMBURG), opening: null, people: [],
  enemies: [slot(E.sewerRat), slot(E.sewerRat)],
  waves: [placeholderLastWave("normal", [slot(E.sewerRat), slot(E.sewerRat)], 4)],
  scene: { name: "The Warehouse", pattern: cycle([], [action("rats", "Rats", [summon(E.sewerRat, 1, 4)])]) },
  beats: inOrder(
    step("the_new_padlock", "The new padlock", [symbols(2, "key")]),
    step("the_crates", "The crates", [symbols(2, "lens", "book")]),
    step("the_bill_of_lading", "The bill of lading", [symbols(2, "lips", "book")]),
  ),
  optional: null, rival: null, onClose: [], followUps: [A1_5],
};

/**
 * A1-5, chain 3 of 3. Story: 2 Ragpickers, and 1 more on turn 3. Two in step
 * hook for 10 at once, so one starts on the board, the second comes on turn 2
 * and the third is the last wave (they were the Scene's on enemy turns 1 and
 * 3): incoming 5, 5, 5. Closing it names the dead man.
 */
export const cleanHands: CaseDef = {
  id: CLEAN_HANDS, name: "A Clean Pair of Hands", act: 1, tier: "normal", street: false,
  place: ownPlate(CLEAN_HANDS), opening: null, people: [],
  enemies: [slot(E.ragpicker)],
  waves: [wave([slot(E.ragpicker)], 2), wave([slot(E.ragpicker)], LAST_WAVE_TURN.normal)],
  scene: { name: "The Morgue", pattern: null },
  beats: inOrder(
    step("the_coal_door", "The coal door", [symbols(1, "key")]),
    step("the_coat_lining", "The coat lining", [symbols(2, "lens")]),
    step("who_he_was", "Who he was", [symbols(2, "lips", "book")]),
  ),
  optional: null, rival: null,
  onClose: [setFlag(JOE_NAMED)],
  followUps: [],
};

/**
 * A1-8. Story: 2 Ragpickers and a Pickpocket from the start (14, 0, 14);
 * here a Ragpicker starts, the Pickpocket comes in the back on turn 2 and
 * the second Ragpicker is the last wave (they were the Scene's on enemy turns
 * 1 and 3): incoming 5, 4, 5. The Ragman's runner (Advance 1 each turn, meter
 * 3) was the Scene; a meter is filled only by enemies now (encounter v2,
 * 2026-12-04), so he starts on the board as an enemy who never attacks: the
 * meter still fills on enemy turn 3 unless he is stopped, and a deck that
 * closes by turn 3 still beats him.
 */
export const sorkin: CaseDef = {
  id: SORKIN, name: "Sorkin Writes Everything Down", act: 1, tier: "normal", street: false,
  place: ownPlate(SORKIN), opening: null, people: [],
  enemies: [slot(E.ragpicker), slot(RUNNER)],
  waves: [wave([slot(E.pickpocket)], 2), wave([slot(E.ragpicker)], LAST_WAVE_TURN.normal)],
  scene: { name: "The Back Room", pattern: null },
  beats: inOrder(
    step("past_the_denial", "Past the denial", [symbols(1, "lips", "book")]),
    step("twenty_eight_years_of_tickets", "Twenty-eight years of tickets", [symbols(2, "book")]),
    step("the_silver_buyer", "The silver buyer", [symbols(2, "lens", "book")]),
  ),
  optional: null,
  rival: { name: "The runner reaches the Ragman", meter: 3, advancedBy: [RUNNER], result: [setFlag(RAGMAN_WARNED)] },
  onClose: [setFlag(SORKIN_TICKETS)],
  followUps: [],
};

/**
 * A1-10, the late elite. Story: the Peacoat and 2 Goons, whose turn 1 is 24
 * against the elite top of 14. The Peacoat's Two Swings after Laugh It Off is
 * 18 alone, so he can act at most twice in the first three turns: he comes
 * down laughing as wave 2, on turn 2 (he was the Scene's on enemy turn 1),
 * and the payday crowd is 2 Pickpockets (8, 14, 8). The case opened with the
 * crowd as a Survive step, so the Defeat step could not fill before he came;
 * Survive steps are gone (encounter v2, 2026-12-04), and rule 35 now fills it
 * only once he has been defeated.
 */
export const twelveDollars: CaseDef = {
  id: TWELVE_DOLLARS, name: "Twelve Dollars and a Watch", act: 1, tier: "elite", street: false,
  place: ownPlate(TWELVE_DOLLARS), opening: null, people: [],
  enemies: [slot(E.pickpocket), slot(E.pickpocket)],
  waves: [wave([slot(E.peacoat)], 2), placeholderLastWave("elite", [slot(E.pickpocket), slot(E.pickpocket)])],
  scene: { name: "Under the Viaduct", pattern: null },
  // Rule 183: who paid him is got out of him before he is put down, or after (encounter v2 6.6). The owner, 2026-12-02 (BRIEF 1.4):
  // "Elite encounters: defeat the elite and also resolve the symbols."
  beats: [
    together(step("through_the_payday_crowd", "Through the payday crowd", [symbols(3, "lens", "key")])),
    together(step("defeat_the_peacoat", "Defeat the Peacoat", [defeat(E.peacoat)]), step("who_paid_him", "Who paid him", [symbols(3, "boot", "lips")])),
  ],
  optional: null, rival: null, onClose: [], followUps: [],
};

/**
 * A1-11, the Hard-only elite. Story: the Professor and 2 Pickpockets, 8 a
 * turn against the elite bottom of 9. A Sewer Rat in the cellar adds 2 a
 * turn: incoming 10, 10, 10.
 */
export const cableStreetSchool: CaseDef = {
  id: CABLE_STREET_SCHOOL, name: "The School on Cable Street", act: 1, tier: "elite", street: false,
  place: ownPlate(CABLE_STREET_SCHOOL), opening: null, people: [],
  enemies: [slot(E.professor), slot(E.pickpocket), slot(E.pickpocket), slot(E.sewerRat)],
  waves: [placeholderLastWave("elite", [slot(E.pickpocket), slot(E.pickpocket), slot(E.sewerRat)])],
  scene: { name: "The Cellar School", pattern: null },
  // Rule 183: the boy is talked out before the teacher is taken down, or after (encounter v2 6.6). The owner, 2026-12-02 (BRIEF 1.4):
  // "Elite encounters: defeat the elite and also resolve the symbols."
  beats: [
    together(step("trail_the_pack", "Trail the pack", [symbols(2, "lens", "lips")])),
    together(step("the_cellar_door", "The cellar door", [symbols(2, "key")])),
    together(step("defeat_the_professor", "Defeat the Professor", [defeat(E.professor)]), step("talk_stanley_out", "Talk Stanley out", [symbols(2, "lips")])),
  ],
  optional: null, rival: null, onClose: [], followUps: [],
};

/** Every Act 1 variant case but the wine cellar, in story order. */
export const act1VariantCases: readonly CaseDef[] = [anchor, ashworthStudy, waterTower, grayHomburg, cleanHands, ninthStreet, tarStreet, sorkin, bigSalOffice, twelveDollars, cableStreetSchool];
