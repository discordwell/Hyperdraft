// Regression (last-train's G1, 2026-12-20, rounds 2 and 3): another machine's coordinator pushes to the remote's
// trunk all day, and the local trunk lacks its commits until a stage end here takes them. A stage's lane takes the
// remote's trunk with the local one (`trunkIntoHeld` at each gate, `stage end`), and its end read the stage's diff from
// its merge base with the local trunk alone, which lay before the remote's commits: 93 files of other games and 2 check
// files, none of them the stage's, refused its end, and two fix rounds opened with nothing to fix. What a stage changed
// is read from where its lane last met either trunk (lanes.ts `metTrunk`). On scratch repositories in the OS temp folder,
// with "elsewhere", a clone of the scratch's remote, as the other machine.

import { existsSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { carryOlderRound } from "../../run/carry.ts";
import { commonDir } from "../../run/lanes.ts";
import { checkpoint, type EndOut, endStage, startStage, trunkIntoHeld } from "../../run/stage.ts";
import { initRun } from "../../run/state.ts";
import { CONFIG_DIR, type Scratch, faultsOf, landed, run, scratch, write } from "./scratch.ts";

const made: Scratch[] = [];
afterAll(() => {
  for (const s of made) s.remove();
  rmSync(CONFIG_DIR, { recursive: true, force: true });
});

const fresh = (): Scratch => {
  const s = scratch();
  made.push(s);
  return s;
};
const at = (s: Scratch, stage: string) => ({ repo: s.repo, game: s.game, stage });
const end = (s: Scratch, stage: string) => endStage({ ...at(s, stage), runs: null });
const sha = (cwd: string, rev: string) => run(cwd, ["rev-parse", rev]).trim();
const held = (r: EndOut) => faultsOf(r).map((f) => `${f.code} ${f.path}`).sort();
const holds = (cwd: string, rev: string, path: string) => run(cwd, ["cat-file", "-t", `${rev}:${path}`], true).trim() === "blob";

/** The stage's own work, inside the gameplay lane's paths, committed by its checkpoint. */
const MINE = "yard/packages/sim/src/mine.ts";
/** A file of the words lane: outside A3's paths. */
const THEIRS = "yard/packages/wiki/src/theirs.ts";
/** A file on the check-files list (scratch.ts CHECK_FILES), outside A3's paths. */
const CHECK = "yard/harness/checks/page/choices.tsx";

/** The other machine commits `files` and pushes the commit to the remote's `branch` (its trunk unless said). */
function elsewhere(s: Scratch, files: Readonly<Record<string, string>>, subject: string, branch = "main"): string {
  const other = join(s.root, "elsewhere");
  if (!existsSync(other)) run(s.root, ["clone", "-q", s.remote, other]);
  run(other, ["pull", "-q", "--ff-only", "origin", "main"]);
  for (const [path, text] of Object.entries(files)) write(other, path, text);
  run(other, ["add", "-A", "-f"]);
  run(other, ["commit", "-qm", subject]);
  run(other, ["push", "-q", "origin", `HEAD:refs/heads/${branch}`]);
  return sha(other, "HEAD");
}

/** A3 started, its own work committed by a checkpoint. */
function started(s: Scratch): string {
  expect(startStage(at(s, "A3")).ok).toBe(true);
  const wt = s.lanes["gameplay"]!;
  write(wt, MINE, "export const mine = 1;\n");
  expect(checkpoint({ ...at(s, "A3"), unit: "mine", paths: [MINE] }).ok).toBe(true);
  return wt;
}

/** A commit of the stage's own made by hand in its lane, around its checkpoints: a file outside its paths. */
function outsideByHand(wt: string, path = "yard/packages/wiki/src/mine.ts"): string {
  write(wt, path, "export const mineOutside = 1;\n");
  run(wt, ["add", "-A"]);
  run(wt, ["commit", "-qm", "the stage writes outside its paths"]);
  return path;
}

/** The engine cut to two lines: a shrink by more than half, which only a stated reason lets through (P11). */
const SHRUNK = "export const rule0 = 0;\nexport const rule1 = 1;\n";

describe("the remote's trunk ahead of the local one", () => {
  it("a lane that took the remote's commits ends: they are not read as the stage's, and the trunk and the remote hold all of it", async () => {
    const s = fresh();
    const wt = started(s);
    elsewhere(s, { [THEIRS]: "export const theirs = 1;\n", "yard/packages/core/src/engine.ts": SHRUNK }, "another machine's work");
    // The gate's merge of the trunk into the lane takes the remote's trunk, which the local trunk lacks.
    expect((await trunkIntoHeld(at(s, "A3"))).kind).toBe("merged");
    expect(holds(wt, "HEAD", THEIRS)).toBe(true);
    expect(holds(s.repo, "main", THEIRS)).toBe(false);
    const r = landed(await end(s, "A3"));
    expect(r.pushed).toBe(true);
    // What the stage changed, as its reading's loops are told it, is the stage's file alone.
    expect(r.changed).toEqual([MINE]);
    // The trunk moved to the lane's head, which holds the remote's commits, and the push was a fast-forward of the remote.
    expect(sha(s.repo, "main")).toBe(r.merged);
    expect(sha(s.remote, "main")).toBe(r.merged);
    for (const f of [MINE, THEIRS]) expect(holds(s.repo, "main", f)).toBe(true);
  });

  // 2026-12-21: this machine's trunk stood 345 commits behind the remote's, and the merge a line asked for by hand was of
  // the older one, with the newer's conflicts still to come.
  it("a conflict is with the remote's trunk alone, whose merge the end names, with nothing of the older trunk merged", async () => {
    const s = fresh();
    const wt = started(s);
    write(s.repo, "yard/packages/wiki/src/local.ts", "export const local = 1;\n");
    run(s.repo, ["add", "-A"]);
    run(s.repo, ["commit", "-qm", "the trunk moves"]);
    run(s.repo, ["push", "-q", "origin", "main"]);
    elsewhere(s, { [MINE]: "export const mine = 2;\n" }, "another machine's work");
    const head = sha(wt, "HEAD");
    const r = await end(s, "A3");
    expect([r.state, held(r)]).toEqual(["outside", [`merge.conflict ${MINE}`]]);
    expect(faultsOf(r)[0]!.message).toContain('`git merge --no-ff -m "merge(demo A3): the trunk into the lane" origin/main`');
    expect(sha(wt, "HEAD")).toBe(head);
  });

  it("a check file the remote's trunk changed is not read as the stage's", async () => {
    const s = fresh();
    started(s);
    elsewhere(s, { [CHECK]: "export const choices = 2;\n" }, "the harness, from another machine");
    expect((await trunkIntoHeld(at(s, "A3"))).kind).toBe("merged");
    landed(await end(s, "A3"));
    expect(holds(s.remote, "main", CHECK)).toBe(true);
  });

  // The usual case: `advance` commits each run's record on the local trunk and the next stage end pushes it
  // (run-folder.ts), so the local trunk holds commits the remote lacks while the remote holds another machine's.
  it("with each trunk holding commits the other lacks, neither is the stage's; an end the machine stopped ends the next time, and a rejected push is merged and pushed again", async () => {
    const s = fresh();
    started(s);
    write(s.repo, "yard/runs/demo/journal.jsonl", "{}\n");
    write(s.repo, "yard/packages/wiki/src/local.ts", "export const local = 1;\n");
    run(s.repo, ["add", "-A", "-f"]);
    run(s.repo, ["commit", "-qm", "this machine's commit, not pushed yet"]);
    elsewhere(s, { [THEIRS]: "export const theirs = 1;\n", [CHECK]: "export const choices = 2;\n" }, "another machine's work");
    // The first end merges both trunks into the lane, then its playable test cannot answer: the lane holds both when it is read again.
    s.playable("machine");
    expect((await end(s, "A3")).state).toBe("machine");
    // The lane meets the trunks at two commits, one on each.
    expect(run(s.repo, ["merge-base", "--all", "yard/demo/A3", "main", "refs/remotes/origin/main"]).trim().split("\n")).toHaveLength(2);
    // While the second end's test runs, the other machine pushes once more: the push is rejected, fetched and merged.
    s.playable(`race ${s.remote} ${join(s.root, "racer")} ${join(s.root, "raced")}`);
    const r = landed(await end(s, "A3"));
    expect(r.lines.join("\n")).toMatch(/push rejected \(try 1 of 3\)/);
    expect(r.pushed).toBe(true);
    expect(sha(s.repo, "main")).toBe(r.merged);
    expect(sha(s.remote, "main")).toBe(r.merged);
    for (const f of [MINE, THEIRS, CHECK, "yard/packages/wiki/src/local.ts", "yard/runs/demo/journal.jsonl", "yard/packages/sim/raced.ts"]) expect(holds(s.remote, "main", f)).toBe(true);
  });

  it("the stage's own edit outside its paths is still refused, and only it is named", async () => {
    const s = fresh();
    const wt = started(s);
    elsewhere(s, { [THEIRS]: "export const theirs = 1;\n", [CHECK]: "export const choices = 2;\n" }, "another machine's work");
    expect((await trunkIntoHeld(at(s, "A3"))).kind).toBe("merged");
    const own = outsideByHand(wt);
    const r = await end(s, "A3");
    expect(r.state).toBe("outside");
    expect(held(r)).toEqual([`path.outside ${own}`]);
  });

  it("a commit on neither trunk is the stage's: another machine's branch the lane merged is refused", async () => {
    const s = fresh();
    const wt = started(s);
    elsewhere(s, { [THEIRS]: "export const theirs = 1;\n" }, "another machine's work on the trunk");
    expect((await trunkIntoHeld(at(s, "A3"))).kind).toBe("merged");
    elsewhere(s, { "yard/packages/wiki/src/side.ts": "export const side = 1;\n" }, "another machine's work on a branch of its own", "side");
    run(wt, ["fetch", "-q", "origin", "side"]);
    run(wt, ["merge", "-q", "--no-edit", "FETCH_HEAD"]);
    const r = await end(s, "A3");
    expect(r.state).toBe("outside");
    expect(held(r)).toEqual(["path.outside yard/packages/wiki/src/side.ts"]);
  });

  it("a send-back's carried patch holds the stage's own work, not the remote's", async () => {
    const s = fresh();
    started(s);
    elsewhere(s, { [THEIRS]: "export const theirs = 1;\n" }, "another machine's work");
    expect((await trunkIntoHeld(at(s, "A3"))).kind).toBe("merged");
    const dir = join(s.root, "runs", "demo");
    const AT = "2026-12-20T20:00:00.000Z";
    initRun(dir, { game: "demo", theme: "a test", stops: [], created: AT });
    const c = carryOlderRound({ repo: s.repo, game: "demo", dir, id: "A3", round: 2, role: "following", part: 0, now: AT });
    expect(c).not.toBeNull();
    const patch = readFileSync(c!.patch, "utf8");
    expect(patch).toContain(`+++ b/${MINE}`);
    expect(patch).not.toContain(THEIRS);
    expect(readFileSync(c!.listing, "utf8")).not.toContain("another machine's work");
  });
});

describe("read as before", () => {
  it("a lane that merged nothing from the remote: only the stage's own edit outside its paths is named", async () => {
    const s = fresh();
    const wt = started(s);
    elsewhere(s, { [THEIRS]: "export const theirs = 1;\n" }, "another machine's work");
    run(s.repo, ["fetch", "-q", "origin"]);
    const own = outsideByHand(wt);
    const r = await end(s, "A3");
    expect(held(r)).toEqual([`path.outside ${own}`]);
  });

  it("no remote configured: the remote's commits merged by hand are the stage's, as any branch's are", async () => {
    const s = fresh();
    s.config({ remote: null });
    const wt = started(s);
    elsewhere(s, { [THEIRS]: "export const theirs = 1;\n" }, "another machine's work");
    run(s.repo, ["fetch", "-q", "origin"]);
    run(wt, ["merge", "-q", "--no-edit", "origin/main"]);
    const r = await end(s, "A3");
    expect(held(r)).toEqual([`path.outside ${THEIRS}`]);
  });

  it("the local trunk ahead of the remote: its commits the lane took are not the stage's, and its own are", async () => {
    const s = fresh();
    const wt = started(s);
    write(s.repo, "yard/packages/wiki/src/local.ts", "export const local = 1;\n");
    run(s.repo, ["add", "-A"]);
    run(s.repo, ["commit", "-qm", "this machine's commit, not pushed yet"]);
    expect((await trunkIntoHeld(at(s, "A3"))).kind).toBe("merged");
    const own = outsideByHand(wt);
    const r = await end(s, "A3");
    expect(held(r)).toEqual([`path.outside ${own}`]);
  });
});
