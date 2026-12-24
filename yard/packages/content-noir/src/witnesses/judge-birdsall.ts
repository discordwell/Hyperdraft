// Judge Birdsall has half the city owing him: people who owe Augie one, and no relics.

import type { Witness } from "./witness.ts";

const OWED = { start: 3, normal: 1, elite: 2, boss: 3, rack: 6 } as const;

export const JUDGE_BIRDSALL: Witness = {
  name: "Judge Birdsall",
  called: "Your Honor",
  face: "bust/judge_birdsall",
  says: "Half this city owed him one.",
  last: "Court's adjourned. He owes me one.",
  exactly: `An elite pays ${OWED.elite} of them and a boss ${OWED.boss}. You can hold ${OWED.rack}. Nobody comes back before everybody has been. Wherever you'd get a relic, somebody owes you one.`,
  deal: {
    name: "Judge Birdsall",
    face: "No relics, ever. You start with three people who owe you one, and after every case there's another.",
    sets: {},
    rules: { favorsForRelics: OWED },
  },
};
