// A gate's records in tracked paths (HI check, 2026-12-09). A gate makes again, before its checks read them, the records
// that are not of the tree it gates (run/records.ts); a game's composed screens are such a record, and the game's tool
// writes them into its art run, files the lane tracks. They are written after the round's checkpoint, so the lane was
// left dirty: the stage's end refused it ("is not in a checkpoint"), a fix round with nothing to fix, and a regate
// refused the lane as changed. The gate now commits them as the round's records. On a scratch repository with a bare
// remote and the dry run's stub session (no agent and no model call runs).

import { rmSync } from "node:fs";
import { afterAll, describe, expect, it } from "vitest";
import type { JournalRow } from "../../run/journal.ts";
import { DryRun, drive } from "../dryrun/session.ts";
import { CONFIG_DIR, run as git } from "../stage/scratch.ts";

const made: DryRun[] = [];
afterAll(() => {
  made.forEach((r) => r.remove());
  rmSync(CONFIG_DIR, { recursive: true, force: true });
});

const ofKind = (j: readonly JournalRow[], event: string) => j.filter((r) => r.event === event);

describe("a gate that makes a record in a tracked path", () => {
  it("commits it as the round's records, so the stage ends merged at that gate with the record on the trunk", async () => {
    // T1's gate check writes a file in the words lane's own paths, as a game's screens tool writes into its art run.
    const record = "games/probe/wiki/composed.json";
    const run = new DryRun({ name: "a gate that writes its record into the lane", stops: [], verdicts: { "dry.t1": { "*": { state: "pass", writes: { [record]: "composed from this build" } } } }, work: {} });
    made.push(run);
    const fails: string[] = [];
    await drive(run, (ok, what) => void (ok || fails.push(what)), () => run.state().stages["T1"]!.status === "done" || ofKind(run.journal(), "gate").filter((r) => r.stage === "T1").length > 1);
    expect(fails).toEqual([]);
    const t1 = run.state().stages["T1"]!;
    expect([t1.status, t1.outcome, t1.round, t1.loop.fix]).toEqual(["done", "passed", 1, 0]);
    expect(ofKind(run.journal(), "gate").filter((r) => r.stage === "T1").map((r) => r["blocking"])).toEqual([[]]);
    expect(git(run.lanes.repo, ["show", `main:yard/${record}`])).toBe("composed from this build at round 1\n");
    expect(git(run.lanes.repo, ["log", "--format=%s", "main"])).toContain("checkpoint(probe T1): T1 r1 records");
  });
});
