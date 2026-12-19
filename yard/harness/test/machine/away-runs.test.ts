// Where a job's measures run reads the game's runs folder from where the job writes. A stage's job writes a result
// file under results/; a gate's job writes under jobs/<stage>/r<n>/gate/, and its runs folder was read by a pattern
// that was not a valid one, so every gate's job crashed at its start once a machines file named a second machine (the
// fourth game's T5 gate, 2026-12-14).

import { describe, expect, it } from "vitest";
import { runsOf, runsOfChunks } from "../../cmd/job.ts";

describe("the runs folder a job's measures are read back into", () => {
  it("is read from a gate job's chunks folder", () => {
    expect(runsOfChunks("stub-map", "/work/yard/runs/stub-map/jobs/T5/r7/gate/f5ecd96df6dd")).toBe("/work/yard/runs");
    expect(runsOfChunks("stub", "/a/runs/stub/jobs/T5/r1/gate/0123456789ab")).toBe("/a/runs");
  });
  it("takes the game's own folder where a folder above has its name, and gives none outside a runs folder", () => {
    expect(runsOfChunks("stub-map", "/stub-map/jobs/x/runs/stub-map/jobs/T5/r1/gate/k")).toBe("/stub-map/jobs/x/runs");
    expect(runsOfChunks("stub-map", "/tmp/elsewhere/chunks")).toBeNull();
  });
  it("is read from a stage job's result file", () => {
    expect(runsOf("/work/yard/runs/stub-map/results/T5/r7/p0.json")).toBe("/work/yard/runs");
  });
});
