// The runner's reading of a verdict file (harness/run/state.ts, DESIGN 2.6), on hand-made verdicts. The whole graph
// is walked in harness/test/dryrun, which `pnpm game:soak` runs.

import { describe, expect, it } from "vitest";
import type { Verdict } from "../checks/types.ts";
import { readVerdicts } from "../run/state.ts";
import type { VerdictFile } from "../run/verdict.ts";

const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "t", contentHash: "t", commit: "t", load: 0 };

const verdict = (check: string, state: Verdict["state"], entries: readonly string[] = []): Verdict => ({
  check,
  state,
  examined: 1,
  stamp: STAMP,
  evidence: "",
  ...(entries.length === 0 ? {} : { entries: entries.map((path) => ({ path })) }),
});

const fileOf = (verdicts: readonly Verdict[], classes: Readonly<Record<string, "gate" | "band" | "advisory">>): VerdictFile =>
  ({ verdicts, refused: [], classes }) as unknown as VerdictFile;

describe("readVerdicts", () => {
  // Regression (wave 2a integration): an advisory was listed only when it failed. S2's advisory fails while its list
  // has entries; M1's weather and likeness pass with theirs, so their lists never reached the page (DESIGN 3.2: an
  // advisory's count is on every page).
  it("lists an advisory with entries whatever its state, with its count, and blocks nothing", () => {
    const file = fileOf(
      [verdict("art.weather", "pass", ["bg.a", "bg.b"]), verdict("screen.words-at-rest", "fail", ["page"]), verdict("art.quiet", "pass")],
      { "art.weather": "advisory", "screen.words-at-rest": "advisory", "art.quiet": "advisory" },
    );
    const r = readVerdicts(file, null, [], () => null);
    expect(r.advisories).toEqual(["art.weather (2)", "screen.words-at-rest (1)"]);
    expect(r.blocking).toEqual([]);
  });
});
