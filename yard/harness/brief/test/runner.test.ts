// BUILD.md N3, through the runner with stub agents: `advance` launches a stage with generated briefs; the stage's
// shape runs; an agent killed mid-stage is revived by the revive skill's own tool (`wf_revive.py`) and the stage
// completes; a note appended mid-stage shows as `taken` in the result; a row nobody takes turns `advance` red after
// one cycle. No agent and no model call runs: StubClaude stands in for the workflow runtime and writes the records
// Claude Code writes, which `advance` and `wf_revive.py` read.
//
// `advance` runs from a mirror of the harness with N3's edits applied (integrate.ts), or from the real file once the
// integrator has applied them.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { AdvanceOptions, AdvanceOut, Launch } from "../../cmd/advance.ts";
import { main as note } from "../../cmd/note.ts";
import { readJournal } from "../../run/journal.ts";
import { initRun, readState } from "../../run/state.ts";
import { scriptedHarness } from "../../test/dryrun/registry.ts";
import { laneRepo } from "../../test/lanes-run/repo.ts";
import { CONFIG_DIR } from "../../test/stage/scratch.ts";
import { mirrorHarness } from "../integrate.ts";
import { readLateNotes } from "../late-notes.ts";
import { homeRelative } from "../worker.ts";
import { briefOf, type Call, StubClaude } from "./runtime.ts";
import { testDir } from "../../../packages/tmp/src/test.ts";

const WF_REVIVE = join(homedir(), ".claude", "skills", "revive-workflow-agents", "wf_revive.py");
const scratch = testDir("yard-n3-runner-");
const home = join(scratch, "home");
const runs = join(scratch, "runs");
const game = "probe";
const dir = join(runs, game);
const worker = join(scratch, "poteto-mode");
const at = (h: number) => new Date(Date.parse("2026-12-07T00:00:00Z") + h * 3_600_000).toISOString();

type Out = AdvanceOut & { readonly notes: readonly string[] };
type Advance = { advance: (o: AdvanceOptions) => Promise<Out>; main: (argv: readonly string[]) => Promise<number> };
let adv: Advance;
const stub = new StubClaude(home);
const harness = scriptedHarness();
const mirror = mirrorHarness();
// The repository whose lanes the stages run in (N6): a scratch one, with a bare remote.
const lanes = laneRepo();
afterAll(() => {
  harness.remove();
  mirror.remove();
  lanes.remove();
  rmSync(CONFIG_DIR, { recursive: true, force: true });
  rmSync(scratch, { recursive: true, force: true });
});

async function quiet<T>(f: () => Promise<T>): Promise<{ value: T; out: string }> {
  const out: string[] = [];
  const { log, error } = console;
  console.log = (...a: unknown[]) => void out.push(a.join(" "));
  console.error = console.log;
  try {
    return { value: await f(), out: out.join("\n") };
  } finally {
    console.log = log;
    console.error = error;
  }
}

const advance = (h: number, extra: Partial<AdvanceOptions> = {}): Promise<Out> =>
  adv.advance({ game, runs, repo: lanes.repo, harness: harness.dir, claude: stub.projects, now: at(h), workers: 1, launched: [], resume: null, sent: [], ...extra });
const advanceExit = async (h: number): Promise<number> =>
  (await quiet(() => adv.main(["--game", game, "--runs", runs, "--repo", lanes.repo, "--harness", harness.dir, "--claude", stub.projects, "--now", at(h)]))).value;
const yardNote = (h: number, ...argv: string[]) => quiet(() => note(["--game", game, "--runs", runs, "--now", at(h), ...argv]));
const workflowOf = (l: Launch) => (l.line as { workflow: { scriptPath: string; args: Record<string, unknown> } }).workflow;
const nameOf = (c: Call | string) => (typeof c === "string" ? c : c.label).split(":").at(-1)!;

/** A stub agent that does what its brief says about late notes: reads the file before it finishes and lists every
 * row, taking the ones `takes` says it takes. */
const agent = (o: { takes?: (row: string, c: Call) => boolean; also?: (c: Call) => Record<string, unknown> | "stall"; before?: (c: Call) => void } = {}) => (c: Call): unknown => {
  if (c.label.startsWith("probe:")) return "ok";
  if (!existsSync(briefOf(c))) throw new Error(`no brief at ${briefOf(c)}`);
  o.before?.(c);
  const more = o.also?.(c) ?? {};
  if (more === "stall") throw new Error("agent stalled on all 6 attempts (no progress for 600000ms each)");
  const late_notes = readLateNotes(dir).map((r) => (o.takes?.(r.id, c) ? { id: r.id, status: "taken", how: `${nameOf(c)} did it` } : { id: r.id, status: "not mine", how: "not this seat's" }));
  return { report: `results/${nameOf(c)}.md`, late_notes, found: [], open: [], left: [], ...more };
};

