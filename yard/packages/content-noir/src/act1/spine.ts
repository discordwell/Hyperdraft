// Act 1's spine (story part 2 section 5, "The Pruitt Girl"): the three cold
// opens, the midpoint and the Ragman's three boss cases, chosen by flags.
// Ids are the story names in snake case.

import type { BeatDef, BossDef, CaseDef, CaseStepDef, EnemySlot, NonEmpty } from "@yard/core";
import { caseId, stepKey } from "@yard/core";
import { FIRE_UNANSWERED, RAGMAN_WARNED, SORKIN_TICKETS, TUESDAY_TAUGHT } from "../flags.ts";
import { LAST_WAVE_TURN, action, cycle, defeat, fleeAll, placeholderLastWave, setFlag, inOrder, step, together, summon, symbols, ownPlate, wave } from "../dsl.ts";
import { GOON, JUNGLE_BUZZARD, MUGGER, NIGHTBIRD, PICKPOCKET, RAGPICKER, YARD_BULL } from "./enemies.ts";
import { DEBTOR, DEBTOR_FACES, NIGHT_COURT, RAGMAN, READ_THE_DEBTS } from "./boss.ts";

export { NIGHT_COURT };
export const SOMEBODYS_BEEN_IN_HER_ROOM = caseId("somebodys_been_in_her_room");
export const FULTON_STREET_AT_DAWN = caseId("fulton_street_at_dawn");
export const THE_JUNGLE_UNDER_THE_VIADUCT = caseId("the_jungle_under_the_viaduct");
export const SORKINS_VAULT = caseId("sorkins_vault");
export const THE_ROOFS = caseId("the_roofs");
export const THE_LEDGER_CAGE = caseId("the_ledger_cage");

const slot = (enemy: EnemySlot["enemy"]): EnemySlot => ({ enemy, cast: null, ownStep: null });

// ---------------------------------------------------------------------------
// Cold opens (day 1), rule 150 picks one, unseen first.

const quiet = action("quiet", "Quiet", []);

/**
 * "2 Ragpickers." The second is wave 2, up the stairs on turn 2 (it was the
 * Scene's arrival on enemy turn 1), so their Hooks alternate: turns 1 to 3
 * are 5, 5, 5. Two on the board from the start hook together for 10 on turn
 * 1, over the band's top of 8.
 */
export const somebodysBeenInHerRoom: CaseDef = {
  id: SOMEBODYS_BEEN_IN_HER_ROOM, name: "Somebody's Been in Her Room", act: 1, tier: "normal", street: false,
  place: ownPlate(SOMEBODYS_BEEN_IN_HER_ROOM), opening: null, people: [],
  enemies: [slot(RAGPICKER)],
  waves: [wave([slot(RAGPICKER)], 2), placeholderLastWave("normal", [slot(RAGPICKER)])],
  scene: { name: "Dot's Room", pattern: null },
  beats: inOrder(
    step("the_landlady", "The landlady", [symbols(1, "lips")]),
    step("the_loose_floorboard", "The loose floorboard", [symbols(2, "lens", "book")]),
    step("down_the_stairs", "Down the stairs", [symbols(3, "boot", "key")]),
  ),
  optional: null, rival: null, onClose: [], followUps: [],
};

/** A Nightbird and a Pickpocket come for June Lacey; the Nightbird's whistle brings a Mack shown as Leon Hatch (enemies.ts). */
export const nightCourt: CaseDef = {
  id: NIGHT_COURT, name: "Night Court", act: 1, tier: "normal", street: false,
  place: ownPlate(NIGHT_COURT), opening: null, people: [],
  enemies: [slot(NIGHTBIRD), slot(PICKPOCKET)],
  waves: [placeholderLastWave("normal", [slot(NIGHTBIRD), slot(PICKPOCKET)])],
  scene: { name: "Night Court", pattern: null },
  beats: inOrder(
    step("the_desk_sergeant", "The desk sergeant", [symbols(2, "lips", "key")]),
    step("junes_story", "June's story", [symbols(2, "lens", "lips")]),
    step("out_before_the_ragmans_lawyer", "Out before the Ragman's lawyer", [symbols(2, "boot", "book")]),
  ),
  optional: null, rival: null, onClose: [], followUps: [],
};

