// A reader question's verdict over a game's pages, read from the reader cache (harness/readers/cache.ts) and never from
// a reader: `untrusted` until two model readers passed this build's calibration for the question; per page, two
// trusted readers agreeing decide, a side decides only when it outnumbers the other, and a page with no verdict fails.
// Only what the reader stage signed counts. `screen.first-look` and `screen.intro-read` read their questions here.

import type { Ctx, Fault, Verdict } from "../types.ts";
import type { Question } from "../../readers/types.ts";
import { openCache } from "../../readers/cache.ts";
import { frameKey } from "../../readers/frames.ts";
import { lookIn } from "../../readers/look.ts";
import type { FactsSet } from "./facts.ts";
import { gateVerdict, pageFault } from "./facts.ts";

/** How many trusted readers must agree for a verdict: two of three (DESIGN 7.4). */
export const DECIDE = 2;

export function readerVerdict(check: string, q: Question, ctx: Ctx, set: FactsSet, o: { readonly row: string; readonly fix: string; readonly what: string; readonly pages: string }): Verdict {
  const cache = openCache(ctx.root, ctx.gameId);
  const run = set.index.build;
  // Only what the reader stage signed is counted (readers/sign.ts): a line typed into the folder is no answer.
  const unsigned =
    cache.keyless !== null
      ? `; ${cache.keyless}`
      : [cache.unsigned > 0 ? `; ${cache.unsigned} lines on file not signed for ${ctx.gameId} by this machine's reader stage, not counted` : "", cache.old > 0 ? `; ${cache.old} lines signed before answers named their game and picture, not counted: the reader stage asks those pages again` : ""].join("");
  const passed = cache.calibrations(q.id, run).filter((c) => c.trusted && c.version !== undefined);
  const trusted = passed.filter((c) => c.kind === "model" || ctx.plant !== null);
  const panel = new Set(trusted.map((c) => `${c.reader}@${c.version}`));
  const stage = `node harness/readers/stage.ts --game ${ctx.gameId}${q.id === "first-look" ? "" : ` --question ${q.id}`}`;
  if (trusted.length < DECIDE)
    return {
      check,
      state: "untrusted",
      examined: 0,
      stamp: ctx.stamp,
      evidence: `${trusted.length} model readers passed calibration for client build ${run}${passed.length > trusted.length ? ` (and ${passed.length - trusted.length} scripted, which judge no game)` : ""}; ${DECIDE} must decide${unsigned}. Run the reader stage (${stage}).`,
    };
  const faults: Fault[] = [];
  let asked = 0;
  let reads = 0;
  for (const page of set.pages()) {
    if (!q.applies(page.facts)) continue;
    asked++;
    const key = frameKey(page.frame.hash, page.size, page.facts);
    // Only answers given on a picture of the page as it looks now (look.ts) count.
    const grades = [...cache.answers(q.id, key, lookIn(page.facts))].filter(([who]) => panel.has(who)).map(([who, a]) => ({ who, ...q.grade(a, page.facts) }));
    const yes = grades.filter((g) => g.reads);
    const no = grades.filter((g) => !g.reads);
    // More than three trusted readers can stand on file for a build (a stage seats the next reader when one does
    // not answer; a later stage seats the first again): a side decides only when it outnumbers the other.
    if (yes.length >= DECIDE && yes.length > no.length) reads++;
    else if (no.length >= DECIDE && no.length > yes.length) faults.push(pageFault(check, page, `${o.what} does not read (${no.length} of ${grades.length} trusted readers): ${no[0]!.why}`, o.row, o.fix));
    else faults.push(pageFault("screen.no-verdict", page, grades.length < DECIDE ? `no verdict: ${grades.length} trusted readers answered this frame as drawn` : `no verdict: the trusted readers split ${yes.length} to ${no.length}`, o.row, `run the reader stage (${stage})`));
  }
  return gateVerdict(check, ctx, set, faults, [`${asked} ${o.pages}; ${reads} read by ${DECIDE} or more of ${trusted.length} trusted readers (${[...panel].join(", ")})${unsigned}`]);
}
