// The ID check's plants for a gate's measures across starts (harness unit ID, items 5 and 6; the check,
// yard/notes/harness-ID-check.md). Through real lanes on the dry run's scratch repository, the real `yard job`, and a
// stand-in measure (as harness/test/lanes-run/gate-measures.test.ts plants it):
// - two starts of one gate's measures play under one key, though the trunk moved between them in a way that changes
//   the key (the trunk's gate job names its measures otherwise), the first having died with no result: the lane takes
//   no trunk between them;
// - a stage the machine's disk halted at its gate, regated once the machine has room, starts its job again. Before, a
//   regate read the job's old halted result and held the stage at once, with no job started, as a regate of a stuck
//   measure did before item 5 (the same class: a stop read from before the regate).

import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { measuresOf } from "../../cmd/status.ts";
import { gateJobPlanFile, jobAlive, readJobPlan } from "../../run/job-start.ts";
import { whereStage } from "../../run/stage.ts";
import type { JournalRow } from "../../run/journal.ts";
import { MEASURES_HOLD, STUCK_HOLD } from "../../run/state.ts";
import { DryRun, drive } from "../dryrun/session.ts";
import { CONFIG_DIR, run as git } from "../stage/scratch.ts";

const made: DryRun[] = [];
afterAll(() => {
  for (const r of made) {
    const plan = readJobPlan(gateJobPlanFile(r.dir, "T1", 1));
    if (plan?.pid !== undefined && jobAlive(plan)) process.kill(plan.pid);
    r.remove();
  }
  rmSync(CONFIG_DIR, { recursive: true, force: true });
});

/** A stand-in lab tool: writes a lab tool's progress, runs until a file beside it says go, then writes its result. Ends itself once its run's folder is gone. */
const STANDIN = `import { existsSync, mkdirSync, renameSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
const [out, , prog] = process.argv.slice(2);
mkdirSync(dirname(prog), { recursive: true });
const now = () => new Date().toISOString();
const base = { version: 1, tool: "discover:growth", game: "probe", pid: process.pid, started: now(), total: 4, cached: 0, fence: null, fenceWhy: "3 of 10 chunks played", stuck: [], stopped: null, error: null };
const put = (p) => { writeFileSync(prog + ".tmp", JSON.stringify({ ...base, updated: now(), ...p })); renameSync(prog + ".tmp", prog); };
put({ state: "running", done: 3, running: [] });
const t = setInterval(() => { if (!existsSync(dirname(prog))) process.exit(0); if (!existsSync(prog + ".go")) return; clearInterval(t); put({ state: "done", done: 4, running: [] }); writeFileSync(out, JSON.stringify({ tool: "discover:growth" })); }, 100);
`;

function plantMeasures(run: DryRun): { prog: string; gate: string } {
  const standin = join(run.root, "standin-idck.mjs");
  writeFileSync(standin, STANDIN);
  const prog = join(run.dir, "lab", "growth.progress.json");
  const spec = { what: "the gate's measures: growth", fixed: 1, of: "the measures the gate's checks read", arms: 1, chunks: [{ id: "growth", cmd: [process.execPath, standin, "{out}", "--progress", prog] }], chunkThreadSeconds: 1, workers: 1, wallBudget: 600 };
  const gate = join(run.lanes.repo, "yard", "harness", "jobs", "gate.ts");
  mkdirSync(join(gate, ".."), { recursive: true });
  writeFileSync(gate, `console.log(${JSON.stringify(JSON.stringify({ stamp: "0123456789ab", spec }))});\n`);
  git(run.lanes.repo, ["add", "-A"]);
  git(run.lanes.repo, ["commit", "-qm", "the harness: a stand-in gate measures job"]);
  git(run.lanes.repo, ["push", "-q", "origin", "main"]);
  return { prog, gate };
}

const until = async (cond: () => boolean, ms = 60_000): Promise<void> => {
  const end = Date.now() + ms;
  while (!cond()) {
    if (Date.now() > end) throw new Error("timed out");
    await new Promise((r) => setTimeout(r, 200));
  }
};

/** Lets a stand-in still running end (its folder may not be there if the test failed before it started). */
const letGo = (prog: string): void => {
  try {
    writeFileSync(`${prog}.go`, "");
  } catch {
    // no stand-in started
  }
};

const measures = (j: readonly JournalRow[]): string[] => j.filter((r) => r.event === "gate" && String(r.key).startsWith("measures|T1|r1|")).map((r) => String(r.key));

