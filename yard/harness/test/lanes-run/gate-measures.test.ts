// A gate's long measures run as a job, and say where they are (harness unit HW, gap 2). The second game's A3 gate stood
// nine hours on 2026-12-13: a gate check made its growth measure in line, inside `pnpm yard advance`, its last chunk
// held five hours in one decision of the measuring player, and nothing told the session. Now advance starts the
// measures a stage's gate reads as a job in its lane and returns at once, saying what it waits on; STATUS.md, `yard
// status` and `yard wait` say where each measure stands; a chunk a tool names stuck ends the wait with the command that
// plays it alone; and a measure stopped past its hard bound halts the run naming that chunk, with no round spent. On a
// scratch repository with a bare remote, the dry run's stub session, the real `yard job`, and a stand-in measure that
// writes the progress file the lab tools write (run/progress.ts).

import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { gateSpecOf, jobPastBudget } from "../../cmd/advance.ts";
import { jobHaltOf } from "../../run/job-start.ts";
import { measuresOf } from "../../cmd/status.ts";
import { waitForJob } from "../../cmd/wait.ts";
import { gateJobPlanFile, jobAlive, readJobPlan } from "../../run/job-start.ts";
import { whereStage } from "../../run/stage.ts";
import type { JournalRow } from "../../run/journal.ts";
import { MEASURES_FAILED_HOLD, MEASURES_HOLD, STUCK_HOLD } from "../../run/state.ts";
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
const REPLAY = "pnpm discover:chunks one --game probe --key growth:a:30-39";

/** A stand-in lab tool: writes the progress file a lab tool writes, then finishes, or names a chunk stuck and stops. */
const STANDIN = `import { mkdirSync, renameSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
const [out, , prog, mode] = process.argv.slice(2);
mkdirSync(dirname(prog), { recursive: true });
const now = () => new Date().toISOString();
const chunk = { key: "growth:a:30-39", arm: "with Temper", seeds: [30, 39] };
const base = { version: 1, tool: "discover:growth", game: "probe", pid: process.pid, started: now(), total: 4, cached: 0, fence: null, fenceWhy: "3 of 10 chunks played", stuck: [], stopped: null, error: null };
const put = (p) => { writeFileSync(prog + ".tmp", JSON.stringify({ ...base, updated: now(), ...p })); renameSync(prog + ".tmp", prog); };
put({ state: "running", done: 3, running: [{ ...chunk, started: now(), seconds: 0 }] });
const fence = { basis: 10, q1: 30, q3: 40, iqr: 10, stuck: 70, stop: 140 };
if (mode === "stuck") {
  setTimeout(() => put({ state: "running", done: 3, fence, fenceWhy: null, running: [{ ...chunk, started: now(), seconds: 90 }], stuck: [{ ...chunk, seconds: 90, replay: ${JSON.stringify(REPLAY)} }] }), 2500);
  setTimeout(() => { put({ state: "stopped", done: 3, fence, fenceWhy: null, running: [], stopped: { fault: "lab.chunk-stuck", ...chunk, seconds: 150, replay: ${JSON.stringify(REPLAY)} } }); process.exit(4); }, 6000);
} else if (mode === "held") {
  // Runs until the test lets it go (a file beside its progress), so what an advance does under a running job is read.
  const { existsSync } = await import("node:fs");
  // It ends itself too once its run's folder is gone, so a job the test stopped leaves no process behind it.
  const t = setInterval(() => { if (!existsSync(dirname(prog))) process.exit(0); if (!existsSync(prog + ".go")) return; clearInterval(t); put({ state: "done", done: 4, running: [] }); writeFileSync(out, JSON.stringify({ tool: "discover:growth" })); }, 100);
} else if (mode === "fails") {
  // Fails at once until the test mends it (a file beside its progress), as a measure whose tool throws.
  const { existsSync } = await import("node:fs");
  if (!existsSync(prog + ".go")) { put({ state: "failed", done: 3, running: [], error: "the measure threw" }); console.error("the measure threw"); process.exit(1); }
  put({ state: "done", done: 4, running: [] }); writeFileSync(out, JSON.stringify({ tool: "discover:growth" }));
} else setTimeout(() => { put({ state: "done", done: 4, running: [] }); writeFileSync(out, JSON.stringify({ tool: "discover:growth" })); }, 3000);
`;

