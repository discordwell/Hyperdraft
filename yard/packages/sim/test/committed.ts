// Whether this copy of the tree has the repository's history. What names a build by its commit cannot run in a copy sent
// to another machine without it (the workers' copies are), and its tests are skipped there, not failed.

import { spawnSync } from "node:child_process";

export const COMMITTED = spawnSync("git", ["rev-parse", "--verify", "--quiet", "HEAD"], { cwd: import.meta.dirname, stdio: "ignore" }).status === 0;
