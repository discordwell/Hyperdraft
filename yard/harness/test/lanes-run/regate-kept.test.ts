// A regate reads again only what its round's failure asks for (BRIEF 5.46, LN377: a measured gate is measured in full
// once). The second game's A3, 2026-12-18: its round 2 checks all passed or were carried and its end alone said no; the
// paths were granted on the trunk and the session regated it. The regate merged the trunk into the lane and read the gate
// whole, and since another game's stage had merged a change to the rules' and the players' shared code, the measures'
// key (jobs/gate.ts `measuresStamp`) moved and its measures were made again for six hours, with no check to read again.
// Through real lanes on the dry run's scratch repository, a stand-in measure and a stand-in stamp the trunk moves:
// - a round whose end alone said no has its end read again on the checks' reading it made: no check, no measure;
// - a round that failed on a check is read whole: its measures are kept where the trunk moved nothing they rest on, and
//   made again where it did.

import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import type { JournalRow } from "../../run/journal.ts";
import { gateJobPlanFile, jobAlive, readJobPlan } from "../../run/job-start.ts";
import { MEASURES_HOLD } from "../../run/state.ts";
import { NO_INLINE_MEASURE, type VerdictFile } from "../../run/verdict.ts";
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
const MEASURED = { state: "pass", env: { [NO_INLINE_MEASURE]: "1" } } as const;
const FIXED = "harness/fixed-check.txt";

/** A measure that writes its result at once. */
const MEASURE = `import { writeFileSync } from "node:fs";
writeFileSync(process.argv[2], JSON.stringify({ tool: "a stand-in measure" }));
`;

/** The trunk's gate job, as harness/jobs/gate.ts gives it under `--stamp`: the stand-in measure, named by `stamp`. */
function plantMeasures(run: DryRun, stamp: string): void {
  const tool = join(run.root, "measure.mjs");
  writeFileSync(tool, MEASURE);
  const spec = { what: "the gate's measures: a stand-in", fixed: 1, of: "the measures the gate's checks read", arms: 1, chunks: [{ id: "growth", cmd: [process.execPath, tool, "{out}"] }], chunkThreadSeconds: 1, workers: 1, wallBudget: 600 };
  onTrunk(run, { "harness/jobs/gate.ts": `console.log(${JSON.stringify(JSON.stringify({ stamp, spec }))});\n` }, `the harness: a stand-in gate job, its measures named ${stamp}`);
}

/** Writes files under the trunk's yard/, commits and pushes them. */
function onTrunk(run: DryRun, files: Readonly<Record<string, string>>, subject: string): void {
  for (const [path, text] of Object.entries(files)) {
    const f = join(run.lanes.repo, "yard", path);
    mkdirSync(dirname(f), { recursive: true });
    writeFileSync(f, text);
  }
  git(run.lanes.repo, ["add", "-A"]);
  git(run.lanes.repo, ["commit", "-qm", subject]);
  git(run.lanes.repo, ["push", "-q", "origin", "main"]);
}

/** The trunk moves what the measures rest on (as another game's stage merging shared rules moves the stamp). */
function moveStamp(run: DryRun, from: string, to: string): void {
  const f = join(run.lanes.repo, "yard", "harness", "jobs", "gate.ts");
  onTrunk(run, { "harness/jobs/gate.ts": readFileSync(f, "utf8").replace(from, to) }, "another game's stage merges shared rules");
}

const until = async (cond: () => boolean, ms = 30_000): Promise<void> => {
  const end = Date.now() + ms;
  while (!cond()) {
    if (Date.now() > end) throw new Error("timed out");
    await new Promise((r) => setTimeout(r, 200));
  }
};

/** Drives T1 to its first gate's measures, waits for the job to end, and reads the gate. */
async function firstGate(run: DryRun): Promise<void> {
  const measures = () => ofKind(run.journal(), "gate").filter((r) => String(r.key).startsWith("measures|T1|r1|"));
  await drive(run, () => undefined, () => measures().length > 0);
  const plan = readJobPlan(gateJobPlanFile(run.dir, "T1", 1))!;
  await until(() => !jobAlive(plan));
  await run.advance();
}

const jobs = (run: DryRun): readonly string[] => ofKind(run.journal(), "gate").filter((r) => String(r.key).startsWith("measures|T1|")).map((r) => String(r.key));