/** The trunk's gate-measures spec maker replaced by one that runs the stand-in, as harness/jobs/gate.ts would run growth.ts. */
function plantMeasures(run: DryRun, mode: "done" | "stuck" | "held" | "fails", stamp: string | null = null, wallBudget = 600): string {
  const standin = join(run.root, "standin-growth.mjs");
  writeFileSync(standin, STANDIN);
  const prog = join(run.dir, "lab", "growth.progress.json");
  const spec = { what: "the gate's measures: growth", fixed: 1, of: "the measures the gate's checks read", arms: 1, chunks: [{ id: "growth", cmd: [process.execPath, standin, "{out}", "--progress", prog, mode] }], chunkThreadSeconds: 1, workers: 1, wallBudget };
  const file = join(run.lanes.repo, "yard", "harness", "jobs", "gate.ts");
  mkdirSync(join(file, ".."), { recursive: true });
  // With a stamp, as gate.ts prints under `--stamp`: the spec and the name of what its measures rest on.
  writeFileSync(file, `console.log(${JSON.stringify(JSON.stringify(stamp === null ? spec : { stamp, spec }))});\n`);
  git(run.lanes.repo, ["add", "-A"]);
  git(run.lanes.repo, ["commit", "-qm", "the harness: a stand-in gate measures job"]);
  git(run.lanes.repo, ["push", "-q", "origin", "main"]);
  return prog;
}

const until = async (cond: () => boolean, ms = 30_000): Promise<void> => {
  const end = Date.now() + ms;
  while (!cond()) {
    if (Date.now() > end) throw new Error("timed out");
    await new Promise((r) => setTimeout(r, 200));
  }
};

/** A commit on the trunk, pushed, that moves nothing a measure rests on (and is not a run folder's, so a lane takes it). */
function moveTrunk(run: DryRun, name: string): void {
  writeFileSync(join(run.lanes.repo, "yard", `${name}.md`), `${name}\n`);
  git(run.lanes.repo, ["add", "-A"]);
  git(run.lanes.repo, ["commit", "-qm", `the trunk moves: ${name}`]);
  git(run.lanes.repo, ["push", "-q", "origin", "main"]);
}

describe("the gate job's spec as advance reads it", () => {
  it("takes the stamp with the spec, and a bare spec from a lane whose harness gives none", () => {
    expect(gateSpecOf(`a line\n${JSON.stringify({ stamp: "0123456789ab", spec: { fixed: 1 } })}\n`)).toEqual({ spec: { fixed: 1 }, stamp: "0123456789ab" });
    expect(gateSpecOf(`${JSON.stringify({ fixed: 1, chunks: [] })}\n`)).toEqual({ spec: { fixed: 1, chunks: [] }, stamp: null });
    expect(gateSpecOf("null\n")).toEqual({ spec: null, stamp: null });
    expect(gateSpecOf("")).toEqual({ spec: null, stamp: null });
    expect(gateSpecOf("not json")).toEqual({ spec: null, stamp: null });
  });
});