/** Pickpocket, Mugger: Dot's old crew. */
export const fultonStreetAtDawn: CaseDef = {
  id: FULTON_STREET_AT_DAWN, name: "Fulton Street at Dawn", act: 1, tier: "normal", street: false,
  place: ownPlate(FULTON_STREET_AT_DAWN), opening: null, people: [],
  enemies: [slot(PICKPOCKET), slot(MUGGER)],
  waves: [placeholderLastWave("normal", [slot(PICKPOCKET), slot(MUGGER)])],
  scene: { name: "Fulton Street", pattern: null },
  beats: inOrder(
    step("spot_the_crew", "Spot the crew", [symbols(2, "lens", "lips")]),
    step("corner_them", "Corner them", [symbols(3, "boot", "key")]),
    step("what_dot_took", "What Dot took", [symbols(2, "lips", "book")]),
  ),
  optional: null, rival: null, onClose: [], followUps: [],
};

// ---------------------------------------------------------------------------
// The midpoint (day 4).

const secondBuzzard = action("second_buzzard", "Another Buzzard", [summon(JUNGLE_BUZZARD, 1)]);

/**
 * "2 Jungle Buzzards. Scene: on turn 3, 2 Yard Bulls arrive." The second
 * Buzzard comes out of the bedrolls at the end of enemy turn 1, so their
 * Bottles alternate: turns 1 to 3 are 0, 7, 7 (two in step make 0, 14, 0).
 * If Not a bull fills first, the second Buzzard stays away with the first
 * (rule 139), so it stays the Scene's, as encounter v2 6.6 keeps it. The yard
 * bulls are the last wave (they were the Scene's on enemy turn 3), so talking
 * the Buzzards off or killing them brings the bulls at once (rule 180).
 * fire_unanswered "adds a Goon to the Act 1 midpoint": the Goon comes through
 * with the yard bulls, so turns 1 to 3 stay in the band; a Goon on the board
 * from turn 1 put turn 2 at 12 or more.
 */
export const theJungleUnderTheViaduct: CaseDef = {
  id: THE_JUNGLE_UNDER_THE_VIADUCT, name: "The Jungle Under the Viaduct", act: 1, tier: "normal", street: false,
  place: ownPlate(THE_JUNGLE_UNDER_THE_VIADUCT), opening: null, people: [],
  enemies: [slot(JUNGLE_BUZZARD)],
  waves: [wave([slot(YARD_BULL), slot(YARD_BULL), { ...slot(GOON), ifFlag: FIRE_UNANSWERED }], LAST_WAVE_TURN.normal)],
  scene: {
    name: "The Jungle",
    pattern: cycle([secondBuzzard], [quiet], [{ when: { swap: "stepFilled", step: stepKey("not_a_bull") }, from: secondBuzzard, to: quiet }]),
  },
  // Rule 183: once you are in, the bedroll and getting out before dark are two jobs in one place (encounter v2 6.6).
  beats: [
    together(step("not_a_bull", "Not a bull", [symbols(2, "lips")], { onFill: [fleeAll(JUNGLE_BUZZARD)] })),
    together(step("dots_bedroll", "Dot's bedroll", [symbols(2, "lens", "book")]), step("out_before_dark", "Out before dark", [symbols(3, "lips", "key")])),
  ],
  optional: { key: stepKey("learn_the_marks"), name: "Learn the marks", goal: symbols(1, "book"), reward: [setFlag(TUESDAY_TAUGHT)] },
  rival: null, onClose: [], followUps: [],
};

// ---------------------------------------------------------------------------
// The boss (day 12): the Ragman's Loft, three cases chosen by flags.

