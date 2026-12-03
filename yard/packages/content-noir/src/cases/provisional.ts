// PROVISIONAL. The rest of Act 1 that a whole run needs (DESIGN.md choice
// 10): a cold open, the midpoint, the two other elites, the boss and a street
// case. Steps and intents follow story part 2 sections 5, 8 and 10 where the
// story has them; hit points, the street case and the substitutions noted on
// each case are placeholders until Act 1 is authored and tuned.
// Unit: noir content (U6).

import type { CaseDef, EnemySlot } from "@yard/core";
import { caseId, stepKey } from "@yard/core";
import { action, cycle, defeat, fleeAll, setFlag, step, summon, symbols } from "../dsl.ts";
import { DEBTOR, GOON, JUNGLE_BUZZARD, MUGGER, PEACOAT, PICKPOCKET, PROFESSOR, RAGMAN, READ_THE_DEBTS, YARD_BULL } from "../enemies.ts";
import { FIRE_UNANSWERED, TUESDAY_TAUGHT } from "../flags.ts";
import { ANCHOR } from "./act1.ts";

export const FULTON_STREET = caseId("fulton_street_at_dawn_provisional");
export const JUNGLE = caseId("jungle_under_the_viaduct_provisional");
export const PEACOAT_CASE = caseId("twelve_dollars_and_a_watch_provisional");
export const CABLE_STREET = caseId("school_on_cable_street_provisional");
export const RAGMAN_LOFT = caseId("ragmans_loft_provisional");
export const STREET_BEAT = caseId("trouble_on_the_beat_provisional");

const slot = (enemy: EnemySlot["enemy"]): EnemySlot => ({ enemy, cast: null, ownStep: null });

/** Cold open variant 3 of story section 5, the only one whose enemies exist. */
export const fultonStreet: CaseDef = {
  id: FULTON_STREET, name: "Fulton Street at Dawn", act: 1, tier: "normal", street: false,
  enemies: [slot(PICKPOCKET), slot(MUGGER)],
  scene: { name: "Fulton Street", pattern: null },
  heatTurn: 5,
  steps: [
    step("spot_the_crew", "Spot the crew", [symbols(2, "lens", "lips")]),
    step("corner_them", "Corner them", [defeat("all"), symbols(3, "boot", "key")]),
    step("what_dot_took", "What Dot took", [symbols(2, "book", "lips")]),
  ],
  optional: null, rival: null, onClose: [], followUps: [],
};

const firstQuiet = action("first_quiet", "Quiet", []);
const quiet = action("quiet", "Quiet", []);

/**
 * The midpoint. Story: "fire_unanswered adds a Goon to the Act 1 midpoint". No
 * enemy slot can depend on a flag, so the Scene's turn-1 action is swapped for
 * a Goon's arrival when the flag is set (rule 139).
 */
export const jungle: CaseDef = {
  id: JUNGLE, name: "The Jungle Under the Viaduct", act: 1, tier: "normal", street: false,
  enemies: [slot(JUNGLE_BUZZARD), slot(JUNGLE_BUZZARD)],
  scene: {
    name: "The Jungle",
    pattern: cycle([firstQuiet, quiet, action("yard_bulls", "The yard bulls come through", [summon(YARD_BULL, 2)])], [quiet], [
      { when: { swap: "flag", flag: FIRE_UNANSWERED }, from: firstQuiet, to: action("a_goon_arrives", "A Goon arrives", [summon(GOON, 1)]) },
    ]),
  },
  heatTurn: 5,
  steps: [
    step("not_a_bull", "Not a bull", [symbols(2, "lips")], { onFill: [fleeAll(JUNGLE_BUZZARD)] }),
    step("dots_bedroll", "Dot's bedroll", [symbols(2, "lens", "book")]),
    step("out_before_dark", "Out before dark", [defeat("all"), symbols(3, "key", "lips")]),
  ],
  optional: { key: stepKey("learn_the_marks"), name: "Learn the marks", goal: symbols(1, "book"), reward: [setFlag(TUESDAY_TAUGHT)] },
  rival: null, onClose: [], followUps: [],
};