/** The job ended by the machine, leaving the result a halted job writes. */
const haltedBy = (plan: { readonly pid?: number; readonly out: string }, reason: string, message: string): void => {
  process.kill(plan.pid!);
  writeFileSync(plan.out, JSON.stringify({ job: { stage: "T1", round: 1, game: "probe", complete: false, done: 0, of: 1 }, halt: { reason, message }, decisions: [] }));
};

describe("a gate's measures across their starts", () => {
  it("plays two starts under one key though the trunk moved to name them otherwise between them", async () => {
    const run = new DryRun({ name: "idck: one key over two starts", stops: [], verdicts: {}, work: {} }, [], { checks: [{ id: "balance.growth-pays", cls: "band", stage: "T1" }] });
    made.push(run);
    const { prog, gate } = plantMeasures(run);
    try {
      await drive(run, () => undefined, () => measures(run.journal()).length > 0);
      const first = readJobPlan(gateJobPlanFile(run.dir, "T1", 1))!;
      await until(() => measuresOf(run.dir).join("\n").includes("3 of 4 chunks"));
      const lane = whereStage({ repo: run.lanes.repo, game: "probe", stage: "T1" });
      const head = git(lane, ["rev-parse", "HEAD"]);
      // The trunk's gate job now names the measures by another stamp (as a merged rule changes the census's key).
      writeFileSync(gate, readFileSync(gate, "utf8").replace("0123456789ab", "ba9876543210"));
      git(run.lanes.repo, ["add", "-A"]);
      git(run.lanes.repo, ["commit", "-qm", "the trunk moves under the measures' key"]);
      git(run.lanes.repo, ["push", "-q", "origin", "main"]);
      // The job dies with no result (as a machine's restart kills it); the next advance starts it again, on the tree
      // it started on. (A job the machine halted leaves a result naming its stamp, and the lane kept its tree for
      // that one before this unit too.)
      process.kill(first.pid!);
      await until(() => !jobAlive(first));
      expect(existsSync(first.out)).toBe(false);
      await run.advance();
      expect(measures(run.journal())).toEqual(["measures|T1|r1|0123456789ab|1", "measures|T1|r1|0123456789ab|2"]);
      expect(git(lane, ["rev-parse", "HEAD"])).toBe(head);
      expect(run.state().stages["T1"]!.hold).toBe(MEASURES_HOLD);
      // That start finishes; the gate is read, and the stage ends (its end takes the trunk).
      writeFileSync(`${prog}.go`, "");
      await until(() => !jobAlive(readJobPlan(gateJobPlanFile(run.dir, "T1", 1))!));
      await run.advance();
      const t1 = run.state().stages["T1"]!;
      expect([t1.status, t1.outcome, t1.round]).toEqual(["done", "passed", 1]);
    } finally {
      letGo(prog);
    }
  });

  it("starts the job again when the session regates a stage the machine's disk held, and reads its gate when it ends", async () => {
    const run = new DryRun({ name: "idck: a disk halt regated", stops: [], verdicts: {}, work: {} }, [], { checks: [{ id: "balance.growth-pays", cls: "band", stage: "T1" }] });
    made.push(run);
    const { prog } = plantMeasures(run);
    try {
      await drive(run, () => undefined, () => measures(run.journal()).length > 0);
      const first = readJobPlan(gateJobPlanFile(run.dir, "T1", 1))!;
      await until(() => measuresOf(run.dir).join("\n").includes("3 of 4 chunks"));
      haltedBy(first, "disk-floor", "job T1's output needs 5.0 GiB and this volume has 1.2 GiB free");
      await until(() => !jobAlive(first));
      await run.advance();
      expect(run.state().stages["T1"]!.hold).toBe(STUCK_HOLD);
      expect(run.state().halt?.reason).toBe("machine");
      // Room is made, and the session reads the gate again as the halt says: the job starts again.
      const regated = await run.advance({ regate: { stage: "T1", why: "room made on the volume" } });
      expect(regated.lines.join("\n")).not.toMatch(/refused its end again/);
      expect(measures(run.journal())).toHaveLength(2);
      expect(run.state().stages["T1"]!.hold).toBe(MEASURES_HOLD);
      const again = readJobPlan(gateJobPlanFile(run.dir, "T1", 1))!;
      expect(again.pid).not.toBe(first.pid);
      writeFileSync(`${prog}.go`, "");
      await until(() => !jobAlive(again));
      await run.advance();
      const t1 = run.state().stages["T1"]!;
      expect([t1.status, t1.outcome, t1.round]).toEqual(["done", "passed", 1]);
    } finally {
      letGo(prog);
    }
  });
});
