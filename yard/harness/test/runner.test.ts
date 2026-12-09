// The runner's reading of a verdict file (harness/run/state.ts, DESIGN 2.6), on hand-made verdicts. The whole graph
// is walked in harness/test/dryrun, which `pnpm game:soak` runs.

import { describe, expect, it } from "vitest";
import type { Verdict } from "../checks/types.ts";
import { DEFAULT_PLAN } from "../run/bill.ts";
import { Tx, freshWork, initState, readVerdicts, workFor } from "../run/state.ts";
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

// The referee of the stage texts (ask 4, 2026-12-08): the graph gave the screens on content a wiring seat, and state.json
// keeps each stage's work from the run's start, so the second game, already running, would have run its screens with no
// wiring seat. A stage still pending at its first round takes the graph's work; one that has begun keeps its own.
describe("freshWork", () => {
  const run = { game: "x", theme: "x", stops: [], harness: "N1", plan: DEFAULT_PLAN, restartJob: false, proved: [], created: "2026-12-08T00:00:00.000Z" };

  it("gives a pending first round the graph's work, journals it once, and leaves a stage that has begun", () => {
    const s = initState(run, run.created);
    s.stages["G4"]!.work = ["look-fix"];
    s.stages["F1"]!.work = ["author", "art-batch", "look-fix"];
    s.stages["F1"]!.status = "ready";
    s.stages["A1"]!.work = ["solo"];
    s.stages["A1"]!.started = "2026-12-08T01:00:00.000Z";
    const t = new Tx("2026-12-08T02:00:00.000Z");
    expect(freshWork(s, t)).toEqual(["G4"]);
    expect(s.stages["G4"]!.work).toEqual(workFor("G4", "first"));
    expect(s.stages["G4"]!.work).toEqual(["solo", "look-fix"]);
    expect(s.stages["F1"]!.work).toEqual(["author", "art-batch", "look-fix"]);
    expect(s.stages["A1"]!.work).toEqual(["solo"]);
    expect(t.rows.map((r) => r.key)).toEqual(["graph|G4|solo,look-fix"]);
    expect(freshWork(s, new Tx("2026-12-08T03:00:00.000Z"))).toEqual([]);
  });
});
