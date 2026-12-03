// Act 1's variant cases that story part 2 section 8 lists and src/cases does
// not yet hold: the chain (A1-3 to A1-5), Sorkin (A1-8), and the final late
// and Hard elites (A1-10, A1-11), which replace the provisional ones. The wine
// cellar, the split lead's two routes, Ninth Street, Tar Street and Big Sal
// already exist as samples in src/cases.
//
// Enemy lineups and Scene openers are tuned so the first three turns sit in
// part 1 section 3.3's Act 1 band (lint 8): where the story's lineup attacks
// all at once, the Scene brings the same enemies in one at a time. Each case
// notes how it differs from the story.

import type { CaseDef, EnemyId, EnemySlot, FlagDef } from "@yard/core";
import { caseId, enemyId, flagId, leadId, stepKey } from "@yard/core";
import { action, advance, cycle, defeat, setFlag, step, summon, symbols } from "../dsl.ts";

// Story part 2 section 10's enemy names as content ids: snake case, since
// `isContentId` allows no hyphen. Their definitions are another author's.
export const E = {
  sewerRat: enemyId("sewer_rat"),
  pickpocket: enemyId("pickpocket"),
  mugger: enemyId("mugger"),
  jungleBuzzard: enemyId("jungle_buzzard"),
  yardBull: enemyId("yard_bull"),
  ragpicker: enemyId("ragpicker"),
  peacoat: enemyId("peacoat"),
  professor: enemyId("professor"),
} as const;

export const MARK_COPIED = flagId("mark_copied");
export const JOE_NAMED = flagId("joe_named");
export const SORKIN_TICKETS = flagId("sorkin_tickets");
export const RAGMAN_WARNED = flagId("ragman_warned");

/**
 * Flags these cases write. sorkin_tickets and ragman_warned choose the
 * Ragman's case (spine.ts imports them from here); mark_copied and joe_named
 * are read in Act 3 (the Reading Room, the Man in the Rain).
 */
export const act1CaseFlags: readonly FlagDef[] = [
  { id: MARK_COPIED, meaning: "Augie copied the chalk mark off the Kessler yards water tower." },
  { id: JOE_NAMED, meaning: "The floater in Doc Hennessy's morgue has a name: Whistling Joe Mercer." },
  { id: SORKIN_TICKETS, meaning: "Augie read Abe Sorkin's pawn tickets." },
  { id: RAGMAN_WARNED, meaning: "The Ragman's runner got word to the Ragman first." },
];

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
const bullOut = action("bull_out", "Another bull", [summon(E.yardBull, 1)]);
const pickers = action("pickers", "The Ragman's people", [summon(E.ragpicker, 1)]);

/**
 * A1-3, chain 1 of 3. Story: 2 Yard Bulls, and 1 more on turn 3. Two bulls in
 * step club together (0, 16, 0), so one starts on the board and the Scene
 * sends the second out of the yard office on turn 1 and the third on turn 3:
 * incoming 0, 8, 8.
 */
export const waterTower: CaseDef = {
  id: WATER_TOWER, name: "Chalk on the Water Tower", act: 1, tier: "normal", street: false,
  enemies: [slot(E.yardBull)],
  scene: {
    name: "The Yard Office",
    pattern: cycle([bullOut, quiet, bullOut], [quiet]),
  },
  heatTurn: 5,
  steps: [
    step("the_mark_by_matchlight", "The mark, by matchlight", [symbols(2, "lens", "book")]),
    step("the_brakeman", "The brakeman", [symbols(1, "lips")]),
    step("over_the_fence", "Over the fence", [defeat("all"), symbols(3, "boot", "key")]),
  ],
  optional: { key: stepKey("copy_it_into_the_notebook"), name: "Copy it into the notebook", goal: symbols(1, "book"), reward: [setFlag(MARK_COPIED)] },
  rival: null, onClose: [], followUps: [A1_4],
};

/** A1-4, chain 2 of 3, as the story writes it: 2 Sewer Rats, and 1 a turn up to 4 (incoming 4, 6, 8). */
export const grayHomburg: CaseDef = {
  id: GRAY_HOMBURG, name: "The Gray Homburg", act: 1, tier: "normal", street: false,
  enemies: [slot(E.sewerRat), slot(E.sewerRat)],
  scene: { name: "The Warehouse", pattern: cycle([], [action("rats", "Rats", [summon(E.sewerRat, 1, 4)])]) },
  heatTurn: 5,
  steps: [
    step("the_new_padlock", "The new padlock", [symbols(2, "key")]),
    step("the_crates", "The crates", [symbols(2, "lens", "book")]),
    step("the_bill_of_lading", "The bill of lading", [symbols(2, "lips", "book")]),
  ],
  optional: null, rival: null, onClose: [], followUps: [A1_5],
};

