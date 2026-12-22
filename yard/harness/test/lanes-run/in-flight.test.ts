// The two games that stood at a gate when a gate stopped being able to hold a stage (the owner, 2026-12-21, BRIEF 5.89),
// at their next advance. Their run folders' state and the journal rows of the stages that stood there, as they were that
// day (harness/test/fixtures/in-flight/, long words cut short), driven on the dry run's scratch repository with each
// stage's work committed in its lane. Nothing in a run folder is edited by hand. To be deleted with run/in-flight.ts
// once every run folder has the rule.

import { spawn } from "node:child_process";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { afterAll, describe, expect, it } from "vitest";
import type { StageId } from "../../graph.ts";
import type { JournalRow } from "../../run/journal.ts";
import { appendJournal } from "../../run/journal.ts";
import { alive } from "../../run/lanes.ts";
import { checkpoint, stagePaths, startStage, whereStage } from "../../run/stage.ts";
import { type RunConfig, type RunState, Tx, writeState } from "../../run/state.ts";
import { takeNewRule } from "../../run/in-flight.ts";
import { DryRun, digest } from "../dryrun/session.ts";
import { CONFIG_DIR, run as git, write } from "../stage/scratch.ts";
import { workInLane } from "./repo.ts";

const made: DryRun[] = [];
const pids: number[] = [];
afterAll(() => {
  for (const pid of pids) if (alive(pid)) process.kill(pid, "SIGKILL");
  made.forEach((r) => r.remove());
  rmSync(CONFIG_DIR, { recursive: true, force: true });
});

type Fixture = { readonly run: RunConfig; readonly state: RunState; readonly journal: readonly JournalRow[] };
const fixture = (game: string): Fixture => JSON.parse(readFileSync(new URL(`../fixtures/in-flight/${game}.json`, import.meta.url), "utf8")) as Fixture;

/** The game's run, standing as it stood, with the last round of each of `held` committed in its lane. */
function standing(game: string, held: readonly (readonly [StageId, number])[]): DryRun {
  const f = fixture(game);
  const run = new DryRun({ name: `${game}, in flight`, stops: [1, 2, 3], verdicts: {}, work: {} });
  made.push(run);
  // The clock the run folder was written under: later than its last row.
  run.hours = (Date.parse("2026-12-21T23:00:00.000Z") - Date.parse(run.now())) / 3_600_000;
  writeFileSync(join(run.dir, "run.json"), JSON.stringify({ ...f.run, game: run.game }));
  writeState(run.dir, { ...f.state, game: run.game });
  appendJournal(run.dir, f.journal);
  for (const [stage, round] of held) {
    const a = { repo: run.lanes.repo, game: run.game, stage };
    expect(startStage(a).ok).toBe(true);
    workInLane(run.lanes.repo, run.game, stage, round, 0);
    expect(checkpoint({ ...a, unit: `${stage} r${round}`, paths: stagePaths(a) }).commit).not.toBeNull();
  }
  return run;
}

const onTrunk = (run: DryRun, path: string): string => git(run.lanes.repo, ["show", `main:yard/games/probe/${path}`], true);
const merges = (run: DryRun) => run.journal().filter((r) => r.event === "merge").map((r) => `${r.stage} r${r.round}`);

describe("the third game, its probes at a gate for their measures and its slice sent to a seventh round", () => {
  it("lands both rounds, stops the old measures' job, reaches the first stop, and does nothing more run twice", async () => {
    const run = standing("third-game", [["T5", 9], ["T7", 6]]);
    const before = run.state();
    expect([before.stages["T5"]!.status, before.stages["T5"]!.round, before.stages["T7"]!.status, before.stages["T7"]!.round, before.stages["T7"]!.role]).toEqual(["gating", 9, "ready", 7, "premise"]);
    // The old gate's job, still measuring in the lane.
    const job = spawn(process.execPath, ["-e", "setTimeout(() => {}, 600000)"], { cwd: join(whereStage({ repo: run.lanes.repo, game: run.game, stage: "T5" }), "yard"), detached: true, stdio: "ignore" });
    job.unref();
    pids.push(job.pid!);
    await sleep(500);

    const out = await run.advance();
    const s = run.state();
    expect([s.rule, s.stages["T5"]!.status, s.stages["T5"]!.round, s.stages["T7"]!.status, s.stages["T7"]!.round]).toEqual(["advice", "done", 9, "done", 6]);
    expect(merges(run)).toEqual(expect.arrayContaining(["T5 r9", "T7 r6"]));
    expect(onTrunk(run, "content/T5-r9-p0.md")).toBe("T5 round 9 part 0\n");
    expect(onTrunk(run, "art/T7-r6-p0.md")).toBe("T7 round 6 part 0\n");
    for (let i = 0; i < 50 && alive(job.pid!); i++) await sleep(100);
    expect(alive(job.pid!)).toBe(false);
    // Each landing was read, and the stop's page is there for him.
    expect(run.journal().filter((r) => r.event === "reading" && /^reading\|/.test(r.key)).map((r) => r.stage).sort()).toEqual(["T5", "T7"]);
    expect([out.standing, s.stops["1"].reached !== null]).toEqual(["at a stop", true]);

    const after = digest(run.dir);
    expect(await run.advance()).toEqual(out);
    expect(digest(run.dir)).toBe(after);
  });
});

