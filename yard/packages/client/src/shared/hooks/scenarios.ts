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

/**
 * Pier Nine at night, a case whose picture rains in the style B stand-ins (SPEC §5.9; owner 2026-12-03: "if you can
 * do the rain effects for scenes where it's raining I kinda dig it"), so the stage's rain can be shot and checked
 * without a seeded run that happens to reach it.
 */
const pierNine: Example = {
  id: "client-pier-nine",
  title: "A truck off Pier Nine, in the rain",
  teaches: [],
  setup: {
    difficulty: "regular",
    hp: 70,
    gold: 99,
    relics: [],
    flags: [],
    case: caseId("a_truck_off_pier_nine_act1"),
    deck: [card("JabA", "jab"), card("Duck", "duck"), card("Snoop", "snoop"), card("JabB", "jab"), card("CaseFile", "case_file")],
    shuffles: [["JabA", "Duck", "Snoop", "JabB", "CaseFile"]],
    picks: [],
    // The pier has no enemies: the cold water is the fight (content-noir act1/street.ts).
    enemies: {},
  },
  script: [{ act: { do: "play", card: "Duck", target: null } }],
};

export const clientExamples: readonly Example[] = [spendCut, pierNine];
