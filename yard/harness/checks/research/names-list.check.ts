// The game's words held to its research's list of what belongs to one work, and its names to the titles of the works
// it must not take, as a list that blocks nothing, at every stage from the story on that writes the bible, the pack,
// the wiki or the client: each hit with the row's use instead or the title and where it is from, for the stage's
// writers and its fixer, and its count on the stop page. `research.names` gates the same at the integration (run.ts
// says why).

import type { Check } from "../types.ts";
import { listVerdict } from "./run.ts";

const check: Check = {
  id: "research.names-list",
  rows: [],
  gameRows: true,
  level: "data",
  cls: "advisory",
  holds: { stage: false, why: "a list; research.names holds it at the end" },
  stages: ["T2", "T4", "T7", "A1", "A3", "A4", "G4", "W1", "F1", "F5"],
  plants: ["research.listed-name", "research.titled-name"],
  run: (game, ctx) => listVerdict("names", check, ctx, false, game),
};

export default check;