describe("a regate of a round whose checks let it end and whose end alone said no", () => {
  it("reads the end again on the checks' reading the round made: no check runs and no measure is made, though the trunk moved what the measures rest on", async () => {
    const run = new DryRun({ name: "a regate of an end alone", stops: [], verdicts: { "balance.growth-pays": { "*": MEASURED } }, work: {} }, [], { checks: [{ id: "balance.growth-pays", cls: "band", stage: "T1" }] });
    made.push(run);
    plantMeasures(run, "0123456789ab");
    // The end says no: the loop at the merged head is red, which a fix round would be opened for.
    run.lanes.loop("fail");
    await firstGate(run);
    expect(ofKind(run.journal(), "gate").find((r) => r.key === "gate|T1|r1")).toMatchObject({ blocking: ["run.stage-end"] });
    const failed = run.state().stages["T1"]!;
    expect([failed.round, failed.status, failed.loop.fix]).toEqual([2, "ready", 1]);
    const gateLog = join(run.dir, "results", "T1", "r1", "gate.log");
    const checksRead = readFileSync(gateLog, "utf8");
    const cells = ofKind(run.journal(), "cell").filter((r) => r.stage === "T1" && r["check"] === "balance.growth-pays").length;

    // The end's cause is mended, and the trunk has moved the measures' key since they were made.
    run.lanes.loop("pass");
    moveStamp(run, "0123456789ab", "ba9876543210");
    const out = await run.advance({ regate: { stage: "T1", why: "the loop mended on the trunk" } });
    expect(out.lines[0]).toMatch(/^regated T1: round 1's gate read again \(the loop mended on the trunk\); T1 is done \(passed\), with no round spent$/);
    const t1 = run.state().stages["T1"]!;
    expect([t1.status, t1.outcome, t1.round, t1.loop.fix]).toEqual(["done", "passed", 1, 0]);
    // No job under the trunk's key, and the checks' own log is the round's, unread again.
    expect(jobs(run)).toEqual(["measures|T1|r1|0123456789ab|1"]);
    expect(run.state().stages["T1"]!.hold).toBeNull();
    expect(readFileSync(gateLog, "utf8")).toBe(checksRead);
    const j = run.journal();
    expect(ofKind(j, "by hand").find((r) => String(r.key).startsWith("by-hand|regate|T1|r1"))?.["what"]).toMatch(/^read T1's round 1 end again, on the reading of its checks it made, at the trunk /);
    // The reading is the round's: each check stands as it was read, and the end's refusal is taken out of it.
    expect(ofKind(j, "cell").filter((r) => r.stage === "T1" && r["check"] === "balance.growth-pays").length).toBe(cells + 1);
    const file = JSON.parse(readFileSync(join(run.dir, "verdicts", "T1.json"), "utf8")) as VerdictFile;
    expect(file.verdicts.map((v) => v.check)).toContain("balance.growth-pays");
    expect(file.verdicts.map((v) => v.check)).not.toContain("run.stage-end");
    expect(file.verdicts.every((v) => v.state === "pass")).toBe(true);
    expect(file.blocking).toEqual([]);
    expect(ofKind(j, "gate").filter((r) => r.stage === "T1" && String(r.key).startsWith("gate|T1|r1")).map((r) => r["blocking"])).toEqual([["run.stage-end"], []]);
    // The end took the trunk and merged the round's work.
    expect(git(run.lanes.repo, ["show", "main:yard/games/probe/wiki/T1-r1-p0.md"])).toBe("T1 round 1 part 0\n");
    expect(git(run.lanes.repo, ["show", "main:yard/harness/jobs/gate.ts"])).toContain("ba9876543210");
  });
});

describe("a regate of a round that failed on a check", () => {
  const twoChecks = (name: string): DryRun => new DryRun({ name, stops: [], verdicts: { "dry.t1": { "*": { state: "pass", needs: FIXED } }, "balance.growth-pays": { "*": MEASURED } }, work: {} }, [], { checks: [{ id: "balance.growth-pays", cls: "band", stage: "T1" }] });

  it("reads the gate whole on the trunk's check, and reads the measures it kept where the trunk moved nothing they rest on", async () => {
    const run = twoChecks("a regate whose measures stand");
    made.push(run);
    plantMeasures(run, "0123456789ab");
    await firstGate(run);
    expect(ofKind(run.journal(), "gate").find((r) => r.key === "gate|T1|r1")).toMatchObject({ blocking: ["dry.t1"] });
    onTrunk(run, { [FIXED]: "the fix\n" }, "the harness: the check fixed");
    const out = await run.advance({ regate: { stage: "T1", why: "the check fixed on the trunk" } });
    expect(out.lines[0]).toMatch(/T1 is done \(passed\), with no round spent$/);
    expect(jobs(run)).toEqual(["measures|T1|r1|0123456789ab|1"]);
    expect(ofKind(run.journal(), "by hand").find((r) => String(r.key).startsWith("by-hand|regate|T1|r1"))?.["what"]).toMatch(/^read T1's round 1 gate again at the trunk /);
  });

  it("reads the gate whole and makes its measures again where the trunk moved what they rest on", async () => {
    const run = twoChecks("a regate whose measures moved");
    made.push(run);
    plantMeasures(run, "0123456789ab");
    await firstGate(run);
    expect(ofKind(run.journal(), "gate").find((r) => r.key === "gate|T1|r1")).toMatchObject({ blocking: ["dry.t1"] });
    onTrunk(run, { [FIXED]: "the fix\n" }, "the harness: the check fixed");
    moveStamp(run, "0123456789ab", "ba9876543210");
    const out = await run.advance({ regate: { stage: "T1", why: "the check fixed on the trunk" } });
    expect(out.lines[0]).toMatch(/its measures run first as a job in its lane/);
    expect(jobs(run)).toEqual(["measures|T1|r1|0123456789ab|1", "measures|T1|r1|ba9876543210|1|regate1"]);
    expect(run.state().stages["T1"]!.hold).toBe(MEASURES_HOLD);
    const plan = readJobPlan(gateJobPlanFile(run.dir, "T1", 1))!;
    await until(() => !jobAlive(plan));
    await run.advance();
    const t1 = run.state().stages["T1"]!;
    expect([t1.status, t1.outcome, t1.round]).toEqual(["done", "passed", 1]);
  });
});
