// BUILD.md N1's check: a dry run of the whole graph with stub agents and a scripted registry. No agent and no
// model call runs. Each scenario walks graph.ts from T0 with `advance`, a stub session and scripted verdicts.

import { spawn, spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { STAGES } from "../../graph.ts";
import type { JournalRow } from "../../run/journal.ts";
import { LANES, readRecord } from "../../run/lanes.ts";
import { CONFIG_DIR, run as git } from "../stage/scratch.ts";
import { HALTS, readState, writeState } from "../../run/state.ts";
import { assignAsk, closeAsk } from "../../cmd/ask.ts";
import { YARD } from "../toy.ts";
import { BOUND, CLEAN, NO_STOPS, SHORT_OF_GO, SLOW_GATE, STOPS } from "./scripts.ts";
import { DryRun, digest, drive, step, walkApart } from "./session.ts";

type Ran = { readonly run: DryRun; readonly fails: string[]; readonly steps: number };


const ofKind = (j: readonly JournalRow[], event: string) => j.filter((r) => r.event === event);
const maybe = (file: string): string => (existsSync(file) ? readFileSync(file, "utf8") : "");
const first = (j: readonly JournalRow[], pred: (r: JournalRow) => boolean): number => j.findIndex(pred);

const ran: Record<string, Ran> = {};
beforeAll(async () => {
  // Through real lanes (N6) a walk costs minutes of git, so three walk side by side, each on a thread of its own.
  const queue = [NO_STOPS, STOPS, BOUND, CLEAN, SHORT_OF_GO];
  const next = async (): Promise<void> => {
    const s = queue.shift();
    if (s === undefined) return;
    const { run, fails } = await walkApart(s, s === BOUND);
    ran[s.name] = { run, fails, steps: run.outs.length };
    return next();
  };
  await Promise.all([next(), next(), next()]);
}, 1_800_000);
afterAll(() => {
  Object.values(ran).forEach((r) => r.run.remove());
  rmSync(CONFIG_DIR, { recursive: true, force: true });
});

describe("the whole graph with no stops", () => {
  const j = () => ran[NO_STOPS.name]!.run.journal();

  it("walks every stage of graph.ts to the end and finishes", () => {
    const { run } = ran[NO_STOPS.name]!;
    expect(run.outs.at(-1)!.standing).toBe("finished");
    const s = run.state();
    for (const g of STAGES) expect(s.stages[g.id]!.status, g.id).toBe("done");
    expect(new Set(ofKind(j(), "merge").map((r) => r.stage))).toEqual(new Set(STAGES.map((g) => g.id)));
  });

  it("the journal holds every cell of 2.6", () => {
    const cells = new Set(ofKind(j(), "cell").map((r) => `${String(r["cls"])} ${String(r["state"])}`));
    for (const cls of ["gate", "band", "advisory"]) for (const state of ["pass", "fail", "blind", "undecided", "untrusted"]) expect(cells, `${cls} ${state}`).toContain(`${cls} ${state}`);
    const cell = (cls: string, state: string) => ofKind(j(), "cell").find((r) => r["cls"] === cls && r["state"] === state)!;
    expect(cell("gate", "undecided")["then"]).toMatch(/^Not allowed: a gate must be decidable/);
    expect(cell("band", "blind")["then"]).toMatch(/No change may be made from the blind reading/);
    // A gate read untrusted: no merge, and the stage that renews the certificate runs first.
    const untrusted = cell("gate", "untrusted");
    expect(untrusted.stage).toBe("A6");
    const renew = first(j(), (r) => r.event === "round" && r.stage === "A5" && r["role"] === "renew-certificate");
    const after = first(j(), (r) => r.event === "round" && r.stage === "A6" && r["role"] === "after-renewal");
    expect(renew).toBeGreaterThan(j().indexOf(untrusted));
    expect(first(j(), (r) => r.event === "merge" && r.stage === "A5" && r.round === 2)).toBeLessThan(first(j(), (r) => r.event === "started" && r.stage === "A6" && r.round === 2));
    expect(after).toBeGreaterThan(0);
  });

  it("the journal holds, in order: a premise attack; a step back; a step-back bound; the degraded mode through to a page graded 'complete, untuned'; one halt with its message", () => {
    const at = {
      premise: first(j(), (r) => r.event === "premise"),
      stepBack: first(j(), (r) => r.event === "step-back"),
      bound: first(j(), (r) => r.event === "bound"),
      degraded: first(j(), (r) => r.event === "degraded"),
      page: first(j(), (r) => r.event === "page" && r.stage === "F8"),
      halt: first(j(), (r) => r.event === "halt"),
    };
    const order = Object.values(at);
    expect(order.every((i) => i >= 0), JSON.stringify(at)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(j()[at.premise]).toMatchObject({ stage: "A1", round: 5 });
    expect(j()[at.stepBack]).toMatchObject({ stage: "A1", to: "T3" });
    expect(j()[at.bound]).toMatchObject({ stage: "F2", to: "A3" });
    expect(j()[at.degraded]).toMatchObject({ stage: "F2" });
    expect(j()[at.page]).toMatchObject({ grade: "complete, untuned" });
    // The page itself, first line, and why.
    const page = readFileSync(join(ran[NO_STOPS.name]!.run.dir, "stops", "3", "page.md"), "utf8").split("\n");
    expect(page[0]).toBe("Grade: complete, untuned");
    expect(page[1]).toMatch(/the reference level is closed since F2/);
    expect(page.join("\n")).toContain("Every stamp on this page reads untrusted");
    // One halt, and its one message, sent once by the session.
    const halts = ofKind(j(), "halt");
    expect(halts).toHaveLength(1);
    expect(halts[0]).toMatchObject({ stage: "F8", reason: "gate-red" });
    const message = ofKind(j(), "message").filter((r) => r.key === `message|${halts[0]!.key}`);
    expect(message).toHaveLength(1);
    expect(String(message[0]!["message"])).toContain(HALTS["gate-red"]);
    expect(ran[NO_STOPS.name]!.run.sent.filter((m) => m.includes("halted"))).toHaveLength(1);
    // The owner's answer is a `by hand` row, and the run goes on to the end.
    expect(first(j(), (r) => r.event === "by hand")).toBeGreaterThan(at.halt);
    expect(ofKind(j(), "finished")).toHaveLength(1);
  });

  it("a stopped list prints a revive instruction, and the stage is revived, never started fresh", () => {
    const failed = ofKind(j(), "failed").find((r) => r.stage === "W1")!;
    expect(failed).toBeDefined();
    const starts = ofKind(j(), "started").filter((r) => r.stage === "W1" && r.round === 1 && r["part"] === 0);
    expect(starts.map((r) => r["run"])).toEqual([failed["run"], expect.stringMatching(/^wf_W1-r1-p0-/)]);
    expect(starts[1]!["run"]).not.toBe(failed["run"]);
    // No second round was opened for it: the same round carried on.
    expect(ofKind(j(), "round").some((r) => r.stage === "W1" && r.round === 2 && r["role"] !== "rerun")).toBe(false);
    expect(ran[NO_STOPS.name]!.run.outs.some((o) => o.revive.some((r) => r.stage === "W1" && /revive-workflow-agents skill; never start it fresh/.test(r.line)))).toBe(true);
  });
});

describe("every row of the ceilings table (2.5)", () => {
  const ceilings = (name: string) => ofKind(ran[name]!.run.journal(), "ceiling");

  it("with no stops: fix, look and fix, art redo, getting good and tuning", () => {
    const c = ceilings(NO_STOPS.name);
    const row = (loop: string, stage: string) => c.find((r) => r["loop"] === loop && r.stage === stage);
    expect(row("fix", "A1")).toMatchObject({ mode: "no stops", then: expect.stringMatching(/^A premise attack, then one step back/) });
    expect(row("look-fix", "T7")).toMatchObject({ then: expect.stringMatching(/^Open defects go to the page, worst first/) });
    expect(row("art-redo", "G3")).toMatchObject({ then: expect.stringMatching(/^Amend the packet/) });
    expect(row("getting-good", "F2")).toMatchObject({ mode: "no stops", then: expect.stringMatching(/progress rule/) });
    expect(row("tuning", "A6")).toMatchObject({ mode: "no stops", why: "the progress rule: a third flat round ends the loop" });
    const j = ran[NO_STOPS.name]!.run.journal();
    // Look and fix: the defects are on the page, worst first. Art: three redo rounds of at most 15%, then the amend.
    expect(ofKind(j, "listed").find((r) => r.stage === "T7")!["defects"]).toEqual(["the end-turn button is clipped at 1024 by 768", "a tooltip covers the hand"]);
    expect(ofKind(j, "round").filter((r) => r.stage === "G3" && r["role"] === "redo").map((r) => r.round)).toEqual([2, 3, 4]);
    expect(ofKind(j, "round").find((r) => r.stage === "G3" && r["role"] === "redo")!["why"]).toMatch(/at most 15% of a batch of 40/);
    expect(ofKind(j, "listed").find((r) => r.stage === "G3")!["pictures"]).toEqual(["card.a: drawn in code", "relic.c: drawn in code", "enemy.d: no picture (fails coverage)"]);
    // A defect that blocks play at the look rounds' ceiling is a gate: G4's fix ladder takes it, and the page never lists it.
    expect(row("look-fix", "G4")).toMatchObject({ round: 4, then: expect.stringMatching(/A defect that blocks play is a gate\.$/) });
    expect(ofKind(j, "round").find((r) => r.stage === "G4" && r.round === 5)).toMatchObject({ role: "look-fix", why: "a defect blocks play past the look rounds, so the gate fails: a fight neither side can finish" });
    expect(ofKind(j, "listed").filter((r) => r.stage === "G4" && r["defects"] !== undefined)).toEqual([]);
    expect(ran[NO_STOPS.name]!.run.state().stages["G4"]).toMatchObject({ status: "done", outcome: "passed" });
  });

  it("with a stop waiting: getting good ends at three rounds, tuning at its hours and at the phase's budget", () => {
    const c = ceilings(STOPS.name);
    expect(c.find((r) => r["loop"] === "getting-good")).toMatchObject({ stage: "A5", round: 3, mode: "stop waiting" });
    expect(c.find((r) => r["loop"] === "tuning" && r.stage === "A6")).toMatchObject({ mode: "stop waiting", why: "18 hours of tuning, at its ceiling of 15" });
    expect(c.find((r) => r["loop"] === "tuning" && r.stage === "F3")!["why"]).toMatch(/^the finish phase's 45 hours are spent, after 2 tuning rounds/);
    // At the end of getting good, the flat-game check, then one return to the pool with the bold lens.
    const j = ran[STOPS.name]!.run.journal();
    expect(ofKind(j, "step-back").find((r) => r.stage === "A5")).toMatchObject({ to: "A3" });
    expect(ofKind(j, "round").find((r) => r.stage === "A3" && r.round === 2)).toMatchObject({ role: "bold-lens" });
  });

  it("a step back: at its bound, a halt with its message", () => {
    const j = ran[BOUND.name]!.run.journal();
    expect(ofKind(j, "step-back").map((r) => `${r.stage}>${String(r["to"])}`)).toEqual(["T5>T3"]);
    expect(ofKind(j, "bound")).toEqual([expect.objectContaining({ stage: "T5", to: "T3", taken: 1, of: 1 })]);
    expect(ceilings(BOUND.name).find((r) => r["loop"] === "step-back")).toMatchObject({ stage: "T5", then: "Halt." });
    expect(ofKind(j, "halt")).toEqual([expect.objectContaining({ reason: "step-back-bound", stage: "T5" })]);
    const out = ran[BOUND.name]!.run.outs.at(-1)!;
    expect(out.standing).toBe("halted");
    expect(out.halt).toMatch(/^The run of probe halted: a step-back bound reached at T5 round 10\./);
    expect(out.messages.map((m) => m.message)).toEqual([out.halt]);
  });

  it("a halted run does nothing but say so", async () => {
    const { run } = ran[BOUND.name]!;
    const before = digest(run.dir);
    const out = await run.advance();
    expect(out.standing).toBe("halted");
    expect(out.launches).toEqual([]);
    expect(digest(run.dir)).toBe(before);
  });
});

describe("the progress rule", () => {
  it("ends a loop on its third flat round, with the premise attack after the second", () => {
    const j = ran[NO_STOPS.name]!.run.journal();
    for (const stage of ["A6", "F2"]) {
      const progress = ofKind(j, "progress").filter((r) => r.stage === stage);
      const ceiling = ofKind(j, "ceiling").find((r) => r.stage === stage)!;
      const loop = progress.filter((r) => (r.round ?? 0) <= ceiling.round!);
      expect(loop.map((r) => r["flat"]), stage).toEqual([0, 1, 2, 3]);
      expect(ceiling.round, stage).toBe(loop.at(-1)!.round);
      const premise = ofKind(j, "premise").find((r) => r.stage === stage)!;
      expect(premise.round, stage).toBe(loop[2]!.round! + 1);
      // No fourth round of that loop.
      expect(ofKind(j, "round").some((r) => r.stage === stage && r.round === ceiling.round! + 1 && (r["role"] === "tune" || r["role"] === "get-good")), stage).toBe(false);
    }
  });

  it("goes on while a round moves its worst gap by more than the interval", () => {
    const j = ran[STOPS.name]!.run.journal();
    // With a stop waiting it is not read: A6 moved 4 points a round and still ended at its hours.
    expect(ofKind(j, "progress").filter((r) => r.stage === "A6")).toEqual([]);
  });
});

describe("advance run twice changes nothing", () => {
  it("at every step of every scenario: the same run folder, byte for byte, and the same output", () => {
    for (const [name, r] of Object.entries(ran)) {
      expect(r.fails, name).toEqual([]);
      expect(r.steps, name).toBeGreaterThan(40);
    }
  });

  it("with --launched given again for a launch already recorded", async () => {
    const run = new DryRun(CLEAN);
    try {
      const out = await run.advance();
      expect(out.launches.map((l) => l.stage)).toEqual(["T0"]);
      const fails: string[] = [];
      await step(run, (ok, what) => void (ok || fails.push(what)));
      await step(run, (ok, what) => void (ok || fails.push(what)));
      await run.advance();
      const started = ofKind(run.journal(), "started").filter((r) => r["run"] !== "job").at(-1)!;
      const before = digest(run.dir);
      await run.advance({ launched: [[started.stage!, String(started["run"])]] });
      expect(digest(run.dir)).toBe(before);
      expect(fails).toEqual([]);
    } finally {
      run.remove();
    }
  });
});

describe("a workflow round is never recorded as a job", () => {
  // The second game's style, round 5 (2026-12-10): `--launched T6=job` was given for a round of agents, the record
  // took it, and the round then waited for ever on a run named "job"; the real run id was refused as "running".
  it("`=job` is refused for a round of agents, and a round so recorded takes its workflow's run id", async () => {
    const run = new DryRun(CLEAN);
    try {
      let out = await run.advance();
      const fails: string[] = [];
      for (let i = 0; i < 40 && !out.launches.some((l) => l.work !== "job" && l.work !== "session"); i++) {
        await step(run, (ok, what) => void (ok || fails.push(what)));
        out = await run.advance();
      }
      const l = out.launches.find((x) => x.work !== "job" && x.work !== "session")!;
      expect(l, "a round of agents ready to launch").toBeDefined();
      await expect(run.advance({ launched: [[l.stage, "job"]] })).rejects.toThrow(/launched as a workflow: give its run id/);
      // The record as the mistake left it, before the refusal existed.
      const s = readState(run.dir);
      Object.assign(s.stages[l.stage]!, { status: "running", run: "job" });
      writeState(run.dir, s);
      await run.advance({ launched: [[l.stage, "wf_real"]] });
      expect(readState(run.dir).stages[l.stage]!.run).toBe("wf_real");
      expect(ofKind(run.journal(), "by hand").some((r) => String(r["what"]).includes("wf_real"))).toBe(true);
      expect(fails).toEqual([]);
    } finally {
      run.remove();
    }
  });
});

describe("lanes (2.3)", () => {
  // Regression (wave 2a integration): with readyStages' lane test removed, every other test here stayed green, and
  // G2 and G5 ran side by side in the graphics lane.
  it("a lane runs one stage at a time, and a stage whose lane is busy waits for it", () => {
    for (const [name, r] of Object.entries(ran)) expect(r.run.laneClashes, name).toEqual([]);
    // BOUND halts in the theme phase, which runs in order; the others reach Act 1's three lanes.
    for (const s of [NO_STOPS, STOPS, CLEAN, SHORT_OF_GO]) expect(ran[s.name]!.run.laneWaits, s.name).toBeGreaterThan(0);
  });

  // N6: every stage runs in a real lane of a scratch repository, and its end merges it into the trunk and pushes.
  it("every stage ran in its lane: the trunk holds each one's work and is pushed; no stage branch or held lane is left", () => {
    for (const s of [NO_STOPS, STOPS, CLEAN, SHORT_OF_GO]) {
      const { run } = ran[s.name]!;
      const repo = run.lanes.repo;
      expect(git(repo, ["rev-parse", "main"]), s.name).toBe(git(run.lanes.remote, ["rev-parse", "main"]));
      expect(git(repo, ["for-each-ref", "--format=%(refname)", "refs/heads/yard/"]).trim(), s.name).toBe("");
      for (const l of LANES) expect(readRecord(repo, "probe", l)?.state ?? "not made", `${s.name} ${l}`).not.toBe("held");
      const work = git(repo, ["ls-tree", "-r", "--name-only", "main", "yard/games/probe"]);
      for (const g of STAGES.filter((x) => x.lanes.length > 0)) expect(work, `${s.name} ${g.id}`).toContain(`/${g.id}-r`);
      const onTrunk = (c: string) => spawnSync("git", ["merge-base", "--is-ancestor", c, "main"], { cwd: repo }).status === 0;
      for (const m of ofKind(run.journal(), "merge")) expect(onTrunk(String(m["commit"])), `${s.name} ${m.stage}`).toBe(true);
    }
  });

  it("a stage set aside while it held its lane (a step back, a renewal) kept its work on its branch and resumed it", () => {
    const { run } = ran[NO_STOPS.name]!;
    const j = run.journal();
    // A1 stepped back to T3, and A6 waited for A5's renewed certificate, each while it held the gameplay lane.
    expect(ofKind(j, "step-back").find((r) => r.stage === "A1")).toBeDefined();
    expect(ofKind(j, "round").find((r) => r.stage === "A6" && r["role"] === "after-renewal")).toBeDefined();
    for (const f of ["A1-r1-p0.md", "A6-r1-p0.md"]) expect(git(run.lanes.repo, ["show", `main:yard/games/probe/content/${f}`], true), f).not.toBe("");
  });
});

describe("stops", () => {
  it("a stop holds the next phase until the owner's go; with no stops the page is written and the next phase starts", () => {
    const s = ran[STOPS.name]!;
    const atStop = s.run.outs.find((o) => o.standing === "at a stop")!;
    // The page stage writes the whole stop page (BUILD.md N5), beside the runner's page.md.
    expect(atStop.lines[0]).toMatch(/^at stop 1: the owner plays first and reads stops\/1\/index\.html/);
    for (const r of [s, ran[NO_STOPS.name]!]) for (const n of ["1", "2", "3"]) expect(readFileSync(join(r.run.dir, "stops", n, "index.html"), "utf8")).toMatch(/^<!doctype html>/i);
    expect(s.run.outs.filter((o) => o.standing === "at a stop").length).toBeGreaterThanOrEqual(3);
    const j = s.run.journal();
    expect(ofKind(j, "stop").filter((r) => r["left"] === "the owner's go").map((r) => r["stop"])).toEqual([1, 2, 3]);
    const n = ran[NO_STOPS.name]!.run.journal();
    expect(ofKind(n, "stop").filter((r) => r["left"] === "passed without the owner").length).toBeGreaterThanOrEqual(3);
    expect(readFileSync(join(ran[NO_STOPS.name]!.run.dir, "decisions.tsv"), "utf8")).toContain("Passed stop 1 without the owner");
  });

  it("no stage of the next phase launches while a stop waits", () => {
    const s = ran[STOPS.name]!;
    for (const o of s.run.outs.filter((x) => x.standing === "at a stop")) expect(o.launches).toEqual([]);
  });
});

describe("the bill, slow work, the API", () => {
  it("a stage at twice its plan gets a premise attack; the game at twice its plan sends one message and goes on", () => {
    const j = ran[STOPS.name]!.run.journal();
    expect(ofKind(j, "bill").find((r) => r.stage === "G1")).toBeDefined();
    expect(ofKind(j, "premise").find((r) => r.stage === "G1")!["cause"]).toBe("G1 is at twice its plan in agent-hours");
    const bill = ofKind(j, "message").filter((r) => r.key === "message|bill-game");
    expect(bill).toHaveLength(1);
    expect(String(bill[0]!["message"])).toMatch(/at twice its plan: .*Cost alone never ends a run; it goes on\./);
    expect(ran[STOPS.name]!.run.outs.at(-1)!.standing).toBe("finished");
  });

  it("STATUS.md flags an agent stage out for more than 3 hours, and says there is no restart job", () => {
    const seen = ran[STOPS.name]!.run.seen[0]!;
    expect(seen).toMatch(/\| F1 \| running \| 1 \| first \| 4 h \(over 3 h\) \|/);
    expect(seen).toContain("the run is stopped: no restart job");
  });

  it("an API that does not come back halts the run; the answer and a revive carry it on", () => {
    const j = ran[STOPS.name]!.run.journal();
    const halt = ofKind(j, "halt");
    expect(halt).toEqual([expect.objectContaining({ stage: "J1", reason: "api-gone" })]);
    const resumed = first(j, (r) => r.event === "resume");
    const restarted = first(j, (r) => r.event === "started" && r.stage === "J1" && r.round === 1 && r["part"] === 1 && j.indexOf(r) > resumed);
    expect(restarted).toBeGreaterThan(resumed);
    expect(ofKind(j, "merge").some((r) => r.stage === "J1")).toBe(true);
  });
});

describe("the degraded mode and the grade", () => {
  it("everything green and the player at go: the grade is 'tuned'", () => {
    const { run } = ran[CLEAN.name]!;
    expect(readFileSync(join(run.dir, "stops", "3", "page.md"), "utf8").split("\n")[0]).toBe("Grade: tuned");
    expect(ofKind(run.journal(), "finished")[0]!["grade"]).toBe("tuned");
  });

  it("the go line read short closes the reference level at once, and the run still ends with a page", () => {
    const { run } = ran[SHORT_OF_GO.name]!;
    const j = run.journal();
    expect(ofKind(j, "degraded")).toEqual([expect.objectContaining({ stage: "A5", round: 1 })]);
    expect(run.state().stages["A5"]!.outcome).toBe("degraded");
    expect(ofKind(j, "finished")[0]!["grade"]).toBe("complete, untuned");
    expect(readFileSync(join(run.dir, "stops", "3", "page.md"), "utf8")).toMatch(/^Grade: complete, untuned\n- the reference level is closed since A5 round 1 \(2\.7\): the harness's kind of player stands short of go: weak go/);
    expect(readFileSync(join(run.dir, "decisions.tsv"), "utf8")).toContain("Closed the reference level at A5 round 1");
  });
});

describe("what fails a gate besides its checks", () => {
  const check = (fails: string[]) => (ok: boolean, what: string) => void (ok || fails.push(what));

  it("a gate that ran no check has not passed: the stage waits for the session's judgment, a by-hand act, and merges only when it is judged to pass", async () => {
    const run = new DryRun({ ...CLEAN, name: "no checks for T1" }, ["T1"]);
    const fails: string[] = [];
    const judgeOf = (o: { readonly judge: readonly { readonly stage: string; readonly round: number }[] }, round: number) => o.judge.some((j) => j.stage === "T1" && j.round === round);
    const merged = () => ofKind(run.journal(), "merge").some((r) => r.stage === "T1");
    try {
      const waits = await drive(run, check(fails), (o) => judgeOf(o, 1));
      expect(fails).toEqual([]);
      expect(waits.standing).toBe("waiting");
      expect(waits.judge[0]!.line).toContain('--judged T1=pass --why "<what you read>"');
      expect(merged()).toBe(false);
      expect(run.state().stages["T1"]!.hold).toMatch(/the session's judgment/);
      // Judged to fail: a fix round, as a failed gate sends one.
      await run.advance({ judged: [{ stage: "T1", verdict: "fail", why: "two claims carry no tag", unmet: [1] }] });
      expect(run.state().stages["T1"]!.round).toBe(2);
      expect(merged()).toBe(false);
      await drive(run, check(fails), (o) => judgeOf(o, 2));
      await run.advance({ judged: [{ stage: "T1", verdict: "pass", why: "every claim is tagged" }] });
      expect(fails).toEqual([]);
      expect(merged()).toBe(true);
      const byHand = ofKind(run.journal(), "by hand").filter((r) => r.stage === "T1");
      expect(byHand.map((r) => r.round)).toEqual([1, 2]);
      expect(readFileSync(join(run.dir, "decisions.tsv"), "utf8")).toContain("Judged T1's gate pass by hand");
    } finally {
      run.remove();
    }
  });

  // Regression (the third game's mechanic, 2026-12-10): the session judged a round failed, found its own reading wrong
  // by the gate's words, and had no way to take it back: a regate read the same judgment again, and the stage went on
  // to a fix round nobody asked for (there, five new drafts). A regate of a gate whose one failure is the session's
  // judgment withdraws that judgment, keeps it on the record, and waits for the session again with no round spent.
  it("a regate withdraws the session's own judgment of a gate, which then waits to be judged again", async () => {
    const run = new DryRun({ ...CLEAN, name: "a judgment taken back" }, ["T1"]);
    const fails: string[] = [];
    const judgeOf = (o: { readonly judge: readonly { readonly stage: string; readonly round: number }[] }, round: number) => o.judge.some((j) => j.stage === "T1" && j.round === round);
    try {
      await drive(run, check(fails), (o) => judgeOf(o, 1));
      await run.advance({ judged: [{ stage: "T1", verdict: "fail", why: "read more strictly than the gate's words", unmet: [1] }] });
      const failed = run.state().stages["T1"]!;
      expect([failed.round, failed.status, failed.loop.fix]).toEqual([2, "ready", 1]);
      const out = await run.advance({ regate: { stage: "T1", why: "the judgment misread the gate" } });
      expect(out.lines[0]).toMatch(/^regated T1: the session's judgment of round 1's gate is withdrawn \(the judgment misread the gate\); the gate waits for the session's judgment again, with no round spent$/);
      const back = run.state().stages["T1"]!;
      expect([back.round, back.status, back.loop.fix]).toEqual([1, "gating", 0]);
      expect(back.hold).toMatch(/the session's judgment/);
      expect(readdirSync(join(run.dir, "judged")).sort()).toEqual(["T1.r1.withdrawn-1.json"]);
      expect(ofKind(run.journal(), "merge").some((r) => r.stage === "T1")).toBe(false);
      // Judged again, to pass: the stage merges at round 1, and both judgments are on the record.
      await run.advance({ judged: [{ stage: "T1", verdict: "pass", why: "the gate's own words are met" }] });
      expect(fails).toEqual([]);
      expect(ofKind(run.journal(), "merge").filter((r) => r.stage === "T1")).toMatchObject([{ round: 1 }]);
      expect(ofKind(run.journal(), "by hand").filter((r) => r.stage === "T1" && String(r.key).startsWith("by-hand|judged|")).map((r) => r.key)).toEqual(["by-hand|judged|T1|r1", "by-hand|judged|T1|r1|again1"]);
      const decisions = readFileSync(join(run.dir, "decisions.tsv"), "utf8");
      expect(decisions).toContain("Judged T1's gate fail by hand");
      expect(decisions).toContain("Judged T1's gate pass by hand");
    } finally {
      run.remove();
    }
  });

  // Regression (BRIEF 5.29, LN85, 2026-12-10): the session failed the third game's mechanic twice on findings its own
  // referee said were not the gate's words, and the fix ladder's third rung then threw the round out for five new drafts.
  // A fail names which of the gate's own words is not met and is refused with none; a pass carries each finding of
  // tuning forward as a late note placed at the stage that does it; the judge line numbers the gate's words.
  it("a judgment of fail names the gate's words it finds unmet, and a pass carries findings forward as late notes", async () => {
    const run = new DryRun({ ...CLEAN, name: "a judgment that carries tuning forward" }, ["T1"]);
    const fails: string[] = [];
    const judgeOf = (o: { readonly judge: readonly { readonly stage: string; readonly round: number }[] }, round: number) => o.judge.some((j) => j.stage === "T1" && j.round === round);
    try {
      const waits = await drive(run, check(fails), (o) => judgeOf(o, 1));
      expect(waits.judge[0]!.line).toContain("(1) research.tags: every claim tagged read, counted, inferred or judged");
      expect(waits.judge[0]!.line).toContain("--unmet <n>");
      await expect(run.advance({ judged: [{ stage: "T1", verdict: "fail", why: "a card is weak in play" }] })).rejects.toThrow(/a fail names which of the gate's own words is not met, with --unmet <n>\[,<n>\]: \(1\) research\.tags/);
      await expect(run.advance({ judged: [{ stage: "T1", verdict: "fail", why: "a card is weak in play", unmet: [9] }] })).rejects.toThrow(/--unmet 9 names no part of the gate's words/);
      expect(run.state().stages["T1"]!.round).toBe(1);
      expect(existsSync(join(run.dir, "judged", "T1.r1.json"))).toBe(false);
      const finding = "Light the Room is weak in play: find why before it is retuned, and keep the round that found it.";
      const pass = { judged: [{ stage: "T1", verdict: "pass" as const, why: "the gate's own words are met", carry: [{ stage: "T5", finding }] }] };
      await run.advance(pass);
      await run.advance(pass);
      const notes = maybe(join(run.dir, "late-notes.md"));
      expect(notes.split(finding).length - 1).toBe(1);
      expect(notes).toMatch(/- by: maintainer\n- rule: Light the Room is weak in play[^\n]*\n(- [^\n]*\n)*- placed: T5/);
      expect(ofKind(run.journal(), "merge").filter((r) => r.stage === "T1")).toMatchObject([{ round: 1 }]);
      const said = ofKind(run.journal(), "by hand").find((r) => r.key === "by-hand|judged|T1|r1");
      expect(String(said?.["what"])).toMatch(/carried forward as late notes: LN\d+ at T5/);
      expect(fails).toEqual([]);
    } finally {
      run.remove();
    }
  });

  // The same regression, its ladder: the rung that starts fresh drafts (T3's third, `new-drafts`) is reached only when the
  // gate failed on its own words twice running. A round whose failure was recorded before judgments named the gate's
  // words (here written as an older advance wrote it) is not one: the round after it revises the work instead.
  it("fresh drafts follow only two failures of the gate's own words in a row", async () => {
    const run = new DryRun({ ...CLEAN, name: "the ladder keeps a round" }, ["T3"]);
    const fails: string[] = [];
    const judgeOf = (o: { readonly judge: readonly { readonly stage: string; readonly round: number }[] }, round: number) => o.judge.some((j) => j.stage === "T3" && j.round === round);
    const roleAt = (round: number) => {
      const st = run.state().stages["T3"]!;
      expect(st.round).toBe(round);
      return st.role;
    };
    try {
      await drive(run, check(fails), (o) => judgeOf(o, 1));
      await run.advance({ judged: [{ stage: "T3", verdict: "fail", why: "the contract does not fit", unmet: [1] }] });
      expect(roleAt(2)).toBe("revise");
      await drive(run, check(fails), (o) => judgeOf(o, 2));
      // Round 2 judged as an advance before this change judged it: a fail that names none of the gate's words.
      writeFileSync(join(run.dir, "judged", "T3.r2.json"), `${JSON.stringify({ stage: "T3", verdict: "fail", why: "a card is weak in play", at: run.now() }, null, 2)}\n`);
      await run.advance();
      expect(roleAt(3)).toBe("revise");
      await drive(run, check(fails), (o) => judgeOf(o, 3));
      await run.advance({ judged: [{ stage: "T3", verdict: "fail", why: "the contract still does not fit", unmet: [1] }] });
      // Round 3 failed on the gate's words, round 2 not: the third rung waits, and round 4 revises.
      expect(roleAt(4)).toBe("revise");
      expect(ofKind(run.journal(), "listed").some((r) => r.key === "kept|T3|r3")).toBe(true);
      await drive(run, check(fails), (o) => judgeOf(o, 4));
      await run.advance({ judged: [{ stage: "T3", verdict: "fail", why: "the contract still does not fit", unmet: [1, 2] }] });
      // Twice running now: past the ladder's ceiling, the premise attack follows as before.
      expect(roleAt(5)).toBe("premise");
      expect(fails).toEqual([]);
    } finally {
      run.remove();
    }
  }, 600_000);

  // The independent check of the same unit (HS check, 2026-12-11): three findings carried at once each reach their own
  // stage, and two failures that name none of the gate's words in a row never throw a round out.
  it("a pass that carries three findings files three late notes, each at its stage, with ids of their own, once", async () => {
    const run = new DryRun({ ...CLEAN, name: "three findings carried" }, ["T1"]);
    const fails: string[] = [];
    try {
      await drive(run, check(fails), (o) => o.judge.some((j) => j.stage === "T1" && j.round === 1));
      const carry = [
        { stage: "T3", finding: "The pick reads weak in play: find its cause in the mechanic before a number moves." },
        { stage: "T5", finding: "The lamp costs a place in the first hand: read it dealt as any other card." },
        { stage: "A3", finding: "Two lights open with the same words: give each words of its own." },
      ];
      const pass = { judged: [{ stage: "T1", verdict: "pass" as const, why: "the gate's own words are met", carry }] };
      await run.advance(pass);
      await run.advance(pass);
      const notes = maybe(join(run.dir, "late-notes.md"));
      const ids: string[] = [];
      for (const c of carry) {
        expect(notes.split(c.finding).length - 1, c.stage).toBe(1);
        const at = notes.match(new RegExp(`## (LN\\d+)\\n\\n(- [^\\n]*\\n)*- rule: ${c.finding.slice(0, 20)}[^\\n]*\\n(- [^\\n]*\\n)*- placed: ${c.stage}\\n`));
        expect(at, c.stage).not.toBeNull();
        ids.push(at![1]!);
      }
      expect(new Set(ids).size).toBe(3);
      expect(fails).toEqual([]);
    } finally {
      run.remove();
    }
  });

  it("two failures in a row that name none of the gate's words keep the round: no fresh drafts", async () => {
    const run = new DryRun({ ...CLEAN, name: "two tuning fails" }, ["T3"]);
    const fails: string[] = [];
    const judgeOf = (o: { readonly judge: readonly { readonly stage: string; readonly round: number }[] }, round: number) => o.judge.some((j) => j.stage === "T3" && j.round === round);
    const roleAt = (round: number) => {
      const st = run.state().stages["T3"]!;
      expect(st.round).toBe(round);
      return st.role;
    };
    try {
      await drive(run, check(fails), (o) => judgeOf(o, 1));
      await run.advance({ judged: [{ stage: "T3", verdict: "fail", why: "the contract does not fit", unmet: [1] }] });
      expect(roleAt(2)).toBe("revise");
      for (const round of [2, 3]) {
        await drive(run, check(fails), (o) => judgeOf(o, round));
        // A fail on a finding of tuning, as an advance wrote it before a fail had to name the gate's words.
        writeFileSync(join(run.dir, "judged", `T3.r${round}.json`), `${JSON.stringify({ stage: "T3", verdict: "fail", why: "a card is weak in play", at: run.now() }, null, 2)}\n`);
        await run.advance();
      }
      expect(roleAt(4)).toBe("revise");
      expect(ofKind(run.journal(), "listed").some((r) => r.key === "kept|T3|r3")).toBe(true);
      expect(fails).toEqual([]);
    } finally {
      run.remove();
    }
  }, 600_000);

  it("fresh drafts start once the gate failed on its own words twice running", async () => {
    const run = new DryRun({ ...CLEAN, name: "the ladder's fresh drafts" }, ["T3"]);
    const fails: string[] = [];
    const judgeOf = (o: { readonly judge: readonly { readonly stage: string; readonly round: number }[] }, round: number) => o.judge.some((j) => j.stage === "T3" && j.round === round);
    try {
      await drive(run, check(fails), (o) => judgeOf(o, 1));
      await run.advance({ judged: [{ stage: "T3", verdict: "fail", why: "the contract does not fit", unmet: [1] }] });
      await drive(run, check(fails), (o) => judgeOf(o, 2));
      await run.advance({ judged: [{ stage: "T3", verdict: "fail", why: "the contract still does not fit", unmet: [1] }] });
      const st = run.state().stages["T3"]!;
      expect([st.round, st.role]).toEqual([3, "revise"]);
      await drive(run, check(fails), (o) => judgeOf(o, 3));
      await run.advance({ judged: [{ stage: "T3", verdict: "fail", why: "the contract does not fit a third time", unmet: [1] }] });
      const third = run.state().stages["T3"]!;
      expect([third.round, third.role]).toEqual([4, "new-drafts"]);
      expect(fails).toEqual([]);
    } finally {
      run.remove();
    }
  }, 600_000);

  // Regression (the same day): the first cut of that regate withdrew a judgment of pass too, when the stage's end was
  // refused after it (a process left in the lane), so a gate the session had passed waited to be judged a second time.
  // Only a judgment of fail is taken back.
  it("a regate after a refused end keeps the session's judgment of pass", async () => {
    const run = new DryRun({ ...CLEAN, name: "a pass kept through a refused end" }, ["T1"]);
    const fails: string[] = [];
    const judgeOf = (o: { readonly judge: readonly { readonly stage: string; readonly round: number }[] }, round: number) => o.judge.some((j) => j.stage === "T1" && j.round === round);
    try {
      await drive(run, check(fails), (o) => judgeOf(o, 1));
      run.lanes.loop("fail");
      await run.advance({ judged: [{ stage: "T1", verdict: "pass", why: "the gate's own words are met" }] });
      expect(ofKind(run.journal(), "merge").some((r) => r.stage === "T1")).toBe(false);
      expect(run.state().stages["T1"]!.round).toBe(2);
      run.lanes.loop("pass");
      const out = await run.advance({ regate: { stage: "T1", why: "the end's refusal was the harness's own" } });
      expect(out.lines[0]).toMatch(/^regated T1: round 1's gate read again \(.*\); T1 is done \(passed\), with no round spent$/);
      expect(readdirSync(join(run.dir, "judged")).sort()).toEqual(["T1.r1.json"]);
      expect(ofKind(run.journal(), "merge").filter((r) => r.stage === "T1")).toMatchObject([{ round: 1 }]);
    } finally {
      run.remove();
    }
  });

  // Regression (the second game's style stage, 2026-12-08): T6 was refused at its gate on an ask to its lane written
  // two stages earlier, which no stage had been told to close. An ask blocks a stage's end only when it is addressed to
  // the stage's lane AND names the stage (`yard ask --assign`); the stage's briefs and its launch line say so; an ask
  // to the harness never blocks a game's stage and is listed on STATUS.md.
  it("an open ask blocks only the stage named to close it, which its briefs and launch say; the rest are listed (2.1)", async () => {
    const run = new DryRun({ ...CLEAN, name: "an open ask" });
    const fails: string[] = [];
    const asks = join(run.dir, "asks.jsonl");
    try {
      writeFileSync(
        asks,
        [
          { id: "ask-1", from: "words", to: "gameplay", status: "open", what: "the client needs the intent's target" },
          { id: "ask-2", from: "words", to: "gameplay", status: "open", what: "no stage owns this one" },
          { id: "ask-3", from: "gameplay", to: "harness", status: "open", what: "a check the harness must write" },
        ].map((a) => JSON.stringify(a)).join("\n") + "\n",
      );
      expect(assignAsk(run.dir, "ask-1", "T2", run.now()).stage).toBe("T2");
      expect(() => assignAsk(run.dir, "ask-3", "T2", run.now())).toThrow(/addressed to the harness/);
      expect(() => assignAsk(run.dir, "ask-2", "T6", run.now())).toThrow(/T6 holds graphics, not gameplay/);
      const launch = await drive(run, check(fails), (o) => o.launches.some((l) => l.stage === "T2"));
      expect(launch.lines).toContain("T2 must close 1 open ask before its end: ask-1 (its briefs list them; `pnpm yard ask --game probe --list`)");
      const brief = readFileSync(join(run.dir, "briefs/T2/r1/p0/synthesis.md"), "utf8");
      expect(brief).toContain("## Asks this stage must close");
      expect(brief).toContain("`ask-1` (to gameplay)");
      expect(brief).not.toContain("ask-2");
      await drive(run, check(fails), () => ofKind(run.journal(), "gate").some((r) => r.stage === "T2"));
      expect(ofKind(run.journal(), "gate").find((r) => r.stage === "T2")!["blocking"]).toEqual(["asks"]);
      const why = String(run.journal().find((r) => r.key === "round|T2|r2")?.["why"]);
      expect(why).toContain("ask-1");
      expect(why).not.toContain("ask-2");
      const status = readFileSync(join(run.dir, "STATUS.md"), "utf8");
      expect(status).toContain("## Open asks: 1 to the harness, 1 a stage must close, 1 with no stage named");
      expect(status).toMatch(/- ask-3 \(to harness\): a check the harness must write/);
      expect(status).toMatch(/- ask-2 \(to gameplay\): no stage owns this one/);
      // Answered with the command, not by hand: the line keeps what it held and says who and how; ask-2 stays open
      // and blocks nothing.
      expect(closeAsk(run.dir, "ask-1", "closed", "T2 revise", "the intent's target is on the observation", run.now())).toMatchObject({ status: "closed", stage: "T2", by: "T2 revise" });
      expect(JSON.parse(readFileSync(asks, "utf8").split("\n")[0]!)).toMatchObject({ id: "ask-1", from: "words", what: "the client needs the intent's target", status: "closed" });
      expect(ofKind(run.journal(), "ask").map((r) => r.key)).toEqual(["ask|ask-1|stage|T2", "ask|ask-1|closed"]);
      await drive(run, check(fails));
      expect(fails).toEqual([]);
      expect(ofKind(run.journal(), "merge").find((r) => r.stage === "T2")).toMatchObject({ round: 2 });
    } finally {
      run.remove();
    }
  });
});

describe("a killed session carries on from disk", () => {
  it("advance killed inside a gate, and a new session started from nothing but the run folder, end where an unbroken run ends", async () => {
    const ref = ran[CLEAN.name]!.run;
    const run = new DryRun(SLOW_GATE);
    const fails: string[] = [];
    const check = (ok: boolean, what: string) => void (ok || fails.push(what));
    try {
      // The session walks to the step that launches A2's last part (its first is a job); the work returns.
      const lastPartOut = () => {
        const a2 = run.state().stages["A2"]!;
        return a2.status === "running" && a2.part === a2.work.length - 1;
      };
      for (let i = 0; i < 200 && !lastPartOut(); i++) await step(run, check);
      expect(run.state().stages["A2"]).toMatchObject({ status: "running", round: 1, part: 1 });
      // `advance` as the session runs it, killed while A2's gate is running.
      const child = spawn(process.execPath, [join(YARD, "harness/bin/yard.ts"), "advance", "--game", run.game, "--runs", run.runs, "--repo", run.lanes.repo, "--harness", run.harness.dir, "--claude", run.claude, "--now", run.now(), "--workers", "1"], { cwd: YARD, env: { ...process.env, ...run.env() }, stdio: "ignore" });
      const gating = await new Promise<boolean>((done) => {
        const t0 = Date.now();
        const poll = setInterval(() => {
          let st = "";
          try {
            st = run.state().stages["A2"]!.status;
          } catch {
            // state.json is replaced by a rename, never half written
          }
          if (st === "gating" || Date.now() - t0 > 20_000) {
            clearInterval(poll);
            setTimeout(() => done(st === "gating"), 500);
          }
        }, 25);
      });
      expect(gating).toBe(true);
      child.kill("SIGKILL");
      await new Promise((done) => child.on("exit", done));
      expect(run.state().stages["A2"]!.status).toBe("gating");
      // A new session: it knows nothing but the run folder.
      await drive(run, check);
      expect(fails).toEqual([]);
      const keys = (r: DryRun) => r.journal().map((x) => x.key);
      expect(keys(run)).toEqual(keys(ref));
      const shape = (r: DryRun) => Object.fromEntries(Object.entries(r.state().stages).map(([id, s]) => [id, [s.status, s.round, s.outcome, s.role]]));
      expect(shape(run)).toEqual(shape(ref));
      expect(new Set(keys(run)).size).toBe(keys(run).length);
    } finally {
      run.remove();
    }
  });
});

describe("killed between the journal and state.json", () => {
  it("the replayed transitions add no journal row or decision twice, and reach the same state", async () => {
    const run = new DryRun({ ...NO_STOPS, name: "replayed" });
    const fails: string[] = [];
    try {
      // Walk to a point where the next advance gates a failing A1 (a fix round, journal rows, no decision) and on
      // to where it steps back (decisions).
      let replays = 0;
      for (let i = 0; i < 300 && replays < 40 && run.outs.at(-1)?.standing !== "finished"; i++) {
        const state = join(run.dir, "state.json");
        const before = readFileSync(state, "utf8");
        const rows = run.journal().length;
        const out = await run.advance();
        if (run.journal().length > rows) {
          const after = readFileSync(state, "utf8");
          const journal = readFileSync(join(run.dir, "journal.jsonl"), "utf8");
          const decisions = maybe(join(run.dir, "decisions.tsv"));
          writeFileSync(state, before); // the state write never happened
          const again = await run.advance();
          expect(readFileSync(state, "utf8")).toBe(after);
          expect(readFileSync(join(run.dir, "journal.jsonl"), "utf8")).toBe(journal);
          expect(maybe(join(run.dir, "decisions.tsv"))).toBe(decisions);
          expect(again.standing).toBe(out.standing);
          replays += 1;
        }
        await step(run, (ok, what) => void (ok || fails.push(what)));
      }
      expect(replays).toBeGreaterThanOrEqual(40);
      expect(fails).toEqual([]);
      const keys = run.journal().map((r) => r.key);
      expect(new Set(keys).size).toBe(keys.length);
    } finally {
      run.remove();
    }
  });
});

describe("ledger check reads L13's two edges", () => {
  const LEDGER_BIN = join(YARD, "harness/bin/yard.ts");
  const toy = mkdtempSync(join(tmpdir(), "yard-n1-ledger-"));
  afterAll(() => rmSync(toy, { recursive: true, force: true }));

  /** The real rows with L13's two rows bound to their edges, the real targets, and a graph. */
  function harness(graph: string): string {
    const dir = mkdtempSync(join(toy, "h-"));
    mkdirSync(join(dir, "ledger"));
    const rows = (JSON.parse(readFileSync(join(YARD, "harness/ledger/rows.json"), "utf8")) as { id: string; holder: unknown }[]).map((r) =>
      r.id === "L13-story" ? { ...r, holder: { kind: "edge", from: "T2", to: "T3" } } : r.id === "L13-style" ? { ...r, holder: { kind: "edge", from: "T6", to: "T3" } } : r,
    );
    writeFileSync(join(dir, "ledger/rows.json"), JSON.stringify(rows, null, 2));
    copyFileSync(join(YARD, "harness/targets.ts"), join(dir, "targets.ts"));
    writeFileSync(join(dir, "package.json"), '{ "type": "module" }\n');
    // The real registry: rows are bound to registered checks too (wave 2a).
    for (const d of ["checks", "plants"]) symlinkSync(join(YARD, "harness", d), join(dir, d));
    writeFileSync(join(dir, "graph.ts"), graph);
    return dir;
  }
  const ledger = async (dir: string) => {
    const r = spawn(process.execPath, [LEDGER_BIN, "ledger", "check", "--harness", dir], { cwd: YARD });
    let out = "";
    r.stdout.on("data", (d: Buffer) => (out += d.toString()));
    r.stderr.on("data", (d: Buffer) => (out += d.toString()));
    const code = await new Promise<number>((done) => r.on("exit", (c) => done(c ?? -1)));
    return { code, out };
  };
  const GRAPH = join(YARD, "harness/graph.ts");

  it("passes with graph.ts as it is, and fails on a graph without T6 to T3", async () => {
    const real = await ledger(harness(`export * from ${JSON.stringify(GRAPH)};\n`));
    expect(real.out).not.toMatch(/L13-(story|style)/);
    expect(real.code, real.out).toBe(0);
    const planted = await ledger(
      harness(`import { STAGES } from ${JSON.stringify(GRAPH)};
export const stages = STAGES.map((s) => (s.id === "T3" ? { ...s, needs: s.needs.filter((n) => n !== "T6") } : s));
export const edges = stages.flatMap((s) => s.needs.map((n) => [n, s.id]));
`),
    );
    expect(planted.code).toBe(1);
    expect(planted.out).toContain("L13-style: is held by the edge T6>T3, which graph.ts does not hold");
    expect(planted.out).not.toContain("L13-story:");
  });

  it("graph.ts holds every edge a ledger row names, bound or pending", () => {
    type Holder = { kind: string; from?: string; to?: string; then?: string };
    const rows = JSON.parse(readFileSync(join(YARD, "harness/ledger/rows.json"), "utf8")) as { id: string; holder: Holder }[];
    const named = new Map<string, string>();
    for (const r of rows) {
      if (r.holder.kind === "edge") named.set(r.id, `${r.holder.from}>${r.holder.to}`);
      else if (r.holder.kind === "pending" && r.holder.then?.startsWith("edge:")) named.set(r.id, r.holder.then.slice(5));
    }
    for (const id of ["L1", "L11", "L13-story", "L13-style", "L17", "L32", "L36", "L92"]) expect([...named.keys()], id).toContain(id);
    const edges = new Set(STAGES.flatMap((s) => s.needs.map((n) => `${n}>${s.id}`)));
    for (const [id, e] of named) expect(edges, `${id}: ${e}`).toContain(e);
  });
});
