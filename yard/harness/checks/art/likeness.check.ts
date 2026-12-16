// The likeness list (DESIGN 6.2 rule 9, 7.3; B 5.14): pairs of different people whose faces are as alike as one
// person's own two paintings, for a reader. "Three files of one face are still one face." Story rule 9 at the
// manifest, the gate, is D2's (`story.one-face-one-person`); this is the list it hands its reader.

import type { Check } from "../types.ts";
import { runParts } from "./run.ts";

const check: Check = {
  id: "art.likeness",
  rows: [],
  level: "data",
  cls: "advisory",
  holds: { stage: false, why: "a list for a reader" },
  stages: ["G1", "G3", "F1"],
  plants: ["art.one-face"],
  run: (game, ctx) => runParts("art.likeness", ["likeness"], {}, game, ctx),
};

export default check;