describe("the fourth game, its rules stage sent to a fourth round by a conflict with the trunk", () => {
  it("takes the unlaunched round back, lands the third, and goes on to the stages after it", async () => {
    const run = standing("fourth-game", [["A1", 3]]);
    expect(run.state().stages["A1"]).toMatchObject({ status: "ready", round: 4, role: "fix", why: expect.stringContaining("merging the trunk into A1 conflicts") });
    const out = await run.advance();
    expect(run.state().stages["A1"]).toMatchObject({ status: "done", round: 3 });
    expect(merges(run)).toEqual(expect.arrayContaining(["A1 r3"]));
    expect(onTrunk(run, "content/A1-r3-p0.md")).toBe("A1 round 3 part 0\n");
    expect(out.launches.map((l) => l.stage)).toContain("A2");
    expect(run.journal().filter((r) => r.stage === "A1" && r.event === "started" && r.round === 4)).toEqual([]);
  });

  // As its lane stood that evening: the trunk still conflicts in a file of its client, and merges made there by hand changed
  // files of another game's and of the shell that its lanes do not hold.
  it("with its lane as it stood, asks once for the merge and the grants, and lands the third at the next advance", async () => {
    const run = standing("fourth-game", [["A1", 3]]);
    const lane = whereStage({ repo: run.lanes.repo, game: run.game, stage: "A1" });
    const chart = "yard/games/probe/content/chart.ts";
    const outside = ["yard/games/other/client/grid.tsx", "yard/packages/shell/src/ui/RunMap.tsx"];
    const commit = (cwd: string, files: Readonly<Record<string, string>>): void => {
      for (const [path, text] of Object.entries(files)) write(cwd, path, text);
      git(cwd, ["add", "-A"]);
      git(cwd, ["commit", "-qm", "by hand"]);
    };
    commit(lane, { [chart]: "the lane's\n", ...Object.fromEntries(outside.map((p) => [p, "for the new stop\n"])) });
    commit(run.lanes.repo, { [chart]: "the trunk's\n" });

    const asked = await run.advance();
    expect(asked.launches.filter((l) => l.stage === "A1")).toEqual([]);
    const said = asked.lines.filter((l) => l.startsWith("A1 waits on you: "));
    expect(said).toHaveLength(1);
    for (const path of [chart, ...outside]) expect(said[0]).toContain(path);
    const after = digest(run.dir);
    expect(await run.advance()).toEqual(asked);
    expect(digest(run.dir)).toBe(after);

    commit(run.lanes.repo, { "yard/games/probe/game.json": JSON.stringify({ id: "probe", lanes: { gameplay: outside } }) });
    git(lane, ["merge", "--no-ff", "-m", "merge(probe A1): the trunk into the lane", "main"], true);
    commit(lane, { [chart]: "both\n" });
    const out = await run.advance();
    expect(run.state().stages["A1"]).toMatchObject({ status: "done", round: 3 });
    expect(onTrunk(run, "content/chart.ts")).toBe("both\n");
    expect(out.launches.map((l) => l.stage)).toContain("A2");
  });
});

describe("a run from before the rule", () => {
  const AT = "2026-12-21T23:00:00.000Z";
  const take = (s: RunState, journal: readonly JournalRow[], workAt = true) => {
    const t = new Tx(AT);
    return { took: takeNewRule(s, t, journal, () => workAt), rows: t.rows };
  };

  it("keeps a round at work, and one a send-back, a step back or a landing opened", () => {
    const f = fixture("fourth-game");
    const as = (over: Partial<RunState["stages"][string]>): RunState => {
      const s = structuredClone(f.state);
      Object.assign(s.stages["A1"]!, over);
      return s;
    };
    for (const s of [as({ status: "running", run: "wf_out", started: AT }), as({ role: "following" }), as({ role: "step-back" }), as({ role: "again" })]) {
      const was = structuredClone(s.stages["A1"]);
      take(s, f.journal);
      expect(s.stages["A1"]).toEqual(was);
    }
    const landed = as({});
    take(landed, [...f.journal, { at: AT, key: "merge|A1|r3", event: "merge", stage: "A1", round: 3 }]);
    expect(landed.stages["A1"]).toMatchObject({ round: 4, role: "fix" });
    // Its work is nowhere to be ended: the round it was given stands.
    const lost = as({});
    take(lost, f.journal, false);
    expect(lost.stages["A1"]).toMatchObject({ round: 4, role: "fix" });
  });

  it("lifts a halt for one stage's gate, and no other; taken once, it is never taken again", () => {
    const f = fixture("fourth-game");
    const halted = (reason: string): RunState => ({ ...structuredClone(f.state), halt: { reason, stage: "A1", round: 3, message: "x", at: AT } }) as unknown as RunState;
    const red = halted("gate-red");
    Object.assign(red.stages["A1"]!, { status: "failed", round: 3, role: "fix" });
    take(red, f.journal);
    expect([red.halt, red.stages["A1"]!.status]).toEqual([null, "gating"]);
    const api = halted("api-gone");
    take(api, f.journal);
    expect(api.halt).not.toBeNull();
    const again = take(red, f.journal);
    expect([again.took, again.rows]).toEqual([false, []]);
  });
});
