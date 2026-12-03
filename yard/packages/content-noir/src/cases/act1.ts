// Bible part 1 section 6.5's four encounters, and the docks route of the split
// lead A1-2 from story part 2 section 8. Unit: noir content (U6).

import type { CaseDef, EnemySlot } from "@yard/core";
import { caseId, stepKey } from "@yard/core";
import { action, always, cycle, damage, defeat, player, rewrite, rewritten, setFlag, step, symbols } from "../dsl.ts";
import { BIG_SAL, BUTLER, GOON, MUGGER, PICKPOCKET } from "../enemies.ts";
import { CUFFLINK, LETTER_BURNED, LETTER_FOUND } from "../flags.ts";

export const NINTH_STREET = caseId("ninth_street_shakedown");
export const TAR_STREET = caseId("smoke_over_tar_street");
export const BIG_SAL_OFFICE = caseId("big_sals_back_office");
export const ASHWORTH_STUDY = caseId("ashworth_study");
export const ANCHOR = caseId("closing_time_at_the_anchor");

const slot = (enemy: EnemySlot["enemy"]): EnemySlot => ({ enemy, cast: null, ownStep: null });

export const ninthStreet: CaseDef = {
  id: NINTH_STREET, name: "Ninth Street Shakedown", act: 1, tier: "normal", street: false,
  enemies: [slot(MUGGER), slot(PICKPOCKET)],
  scene: { name: "Ninth Street", pattern: null },
  heatTurn: 5,
  steps: [step("run_them_off", "Run them off", [defeat("all"), symbols(5, "boot", "lips")])],
  optional: null, rival: null, onClose: [], followUps: [],
};

/** "Fire: 2 damage to you" on turn 1, and 2 more each turn after: 2 × the turn number. */
export const tarStreet: CaseDef = {
  id: TAR_STREET, name: "Smoke Over Tar Street", act: 1, tier: "normal", street: false,
  enemies: [],
  scene: { name: "The Fire", pattern: always("fire", "Fire", [damage({ base: 0, per: 2, of: { count: "turn" } }, { target: player })]) },
  heatTurn: 5,
  steps: [
    step("find_her", "Find her", [symbols(2, "lens", "lips")]),
    step("the_jammed_door", "The jammed door", [symbols(2, "key", "boot")]),
    step("out_the_window", "Out the window", [symbols(2, "boot", "key")]),
  ],
  optional: null, rival: null, onClose: [], followUps: [],
};

export const bigSalOffice: CaseDef = {
  id: BIG_SAL_OFFICE, name: "Big Sal's Back Office", act: 1, tier: "elite", street: false,
  enemies: [slot(BIG_SAL), slot(GOON)],
  scene: { name: "The Back Office", pattern: null },
  heatTurn: 7,
  steps: [
    step("past_the_door", "Past the door", [symbols(3, "key", "lips")]),
    step("defeat_big_sal", "Defeat Big Sal", [defeat(BIG_SAL)]),
    step("the_ledger", "The ledger", [symbols(3, "lens", "book")]),
  ],
  optional: null, rival: null, onClose: [], followUps: [],
};

const quiet = action("quiet", "Quiet", []);

export const ashworthStudy: CaseDef = {
  id: ASHWORTH_STUDY, name: "The Ashworth Study", act: 1, tier: "normal", street: false,
  enemies: [slot(BUTLER), slot(GOON)],
  scene: {
    name: "The Study",
    // On turn 2 the lights go out; otherwise nothing.
    pattern: cycle([quiet, action("lights_out", "The lights go out", [rewrite("search_the_study", rewritten("Search the study", [symbols(3, "lens")]))])], [quiet]),
  },
  heatTurn: 5,
  steps: [
    step("past_the_housekeeper", "Past the housekeeper", [symbols(1, "lips", "key")]),
    step("search_the_study", "Search the study", [symbols(3, "lens", "book")]),
    step("the_writing_desk", "The writing desk", [symbols(2, "key")]),
  ],
  optional: { key: stepKey("pocket_the_cufflink"), name: "Pocket the cufflink", goal: symbols(1, "key"), reward: [setFlag(CUFFLINK)] },
  rival: {
    name: "The letter burns",
    meter: 4,
    advancedBy: [{ actor: "enemy", enemy: BUTLER }],
    result: [rewrite("the_writing_desk", rewritten("The writing desk", [symbols(3, "book")])), setFlag(LETTER_BURNED)],
  },
  onClose: [{ op: "if", cond: { cond: "flag", flag: LETTER_BURNED, set: false }, then: [setFlag(LETTER_FOUND)], else: [] }],
  followUps: [],
};

/**
 * The docks route of A1-2. "Defeat Haller" is a Defeat step on the Goon type,
 * which rule 35 and DESIGN.md choice 6 make true only when no Goon is left:
 * a Defeat goal cannot name one slot, so all three Goons must fall.
 */
export const anchor: CaseDef = {
  id: ANCHOR, name: "Closing Time at the Anchor", act: 1, tier: "normal", street: false,
  enemies: [{ enemy: GOON, cast: { cast: "fixed", name: "Fritz Haller" }, ownStep: null }, slot(GOON), slot(GOON)],
  scene: { name: "The Anchor", pattern: null },
  heatTurn: 5,
  steps: [
    step("through_his_friends", "Through his friends", [symbols(3, "boot")]),
    step("defeat_haller", "Defeat Haller", [defeat(GOON)]),
    step("who_wants_the_letter", "Who wants the letter", [symbols(2, "lips", "boot")]),
  ],
  optional: null, rival: null,
  onClose: [setFlag(LETTER_FOUND)],
  followUps: [],
};

export const act1Cases: readonly CaseDef[] = [ninthStreet, tarStreet, bigSalOffice, ashworthStudy, anchor];
