// A pending choice, the reader's half (DESIGN 7.4; L100, the owner 2026-12-06: "when I play two cards why does my turn
// end?"): at first look, the frame says it is the player's turn and what the choice asks, the hand is in sight, and
// the screen reads at a glance. Asked of every frame with a pending choice, at every size.
//
// No reader is called here (no model call sits inside a loop's budget). The reader stage (harness/readers/stage.ts)
// photographs the pages, calibrates the readers and writes their answers keyed by the frame's hash; this check reads
// that cache. It is `untrusted` until two model readers passed this run's calibration, fails a frame with no verdict,
// and fails a frame that two trusted readers say does not read. A reader that was not trusted is not counted, whatever
// it answered. A scripted reader judges no game: its calibration counts only on a plant, where it proves this check.

import type { Check, Fault } from "../types.ts";
import { openCache } from "../../readers/cache.ts";
import { frameKey } from "../../readers/frames.ts";
import { FIRST_LOOK } from "../../readers/questions.ts";
import { GRID_NAMES, gateVerdict, noFacts, openFacts, pageFault } from "./facts.ts";

/** How many trusted readers must agree for a verdict: two of three (DESIGN 7.4). */
export const DECIDE = 2;

const check: Check = {
  id: "screen.first-look",
  rows: ["L100"],
  level: "reader",
  cls: "gate",
  stages: ["G4", "J1", "F1", "F6"],
  plants: ["screen.first-look-tray", "screen.first-look-unread", "screen.first-look-forged"],
  least: () => GRID_NAMES.length,
  async run(_game, ctx) {
    const got = await openFacts(ctx);
    if (!("set" in got)) return noFacts(check.id, ctx, got);
    const { set } = got;
    const q = FIRST_LOOK;
    const cache = openCache(ctx.root, ctx.gameId);
    const run = set.index.build;
    // Only what the reader stage signed is counted (readers/sign.ts): a line typed into the folder is no answer.
    const unsigned = cache.keyless !== null ? `; ${cache.keyless}` : cache.unsigned > 0 ? `; ${cache.unsigned} lines on file not signed by this machine's reader stage, not counted` : "";
    const passed = cache.calibrations(q.id, run).filter((c) => c.trusted);
    const trusted = passed.filter((c) => c.kind === "model" || ctx.plant !== null);
    const panel = new Set(trusted.map((c) => `${c.reader}@${c.version}`));
    if (trusted.length < DECIDE)
      return {
        check: check.id,
        state: "untrusted",
        examined: 0,
        stamp: ctx.stamp,
        evidence: `${trusted.length} model readers passed calibration for client build ${run}${passed.length > trusted.length ? ` (and ${passed.length - trusted.length} scripted, which judge no game)` : ""}; ${DECIDE} must decide${unsigned}. Run the reader stage (node harness/readers/stage.ts --game ${ctx.gameId}).`,
      };
    const faults: Fault[] = [];
    let asked = 0;
    let reads = 0;
    for (const page of set.pages()) {
      if (!q.applies(page.facts)) continue;
      asked++;
      const key = frameKey(page.frame.hash, page.size, page.facts);
      const grades = [...cache.answers(q.id, key)].filter(([who]) => panel.has(who)).map(([who, a]) => ({ who, ...q.grade(a, page.facts) }));
      const yes = grades.filter((g) => g.reads);
      const no = grades.filter((g) => !g.reads);
      // More than three trusted readers can stand on file for a build (a stage seats the next reader when one does
      // not answer; a later stage seats the first again): a side decides only when it outnumbers the other.
      if (yes.length >= DECIDE && yes.length > no.length) reads++;
      else if (no.length >= DECIDE && no.length > yes.length) faults.push(pageFault("screen.first-look", page, `the first look does not read (${no.length} of ${grades.length} trusted readers): ${no[0]!.why}`, "L100", "draw whose turn it is and what the choice asks where the eye lands, beside the hand"));
      else faults.push(pageFault("screen.no-verdict", page, grades.length < DECIDE ? `no verdict: ${grades.length} trusted readers answered this frame as drawn` : `no verdict: the trusted readers split ${yes.length} to ${no.length}`, "L100", "run the reader stage (node harness/readers/stage.ts)"));
    }
    return gateVerdict(check.id, ctx, set, faults, [`${asked} pages with a pending choice; ${reads} read by ${DECIDE} or more of ${trusted.length} trusted readers (${[...panel].join(", ")})${unsigned}`]);
  },
};

export default check;
