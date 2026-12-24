// What the site would be given of a tree (run/site-copy.ts `snapshot`): the files as they stand, new ones of the game too,
// none that git ignores, and nobody's staged work touched.

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterAll, expect, it } from "vitest";
import { removeDir, tempDir } from "../../packages/tmp/src/index.ts";
import { copyOut, snapshot } from "../run/site-copy.ts";

const root = tempDir("yard-site-copy-");
const out = tempDir("yard-site-copy-out-");
afterAll(() => (removeDir(root), removeDir(out)));

const git = (...args: string[]): string => execFileSync("git", args, { cwd: root, encoding: "utf8" });
const put = (file: string, text: string): void => {
  mkdirSync(dirname(join(root, file)), { recursive: true });
  writeFileSync(join(root, file), text);
};

it("holds what a commit made now would hold", () => {
  git("init", "-q");
  git("config", "user.email", "t@example.org");
  git("config", "user.name", "t");
  put(".gitignore", "pictures/\n");
  for (const f of ["yard/games/one/rules.ts", "yard/games/one/gone.ts", "yard/packages/core.ts", "docs/yard/HOW.md"]) put(f, "old");
  put("yard/games/two/half.ts", "old");
  git("add", ".");
  git("commit", "-qm", "all");
  put("yard/games/one/rules.ts", "new");
  put("yard/games/one/page.ts", "not added yet");
  put("yard/games/one/pictures/a.png", "ignored");
  put("yard/packages/core.ts", "new");
  put("yard/games/two/staged.ts", "somebody else's");
  rmSync(join(root, "yard/games/one/gone.ts"));
  git("add", "yard/games/two/staged.ts");
  const before = git("status", "--porcelain");

  copyOut(root, snapshot(root, ["yard/games/one"]), ["yard", "docs/yard"], out);
  const at = (f: string): string | null => (existsSync(join(out, f)) ? readFileSync(join(out, f), "utf8") : null);
  expect(["yard/games/one/rules.ts", "yard/games/one/page.ts", "yard/packages/core.ts", "docs/yard/HOW.md"].map(at)).toEqual(["new", "not added yet", "new", "old"]);
  expect(["yard/games/one/gone.ts", "yard/games/one/pictures/a.png", ".git"].map(at)).toEqual([null, null, null]);
  expect(git("status", "--porcelain")).toBe(before);
});
