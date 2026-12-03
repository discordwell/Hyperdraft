// The client's own fixtures, for the few moments no wiki example or seeded run
// reaches, so the e2e cue census sees them. Each is an executable example in
// the core's format, with every shuffle stated: a deck of 5 is drawn whole.

import type { Example } from "@yard/core";
import { cardId, caseId } from "@yard/core";

const card = (label: string, id: string) => ({ label, card: cardId(id), upgraded: false });

/** Under the Table closes a spend slot for the turn (SPEC §8.5 `spendLimit`, a padlock and `ui.lock`); no seeded greedy run plays it. */
const spendCut: Example = {
  id: "client-spend-cut",
  title: "A spend slot closed for the turn",
  teaches: [],
  setup: {
    difficulty: "regular",
    hp: 70,
    gold: 99,
    relics: [],
    flags: [],
    case: caseId("ninth_street_shakedown"),
    deck: [card("Table", "under_the_table"), card("Jab", "jab"), card("Duck", "duck"), card("Snoop", "snoop"), card("CaseFile", "case_file")],
    shuffles: [["Table", "Jab", "Duck", "Snoop", "CaseFile"]],
    picks: [],
    enemies: { Mugger: 1, Pickpocket: 2 },
  },
  script: [{ act: { do: "play", card: "Table", target: null } }],
};

export const clientExamples: readonly Example[] = [spendCut];
