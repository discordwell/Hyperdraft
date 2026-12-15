// The game's entries rule as a list that blocks nothing, at every stage from the story on that writes the bible, the
// pack, the wiki or the client: each entry named that the game's entries file lacks or marks other than usable.
// `research.entries` gates the same at the integration.

import type { Check } from "../types.ts";
import { listVerdict } from "./run.ts";

const check: Check = {
  id: "research.entries-list",
  rows: [],
  gameRows: true,
  level: "data",
  cls: "advisory",
  holds: { stage: false, why: "a list; research.entries holds it at the end" },
  stages: ["T2", "T4", "T7", "A1", "A3", "A4", "G4", "W1", "F1", "F5"],
  plants: ["research.unsettled-entry", "research.unknown-entry"],
  run: (_game, ctx) => listVerdict("entries", check, ctx, false),
};

export default check;
