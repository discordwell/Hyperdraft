// A workflow run that died with the machine (2026-12-15). The machine was restarted four times that day under three
// games' look rounds. A run that dies so writes no record and no failed row, so `advance` waited on it for ever, and
// refused the revive skill's rerun: "--launched T7=<run>: T7 is running, not ready and not waiting on a revive".
// Now a run with no record whose folder was last written before the machine started is read as dead: `advance` prints
// its revive line once, and takes the rerun's launch.

import { appendFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import type { AdvanceOptions, AdvanceOut } from "../../cmd/advance.ts";
import { readJournal } from "../../run/journal.ts";
import { initRun, readState } from "../../run/state.ts";
import { scriptedHarness } from "../../test/dryrun/registry.ts";
import { laneRepo } from "../../test/lanes-run/repo.ts";
import { CONFIG_DIR } from "../../test/stage/scratch.ts";
import { mirrorHarness } from "../integrate.ts";
import { StubClaude } from "./runtime.ts";

const scratch = mkdtempSync(join(tmpdir(), "yard-died-"));
const runs = join(scratch, "runs");
const game = "probe";
const dir = join(runs, game);
const worker = join(scratch, "poteto-mode");
const at = (h: number) => new Date(Date.parse("2026-12-07T00:00:00Z") + h * 3_600_000).toISOString();

type Advance = { advance: (o: AdvanceOptions) => Promise<AdvanceOut> };
let adv: Advance;
const stub = new StubClaude(join(scratch, "home"));
const harness = scriptedHarness();
const mirror = mirrorHarness();
const lanes = laneRepo();
afterAll(() => {
  harness.remove();
  mirror.remove();
  lanes.remove();
  rmSync(CONFIG_DIR, { recursive: true, force: true });
  rmSync(scratch, { recursive: true, force: true });
});
afterEach(() => void delete process.env["YARD_BOOTED_AT"]);

const advance = (h: number, extra: Partial<AdvanceOptions> = {}): Promise<AdvanceOut> =>
  adv.advance({ game, runs, repo: lanes.repo, harness: harness.dir, claude: stub.projects, now: at(h), workers: 1, launched: [], resume: null, sent: [], ...extra });

beforeAll(async () => {
  mkdirSync(worker, { recursive: true });
  writeFileSync(join(worker, "worker.md"), "You are working for the operator.\n");
  writeFileSync(join(scratch, "script.json"), "{}");
  Object.assign(process.env, { YARD_WORKER_MD: worker, YARD_DRYRUN_STATE: join(dir, "state.json"), YARD_DRYRUN_SCRIPT: join(scratch, "script.json") });
  adv = (await import(pathToFileURL(mirror.advance).href)) as Advance;
  initRun(dir, { game, theme: "a run whose workflow dies with the machine", stops: [], created: at(0) });
}, 60_000);

describe("a workflow run that died with the machine", () => {
  it("is waited on while the machine it started on is still up, then read as dead: the revive line, once, and the rerun's launch is taken", async () => {
    await advance(0);
    mkdirSync(join(dir, "results", "T0", "r1"), { recursive: true });
    writeFileSync(join(dir, "results", "T0", "r1", "p0.json"), "{}");
    expect((await advance(1)).launches.map((l) => l.stage)).toContain("T1");
    // The run as the machine's restart left it: its folder with a journal part written, and no record.
    const first = stub.nextRunId();
    mkdirSync(stub.runDir(first), { recursive: true });
    appendFileSync(join(stub.runDir(first), "journal.jsonl"), `${JSON.stringify({ type: "launched" })}\n${JSON.stringify({ type: "started", agentId: "a1", label: "T1.r1.p0:architect:architect" })}\n`);
    await advance(1, { launched: [["T1", first]] });

    // The machine has been up since before the run wrote: the run may be at work, so nothing is said.
    process.env["YARD_BOOTED_AT"] = new Date(Date.now() - 3_600_000).toISOString();
    let out = await advance(2);
    expect(out.revive).toEqual([]);
    expect(readState(dir).stages["T1"]!.revive).toBeNull();
    await expect(advance(2, { launched: [["T1", "wf_rerun-001"]] })).rejects.toThrow(/T1 is running, not ready and not waiting on a revive/);

    // The machine started after the run's last write: no process of that run is left.
    process.env["YARD_BOOTED_AT"] = new Date(Date.now() + 60_000).toISOString();
    out = await advance(3);
    expect(out.revive.map((r) => [r.stage, r.run])).toEqual([["T1", first]]);
    expect(out.revive[0]!.line).toMatch(/the machine was restarted under it/);
    expect(out.revive[0]!.line).toMatch(/follow the revive-workflow-agents skill; never start it fresh/);
    expect(readState(dir).stages["T1"]!.status).toBe("running");
    await advance(3.5);
    expect(readJournal(dir).filter((r) => r.event === "failed" && r.stage === "T1")).toHaveLength(1);

    // The revive skill's rerun is launched under a new id, and is taken.
    await advance(4, { launched: [["T1", "wf_rerun-001"]] });
    const st = readState(dir).stages["T1"]!;
    expect([st.status, st.run, st.revive]).toEqual(["running", "wf_rerun-001", null]);
  });

  it("does not read a run whose folder this machine does not hold as dead, whenever the machine started", async () => {
    // The rerun has no folder here: a run launched from another machine's session is not this one's to call dead.
    process.env["YARD_BOOTED_AT"] = new Date(Date.now() + 60_000).toISOString();
    expect((await advance(5)).revive).toEqual([]);
  });
});
