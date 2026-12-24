// Git for the tests that make a scratch repository. It reads a config of the tests' own (no hooks, no signing, no LFS
// filters from the machine's), set before any git command runs.

import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { testDir } from "../../packages/tmp/src/test.ts";

/** This checkout's yard/ folder. */
export const YARD = join(import.meta.dirname, "../..");

export const CONFIG_DIR = testDir("yard-git-");
writeFileSync(join(CONFIG_DIR, "gitconfig"), "[user]\n\tname = yard test\n\temail = test@example.com\n[init]\n\tdefaultBranch = main\n[advice]\n\tdetachedHead = false\n[protocol \"file\"]\n\tallow = always\n");
process.env["GIT_CONFIG_GLOBAL"] = join(CONFIG_DIR, "gitconfig");
process.env["GIT_CONFIG_NOSYSTEM"] = "1";

/** A git command of the test's own; a failure throws. */
export const run = (cwd: string, args: readonly string[]): string => execFileSync("git", [...args], { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });

export const write = (root: string, path: string, text: string): void => {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), text);
};
