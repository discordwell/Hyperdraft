// The proofs of the answers on the pages of what the train meets (wiki/questions.ts): Cinders and the ash, the turn,
// Block and a hit on a carriage, the foes and what they do, and the run's stops (test/helpers/proof.ts says how one is
// written).

import { game } from "../../content/index.ts";
import { ashTuning } from "../../mechanics/ash/tuning.ts";
import type { Proofs } from "../helpers/proof.ts";
import { DROVE, c, end, fightOf, many, now } from "../helpers/proof.ts";

const ash = ashTuning(game);

export const PROOFS: Proofs = {
  "cinder-gone": {
    says: "no",
    shows: "to be written",
    plays: [{ setup: fightOf("a3_drovers", DROVE, [c("Open", "open_her_up"), ...many("Spare", "brace", 9)]), script: [end(), now({ check: "turn", is: ash.burn })] }],
  },
};
