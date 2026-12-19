// A machine's halt for one stage's gate holds that stage alone (brief 5.47, LN384 to LN386; harness unit IC). On
// 2026-12-15 the last-train run's probes (T5) stood at their gate: the gate's measures job had stopped on a stuck chunk,
// and the run halted for the machine at T5. The slice (T7, another lane) had returned its build and was ready for its
// look round. It did not launch: the whole run was halted for T5's measure. Through real lanes on the dry run's scratch
// repository, from the run as it stood (the theme done to the mechanic in text), with a stand-in measure that stops on
// a stuck chunk as the lab tools do:
// - T5's measure stops on its stuck chunk: T7's look round launches, and T5 holds at its gate with the one command that
//   reads it again;
// - a halt that stops the whole run (the disk floor) still launches nothing, and still names T5's command;
// - once that halt is answered, the rest of the run goes on and T5 is still held;
// - the regate lifts T5's hold and reads its gate again, with no round spent.

import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { appendJournal, type JournalRow } from "../../run/journal.ts";
import { gateJobPlanFile, jobAlive, readJobPlan } from "../../run/job-start.ts";
import { startStage } from "../../run/stage.ts";
import { MEASURES_HOLD, STUCK_HOLD, Tx, haltRun, writeState } from "../../run/state.ts";
import { DryRun } from "../dryrun/session.ts";
import { CONFIG_DIR, run as git } from "../stage/scratch.ts";
import { workInLane } from "./repo.ts";

const made: DryRun[] = [];
afterAll(() => {
  for (const r of made) {
    const plan = readJobPlan(gateJobPlanFile(r.dir, "T5", 1));
    if (plan?.pid !== undefined && jobAlive(plan)) process.kill(plan.pid);
    r.remove();
  }
  rmSync(CONFIG_DIR, { recursive: true, force: true });
});

const REPLAY = "pnpm discover:chunks one --game probe --key growth:a:30-39";

/**
 * A stand-in lab tool: writes the progress file a lab tool writes, then stops on a stuck chunk once the test lets it (a
 * file beside its progress). It ends itself once its run's folder is gone.
 */
const STANDIN = `import { existsSync, mkdirSync, renameSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
const [, , prog] = process.argv.slice(2);
mkdirSync(dirname(prog), { recursive: true });
const now = () => new Date().toISOString();
const chunk = { key: "growth:a:30-39", arm: "with Temper", seeds: [30, 39] };
const base = { version: 1, tool: "discover:growth", game: "probe", pid: process.pid, started: now(), total: 4, cached: 0, fence: null, fenceWhy: "3 of 10 chunks played", stuck: [], stopped: null, error: null };
const put = (p) => { writeFileSync(prog + ".tmp", JSON.stringify({ ...base, updated: now(), ...p })); renameSync(prog + ".tmp", prog); };
put({ state: "running", done: 3, running: [{ ...chunk, started: now(), seconds: 0 }] });
const fence = { basis: 10, q1: 30, q3: 40, iqr: 10, stuck: 70, stop: 140 };
const t = setInterval(() => { if (!existsSync(dirname(prog))) process.exit(0); if (!existsSync(prog + ".go")) return; clearInterval(t); put({ state: "stopped", done: 3, fence, fenceWhy: null, running: [], stopped: { fault: "lab.chunk-stuck", ...chunk, seconds: 150, replay: ${JSON.stringify(REPLAY)} } }); process.exit(4); }, 100);
`;

/** The trunk's gate-measures spec maker replaced by one that runs the stand-in, as harness/jobs/gate.ts would run growth.ts. */
function plantStuckMeasure(run: DryRun): string {
  const standin = join(run.root, "standin-growth.mjs");
  writeFileSync(standin, STANDIN);
  const prog = join(run.dir, "lab", "growth.progress.json");
  const spec = { what: "the gate's measures: growth", fixed: 1, of: "the measures the gate's checks read", arms: 1, chunks: [{ id: "growth", cmd: [process.execPath, standin, "{out}", "--progress", prog] }], chunkThreadSeconds: 1, workers: 1, wallBudget: 600 };
  const file = join(run.lanes.repo, "yard", "harness", "jobs", "gate.ts");
  mkdirSync(join(file, ".."), { recursive: true });
  writeFileSync(file, `console.log(${JSON.stringify(JSON.stringify({ stamp: "0123456789ab", spec }))});\n`);
  git(run.lanes.repo, ["add", "-A"]);
  git(run.lanes.repo, ["commit", "-qm", "the harness: a stand-in gate measures job"]);
  git(run.lanes.repo, ["push", "-q", "origin", "main"]);
  return prog;
}

const until = async (cond: () => boolean, ms = 60_000): Promise<void> => {
  const end = Date.now() + ms;
  while (!cond()) {
    if (Date.now() > end) throw new Error("timed out");
    await new Promise((r) => setTimeout(r, 200));
  }
};

const measuresRows = (j: readonly JournalRow[]) => j.filter((r) => r.event === "gate" && String(r.key).startsWith("measures|T5|r1|"));
const launched = (o: { readonly launches: readonly { readonly stage: string; readonly round: number; readonly part: number; readonly work: string }[] }) => o.launches.map((l) => `${l.stage} r${l.round} p${l.part} ${l.work}`);
const REGATE = 'pnpm yard advance --game probe --regate T5 --why "<what mended the measure>"';