/** The Ragman hides behind a Debtor wearing a face this run met; his Open the Ledger brings the second. */
const debtor: EnemySlot = { enemy: DEBTOR, cast: DEBTOR_FACES, ownStep: null };
const ragmanEnemies: readonly EnemySlot[] = [debtor, slot(RAGMAN)];
const loft = { name: "The Ragman's Loft", pattern: null };

/** "On fill of Read the debts, every Debtor walks out and he calls no more" (the swap is the Ragman's own, boss.ts). */
const readTheDebts: CaseStepDef = step(READ_THE_DEBTS, "Read the debts", [symbols(3, "lips", "book")], { onFill: [fleeAll(DEBTOR)] });
const defeatTheRagman: CaseStepDef = step("defeat_the_ragman", "Defeat the Ragman", [defeat(RAGMAN)]);

function bossCase(id: CaseDef["id"], name: string, beats: NonEmpty<BeatDef>): CaseDef {
  return {
    id, name, act: 1, tier: "boss", street: false,
    place: ownPlate(id), opening: null, people: [],
    enemies: ragmanEnemies,
    // A2's placeholder (dsl.ts): a Debtor, when his room is cleared and again each time after (rule 182).
    waves: [placeholderLastWave("boss", [debtor])],
    scene: loft, beats,
    optional: null, rival: null, onClose: [], followUps: [],
  };
}

// Rule 183: each boss case puts Defeat the Ragman in a beat beside a symbol step, as encounter v2 6.5 and 6.6 pair
// them, so spends still count while he swings. The owner, 2026-12-02 (BRIEF 1.4): "defeat the elite and also resolve the symbols".
export const sorkinsVault = bossCase(SORKINS_VAULT, "Sorkin's Vault", [
  together(step("the_vault_door", "The vault door", [symbols(2, "key")])),
  together(step("the_tickets", "The tickets", [symbols(3, "lens", "book")])),
  together(readTheDebts, defeatTheRagman),
  together(step("the_loft_stairs", "The loft stairs", [symbols(4, "boot", "lips")])),
]);

export const theRoofs = bossCase(THE_ROOFS, "The Roofs", [
  together(step("up_the_fire_escape", "Up the fire escape", [symbols(3, "boot", "key")])),
  together(step("across_the_pigeon_lofts", "Across the pigeon lofts", [symbols(3, "boot")])),
  together(defeatTheRagman, readTheDebts),
  together(step("the_ledgers_last_page", "The ledger's last page", [symbols(3, "lens", "book")])),
]);

export const theLedgerCage = bossCase(THE_LEDGER_CAGE, "The Ledger Cage", [
  together(step("the_wire_cage", "The wire cage", [symbols(3, "boot", "key")])),
  together(readTheDebts),
  together(defeatTheRagman, step("dots_page", "Dot's page", [symbols(3, "lens", "book")])),
  together(step("out_the_rag_chute", "Out the rag chute", [symbols(3, "boot", "key")])),
]);

/**
 * "Three cases, chosen by flags in this order" (rule 107): the Roofs, Sorkin's
 * Vault, then the Ledger Cage. The Roofs comes first because closing Sorkin's
 * case always reads the tickets, so a run where the runner warned the Ragman
 * holds both flags. With cufflink the Ragman opens with Hesitate (boss.ts).
 */
export const act1BossDef: BossDef = {
  variants: [
    { when: [{ cond: "flag", flag: RAGMAN_WARNED, set: true }], case: THE_ROOFS },
    { when: [{ cond: "flag", flag: SORKIN_TICKETS, set: true }], case: SORKINS_VAULT },
  ],
  fallback: THE_LEDGER_CAGE,
};

export const act1ColdOpens: NonEmpty<CaseDef["id"]> = [SOMEBODYS_BEEN_IN_HER_ROOM, NIGHT_COURT, FULTON_STREET_AT_DAWN];

export const act1SpineCases: readonly CaseDef[] = [
  somebodysBeenInHerRoom, nightCourt, fultonStreetAtDawn,
  theJungleUnderTheViaduct,
  sorkinsVault, theRoofs, theLedgerCage,
];
