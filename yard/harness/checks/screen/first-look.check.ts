// A pending choice, the reader's half (DESIGN 7.4; L100, the owner 2026-12-06: "when I play two cards why does my turn
// end?"): at first look, the frame says it is the player's turn and what the choice asks, the hand is in sight, and
// the screen reads at a glance. Asked of every frame with a pending choice, at every size.
//
// No reader is called here (no model call sits inside a loop's budget). The reader stage (harness/readers/stage.ts)
// photographs the pages, calibrates the readers and writes their answers keyed by the frame's hash; this check reads
// that cache. It is `untrusted` until two model readers passed this run's calibration, fails a frame with no verdict,
// and fails a frame that two trusted readers say does not read. A reader that was not trusted is not counted, whatever
// it answered. A scripted reader judges no game: its calibration counts only on a plant, where it proves this check.

import type { Check } from "../types.ts";
import { FIRST_LOOK } from "../../readers/questions.ts";
import { GRID_NAMES, noFacts, openFacts } from "./facts.ts";
import { DECIDE, readerVerdict } from "./readers-verdict.ts";

export { DECIDE };

const check: Check = {
  id: "screen.first-look",
  rows: ["L100"],
  level: "reader",
  cls: "gate",
  holds: { stage: false, why: "a reader's first look" },
  stages: ["G4", "J1", "F1", "F6"],
  plants: ["screen.first-look-tray", "screen.first-look-unread", "screen.first-look-forged", "screen.first-look-stale", "screen.first-look-copied"],
  reads: ["facts"],
  least: () => GRID_NAMES.length,
  async run(_game, ctx) {
    const got = await openFacts(ctx);
    if (!("set" in got)) return noFacts(check.id, ctx, got);
    return readerVerdict(check.id, FIRST_LOOK, ctx, got.set, { row: "L100", what: "the first look", pages: "pages with a pending choice", fix: "draw whose turn it is and what the choice asks where the eye lands, beside the hand" });
  },
};

export default check;