function wfRevive(verb: string, runId: string, ...rest: string[]): string {
  const r = spawnSync("python3", [WF_REVIVE, verb, "--session", stub.session, "--runs", runId, ...rest], { encoding: "utf8", env: { ...process.env, HOME: home, CLAUDE_CODE_SESSION_ID: "" } });
  if (r.status !== 0) throw new Error(`wf_revive.py ${verb}: ${r.stderr}`);
  return r.stdout;
}

beforeAll(async () => {
  mkdirSync(worker, { recursive: true });
  writeFileSync(join(worker, "worker.md"), "You are working for the operator.\n");
  writeFileSync(join(scratch, "script.json"), "{}");
  Object.assign(process.env, { YARD_WORKER_MD: worker, YARD_DRYRUN_STATE: join(dir, "state.json"), YARD_DRYRUN_SCRIPT: join(scratch, "script.json") });
  adv = (await import(pathToFileURL(mirror.advance).href)) as Advance;
  initRun(dir, { game, theme: "a run with stub agents", stops: [], created: at(0) });
}, 60_000);

describe.skipIf(!existsSync(WF_REVIVE))("a stage through the runner, with stub agents", () => {
  let t1: Launch;
  let firstRun = "";
  let reviveFile = "";

  it("advance launches the first shape with generated briefs, worker.md's folder and the seats in its args", async () => {
    let out = await advance(0);
    expect(out.launches.map((l) => [l.stage, l.work])).toEqual([["T0", "session"]]);
    mkdirSync(join(dir, "results", "T0", "r1"), { recursive: true });
    writeFileSync(join(dir, "results", "T0", "r1", "p0.json"), "{}");
    out = await advance(1);
    t1 = out.launches.find((l) => l.stage === "T1")!;
    const wf = workflowOf(t1);
    expect(wf.scriptPath).toMatch(/harness\/shapes\/build\.js$/);
    expect(wf.args["worker"]).toBe(worker);
    expect(Object.keys(wf.args["agents"] as object)).toEqual(["architect", "unit", "integrator", "verifier", "fixer"]);
    const brief = readFileSync(join(String(wf.args["briefs"]), "architect.md"), "utf8");
    expect(brief.split("\n")[0]).toBe(`Read ${homeRelative(worker)}/worker.md before anything else.`);
    expect(brief).toContain("`dry.t1` (gate)");
  });

  it("an agent killed mid-stage stops its unit; the run returns a stopped list and advance prints a revive line", async () => {
    firstRun = stub.nextRunId();
    await advance(1, { launched: [["T1", firstRun]] });
    const wf = workflowOf(t1);
    const ran = await stub.run(wf.scriptPath, wf.args, agent({ also: (c) => (nameOf(c) === "architect" ? { units: [{ name: "engine", paths: ["a"] }, { name: "content", paths: ["b"] }] } : nameOf(c) === "unit-2-content" ? "stall" : {}) }));
    expect(ran.labels.filter((l) => !l.startsWith("probe:")).map(nameOf)).toEqual(["architect", "unit-1-engine", "unit-2-content"]);
    expect((ran.result!["stopped"] as { label: string }[]).map((s) => s.label)).toEqual(["T1.r1.p0:unit:unit-2-content"]);
    const out = await advance(2);
    expect(out.revive.map((r) => r.stage)).toEqual(["T1"]);
    expect(out.revive[0]!.line).toMatch(/follow the revive-workflow-agents skill; never start it fresh/);
    expect(readState(dir).stages["T1"]!.status).toBe("running");
  });

  it("the skill revives it from its transcript, and its rerun calls no agent for any finished stage", async () => {
    const plan = wfRevive("plan", firstRun).trim().split("\n").map((l) => JSON.parse(l) as { stage?: string; action?: string });
    expect(plan.filter((p) => p.stage).map((p) => [nameOf(p.stage!), p.action])).toEqual([
      ["architect", "reuse"],
      ["unit-1-engine", "reuse"],
      ["unit-2-content", "revive"],
      ["probe", "ignore"],
    ]);
    const staged = wfRevive("stage", firstRun, "--all-dead");
    reviveFile = /report: (\S+)/.exec(staged)![1]!;
    expect(staged).toMatch(/schema: \S+\.schema\.json/);
    // The SendMessage the skill sends: the same agent finishes its unit and writes its report, fitting its schema.
    writeFileSync(reviveFile, JSON.stringify({ report: "results/unit-2-content.md", late_notes: [], found: [], open: [], left: [] }));
    expect(wfRevive("plan", firstRun)).toMatch(/"stage": "T1\.r1\.p0:unit:unit-2-content", "action": "reuse", "id": "\w+", "why": "its revived agent's report"/);
  });

  it("the rerun completes the stage; a note appended mid-stage shows as taken in its result", async () => {
    const rerun = JSON.parse(wfRevive("rerun", firstRun).trim().split("\n").find((l) => l.includes('"workflow"'))!) as { workflow: { scriptPath: string; args: unknown } };
    expect(readFileSync(rerun.workflow.scriptPath, "utf8")).toMatch(/^const DONE = \{.*\} \/\/ wf-revive:done \(from wf_stub-001\)$/m);
    const second = stub.nextRunId();
    await advance(2.5, { launched: [["T1", second]] });
    const ran = await stub.run(
      rerun.workflow.scriptPath,
      rerun.workflow.args,
      agent({
        // The owner says something while the integrator works; the integrator reads the file before it finishes.
        before: (c) => void (nameOf(c) === "integrator" && yardNote(2.75, "--by", "owner", "--mark", "instruction", "--binding", "kept", "Every unit's paths are named in its commit.")),
        takes: (row, c) => row === "LN1" && nameOf(c) === "integrator",
      }),
    );
    expect(ran.labels.map(nameOf)).toEqual(["integrator", "verifier"]);
    expect(ran.result!["stopped"]).toEqual([]);
    expect(ran.result!["late_notes"]).toEqual([{ id: "LN1", status: "taken", by: ["integrator: taken (integrator did it)", "verifier: not mine (not this seat's)"] }]);
    const out = await advance(3);
    const s = readState(dir);
    expect(s.stages["T1"]!.status).toBe("done");
    expect(readJournal(dir).some((r) => r.event === "merge" && r.stage === "T1")).toBe(true);
    const p0 = JSON.parse(readFileSync(join(dir, "results", "T1", "r1", "p0.json"), "utf8")) as { late_notes: unknown; agents: { name: string }[] };
    expect(p0.late_notes).toEqual([{ id: "LN1", status: "taken", by: ["integrator: taken (integrator did it)", "verifier: not mine (not this seat's)"] }]);
    expect(p0.agents.map((a) => a.name)).toEqual(["architect", "unit-1-engine", "unit-2-content", "integrator", "verifier"]);
    expect(readJournal(dir).filter((r) => r.key === "note-taken|LN1")).toHaveLength(1);
    expect(out.notes).toEqual([]);
    // The next stage's briefs, written at launch, carry the row.
    const t2 = workflowOf(out.launches.find((l) => l.stage === "T2")!);
    expect(readFileSync(join(String(t2.args["briefs"]), "synthesis.md"), "utf8")).toContain("`LN1` is in `run/late-notes.md` now.");
  });

  it("a row nobody takes is open while its cycle is out, then turns advance red; placing it clears the red", async () => {
    const t2 = workflowOf((await advance(3)).launches.find((l) => l.stage === "T2")!);
    const third = stub.nextRunId();
    await advance(4, { launched: [["T2", third]] });
    await yardNote(4.5, "--by", "owner", "--mark", "instruction", "--binding", "kept", "Every enemy has a picture of its own.");
    expect((await advance(4.75)).notes).toEqual([]);
    expect(await advanceExit(4.75)).toBe(0);

    const ran = await stub.run(t2.scriptPath, t2.args, agent());
    expect((ran.result!["late_notes"] as { id: string; status: string }[]).map((n) => [n.id, n.status])).toEqual([["LN1", "not mine"], ["LN2", "not mine"]]);
    const out = await advance(6);
    expect(readState(dir).stages["T2"]!.status).toBe("done");
    expect(out.notes).toHaveLength(1);
    expect(out.notes[0]).toMatch(/^red: late note LN2 \("Every enemy has a picture of its own\."\) was taken by no stage in one cycle \(not mine: T2 r1 p0\)/);
    expect(await advanceExit(6)).toBe(1);
    expect(readFileSync(join(dir, "STATUS.md"), "utf8")).toContain("Late notes: 2 rows; 1 taken, 0 placed, 0 open, 1 red (LN2: back to intake).");
    await advance(6);
    expect(readJournal(dir).filter((r) => r.key === "note-red|LN2")).toHaveLength(1);

    await yardNote(6.5, "--place", "LN2=G3");
    expect((await advance(6.5)).notes).toEqual([]);
    expect(await advanceExit(6.5)).toBe(0);
  });
});
