// The reading of a landed commit (run/reading.ts; BRIEF 5.89): the stage's loops, its checks and its long measures, in
// checkouts of that commit of its own, written part by part. On a scratch repository with a bare remote, the real
// `yard check` and `yard job`, the dry run's scripted checks, and a stand-in measure that writes the progress file the lab
// tools write (run/progress.ts). No agent and no model call runs.

import { appendFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { gateJobPlanFile, jobAlive, readJobPlan } from "../../run/job-start.ts";
import { gateSpecOf, type Part, type Reading, readCommit, readReading, treeOf } from "../../run/reading.ts";
import { DryRun } from "../dryrun/session.ts";
import { CONFIG_DIR, run as git } from "../stage/scratch.ts";

const made: DryRun[] = [];
afterAll(() => {
  for (const r of made) {
    for (const round of [1, 2]) {
      const plan = readJobPlan(gateJobPlanFile(r.dir, "T1", round));
      if (plan?.pid !== undefined && jobAlive(plan)) process.kill(plan.pid);
    }
    r.remove();
  }
  rmSync(CONFIG_DIR, { recursive: true, force: true });
});

const REPLAY = "pnpm discover:chunks one --game probe --key growth:a:30-39";

/** A stand-in lab tool: writes the progress file a lab tool writes, then finishes; waits to be let go; names a chunk stuck
 * and stops; or throws. Each start is a line beside its progress. */
const STANDIN = `import { appendFileSync, existsSync, mkdirSync, renameSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
const [out, , prog, mode] = process.argv.slice(2);
mkdirSync(dirname(prog), { recursive: true });
appendFileSync(prog + ".starts", process.pid + "\\n");
const now = () => new Date().toISOString();
const chunk = { key: "growth:a:30-39", arm: "with Temper", seeds: [30, 39] };
const base = { version: 1, tool: "discover:growth", game: "probe", pid: process.pid, started: now(), total: 4, cached: 0, fence: null, fenceWhy: "3 of 10 chunks played", stuck: [], stopped: null, error: null };
const put = (p) => { writeFileSync(prog + ".tmp", JSON.stringify({ ...base, updated: now(), ...p })); renameSync(prog + ".tmp", prog); };
const finish = () => { put({ state: "done", done: 4, running: [] }); writeFileSync(out, JSON.stringify({ tool: "discover:growth" })); };
put({ state: "running", done: 3, running: [{ ...chunk, started: now(), seconds: 0 }] });
if (mode === "stuck") {
  put({ state: "stopped", done: 3, fence: { basis: 10, q1: 30, q3: 40, iqr: 10, stuck: 70, stop: 140 }, fenceWhy: null, running: [], stopped: { fault: "lab.chunk-stuck", ...chunk, seconds: 150, replay: ${JSON.stringify(REPLAY)} } });
  process.exit(4);
} else if (mode === "fails") {
  put({ state: "failed", done: 3, running: [], error: "the measure threw" });
  console.error("the measure threw");
  process.exit(1);
} else if (mode === "held") {
  // It ends itself too once its run's folder is gone, so a job the test stopped leaves no process behind it.
  const t = setInterval(() => { if (!existsSync(dirname(prog))) process.exit(0); if (!existsSync(prog + ".go")) return; clearInterval(t); finish(); }, 100);
} else finish();
`;

type Fixture = { readonly run: DryRun; readonly prog: string; readonly read: (round?: number, commit?: string) => Promise<Reading>; readonly at: (round?: number, commit?: string) => Reading | null };

/** A run whose T1 has landed at the trunk's head, its band `balance.growth-pays` read off the stand-in measure. */
function landed(mode: "done" | "held" | "stuck" | "fails", verdicts: DryRun["script"]["verdicts"] = {}): Fixture {
  const run = new DryRun({ name: `a reading, ${mode}`, stops: [], verdicts, work: {} }, [], { checks: [{ id: "balance.growth-pays", cls: "band", stage: "T1", measures: ["growth"] }] });
  made.push(run);
  const standin = join(run.root, "standin-growth.mjs");
  writeFileSync(standin, STANDIN);
  const prog = join(run.dir, "lab", "growth.progress.json");
  const spec = { what: "the measures: growth", fixed: 1, of: "the measures the checks read", arms: 1, chunks: [{ id: "growth", cmd: [process.execPath, standin, "{out}", "--progress", prog, mode] }], chunkThreadSeconds: 1, workers: 1, wallBudget: 600 };
  const file = join(run.lanes.repo, "yard", "harness", "jobs", "gate.ts");
  mkdirSync(join(file, ".."), { recursive: true });
  // As gate.ts prints under `--stamp`: the spec and the name of what its measures rest on.
  writeFileSync(file, `console.log(${JSON.stringify(JSON.stringify({ stamp: "0123456789ab", spec }))});\n`);
  commit(run, "the harness: a stand-in measures job");
  Object.assign(process.env, run.env());
  const head = git(run.lanes.repo, ["rev-parse", "HEAD"]).trim();
  return {
    run,
    prog,
    read: (round = 1, at = head) => readCommit({ repo: run.lanes.repo, runs: run.runs, game: run.game, stage: "T1", round, commit: at, changed: [], harness: run.harness.dir, full: false, workers: 1, say: () => undefined }),
    at: (round = 1, at = head) => readReading(run.dir, "T1", round, at),
  };
}

function commit(run: DryRun, subject: string): string {
  git(run.lanes.repo, ["add", "-A"]);
  git(run.lanes.repo, ["commit", "-q", "--allow-empty", "-m", subject]);
  return git(run.lanes.repo, ["rev-parse", "HEAD"]).trim();
}
const until = async (cond: () => boolean, ms = 120_000): Promise<void> => {
  const end = Date.now() + ms;
  while (!cond()) {
    if (Date.now() > end) throw new Error("timed out");
    await new Promise((r) => setTimeout(r, 200));
  }
};
const starts = (f: Fixture): number => (existsSync(`${f.prog}.starts`) ? readFileSync(`${f.prog}.starts`, "utf8").split("\n").filter(Boolean).length : 0);
const ids = (p: Part | null): readonly (readonly [string, string])[] => (p?.state === "read" ? p.seen.map((s) => [s.id, s.kind] as const) : []);
const why = (p: Part | null): string => (p?.state === "not read" ? p.why : "");

describe("a landed commit's reading", () => {
  it("reads the commit it was given while the trunk moves on, in a checkout of its own that it leaves behind it nowhere", async () => {
    const f = landed("done", { "dry.t1-band": { "*": { state: "fail", value: 10, interval: [8, 12] } } });
    const given = git(f.run.lanes.repo, ["rev-parse", "HEAD"]).trim();
    commit(f.run, "the trunk moves on");
    f.run.lanes.loop("fail-test|harness tests|harness/test/vitest.config.ts|graph.test.ts|holds every edge");
    const r = await f.read(1, given);
    expect(r.commit).toBe(given);
    // The words lane's loop ran once, at that commit, outside every lane.
    const tree = treeOf(f.run.lanes.repo, f.run.game, "reading");
    expect(f.run.lanes.runsOf("loop")).toEqual([expect.stringMatching(new RegExp(`/${f.run.game}/scratch/reading/yard ${given}$`))]);
    expect(r.checks?.state === "read" && r.checks.seen.map((s) => s.id)).toEqual(["dry.t1-band"]);
    // A test of the harness's own is not the game's to mend.
    expect(r.loops?.state === "read" && r.loops.seen).toMatchObject([{ id: "loop:harness tests", kind: "test", foreign: true, what: expect.stringContaining("graph.test.ts > holds every edge") }]);
    expect(r.measures).toMatchObject({ state: "read", seen: [], passed: ["balance.growth-pays"] });
    expect(existsSync(tree)).toBe(false);
    expect(git(f.run.lanes.repo, ["worktree", "list"])).not.toMatch(/scratch\/(reading|measuring)/);
  });

  it("writes what its loops and checks found before its measures are made, and a second reading of the game waits its turn to measure", async () => {
    const f = landed("held", { "dry.t1": { "*": { state: "fail", evidence: "a claim with no tag" } } });
    const first = f.read(1);
    await until(() => (f.at(1)?.checks ?? null) !== null && starts(f) === 1);
    expect(ids(f.at(1)!.checks)).toEqual([["dry.t1", "rule"]]);
    expect(f.at(1)!.measures).toBeNull();
    // The next round lands and is read: its loops and checks at once, its measures after the first's.
    const next = commit(f.run, "the next round");
    const second = f.read(2, next);
    await until(() => (f.at(2, next)?.checks ?? null) !== null);
    await new Promise((r) => setTimeout(r, 2000));
    expect([starts(f), f.at(2, next)!.measures]).toEqual([1, null]);
    writeFileSync(`${f.prog}.go`, "");
    expect((await first).measures).toMatchObject({ state: "read" });
    // The same measures under the same key: the first job's chunk stands, and nothing is played again.
    expect((await second).measures).toMatchObject({ state: "read", passed: ["balance.growth-pays"] });
    expect(starts(f)).toBe(1);
  });

  it("started again for the same commit, goes on from what it wrote", async () => {
    const f = landed("done");
    await f.read(1);
    const loops = f.run.lanes.runsOf("loop").length;
    appendFileSync(`${f.prog}.starts`, "");
    await f.read(1);
    expect([f.run.lanes.runsOf("loop").length, starts(f)]).toEqual([loops, 1]);
  });

  it("a measure whose tool throws at every start, or stops on a stuck chunk, is not read, with its log or its command named", async () => {
    const fails = landed("fails");
    const r = await fails.read(1);
    expect(why(r.measures)).toMatch(/^its job ended with no result 2 times \(its log: jobs\/T1\/r1\/gate\/0123456789ab\.log\): /);
    expect([r.loops?.state, r.checks?.state]).toEqual(["read", "read"]);
    const stuck = landed("stuck");
    expect(why((await stuck.read(1)).measures)).toContain(REPLAY);
  });

  it("a loop the machine alone failed is not read, and accuses nobody", async () => {
    const f = landed("done");
    f.run.lanes.loop("machine");
    expect(ids((await f.read(1)).loops)).toEqual([["loop:the words loop", "not read"]]);
  });
});

describe("the measures job's spec as the reading takes it", () => {
  it("is the stamp with the spec, a bare spec from a commit whose harness gives none, or nothing to make", () => {
    expect(gateSpecOf(`a line\n${JSON.stringify({ stamp: "0123456789ab", spec: { fixed: 1 } })}\n`)).toEqual({ spec: { fixed: 1 }, stamp: "0123456789ab" });
    expect(gateSpecOf(`${JSON.stringify({ fixed: 1, chunks: [] })}\n`)).toEqual({ spec: { fixed: 1, chunks: [] }, stamp: null });
    for (const nothing of ["null\n", "", "not json"]) expect(gateSpecOf(nothing)).toEqual({ spec: null, stamp: null });
  });
});
