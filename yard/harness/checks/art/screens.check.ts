// Composed screens (DESIGN 7.3; L57, "judged on a composed game screen"; L58; asks T6-screens and T6-widths): the
// owner judges whole screens, so each screen the stage composed is measured whole. It holds at least as many hues as
// the least of the screens the owner accepted, its figure band is at most as busy as their busiest, read at the
// screen's own width, and its share of strong colour is at least the picked style's own floor for its screens, the
// least of its kept screens (ask T6-screens-strong). The anchors are the game's references' (`accepted.screens`,
// `picked.screens`). It reads
// `<art run>/final/<style>/screens/` (run.ts `screensSource`), where a batch stage composes its fights with the batch's
// pictures and the slice puts its screens; not the style stage's `style/<style>/screens/`, which the stop page shows.
//
// The scenes composed beside them (`final/<style>/scenes/`: a painted picture shown whole, an intro's or an act's
// close) are read with them, each held to a scene's own lines (ask T6-scene-line): at least the hues of the least of
// the picked style's own kept scenes (`picked.scenes`), its figure band at most the busiest scene the owner accepted at
// its width (`accepted.scenes`). A scene under references with no reading for scenes fails; a game that composed no
// scene is not read on them.

import type { Check } from "../types.ts";
import { runParts, screensSource } from "./run.ts";

const check: Check = {
  id: "art.screens",
  rows: ["L57", "L58"],
  level: "data",
  cls: "band",
  holds: { stage: false, why: "a measure of composed screens" },
  stages: ["T7", "G1", "G3", "F1"],
  target: "art.busyness",
  plants: ["art.busy-screen", "art.dull-screen", "art.busy-scene", "art.scene-no-line"],
  needs:
    "the stage's composed screens in `<art run>/final/<style>/screens/`, and any scene shown whole (an intro's picture, an act's close) composed beside them in `final/<style>/scenes/`; a scene is read against the references' readings for scenes, which the style's lane records: `node yard/tools/art/check/record.ts --style-scenes <the kept style's own scenes> --into <references> --what <words>`, and `--carry-scenes --into <references>` until the owner accepts a scene of the game.",
  // The style stage's three: a fight, the run and the home (LN15).
  least: () => 3,
  // The composed screens are photographs of the client's build: a gate makes them again with the game's own screens
  // tool when they are not of the build it gates (run/records.ts). A tool that composes them and then fails a rule of
  // its own fails this check with its words, not the machine (2026-12-21, only-skating T7 r5).
  reads: ["screens"],
  run: (game, ctx) => runParts("art.screens", ["screens", "scenes"], { screens: "L57", scenes: "L57" }, game, ctx, screensSource, ["scenes"]),
};

export default check;
