// Two games' advances share the trunk's checkout (2026-12-13: a third game started while two ran, and the session had
// kept every advance waiting on one game's four-hour gate so that no two could meet on git's index). A git command that
// finds the index held by another git process waits for it and runs; one that never gets it says so, in git's words.

import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { INDEX_WAIT, git, gitTry, indexBusy } from "../run/lanes.ts";

let repo: string;
const kept = { ...INDEX_WAIT };
beforeEach(() => {
  repo = mkdtempSync(join(tmpdir(), "yard-index-"));
  git(repo, ["init", "--quiet"]);
  git(repo, ["config", "user.name", "t"]);
  git(repo, ["config", "user.email", "t@t"]);
  git(repo, ["commit", "--quiet", "--allow-empty", "-m", "start"]);
  writeFileSync(join(repo, "a.txt"), "a\n");
});
afterEach(() => {
  Object.assign(INDEX_WAIT, kept);
  rmSync(repo, { recursive: true, force: true });
});

describe("a git command and an index another process holds", () => {
  it("waits for the index and then runs", async () => {
    const lock = join(repo, ".git", "index.lock");
    writeFileSync(lock, "");
    // Another process lets go of the index after 700 ms.
    const other = spawn(process.execPath, ["-e", `setTimeout(() => require("node:fs").rmSync(${JSON.stringify(lock)}), 700)`], { stdio: "ignore" });
    Object.assign(INDEX_WAIT, { total: 20_000, step: 100 });
    const r = gitTry(repo, ["add", "--", "a.txt"]);
    await new Promise((done) => other.on("exit", done));
    expect(r.code).toBe(0);
    expect(existsSync(lock)).toBe(false);
    expect(git(repo, ["diff", "--cached", "--name-only"]).trim()).toBe("a.txt");
  });

  it("gives up after its wait, with git's own words, having changed nothing", () => {
    writeFileSync(join(repo, ".git", "index.lock"), "");
    Object.assign(INDEX_WAIT, { total: 400, step: 100 });
    const r = gitTry(repo, ["add", "--", "a.txt"]);
    expect(r.code).not.toBe(0);
    expect(indexBusy(r.err)).toBe(true);
    rmSync(join(repo, ".git", "index.lock"));
    expect(git(repo, ["diff", "--cached", "--name-only"]).trim()).toBe("");
  });

  it("does not wait on any other failure", () => {
    Object.assign(INDEX_WAIT, { total: 60_000, step: 100 });
    const t0 = Date.now();
    expect(gitTry(repo, ["add", "--", "no-such-file.txt"]).code).not.toBe(0);
    expect(Date.now() - t0).toBeLessThan(5_000);
  });
});
