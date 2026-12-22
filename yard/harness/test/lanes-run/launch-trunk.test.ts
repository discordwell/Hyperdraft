// A lane takes the trunk at every launch (HB, 2026-12-08). A lane held from an earlier round ran the harness it
// branched with, so a fix on the trunk reached the second game's style stage's own job and checks only by a merge by
// hand, three times. `advance` now merges the trunk into the lane before each launch's brief is written, and a stage's
// end merges it once the round's work is committed. On a scratch repository with a bare remote and the dry run's stub session
// (no agent and no model call runs).

import { existsSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import type { JournalRow } from "../../run/journal.ts";
import { whereStage } from "../../run/stage.ts";
import { initRun } from "../../run/state.ts";
import { DryRun, drive } from "../dryrun/session.ts";
import { CONFIG_DIR, run as git, write } from "../stage/scratch.ts";

const made: DryRun[] = [];
afterAll(() => {
  made.forEach((r) => r.remove());
  rmSync(CONFIG_DIR, { recursive: true, force: true });
});

const collect = (fails: string[]) => (ok: boolean, what: string) => void (ok || fails.push(what));
const ofKind = (j: readonly JournalRow[], event: string) => j.filter((r) => r.event === event);
const headOf = (cwd: string) => git(cwd, ["rev-parse", "HEAD"]).trim();

/** A fix to the harness, committed on the trunk and pushed, after the stage's lane branched. */
function fixOnTrunk(r: DryRun, path: string, text: string): void {
  write(r.lanes.repo, path, text);
  git(r.lanes.repo, ["add", "-A"]);
  git(r.lanes.repo, ["commit", "-qm", `the harness: ${path}`]);
  git(r.lanes.repo, ["push", "-q", "origin", "main"]);
}

describe("a lane at a launch", () => {
  it("takes the trunk before a clean lane's brief, and does not launch on a merge that conflicts", async () => {
    const r = new DryRun({ name: "the trunk at a clean launch", stops: [], verdicts: {}, work: {} });
    made.push(r);
    const fails: string[] = [];
    await drive(r, collect(fails), (o) => o.launches.some((l) => l.stage === "T2"));
    expect(fails).toEqual([]);
    const lane = whereStage({ repo: r.lanes.repo, game: r.game, stage: "T2" });

    fixOnTrunk(r, "yard/harness/fixed.txt", "the fix\n");
    const out = await r.advance();
    expect(out.launches.map((l) => l.stage)).toContain("T2");
    expect(readFileSync(join(lane, "yard/harness/fixed.txt"), "utf8")).toBe("the fix\n");
    expect(ofKind(r.journal(), "trunk").filter((x) => x.stage === "T2")).toMatchObject([{ round: 1, part: 0, when: "launch", to: headOf(lane) }]);
    // Run again with nothing new: the lane holds the trunk, and nothing is merged or printed twice.
    const again = await r.advance();
    expect(again.lines).toEqual(out.lines);
    expect(ofKind(r.journal(), "trunk").filter((x) => x.stage === "T2")).toHaveLength(1);

    // The lane's committed work and the trunk change one line two ways: the merge is undone and T2 does not launch.
    const engine = "yard/packages/core/src/engine.ts";
    write(lane, engine, readFileSync(join(lane, engine), "utf8").replace("rule0 = 0", "rule0 = 100"));
    git(lane, ["commit", "-qam", "checkpoint(probe T2): rule"]);
    fixOnTrunk(r, engine, readFileSync(join(r.lanes.repo, engine), "utf8").replace("rule0 = 0", "rule0 = 7"));
    const at = headOf(lane);
    const halted = await r.advance();
    expect(halted.launches.map((l) => l.stage)).not.toContain("T2");
    const said = halted.lines.find((l) => l.startsWith("T2 r1 does not launch: "))!;
    expect(said).toContain('does not take the trunk: yard/packages/core/src/engine.ts: conflicts with the trunk\'s, and the merge was undone (`git merge --no-ff -m "merge(probe T2): the trunk into the lane" main` makes it again');
    expect(headOf(lane)).toBe(at);
    expect(git(lane, ["rev-parse", "-q", "--verify", "MERGE_HEAD"], true)).toBe("");
    expect(git(lane, ["status", "--porcelain"])).toBe("");

    // The merge the line asks for, while it is made, launches nothing; made, it launches the round.
    git(lane, ["merge", "--no-ff", "-m", "merge(probe T2): the trunk into the lane", "main"], true);
    const open = await r.advance();
    expect(open.launches.map((l) => l.stage)).not.toContain("T2");
    expect(open.lines).toContainEqual(expect.stringMatching(/^T2 r1 does not launch: .*the lane is in the middle of a merge/));
    write(lane, engine, readFileSync(join(r.lanes.repo, engine), "utf8").replace("rule0 = 7", "rule0 = 107"));
    git(lane, ["commit", "-qam", "merge(probe T2): the trunk into the lane"]);
    expect((await r.advance()).launches.map((l) => l.stage)).toContain("T2");
  });

  it("leaves a lane holding a round's uncommitted work as it is, and its end takes the trunk once the work is committed", async () => {
    const r = new DryRun({ name: "the trunk with a round in flight", stops: [], verdicts: {}, work: {} });
    made.push(r);
    const fails: string[] = [];
    // T6's second part (its job) is ready, and its first part's work waits uncommitted in the graphics lane.
    await drive(r, collect(fails), (o) => o.launches.some((l) => l.stage === "T6" && l.part === 1));
    expect(fails).toEqual([]);
    const lane = whereStage({ repo: r.lanes.repo, game: r.game, stage: "T6" });
    const wip = "yard/games/probe/art/T6-r1-p0.md";
    expect(git(lane, ["status", "--porcelain", "--untracked-files=all"])).toContain(wip);

    fixOnTrunk(r, "yard/harness/fixed.txt", "the fix\n");
    const before = headOf(lane);
    const out = await r.advance();
    expect(out.launches.map((l) => [l.stage, l.part])).toContainEqual(["T6", 1]);
    expect(out.lines).toContainEqual(`T6 r1 launches without the trunk merged into its lane (graphics:${wip} is not committed): it runs on the harness its lane holds, and its end takes the trunk once it has committed the round's work`);
    expect(headOf(lane)).toBe(before);
    expect(existsSync(join(lane, "yard/harness/fixed.txt"))).toBe(false);
    expect(readFileSync(join(lane, wip), "utf8")).toBe("T6 round 1 part 0\n");

    // The job runs; the end commits the round's work, then the lane takes the trunk before the game is tried.
    await drive(r, collect(fails), () => ofKind(r.journal(), "gate").some((x) => x.stage === "T6"));
    expect(fails).toEqual([]);
    expect(readFileSync(join(r.dir, "results/T6/r1/stage-end.log"), "utf8")).toMatch(/merged the trunk into the lane\nplayable at /);
    expect(git(r.lanes.repo, ["show", "main:yard/harness/fixed.txt"])).toBe("the fix\n");
    expect(git(r.lanes.repo, ["show", `main:${wip}`])).toBe("T6 round 1 part 0\n");
  });

  // Regression (the HB check, 2026-12-08): on a real machine the run folder is in the trunk's checkout, and advance
  // commits it at the end of every pass. The trunk so moved at every advance, and the next merged it into each ready
  // stage's lane: a commit there and a journal row for nothing but run folders, so a second advance with nothing new
  // changed the run folder. The dry run's own run folders are outside the repository, where advance commits nothing.
  it("is the same the second time when the run folder is in the trunk's checkout and advance commits it", async () => {
    const r = new DryRun({ name: "the run folder committed", stops: [], verdicts: {}, work: {} });
    made.push(r);
    write(r.lanes.repo, ".gitignore", "");
    git(r.lanes.repo, ["commit", "-qam", "the run folders tracked, as in the repository"]);
    git(r.lanes.repo, ["push", "-q", "origin", "main"]);
    const runs = join(r.lanes.repo, "yard", "runs");
    Object.assign(r, { runs, dir: join(runs, r.game) });
    initRun(r.dir, { game: r.game, theme: "a dry run: the run folder committed", stops: [], created: r.now() });
    const fails: string[] = [];
    await drive(r, collect(fails), (o) => o.launches.some((l) => l.stage === "T2"));
    expect(fails).toEqual([]);
    expect(git(r.lanes.repo, ["log", "--format=%s", "main"])).toMatch(/^run\(probe\): the run's record at /m);
    expect(git(r.lanes.repo, ["status", "--porcelain", "--", "yard/runs"])).toBe("");
    // Nothing but run folders moved on the trunk while T1 ran: its lane took no merge before its end.
    expect(ofKind(r.journal(), "trunk")).toEqual([]);
  });
});