describe("a gate whose checks read a long measure", () => {
  // The fourth game's T5 gate, 2026-12-14: its measures' job was named by the lane's head, the advance that started it
  // had merged the trunk into the lane first, so the next advance read another head, found no job of that name, and
  // started 3.6 hours of measures again from nothing, though the trunk had moved in the brief alone.
  it("names its measures' job by what they rest on, takes no trunk under the running job, and reads its gate on the tree it measured", async () => {
    const run = new DryRun({ name: "a gate's measures across a merge", stops: [], verdicts: {}, work: {} }, [], { checks: [{ id: "balance.growth-pays", cls: "band", stage: "T1" }] });
    made.push(run);
    const prog = plantMeasures(run, "held", "0123456789ab");
    const measures = () => ofKind(run.journal(), "gate").filter((r) => r.stage === "T1" && String(r.key).startsWith("measures|T1|r1|"));
    const merges = () => ofKind(run.journal(), "trunk").filter((r) => r.stage === "T1" && r["when"] === "gate");
    // The trunk moves after every step, so it has moved when the round's work returns: the advance that reads the gate
    // merges it into the lane first, then starts the job.
    let moved = 0;
    await drive(run, () => undefined, () => {
      if (measures().length > 0) return true;
      moveTrunk(run, `before-the-gate-${moved++}`);
      return false;
    });
    expect(measures().map((r) => r.key)).toEqual(["measures|T1|r1|0123456789ab|1"]);
    expect(merges().length).toBe(1);
    // The trunk moves again while the job measures (its measure is under way): the lane is left as the job reads it.
    await until(() => measuresOf(run.dir).join("\n").includes("3 of 4 chunks"));
    const lane = whereStage({ repo: run.lanes.repo, game: "probe", stage: "T1" });
    const head = git(lane, ["rev-parse", "HEAD"]);
    // This move is one the measures rest on (the stand-in's stamp changes on the trunk), as when another game's stage
    // merges rules: the fourth game's T5 gate took such a trunk after each finished job, read its measures as stale
    // and measured four times, its gate read none (2026-12-14).
    const gate = join(run.lanes.repo, "yard", "harness", "jobs", "gate.ts");
    writeFileSync(gate, readFileSync(gate, "utf8").replace("0123456789ab", "ba9876543210"));
    moveTrunk(run, "under-the-job");
    await run.advance();
    expect(git(lane, ["rev-parse", "HEAD"])).toBe(head);
    expect(merges().length).toBe(1);
    expect(run.state().stages["T1"]!.hold).toBe(MEASURES_HOLD);
    // The job ends; the gate is read on the tree the measures were made for, the lane taking no trunk first, so the
    // trunk's new rules send nothing stale: no second job. The stage's end takes the trunk.
    writeFileSync(`${prog}.go`, "");
    const plan = readJobPlan(gateJobPlanFile(run.dir, "T1", 1))!;
    await until(() => !jobAlive(plan));
    await run.advance();
    expect(measures().length).toBe(1);
    const t1 = run.state().stages["T1"]!;
    expect([t1.status, t1.outcome, t1.round, t1.hold]).toEqual(["done", "passed", 1, null]);
  });

  // The fourth game's T5 gate, 2026-12-14: the machine halted its measures' job for its slots, the job left the result
  // a halted job writes (not complete, with what halted it), and the next advance read that file as the job's end. The
  // gate's checks then made every measure the job lacked in line, hours inside one `pnpm yard advance`.
  it("starts a job the machine halted again with no check read on its half result, and halts the run for the machine when the disk halted it", async () => {
    const run = new DryRun({ name: "a gate's measures halted by the machine", stops: [], verdicts: {}, work: {} }, [], { checks: [{ id: "balance.growth-pays", cls: "band", stage: "T1" }] });
    made.push(run);
    const prog = plantMeasures(run, "held", "0123456789ab");
    const measures = () => ofKind(run.journal(), "gate").filter((r) => r.stage === "T1" && String(r.key).startsWith("measures|T1|r1|"));
    const cells = () => ofKind(run.journal(), "cell").filter((r) => r.stage === "T1");
    const haltedBy = (plan: { readonly pid?: number; readonly out: string }, reason: string, message: string): void => {
      process.kill(plan.pid!);
      writeFileSync(plan.out, JSON.stringify({ job: { stage: "T1", round: 1, game: "probe", complete: false, done: 0, of: 1 }, halt: { reason, message }, decisions: [] }));
    };
    try {
      await drive(run, () => undefined, () => measures().length > 0);
      const first = readJobPlan(gateJobPlanFile(run.dir, "T1", 1))!;
      await until(() => measuresOf(run.dir).join("\n").includes("3 of 4 chunks"));
      haltedBy(first, "over-slots", "the harness's own processes held 8.1 cores against 8 slots for 20 minutes");
      await until(() => !jobAlive(first));
      expect(jobHaltOf(first.out)?.reason).toBe("over-slots");
      await run.advance();
      // The job is started again under the same name, and nothing read the gate.
      expect(measures().map((r) => r.key)).toEqual(["measures|T1|r1|0123456789ab|1", "measures|T1|r1|0123456789ab|2"]);
      expect(cells()).toEqual([]);
      expect(run.state().stages["T1"]!.hold).toBe(MEASURES_HOLD);
      expect(run.state().halt).toBeNull();
      const second = readJobPlan(gateJobPlanFile(run.dir, "T1", 1))!;
      expect(second.pid).not.toBe(first.pid);
      await until(() => jobAlive(second) && measuresOf(run.dir).join("\n").includes("3 of 4 chunks"));
      // A full disk is not mended by another start: the run halts for the machine, with no round and no check.
      haltedBy(second, "disk-floor", "job T1's output needs 5.0 GiB and this volume has 1.2 GiB free");
      await until(() => !jobAlive(second));
      const halted = await run.advance();
      expect(measures().length).toBe(2);
      expect(cells()).toEqual([]);
      const t1 = run.state().stages["T1"]!;
      expect([t1.status, t1.hold, t1.round, t1.loop.fix]).toEqual(["gating", STUCK_HOLD, 1, 0]);
      expect(run.state().halt?.reason).toBe("machine");
      expect(run.state().halt?.message).toContain("Its gate's measures were halted by the machine, 2 starts in all, so no check reads them: job T1's output needs 5.0 GiB and this volume has 1.2 GiB free.");
      expect(halted.lines.join("\n")).toContain("pnpm yard advance --game probe --regate T1");
      expect(run.journal().some((r) => r.key === "round|T1|r2")).toBe(false);
    } finally {
      // A stand-in a stopped job left running ends itself.
      writeFileSync(`${prog}.go`, "");
    }
  });

  // The third game's T5 gate, 2026-12-14: its census on the second machine needed more than one start's wall budget.
  // A start past its budget ends with no result and says to start it again; two such ends read as a job that failed
  // twice, and the checks were to make the measures in line.
  it("starts a job that ran past its wall budget again, more than once, and reads its gate when a start finishes", async () => {
    const run = new DryRun({ name: "a gate's measures past the wall budget", stops: [], verdicts: {}, work: {} }, [], { checks: [{ id: "balance.growth-pays", cls: "band", stage: "T1" }] });
    made.push(run);
    const prog = plantMeasures(run, "held", "0123456789ab", 2);
    const measures = () => ofKind(run.journal(), "gate").filter((r) => r.stage === "T1" && String(r.key).startsWith("measures|T1|r1|"));
    const cells = () => ofKind(run.journal(), "cell").filter((r) => r.stage === "T1");
    const ended = async (): Promise<void> => {
      const plan = readJobPlan(gateJobPlanFile(run.dir, "T1", 1))!;
      await until(() => !jobAlive(plan));
    };
    try {
      await drive(run, () => undefined, () => measures().length > 0);
      await ended();
      const plan = readJobPlan(gateJobPlanFile(run.dir, "T1", 1))!;
      expect(jobPastBudget(plan.log)).toBe(true);
      expect(existsSync(plan.out)).toBe(false);
      await run.advance();
      await ended();
      expect(measures().length).toBe(2);
      // The third start finds its measure let go, and finishes inside its budget.
      writeFileSync(`${prog}.go`, "");
      await run.advance();
      expect(measures().map((r) => r.key)).toEqual([1, 2, 3].map((n) => `measures|T1|r1|0123456789ab|${n}`));
      expect(cells()).toEqual([]);
      expect(ofKind(run.journal(), "gate").some((r) => String(r.key).startsWith("measures-gave-up|"))).toBe(false);
      await ended();
      await run.advance();
      const t1 = run.state().stages["T1"]!;
      expect([t1.status, t1.outcome, t1.round, t1.hold]).toEqual(["done", "passed", 1, null]);
    } finally {
      writeFileSync(`${prog}.go`, "");
    }
  });

  // The first game's block-world gate and the third's census, 2026-12-14: a job whose starts ended with no result twice
  // let the gate's checks make every measure they lacked in line, inside `pnpm yard advance`. A census of 1,200 chunks
  // ran five hours there, printing nothing, seen by no `yard status`, with no clean way to stop it.
  it("holds the gate when its measures' job failed twice, naming the job's log and the one command, makes nothing in line and spends no round", async () => {
    // The gate's check passes only when advance runs it with no measure made in line (run/verdict.ts NO_INLINE_MEASURE).
    const run = new DryRun({ name: "a gate's measures that fail", stops: [], verdicts: { "balance.growth-pays": { "*": { state: "pass", env: { [NO_INLINE_MEASURE]: "1" } } } }, work: {} }, [], { checks: [{ id: "balance.growth-pays", cls: "band", stage: "T1" }] });
    made.push(run);
    const prog = plantMeasures(run, "fails", "0123456789ab");
    const measures = () => ofKind(run.journal(), "gate").filter((r) => r.stage === "T1" && String(r.key).startsWith("measures|T1|r1|"));
    const cells = () => ofKind(run.journal(), "cell").filter((r) => r.stage === "T1");
    const ended = async (): Promise<void> => {
      const plan = readJobPlan(gateJobPlanFile(run.dir, "T1", 1))!;
      await until(() => !jobAlive(plan));
    };
    await drive(run, () => undefined, () => measures().length > 0);
    await ended();
    await run.advance();
    await ended();
    expect(measures().length).toBe(2);
    const held = await run.advance();
    // No third start, no check read, no round: the gate holds with the job's log and the one command.
    expect(measures().length).toBe(2);
    expect(cells()).toEqual([]);
    expect(ofKind(run.journal(), "gate").some((r) => String(r.key).startsWith("measures-gave-up|"))).toBe(false);
    expect(ofKind(run.journal(), "gate").filter((r) => String(r.key).startsWith("measures-failed|T1|r1|0123456789ab|")).length).toBe(1);
    const t1 = run.state().stages["T1"]!;
    expect([t1.status, t1.hold, t1.round, t1.loop.fix]).toEqual(["gating", MEASURES_FAILED_HOLD, 1, 0]);
    expect(run.journal().some((r) => r.key === "round|T1|r2")).toBe(false);
    const said = [run.state().halt?.message ?? "", ...held.lines].join("\n");
    expect(said).toContain("its job ended with no result 2 times");
    expect(said).toContain("runs/probe/jobs/T1/r1/gate/0123456789ab.log");
    expect(said).toContain("chunk growth failed (exit 1)");
    expect(said).toContain("No check makes them in line");
    expect(held.lines.join("\n")).toContain('pnpm yard advance --game probe --regate T1 --why "<what mended the measure>"');
    // Read again, nothing moves.
    await run.advance();
    expect(measures().length).toBe(2);
    expect(cells()).toEqual([]);
    // Mended, the one command starts the job again with its starts counted afresh, and the gate reads it once it ends.
    writeFileSync(`${prog}.go`, "");
    const again = await run.advance({ regate: { stage: "T1", why: "the measure's tool mended" } });
    expect(again.lines.join("\n")).toContain("its measures run first as a job in its lane");
    expect(measures().length).toBe(3);
    await ended();
    await run.advance();
    const after = run.state().stages["T1"]!;
    expect([after.status, after.outcome, after.round, after.hold]).toEqual(["done", "passed", 1, null]);
    expect(run.state().halt).toBeNull();
    expect(cells().filter((r) => r["check"] === "balance.growth-pays").map((r) => r["state"])).toEqual(["pass"]);
  });

  it("holds the gate, naming what it printed, when the lane's gate job cannot give its spec, and reads no check", async () => {
    const run = new DryRun({ name: "a gate job that throws", stops: [], verdicts: {}, work: {} }, [], { checks: [{ id: "balance.growth-pays", cls: "band", stage: "T1" }] });
    made.push(run);
    const file = join(run.lanes.repo, "yard", "harness", "jobs", "gate.ts");
    mkdirSync(join(file, ".."), { recursive: true });
    writeFileSync(file, `console.error("the manifest of probe does not load"); process.exit(1);\n`);
    git(run.lanes.repo, ["add", "-A"]);
    git(run.lanes.repo, ["commit", "-qm", "the harness: a gate job that throws"]);
    git(run.lanes.repo, ["push", "-q", "origin", "main"]);
    const out = await drive(run, () => undefined, () => run.state().halt !== null || run.state().stages["T1"]!.status === "done");
    expect(ofKind(run.journal(), "cell").filter((r) => r.stage === "T1")).toEqual([]);
    expect(run.state().stages["T1"]!.hold).toBe(MEASURES_FAILED_HOLD);
    expect(run.state().halt?.message).toContain("Its gate's measures were not made: the lane's harness/jobs/gate.ts could not give its job");
    expect(run.state().halt?.message).toContain("the manifest of probe does not load");
    expect(out.lines.join("\n")).toContain("pnpm yard advance --game probe --regate T1");
  });

  it("reads what halted a job from its result, and none from a finished job's or a broken file", () => {
    const dir = join(CONFIG_DIR, "halt-of");
    mkdirSync(dir, { recursive: true });
    const put = (name: string, text: string): string => { writeFileSync(join(dir, name), text); return join(dir, name); };
    expect(jobHaltOf(put("halted.json", JSON.stringify({ job: { complete: false }, halt: { reason: "over-slots", message: "m" } })))).toEqual({ reason: "over-slots", message: "m" });
    expect(jobHaltOf(put("bare.json", JSON.stringify({ job: { complete: false } })))).toEqual({ reason: "halted", message: "its result says it did not finish" });
    expect(jobHaltOf(put("done.json", JSON.stringify({ job: { complete: true }, decisions: [] })))).toBeNull();
    expect(jobHaltOf(put("lab.json", JSON.stringify({ tool: "discover:growth" })))).toBeNull();
    expect(jobHaltOf(put("half.json", "{"))).toBeNull();
    expect(jobHaltOf(join(dir, "none.json"))).toBeNull();
  });

  it("starts it as a job and returns at once, says where it stands, and gates once the job's process is gone", async () => {
    const run = new DryRun({ name: "a gate's measures", stops: [], verdicts: {}, work: {} }, [], { checks: [{ id: "balance.growth-pays", cls: "band", stage: "T1" }] });
    made.push(run);
    plantMeasures(run, "done");
    const t0 = Date.now();
    const out = await drive(run, () => undefined, () => ofKind(run.journal(), "gate").some((r) => r.stage === "T1" && String(r.key).startsWith("measures|T1|r1|")));
    expect(Date.now() - t0).toBeLessThan(120_000);
    const st = run.state().stages["T1"]!;
    expect([st.status, st.hold, st.round]).toEqual(["gating", MEASURES_HOLD, 1]);
    expect(out.lines.join("\n")).toMatch(/T1's gate waits on its measures, made by a job in its lane \(process \d+, since .*\); its checks run at the first advance after it ends\. Run `pnpm yard wait --game probe` in the background/);
    // No check has run: the gate row is the measures', and no verdict was read.
    expect(ofKind(run.journal(), "cell").some((r) => r.stage === "T1")).toBe(false);
    // Advanced while it runs: nothing moves, and STATUS.md says where the measure stands.
    await until(() => measuresOf(run.dir).join("\n").includes("3 of 4 chunks"));
    await run.advance();
    expect(run.state().stages["T1"]!.hold).toBe(MEASURES_HOLD);
    const status = readFileSync(join(run.dir, "STATUS.md"), "utf8");
    expect(status).toContain("## Measures running");
    expect(status).toMatch(/- T1's gate's measures \(round 1\) \(process \d+/);
    expect(measuresOf(run.dir).join("\n")).toMatch(/discover:growth: 3 of 4 chunks done; oldest running growth:a:30-39 \(with Temper, seeds 30 to 39\) for/);

    const waited = await waitForJob({ dir: run.dir, game: "probe", poll: 200 });
    expect(waited.code).toBe(0);
    expect(waited.lines[0]).toMatch(/^T1's gate's measures \(round 1, process \d+\) has exited with its result written$/);
    const done = await run.advance();
    const t1 = run.state().stages["T1"]!;
    expect([t1.status, t1.outcome, t1.round, t1.hold]).toEqual(["done", "passed", 1, null]);
    expect(ofKind(run.journal(), "cell").filter((r) => r.stage === "T1" && r["check"] === "balance.growth-pays").map((r) => r["state"])).toEqual(["pass"]);
    expect(done.lines.join("\n")).not.toContain("waits on its measures");
  });

  it("names a chunk stuck to the waiting session with the command that plays it alone, and at the hard bound halts the run with no round", async () => {
    const run = new DryRun({ name: "a gate's measure stuck", stops: [], verdicts: {}, work: {} }, [], { checks: [{ id: "balance.growth-pays", cls: "band", stage: "T1" }] });
    made.push(run);
    plantMeasures(run, "stuck");
    await drive(run, () => undefined, () => ofKind(run.journal(), "gate").some((r) => r.stage === "T1" && String(r.key).startsWith("measures|T1|r1|")));
    const waited = await waitForJob({ dir: run.dir, game: "probe", poll: 200 });
    expect(waited.code).toBe(3);
    expect(waited.lines.join("\n")).toContain(`STUCK: chunk growth:a:30-39 (with Temper, seeds 30 to 39) running`);
    expect(waited.lines.join("\n")).toContain(`it plays alone with: ${REPLAY}`);

    const plan = readJobPlan(gateJobPlanFile(run.dir, "T1", 1))!;
    await until(() => !jobAlive(plan));
    const halted = await run.advance();
    const t1 = run.state().stages["T1"]!;
    expect([t1.status, t1.hold, t1.round, t1.loop.fix]).toEqual(["gating", STUCK_HOLD, 1, 0]);
    expect(run.state().halt?.message).toContain(`STOPPED (lab.chunk-stuck): chunk growth:a:30-39 (with Temper, seeds 30 to 39) ran`);
    expect(run.state().halt?.message).toContain(`It plays alone with: ${REPLAY}`);
    expect(run.journal().some((r) => r.key === "round|T1|r2")).toBe(false);
    expect(halted.lines.join("\n")).toContain("pnpm yard advance --game probe --regate T1");
  });

  it("with --to-end waits through a stuck chunk's notice to the job's exit, says the notice as it comes and names the chunk again at the end", async () => {
    const run = new DryRun({ name: "a gate's measure stuck, waited to its end", stops: [], verdicts: {}, work: {} }, [], { checks: [{ id: "balance.growth-pays", cls: "band", stage: "T1" }] });
    made.push(run);
    plantMeasures(run, "stuck");
    await drive(run, () => undefined, () => ofKind(run.journal(), "gate").some((r) => r.stage === "T1" && String(r.key).startsWith("measures|T1|r1|")));
    const plan = readJobPlan(gateJobPlanFile(run.dir, "T1", 1))!;
    const said: string[] = [];
    const waited = await waitForJob({ dir: run.dir, game: "probe", poll: 200, toEnd: true, say: (l) => said.push(l) });
    // The wait returned for the process's exit, not for the notice: the stand-in names its chunk stuck 3.5 s before it stops.
    expect(jobAlive(plan)).toBe(false);
    expect(waited.code).not.toBe(3);
    expect(said.join("\n")).toContain("the job runs on and this wait with it");
    expect(said.join("\n")).toContain(`STUCK: chunk growth:a:30-39 (with Temper, seeds 30 to 39) running`);
    expect(waited.lines.join("\n")).toContain("has exited");
    expect(waited.lines.join("\n")).toContain("named stuck while this waited: growth:a:30-39");
  });
});
