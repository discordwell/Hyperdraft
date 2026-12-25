// Judge Birdsall has half the city owing him: people who owe Augie one, and no relics.

import { WITNESS_NAMES } from "./names.ts";
import type { Witness } from "./witness.ts";

const OWED = { start: 3, normal: 1, elite: 2, boss: 3, rack: 6 } as const;

export const JUDGE_BIRDSALL: Witness = {
  name: WITNESS_NAMES["judge-birdsall"],
  called: "Your Honor",
  face: "bust/judge_birdsall",
  exactly: `A hard case pays ${OWED.elite} of them and a boss ${OWED.boss}. You can hold ${OWED.rack}. Nobody comes back before everybody has been. Wherever you'd get a relic, somebody owes you one.`,
  deal: {
    name: WITNESS_NAMES["judge-birdsall"],
    face: "No relics, ever. Three people owe you a favor, each good once, and after every case there's another.",
    sets: {},
    rules: { favorsForRelics: OWED },
  },
};