/**
 * A1-5, chain 3 of 3. Story: 2 Ragpickers, and 1 more on turn 3. Two in step
 * hook for 10 at once, so one starts on the board and the second arrives on
 * turn 1, the third on turn 3: incoming 5, 5, 5. Closing it names the dead man.
 */
export const cleanHands: CaseDef = {
  id: CLEAN_HANDS, name: "A Clean Pair of Hands", act: 1, tier: "normal", street: false,
  enemies: [slot(E.ragpicker)],
  scene: { name: "The Morgue", pattern: cycle([pickers, quiet, pickers], [quiet]) },
  heatTurn: 5,
  steps: [
    step("the_coal_door", "The coal door", [symbols(1, "key")]),
    step("the_coat_lining", "The coat lining", [symbols(2, "lens")]),
    step("who_he_was", "Who he was", [symbols(2, "lips", "book")]),
  ],
  optional: null, rival: null,
  onClose: [setFlag(JOE_NAMED)],
  followUps: [],
};

const runner = action("runner", "The runner", [advance(1)]);

/**
 * A1-8. The Scene runs the Ragman's runner (Advance 1 each turn, meter 3), so
 * a deck that closes by turn 3 beats him. Story: 2 Ragpickers and a
 * Pickpocket from the start (14, 0, 14); here a Ragpicker starts, the
 * Pickpocket comes in the back on turn 1 and the second Ragpicker on turn 3:
 * incoming 5, 4, 5.
 */
export const sorkin: CaseDef = {
  id: SORKIN, name: "Sorkin Writes Everything Down", act: 1, tier: "normal", street: false,
  enemies: [slot(E.ragpicker)],
  scene: {
    name: "The Back Room",
    pattern: cycle([
      action("in_the_back", "The runner", [summon(E.pickpocket, 1), advance(1)]),
      runner,
      action("pickers_back", "The runner", [summon(E.ragpicker, 1), advance(1)]),
    ], [runner]),
  },
  heatTurn: 5,
  steps: [
    step("past_the_denial", "Past the denial", [symbols(1, "lips", "book")]),
    step("twenty_eight_years_of_tickets", "Twenty-eight years of tickets", [symbols(2, "book")]),
    step("the_silver_buyer", "The silver buyer", [symbols(2, "lens", "book")]),
  ],
  optional: null,
  rival: { name: "The runner reaches the Ragman", meter: 3, advancedBy: [{ actor: "scene" }], result: [setFlag(RAGMAN_WARNED)] },
  onClose: [setFlag(SORKIN_TICKETS)],
  followUps: [],
};

/**
 * A1-10, the late elite. Story: the Peacoat and 2 Goons, whose turn 1 is 24
 * against the elite top of 14. The Peacoat's Two Swings after Laugh It Off is
 * 18 alone, so he can act at most twice in the first three turns: he comes
 * down at the end of enemy turn 1, and the payday crowd is 2 Pickpockets
 * (8, 14, 8). A Defeat step current before he arrives would fill at once
 * (rule 35), so the case opens with the crowd as a Survive step.
 */
export const twelveDollars: CaseDef = {
  id: TWELVE_DOLLARS, name: "Twelve Dollars and a Watch", act: 1, tier: "elite", street: false,
  enemies: [slot(E.pickpocket), slot(E.pickpocket)],
  scene: {
    name: "Under the Viaduct",
    pattern: cycle([action("the_peacoat", "The Peacoat comes down laughing", [summon(E.peacoat, 1)])], [quiet]),
  },
  heatTurn: 7,
  steps: [
    step("the_payday_crowd", "The payday crowd", [{ goal: "survive", turns: 1 }]),
    step("through_the_payday_crowd", "Through the payday crowd", [symbols(3, "lens", "key")]),
    step("defeat_the_peacoat", "Defeat the Peacoat", [defeat(E.peacoat)]),
    step("who_paid_him", "Who paid him", [symbols(3, "boot", "lips")]),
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
  enemies: [slot(E.professor), slot(E.pickpocket), slot(E.pickpocket), slot(E.sewerRat)],
  scene: { name: "The Cellar School", pattern: null },
  heatTurn: 7,
  steps: [
    step("trail_the_pack", "Trail the pack", [symbols(2, "lens", "lips")]),
    step("the_cellar_door", "The cellar door", [symbols(2, "key")]),
    step("defeat_the_professor", "Defeat the Professor", [defeat(E.professor)]),
    step("talk_stanley_out", "Talk Stanley out", [symbols(2, "lips")]),
  ],
  optional: null, rival: null, onClose: [], followUps: [],
};

export const act1VariantCases: readonly CaseDef[] = [waterTower, grayHomburg, cleanHands, sorkin, twelveDollars, cableStreetSchool];
