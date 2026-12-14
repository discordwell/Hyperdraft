// A process older than its round is no process that round left (HV-NH7a; the HV check's "Not held", A's list): the end
// read the lane's processes against the hold's start, which spans every round of the stage, so an earlier round's
// leftover (or another session's) was the round's own fault (process.left) and opened a fix round for work that was
// not at fault. Now each launch records its round by this machine's clock in the lane's record, and a process older
// than the round now ending holds the end as a foreign one does, its kill line named, with no round. On a scratch
// repository with a bare remote and the dry run's stub session.

import { spawn } from "node:child_process";
import { rmSync } from "node:fs";
import { afterAll, describe, expect, it } from "vitest";
import type { JournalRow } from "../../run/journal.ts";
import { PROCESS_HOLD } from "../../run/state.ts";
import { whereStage } from "../../run/stage.ts";
import { DryRun, drive } from "../dryrun/session.ts";
import { CONFIG_DIR } from "../stage/scratch.ts";

const made: DryRun[] = [];
const pids: number[] = [];
afterAll(() => {
  for (const pid of pids)
    try {
      process.kill(pid);
    } catch {
      // gone already
    }
  made.forEach((r) => r.remove());
  rmSync(CONFIG_DIR, { recursive: true, force: true });
});

const ofKind = (j: readonly JournalRow[], event: string) => j.filter((r) => r.event === event);

describe("a process in the lane older than the round now ending", () => {
  it("holds the end as foreign, its kill line named, and opens no round", async () => {
    const run = new DryRun({ name: "an earlier round's leftover", stops: [], verdicts: { "dry.t1": { "1": { state: "fail", evidence: "a gap" } } }, work: {} });
    made.push(run);
    // Round 1 runs; its seat leaves a process working in the lane, which round 1's failed gate (a check, before any end)
    // never reads.
    await drive(run, () => undefined, () => run.journal().some((r) => r.key.startsWith("started|T1|r1|")));
    const lane = whereStage({ repo: run.lanes.repo, game: run.game, stage: "T1" });
    const left = spawn(process.execPath, ["-e", "setTimeout(() => {}, 120000)"], { cwd: lane, detached: true, stdio: "ignore" });
    left.unref();
    pids.push(left.pid!);
    await new Promise((r) => setTimeout(r, 3500));
    await drive(run, () => undefined, () => ofKind(run.journal(), "gate").filter((r) => r.stage === "T1").length >= 2 || run.state().halt !== null);
    const t1 = run.state().stages["T1"]!;
    expect([t1.status, t1.hold, t1.round]).toEqual(["gating", PROCESS_HOLD, 2]);
    expect(run.journal().some((r) => r.key === "round|T1|r3")).toBe(false);
    expect(run.state().halt?.message).toContain(`started before round 2 began, so no process of this round: \`kill ${left.pid}\``);
  });
});