/** Story A1-10, the late elite. */
export const peacoatCase: CaseDef = {
  id: PEACOAT_CASE, name: "Twelve Dollars and a Watch", act: 1, tier: "elite", street: false,
  enemies: [slot(PEACOAT), slot(GOON), slot(GOON)],
  scene: { name: "Under the Viaduct", pattern: null },
  heatTurn: 7,
  steps: [
    step("through_the_payday_crowd", "Through the payday crowd", [symbols(3, "lens", "key")]),
    step("defeat_the_peacoat", "Defeat the Peacoat", [defeat(PEACOAT)]),
    step("who_paid_him", "Who paid him", [symbols(3, "boot", "lips")]),
  ],
  optional: null, rival: null, onClose: [], followUps: [],
};

/** Story A1-11, the Hard-only elite. */
export const cableStreet: CaseDef = {
  id: CABLE_STREET, name: "The School on Cable Street", act: 1, tier: "elite", street: false,
  enemies: [slot(PROFESSOR), slot(PICKPOCKET), slot(PICKPOCKET)],
  scene: { name: "The Cellar School", pattern: null },
  heatTurn: 7,
  steps: [
    step("trail_the_pack", "Trail the pack", [symbols(2, "lens", "lips")]),
    step("the_cellar_door", "The cellar door", [symbols(2, "key")]),
    step("defeat_the_professor", "Defeat the Professor", [defeat(PROFESSOR)]),
    step("talk_stanley_out", "Talk Stanley out", [symbols(2, "lips")]),
  ],
  optional: null, rival: null, onClose: [], followUps: [],
};

/**
 * The boss: story section 5's default case, the Ledger Cage. The Sorkin's
 * Vault and Roofs variants wait for the leads that set their flags. The
 * starting Debtor wears the face of Fritz Haller if the Anchor closed, or the
 * Hard elite's Stanley (rule 146).
 */
export const ragmanLoft: CaseDef = {
  id: RAGMAN_LOFT, name: "The Ragman's Loft", act: 1, tier: "boss", street: false,
  enemies: [
    {
      enemy: DEBTOR,
      cast: { cast: "fromClosed", choices: [{ case: ANCHOR, name: "Fritz Haller" }, { case: CABLE_STREET, name: "Stanley" }], fallback: "a yard man" },
      ownStep: null,
    },
    slot(RAGMAN),
  ],
  scene: { name: "The Loft", pattern: null },
  heatTurn: 10,
  steps: [
    step("the_wire_cage", "The wire cage", [symbols(3, "key", "boot")]),
    step(READ_THE_DEBTS, "Read the debts", [symbols(3, "lips", "book")], { onFill: [fleeAll(DEBTOR)] }),
    step("defeat_the_ragman", "Defeat the Ragman", [defeat(RAGMAN)]),
    step("dots_page", "Dot's page", [symbols(3, "lens", "book")]),
    step("out_the_rag_chute", "Out the rag chute", [symbols(3, "boot", "key")]),
  ],
  optional: null, rival: null, onClose: [], followUps: [],
};

/** Walking the beat (rule 111). Invented here: the story has no street cases yet. */
export const streetBeat: CaseDef = {
  id: STREET_BEAT, name: "Trouble on the Beat", act: 1, tier: "normal", street: true,
  enemies: [slot(MUGGER)],
  scene: { name: "The Beat", pattern: null },
  heatTurn: 5,
  steps: [
    step("ask_around", "Ask around", [symbols(2, "lens", "lips")]),
    step("run_him_off", "Run him off", [defeat("all"), symbols(3, "boot", "key")]),
  ],
  optional: null, rival: null, onClose: [], followUps: [],
};

export const provisionalCases: readonly CaseDef[] = [fultonStreet, jungle, peacoatCase, cableStreet, ragmanLoft, streetBeat];
