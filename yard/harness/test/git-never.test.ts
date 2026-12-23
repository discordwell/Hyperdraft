// What git is never asked to do, whatever calls it: `land`, a push and every other git call pass through this refusal.

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { testDir } from "../../packages/tmp/src/test.ts";
import { gitTry, refuseNever } from "../run/lanes.ts";
import { run } from "./git.ts";

describe("a git command that throws work away", () => {
  it.each([
    ["stash"],
    ["stash push -u"],
    ["reset --hard"],
    ["reset --hard HEAD~1"],
    ["clean -fdx"],
    ["rebase main"],
    ["pull --rebase"],
    ["push --force"],
    ["push --force-with-lease origin main"],
    ["push origin +main"],
    ["push origin :main"],
    ["branch -D x"],
    ["checkout -f main"],
    ["checkout -- a.ts"],
    ["switch --discard-changes x"],
    ["-c x=y stash"],
  ])("is refused: git %s", (line) => expect(() => refuseNever(line.split(" "))).toThrow());

  it.each([["merge --ff-only x"], ["push --porcelain origin refs/heads/main:refs/heads/main"], ["branch -d x"], ["switch -c x main"], ["switch --detach abc"], ["fetch --no-tags origin +refs/heads/main:refs/remotes/origin/main"]])("and one that keeps it is not: git %s", (line) =>
    expect(() => refuseNever(line.split(" "))).not.toThrow());

  it("never reaches git: what stands in the folder is still there", () => {
    const repo = testDir("yard-never-");
    run(repo, ["init", "--quiet"]);
    writeFileSync(join(repo, "a.txt"), "kept\n");
    expect(() => gitTry(repo, ["clean", "-fdx"])).toThrow("refused: git clean is never run");
    expect(run(repo, ["status", "--porcelain"])).toBe("?? a.txt\n");
  });
});
