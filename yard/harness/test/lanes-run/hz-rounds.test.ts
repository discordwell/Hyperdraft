// Gates and measures do not hold a playable game back (brief 5.46, LN377, LN381). On 2026-12-14 the fourth game's
// slice stage waited most of a day on its probes stage's gate, whose census ran 1,200 chunks on two workers, though the
// slice reads the mechanic and the style, not the tuning; and the third game's probes stage was in its eighth round of
// fix and full measure, each fix round sending the whole gate through its measures again for one band.
//
// On a scratch repository with a bare remote, the dry run's stub session and a stand-in measure:
// - the slice starts once the mechanic in text and the style have passed, while the probes stage's gate still
//   measures, and both stages end, neither on the other's lane;
// - a measured gate measures in full once; one fix round follows with its measures asked as changed only; a band that
//   still fails is carried as a late note to the tuning stage that owns it, and the stage passes; a gate check that
//   still fails holds the stage.

import { appendFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { readLateNotes } from "../../brief/late-notes.ts";
import { gateJobPlanFile, jobAlive, readJobPlan } from "../../run/job-start.ts";
import type { JournalRow } from "../../run/journal.ts";
import { MEASURES_HOLD } from "../../run/state.ts";
import { DryRun, step } from "../dryrun/session.ts";
import { CONFIG_DIR, run as git } from "../stage/scratch.ts";

const made: DryRun[] = [];
afterAll(() => {
  for (const r of made) r.remove();
  rmSync(CONFIG_DIR, { recursive: true, force: true });
});

const ofKind = (j: readonly JournalRow[], event: string) => j.filter((r) => r.event === event);

/** A stand-in measure: finishes at once, or (held) once the test writes `<prog>.go`, or its run's folder is gone. */
const STANDIN = `import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
const [out, prog, mode] = process.argv.slice(2);
mkdirSync(dirname(prog), { recursive: true });
const done = () => writeFileSync(out, JSON.stringify({ tool: "discover:growth" }));
if (mode !== "held") done();
else { const t = setInterval(() => { if (!existsSync(dirname(prog))) process.exit(0); if (existsSync(prog + ".go")) { clearInterval(t); done(); } }, 100); }
`;

/**
 * The trunk's gate job replaced by one that runs the stand-in and writes each call's arguments to `<root>/gate-argv.log`.
 * With no stamp it is keyed by the lane's head, as a gate whose content a round changes is: each round's work is new.
 */
function plantMeasures(run: DryRun, mode: "done" | "held"): { readonly prog: string; readonly calls: () => readonly (readonly string[])[] } {
  const standin = join(run.root, "standin-measure.mjs");
  writeFileSync(standin, STANDIN);
  const prog = join(run.dir, "lab", "growth.progress.json");
  const log = join(run.root, "gate-argv.log");
  const spec = { what: "the gate's measures: growth", fixed: 1, of: "the measures the gate's checks read", arms: 1, chunks: [{ id: "growth", cmd: [process.execPath, standin, "{out}", prog, mode] }], chunkThreadSeconds: 1, workers: 1, wallBudget: 600 };
  const file = join(run.lanes.repo, "yard", "harness", "jobs", "gate.ts");
  mkdirSync(join(file, ".."), { recursive: true });
  writeFileSync(file, `import { appendFileSync } from "node:fs";\nappendFileSync(${JSON.stringify(log)}, JSON.stringify(process.argv.slice(2)) + "\\n");\nconsole.log(${JSON.stringify(JSON.stringify(spec))});\n`);
  git(run.lanes.repo, ["add", "-A"]);
  git(run.lanes.repo, ["commit", "-qm", "the harness: a stand-in gate measures job"]);
  git(run.lanes.repo, ["push", "-q", "origin", "main"]);
  const calls = (): readonly (readonly string[])[] => {
    try {
      return readFileSync(log, "utf8").trim().split("\n").filter((l) => l !== "").map((l) => JSON.parse(l) as string[]);
    } catch {
      return [];
    }
  };
  // Touch the log so a read before the first call finds it.
  appendFileSync(log, "");
  return { prog, calls };
}

const until = async (cond: () => boolean, ms = 60_000): Promise<void> => {
  const end = Date.now() + ms;
  while (!cond()) {
    if (Date.now() > end) throw new Error("timed out");
    await new Promise((r) => setTimeout(r, 200));
  }
};

/**
 * The session's drive, which also waits out a gate's measures job as `pnpm yard wait` does: a step that finds the run
 * waiting with nothing to launch waits for each running gate job's process to end, then steps on.
 */
async function walk(run: DryRun, check: (cond: boolean, what: string) => void, stopAt: () => boolean, maxSteps = 400): Promise<void> {
  for (let i = 0; i < maxSteps; i++) {
    const { out, launched } = await step(run, check, () => stopAt());
    if (stopAt()) return;
    if (out.standing !== "waiting" || launched.length > 0) continue;
    const s = run.state();
    const plans = Object.entries(s.stages).flatMap(([id, st]) => (st.hold === MEASURES_HOLD ? [readJobPlan(gateJobPlanFile(run.dir, id, st.round))] : [])).filter((p) => p !== null && jobAlive(p));
    if (plans.length === 0) throw new Error(`${run.script.name}: waiting with nothing to launch or revive at ${run.now()}`);
    await until(() => plans.every((p) => !jobAlive(p!)));
  }
  throw new Error(`${run.script.name}: not done after ${maxSteps} steps`);
}

/** Lets a held stand-in measure finish. */
const letGo = (prog: string): void => {
  mkdirSync(join(prog, ".."), { recursive: true });
  writeFileSync(`${prog}.go`, "");
};

/** Whether each call of the gate job asked its measures in full, runs of one answer told once. */
const fullRuns = (calls: readonly (readonly string[])[]): readonly boolean[] => calls.map((a) => a.includes("--full")).filter((x, i, all) => i === 0 || all[i - 1] !== x);

describe("the screen follows the mechanic (LN381)", () => {
  it("starts the slice while the probes stage's gate still measures, and both end, neither on the other's lane", async () => {
    const run = new DryRun({ name: "the slice beside the probes", stops: [], verdicts: {}, work: {} }, [], { checks: [{ id: "balance.growth-pays", cls: "band", stage: "T5" }] });
    made.push(run);
    const { prog } = plantMeasures(run, "held");
    const fails: string[] = [];
    const check = (cond: boolean, what: string) => {
      if (!cond) fails.push(what);
    };
    try {
      // The slice launches once the mechanic in text and the style have passed, beside the probes, and ends while the
      // probes' gate still measures: the first stop is reached by the slice alone.
      const busy = new Set(["ready", "running", "gating"]);
      let together = false;
      const both = (): boolean => {
        const s = run.state();
        together ||= busy.has(s.stages["T5"]!.status) && busy.has(s.stages["T7"]!.status);
        return s.stages["T7"]!.status === "done" || s.halt !== null;
      };
      await walk(run, check, both);
      const s = run.state();
      expect(s.halt).toBeNull();
      expect(together).toBe(true);
      expect([s.stages["T4"]!.status, s.stages["T6"]!.status, s.stages["T7"]!.status]).toEqual(["done", "done", "done"]);
      expect(s.stages["T5"]!.hold).toBe(MEASURES_HOLD);
      // The first stop is reached by the slice alone; Act 1's first stage still waits on the probes.
      await step(run, check);
      await step(run, check);
      expect(run.state().stages["T8"]!.status).toBe("done");
      expect(run.state().stages["T5"]!.hold).toBe(MEASURES_HOLD);
      expect(run.state().stages["A1"]!.hold).toBe("needs T5");
      // The measures end; the probes stage ends too, on its own lane.
      letGo(prog);
      const plan = readJobPlan(gateJobPlanFile(run.dir, "T5", 1))!;
      await until(() => !jobAlive(plan));
      await walk(run, check, () => run.state().stages["T5"]!.status === "done" || run.state().halt !== null);
      const merges = ofKind(run.journal(), "merge").filter((r) => r.stage === "T5" || r.stage === "T7");
      expect(merges.map((r) => `${String(r.stage)} r${String(r.round)}`).sort()).toEqual(["T5 r1", "T7 r1"]);
      expect(ofKind(run.journal(), "round").filter((r) => r.stage === "T5" || r.stage === "T7")).toEqual([]);
      expect(run.laneClashes).toEqual([]);
      expect(fails).toEqual([]);
    } finally {
      letGo(prog);
    }
  });
});

describe("a measured gate is measured in full once (LN377, LN378)", () => {
  it("measures in full at the first round, asks the one fix round's measures as changed only, then carries the band and passes", async () => {
    const verdicts = { "balance.growth-pays": { "*": { state: "fail" as const, value: 10, evidence: "growth pays 10 of 25" } } };
    const run = new DryRun({ name: "a band that fails every round", stops: [], verdicts, work: {} }, [], { checks: [{ id: "balance.growth-pays", cls: "band", stage: "T2" }] });
    made.push(run);
    const { calls } = plantMeasures(run, "done");
    const fails: string[] = [];
    await walk(run, (c, w) => (c ? undefined : fails.push(w)), () => run.state().stages["T2"]!.status === "done" || run.state().halt !== null);
    const t2 = run.state().stages["T2"]!;
    const rounds = ofKind(run.journal(), "round").filter((r) => r.stage === "T2").map((r) => r.round);
    const jobs = ofKind(run.journal(), "gate").filter((r) => r.stage === "T2" && String(r.key).startsWith("measures|T2|"));
    // One fix round after the full measure, and no more.
    expect(rounds).toEqual([2]);
    expect(jobs.map((r) => r.round)).toEqual([1, 2]);
    // The first round's gate asked its measures in full; the fix round's asked only what changed.
    expect(fullRuns(calls())).toEqual([true, false]);
    expect([t2.status, t2.round, t2.outcome]).toEqual(["done", 2, "listed"]);
    // The band is carried as a late note at the tuning stage that owns it, and named on the stage's row.
    const notes = readLateNotes(run.dir).filter((n) => n.placed === "A6");
    expect(notes.length).toBe(1);
    expect(notes[0]!.rule).toContain("balance.growth-pays");
    expect(t2.measured?.carried.map((c) => [c.check, c.to])).toEqual([["balance.growth-pays", "A6"]]);
    expect(readFileSync(join(run.dir, "STATUS.md"), "utf8")).toContain("balance.growth-pays");
    expect(fails).toEqual([]);
  });

  it("holds the stage on a gate check that still fails after the fix round, asking its measures as changed only", async () => {
    const verdicts = { "fights.every-fight-ends": { "1": { state: "fail" as const, evidence: "a fight with no end" }, "2": { state: "fail" as const, evidence: "a fight with no end" }, "*": { state: "pass" as const } } };
    const run = new DryRun({ name: "a gate check that fails twice", stops: [], verdicts, work: {} }, [], { checks: [{ id: "fights.every-fight-ends", cls: "gate", stage: "T2" }] });
    made.push(run);
    const { calls } = plantMeasures(run, "done");
    await walk(run, () => undefined, () => run.state().stages["T2"]!.status === "done" || run.state().halt !== null);
    const t2 = run.state().stages["T2"]!;
    expect(ofKind(run.journal(), "round").filter((r) => r.stage === "T2").map((r) => r.round)).toEqual([2, 3]);
    expect(fullRuns(calls())).toEqual([true, false]);
    expect([t2.status, t2.round, t2.outcome]).toEqual(["done", 3, "passed"]);
  });
});
