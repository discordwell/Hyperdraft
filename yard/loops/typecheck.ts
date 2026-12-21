// `pnpm typecheck`: every TypeScript project of yard/, one after another. The harness's, the packages' and the fixtures'
// are named here; every game's are found by rule, each folder under games/ that holds a tsconfig.json (its pack's, its
// client's, its client tests', its art and audio tools'), so a game's new project is typechecked with no line here
// (the second game's slice, 2026-12-09: its client tests' and art tools' projects were in no typecheck).

import { spawnSync } from "node:child_process";
import { tsProjects } from "./client.ts";
import { YARD } from "./steps.ts";

/** The projects that are not a game's, in the order the script always ran them. */
const NAMED = [
  "packages/core",
  "packages/mechanics",
  "packages/content-noir",
  "packages/content-anchor",
  "packages/protocol",
  "packages/sim",
  "packages/content-plant",
  "packages/content-probe",
  "packages/discover",
  "packages/wiki",
  "packages/players",
  "packages/client",
  "tools/art",
  "tools/art/check",
  "tools/play-server",
  "loops",
  "tsconfig.test.json",
  "harness",
  "packages/lock",
  "packages/tmp",
  "packages/lint",
  "tools/audio",
  "tools/words",
  "packages/shell",
  "harness/scaffold/client",
  "harness/scaffold/client/test",
  "packages/shell/test/bench",
];

/** Every project `pnpm typecheck` runs: the named, then each game's found under games/. */
export const typecheckProjects = (): string[] => [...NAMED, ...tsProjects("games")];

if (import.meta.main) {
  const failed: string[] = [];
  for (const p of typecheckProjects()) {
    const r = spawnSync(`${YARD}node_modules/.bin/tsc`, ["-p", p], { cwd: YARD, stdio: "inherit" });
    if (r.status !== 0) failed.push(p);
  }
  console.log(failed.length === 0 ? `typecheck: ${typecheckProjects().length} projects clean` : `typecheck: FAILED in ${failed.join(", ")}`);
  process.exit(failed.length === 0 ? 0 : 1);
}
