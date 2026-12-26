// What the harness does with git in a checkout that several hands write in (run/lanes.ts, run/site-copy.ts).

import { spawn } from "node:child_process";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, expect, it } from "vitest";
import { testDir } from "../../packages/tmp/src/test.ts";
import { INDEX_WAIT, gitTry, refuseNever } from "../run/lanes.ts";
import { copyOut, snapshot } from "../run/site-copy.ts";
import { run, write } from "./git.ts";

const kept = { ...INDEX_WAIT };
afterEach(() => void Object.assign(INDEX_WAIT, kept));
const repository = (): string => {
  const repo = testDir("yard-git-safe-");
  run(repo, ["init", "--quiet"]);
  return repo;
};

it("no command that throws work away reaches git", () => {
  const never = ["stash", "stash push -u", "reset --hard", "clean -fdx", "rebase main", "pull --rebase", "push --force", "push --force-with-lease origin main", "push origin +main", "push origin :main", "branch -D x", "checkout -f main", "checkout -- a.ts", "switch --discard-changes x", "-c x=y stash"];
  for (const line of never) expect(() => refuseNever(line.split(" ")), line).toThrow();
  for (const line of ["merge --ff-only x", "push --porcelain origin refs/heads/main:refs/heads/main", "branch -d x", "switch -c x main", "fetch --no-tags origin +refs/heads/main:refs/remotes/origin/main"]) expect(() => refuseNever(line.split(" ")), line).not.toThrow();
  const repo = repository();
  writeFileSync(join(repo, "a.txt"), "kept\n");
  expect(() => gitTry(repo, ["clean", "-fdx"])).toThrow();
  expect(existsSync(join(repo, "a.txt"))).toBe(true);
});

// 2026-12-13: every game's lead had waited for one game's four-hour gate, so that no two would meet on git's index.
it("a command that finds another at work in the same checkout waits for it, and changes nothing where it waits in vain", async () => {
  const repo = repository(), lock = join(repo, ".git/index.lock"), staged = () => run(repo, ["diff", "--cached", "--name-only"]).trim();
  writeFileSync(join(repo, "a.txt"), "a\n");
  writeFileSync(lock, "");
  Object.assign(INDEX_WAIT, { total: 400, step: 100 });
  expect(gitTry(repo, ["add", "--", "a.txt"]).code).not.toBe(0);
  const other = spawn(process.execPath, ["-e", `setTimeout(() => require("node:fs").rmSync(${JSON.stringify(lock)}), 700)`], { stdio: "ignore" });
  Object.assign(INDEX_WAIT, { total: 20_000, step: 100 });
  expect(gitTry(repo, ["add", "--", "a.txt"]).code).toBe(0);
  await new Promise((done) => other.on("exit", done));
  expect(staged()).toBe("a.txt");
});

it("the site is given what a commit made now would hold: new files too, none that git ignores, and nobody's staged work moves", () => {
  const root = repository(), out = testDir("yard-site-copy-");
  for (const [file, text] of [[".gitignore", "pictures/\n"], ["yard/games/one/rules.ts", "old"], ["yard/games/one/gone.ts", "old"], ["yard/packages/core.ts", "old"], ["yard/games/two/half.ts", "old"], ["docs/yard/HOW.md", "old"]] as const) write(root, file, text);
  run(root, ["add", "."]);
  run(root, ["commit", "-qm", "all"]);
  for (const [file, text] of [["yard/games/one/rules.ts", "new"], ["yard/games/one/page.ts", "not added yet"], ["yard/games/one/pictures/a.png", "ignored"], ["yard/packages/core.ts", "new"], ["yard/games/two/staged.ts", "somebody else's"]] as const) write(root, file, text);
  rmSync(join(root, "yard/games/one/gone.ts"));
  run(root, ["add", "yard/games/two/staged.ts"]);
  const before = run(root, ["status", "--porcelain"]);
  copyOut(root, snapshot(root, ["yard/games/one"]), ["yard"], out);
  const at = (f: string): string | null => (existsSync(join(out, "yard", f)) ? readFileSync(join(out, "yard", f), "utf8") : null);
  expect(["games/one/rules.ts", "games/one/page.ts", "packages/core.ts", "games/one/gone.ts", "games/one/pictures/a.png"].map(at)).toEqual(["new", "not added yet", "new", null, null]);
  expect(run(root, ["status", "--porcelain"])).toBe(before);
});
