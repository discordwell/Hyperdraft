// The HY check's own plant of gap 1a (a long measure is never made in line). Harness unit HY's builder held a gate
// whose job ended with no result twice, and a job that ran past its wall budget started again; nobody planted a job
// whose every start ran past its budget, the case of the 1,200-chunk census whose second such start sent its measures
// in line on 2026-12-14. Here the gate's one measure hangs on every start, its budget two seconds: the gate is started
// HALTED_STARTS times, then holds with the reason, the job's log and the one command, reads no check, opens no round;
// once the measure is mended, that command starts it again and the gate reads what it made.

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { HALTED_STARTS, jobPastBudget } from "../../cmd/advance.ts";
import { gateJobPlanFile, jobAlive, readJobPlan } from "../../run/job-start.ts";
import type { JournalRow } from "../../run/journal.ts";
import { MEASURES_FAILED_HOLD } from "../../run/state.ts";
import { NO_INLINE_MEASURE } from "../../run/verdict.ts";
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

const ofKind = (j: readonly JournalRow[], event: string) => j.filter((r) => r.event === event);

/** A measure that hangs until a file beside its result says go, and ends itself once its run's folder is gone. */
const HANG = `import { existsSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
const [out, go] = process.argv.slice(2);
const t = setInterval(() => {
  if (!existsSync(dirname(go))) process.exit(0);
  if (!existsSync(go)) return;
  clearInterval(t);
  writeFileSync(out, JSON.stringify({ tool: "a measure that was mended" }));
}, 100);
`;

function plantHang(run: DryRun): string {
  const tool = join(run.root, "hang.mjs");
  writeFileSync(tool, HANG);
  const go = join(run.dir, "lab", "hang.go");
  mkdirSync(join(run.dir, "lab"), { recursive: true });
  const spec = { what: "the gate's measures: a hang", fixed: 1, of: "the measures the gate's checks read", arms: 1, chunks: [{ id: "hang", cmd: [process.execPath, tool, "{out}", go] }], chunkThreadSeconds: 1, workers: 1, wallBudget: 2 };
  const file = join(run.lanes.repo, "yard", "harness", "jobs", "gate.ts");
  mkdirSync(join(file, ".."), { recursive: true });
  writeFileSync(file, `console.log(${JSON.stringify(JSON.stringify({ stamp: "feedfacecafe", spec }))});\n`);
  git(run.lanes.repo, ["add", "-A"]);
  git(run.lanes.repo, ["commit", "-qm", "the harness: a gate job whose measure hangs"]);
  git(run.lanes.repo, ["push", "-q", "origin", "main"]);
  return go;
}

const until = async (cond: () => boolean, ms = 60_000): Promise<void> => {
  const end = Date.now() + ms;
  while (!cond()) {
    if (Date.now() > end) throw new Error("timed out");
    await new Promise((r) => setTimeout(r, 200));
  }
};

describe("a gate whose measure runs past its wall budget on every start", () => {
  it("is started six times, then holds with its log and the one command and reads nothing; mended, it is read", async () => {
    const run = new DryRun({ name: "a measure past its budget every start", stops: [], verdicts: { "balance.growth-pays": { "*": { state: "pass", env: { [NO_INLINE_MEASURE]: "1" } } } }, work: {} }, [], { checks: [{ id: "balance.growth-pays", cls: "band", stage: "T1" }] });
    made.push(run);
    const go = plantHang(run);
    const starts = () => ofKind(run.journal(), "gate").filter((r) => String(r.key).startsWith("measures|T1|r1|feedfacecafe|"));
    const cells = () => ofKind(run.journal(), "cell").filter((r) => r.stage === "T1");
    const ended = async (): Promise<void> => {
      const plan = readJobPlan(gateJobPlanFile(run.dir, "T1", 1))!;
      await until(() => !jobAlive(plan));
    };
    try {
      await drive(run, () => undefined, () => starts().length > 0);
      for (let n = 1; n < HALTED_STARTS; n++) {
        await ended();
        expect(jobPastBudget(readJobPlan(gateJobPlanFile(run.dir, "T1", 1))!.log), `start ${n}`).toBe(true);
        await run.advance();
        expect(starts().length).toBe(n + 1);
        expect(cells()).toEqual([]);
      }
      await ended();
      const held = await run.advance();
      expect(starts().length).toBe(HALTED_STARTS);
      expect(cells()).toEqual([]);
      expect(ofKind(run.journal(), "gate").some((r) => String(r.key).startsWith("measures-gave-up|"))).toBe(false);
      const t1 = run.state().stages["T1"]!;
      expect([t1.status, t1.hold, t1.round, t1.loop.fix]).toEqual(["gating", MEASURES_FAILED_HOLD, 1, 0]);
      const said = [run.state().halt?.message ?? "", ...held.lines].join("\n");
      expect(said).toContain(`its job ran past its wall budget ${HALTED_STARTS} times`);
      expect(said).toContain("runs/probe/jobs/T1/r1/gate/feedfacecafe.log");
      expect(said).toContain("start it again to continue");
      expect(held.lines.join("\n")).toContain('pnpm yard advance --game probe --regate T1 --why "<what mended the measure>"');
      // The log by its path from the run folder's repository (the dry run keeps its runs folder outside its
      // repository, so here the prefix stays; a live run's folder is inside it, and its record names no machine).
      expect(said).not.toContain(join(run.dir, "lab"));
      // Mended: the one command starts it once more, and the gate reads what it made.
      writeFileSync(go, "");
      await run.advance({ regate: { stage: "T1", why: "the measure no longer hangs" } });
      expect(starts().length).toBe(HALTED_STARTS + 1);
      await ended();
      await run.advance();
      const after = run.state().stages["T1"]!;
      expect([after.status, after.outcome, after.round, after.hold]).toEqual(["done", "passed", 1, null]);
      expect(cells().filter((r) => r["check"] === "balance.growth-pays").map((r) => r["state"])).toEqual(["pass"]);
    } finally {
      writeFileSync(go, "");
    }
  }, 600_000);
});
