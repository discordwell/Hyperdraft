// Who commits a run's folder (HB, 2026-12-08): `yard/runs/<id>/` was written in the trunk's checkout by `advance` and
// by the stages, and nobody committed it, so it sat uncommitted and would have been lost with the checkout. `advance`
// now commits it at its end (run/run-folder.ts), by its path alone, on the trunk, under the trunk's lock. On scratch
// repositories in the OS temp folder whose run folders are tracked, as the repository's are.

import { existsSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { commitRunFolder } from "../../run/run-folder.ts";
import { endStage, startStage, trunkIntoHeld } from "../../run/stage.ts";
import { CONFIG_DIR, type Scratch, run, scratch, write } from "./scratch.ts";

const made: Scratch[] = [];
afterAll(() => {
  for (const s of made) s.remove();
  rmSync(CONFIG_DIR, { recursive: true, force: true });
});

const NOW = "2026-12-08T20:00:00.000Z";

/** A scratch repository whose run folders git tracks, with one run's record written in the trunk's checkout. */
function tracked(): { readonly s: Scratch; readonly dir: string } {
  const s = scratch();
  made.push(s);
  writeFileSync(join(s.repo, ".gitignore"), "yard/runs/*/jobs/\n");
  run(s.repo, ["commit", "-qam", "run folders are tracked"]);
  run(s.repo, ["push", "-q", "origin", "main"]);
  const dir = join(s.repo, "yard/runs/demo");
  write(dir, "run.json", '{ "game": "demo" }\n');
  write(dir, "journal.jsonl", '{"key":"started|A3"}\n');
  write(dir, "jobs/A5/r1/p0/c1.json", "{}\n");
  return { s, dir };
}

describe("the run's folder", () => {
  it("is committed on the trunk by its path alone, and a second advance with nothing new commits nothing", async () => {
    const { s, dir } = tracked();
    // The checkout's own files outside the run folder, one staged, stay as they were.
    write(s.repo, "notes-in-progress.md", "the session's notes\n");
    write(s.repo, "yard/packages/wiki/src/staged.ts", "export const staged = 1;\n");
    run(s.repo, ["add", "yard/packages/wiki/src/staged.ts"]);
    const c = await commitRunFolder({ repo: s.repo, dir, game: "demo", now: NOW });
    expect(c.lines).toEqual([]);
    expect(c.commit).toBe(run(s.repo, ["rev-parse", "main"]).trim());
    expect(run(s.repo, ["log", "-1", "--format=%s"]).trim()).toBe(`run(demo): the run's record at ${NOW}`);
    expect(run(s.repo, ["show", "--name-only", "--format=", "main"]).split("\n").filter(Boolean).sort()).toEqual(["yard/runs/demo/journal.jsonl", "yard/runs/demo/run.json"]);
    expect(run(s.repo, ["status", "--porcelain"]).split("\n").filter(Boolean).sort()).toEqual(["?? notes-in-progress.md", "A  yard/packages/wiki/src/staged.ts"]);
    expect(await commitRunFolder({ repo: s.repo, dir, game: "demo", now: NOW })).toEqual({ commit: null, lines: [] });
  });

  it("is not committed when it holds a token, nor from a checkout off the trunk, and says why", async () => {
    const { s, dir } = tracked();
    write(dir, "notes/T1-unit.md", `a note\nthe key: ghp_${"a1B2".repeat(9)}\n`);
    const c = await commitRunFolder({ repo: s.repo, dir, game: "demo", now: NOW });
    expect(c.commit).toBeNull();
    expect(c.lines).toEqual(["the run folder is not committed: it holds a key or a token at yard/runs/demo/notes/T1-unit.md:2; take it out, and the next advance commits the folder"]);
    expect(c.lines.join("")).not.toContain("ghp_");
    rmSync(join(dir, "notes"), { recursive: true });
    run(s.repo, ["switch", "-q", "-c", "elsewhere"]);
    expect((await commitRunFolder({ repo: s.repo, dir, game: "demo", now: NOW })).lines).toEqual(["the run folder is not committed: the checkout it is in is on elsewhere, not the trunk main"]);
  });

  it("commits nothing and says nothing where git ignores it or it is outside the repository (a test's run)", async () => {
    const s = scratch();
    made.push(s);
    const dir = join(s.repo, "yard/runs/demo");
    write(dir, "run.json", "{}\n");
    expect(await commitRunFolder({ repo: s.repo, dir, game: "demo", now: NOW })).toEqual({ commit: null, lines: [] });
    expect(await commitRunFolder({ repo: s.repo, dir: join(s.root, "runs/demo"), game: "demo", now: NOW })).toEqual({ commit: null, lines: [] });
    expect(existsSync(join(s.root, "runs"))).toBe(false);
  });

  it("never conflicts with a lane's merge of the trunk, and a stage's end carries it to the remote", async () => {
    const { s, dir } = tracked();
    const a = { repo: s.repo, game: "demo", stage: "A3" };
    startStage(a);
    write(s.lanes["gameplay"]!, "yard/packages/sim/src/mine.ts", "export const mine = 1;\n");
    run(s.lanes["gameplay"]!, ["add", "-A"]);
    run(s.lanes["gameplay"]!, ["commit", "-qm", "checkpoint(demo A3): mine"]);
    expect((await commitRunFolder({ repo: s.repo, dir, game: "demo", now: NOW })).commit).not.toBeNull();
    // A held lane does not take a trunk that moved only in run folders (the HB check); the stage's end merges it.
    expect((await trunkIntoHeld(a)).kind).toBe("current");
    write(dir, "journal.jsonl", '{"key":"started|A3"}\n{"key":"gate|A3|r1"}\n');
    expect((await commitRunFolder({ repo: s.repo, dir, game: "demo", now: NOW })).commit).not.toBeNull();
    const e = await endStage({ ...a, runs: null });
    expect(e.state, JSON.stringify(e.faults)).toBe("merged");
    expect(run(s.remote, ["show", "main:yard/runs/demo/journal.jsonl"])).toBe('{"key":"started|A3"}\n{"key":"gate|A3|r1"}\n');
  });
});
