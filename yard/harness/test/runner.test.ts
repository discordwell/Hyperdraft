// The runner's work for a stage (harness/run/state.ts). The whole graph is walked in harness/test/dryrun, which
// `pnpm game:soak` runs; what a verdict file is read as is seen.test.ts.

import { describe, expect, it } from "vitest";
import { DEFAULT_PLAN } from "../run/bill.ts";
import { Tx, freshWork, initState, workFor } from "../run/state.ts";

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
