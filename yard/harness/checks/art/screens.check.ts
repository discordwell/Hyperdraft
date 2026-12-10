// Composed screens (DESIGN 7.3; L57, "judged on a composed game screen"; L58; asks T6-screens and T6-widths): the
// owner judges whole screens, so each screen the stage composed is measured whole. It holds at least as many hues as
// the least of the screens the owner accepted, its figure band is at most as busy as their busiest, read at the
// screen's own width, and its share of strong colour is at least the picked style's own floor for its screens, the
// least of its kept screens (ask T6-screens-strong). The anchors are the game's references' (`accepted.screens`,
// `picked.screens`). It reads
// `<art run>/final/<style>/screens/` (run.ts `screensSource`), where a batch stage composes its fights with the batch's
// pictures and the slice puts its screens; not the style stage's `style/<style>/screens/`, which the stop page shows.

import type { Check } from "../types.ts";
import { runParts, screensSource } from "./run.ts";

const check: Check = {
  id: "art.screens",
  rows: ["L57", "L58"],
  level: "data",
  cls: "band",
  stages: ["T7", "G1", "G3", "F1"],
  target: "art.busyness",
  plants: ["art.busy-screen", "art.dull-screen"],
  // The style stage's three: a fight, the run and the home (LN15).
  least: () => 3,
  // The composed screens are photographs of the client's build: a gate makes them again with the game's own screens
  // tool when they are not of the build it gates (run/records.ts).
  reads: ["screens"],
  run: (game, ctx) => runParts("art.screens", ["screens"], { screens: "L57" }, game, ctx, screensSource),
};

export default check;