describe("a stuck measure at one stage's gate (a live run stood so on 2026-12-15: the comment above)", () => {
  it("holds that stage alone: the slice's look round launches, the disk floor still stops every launch, and the regate reads the gate again", async () => {
    const run = new DryRun({ name: "T5's measure stuck while the slice waits for its look round", stops: [], verdicts: {}, work: {} }, [], { checks: [{ id: "balance.growth-pays", cls: "band", stage: "T5" }] });
    made.push(run);
    const prog = plantStuckMeasure(run);
    // The run as it stood: the probes' round returned and at their gate, the slice's build returned, each in its lane.
    let s = run.state();
    for (const id of ["T0", "T1", "T2", "T6", "T3", "T4"]) Object.assign(s.stages[id]!, { status: "done", outcome: "passed", started: run.now() });
    Object.assign(s.stages["T5"]!, { status: "gating", part: 1, started: run.now() });
    Object.assign(s.stages["T7"]!, { status: "ready", part: 1, started: run.now() });
    writeState(run.dir, s);
    for (const [id, parts] of [["T5", 2], ["T7", 1]] as const) {
      const r = startStage({ repo: run.lanes.repo, game: "probe", stage: id, now: run.now() });
      expect(r.ok, JSON.stringify(r.faults)).toBe(true);
      for (let p = 0; p < parts; p++) workInLane(run.lanes.repo, "probe", id, 1, p);
    }

    // The probes' gate starts its measures as a job; the slice's look round launches beside it.
    const first = await run.advance();
    expect(run.state().stages["T5"]!.hold).toBe(MEASURES_HOLD);
    expect(measuresRows(run.journal())).toHaveLength(1);
    expect(launched(first)).toEqual(["T7 r1 p1 look-fix"]);

    // The measure stops on its stuck chunk. The slice's launch line, not yet run, is printed again.
    const plan = readJobPlan(gateJobPlanFile(run.dir, "T5", 1))!;
    await until(() => existsSync(prog));
    writeFileSync(`${prog}.go`, "");
    await until(() => !jobAlive(plan));
    const out = await run.advance();
    s = run.state();
    expect(launched(out)).toEqual(["T7 r1 p1 look-fix"]);
    expect(out.standing).toBe("launches printed");
    expect([s.stages["T5"]!.status, s.stages["T5"]!.hold, s.stages["T5"]!.round, s.stages["T5"]!.loop.fix]).toEqual(["gating", STUCK_HOLD, 1, 0]);
    expect(s.halt).toMatchObject({ reason: "machine", stage: "T5" });
    expect(s.halt!.message).toContain(`It plays alone with: ${REPLAY}`);
    expect(out.lines.join("\n")).toContain(REGATE);
    expect(run.journal().some((r) => r.key === "round|T5|r2")).toBe(false);
    // Read again, the held stage starts no measure and reads no check, and the launch is printed again.
    const again = await run.advance();
    expect(launched(again)).toEqual(["T7 r1 p1 look-fix"]);
    expect(measuresRows(run.journal())).toHaveLength(1);
    expect(run.journal().some((r) => r.event === "cell" && r.stage === "T5")).toBe(false);

    // The disk floor stops the whole run: nothing launches, and the held stage's command is still printed.
    s = run.state();
    const t = new Tx(run.now());
    haltRun(s, t, "disk-floor", "T7", "This volume does not hold the plan with the floor.", false, `Free the disk, then the session runs \`pnpm yard advance --game probe --resume "<what was freed>"\`.`);
    writeState(run.dir, s);
    appendJournal(run.dir, t.rows);
    const floor = await run.advance();
    expect(floor.standing).toBe("halted");
    expect(launched(floor)).toEqual([]);
    expect(floor.lines.join("\n")).toContain(REGATE);
    expect(run.state().stages["T5"]!.hold).toBe(STUCK_HOLD);

    // Answered, the rest of the run goes on; the probes stay held, with their command.
    const freed = await run.advance({ resume: "freed the disk" });
    s = run.state();
    expect(launched(freed)).toEqual(["T7 r1 p1 look-fix"]);
    expect(s.halt).toBeNull();
    expect([s.stages["T5"]!.status, s.stages["T5"]!.hold]).toEqual(["gating", STUCK_HOLD]);
    expect(freed.lines.join("\n")).toContain(REGATE);
    expect(measuresRows(run.journal())).toHaveLength(1);

    // The regate lifts the hold, though no halt names the stage now, and reads the gate again with no round spent.
    const regated = await run.advance({ regate: { stage: "T5", why: "the stuck chunk's player mended" } });
    expect(regated.lines[0]).toMatch(/^regated T5: round 1's gate (is )?read again \(the stuck chunk's player mended\)/);
    expect(run.journal().some((r) => String(r.key).startsWith("by-hand|regate|T5|r1|"))).toBe(true);
    s = run.state();
    expect([s.stages["T5"]!.status, s.stages["T5"]!.round, s.stages["T5"]!.loop.fix]).toEqual(["gating", 1, 0]);
    expect(launched(regated)).toEqual(["T7 r1 p1 look-fix"]);
  });
});
