// `pnpm typecheck`: every TypeScript project of yard/, a few at a time. The harness's, the packages' and the fixtures'
// are named here; every game's are found by rule, each folder under games/ that holds a tsconfig.json (its pack's, its
// client's, its client tests', its art and audio tools'), so a game's new project is typechecked with no line here
// (the second game's slice, 2026-12-09: its client tests' and art tools' projects were in no typecheck).

import { spawn } from "node:child_process";
import { availableParallelism } from "node:os";
import { tsProjects } from "./client.ts";
import { YARD } from "./steps.ts";

/** The projects that are not a game's, in the order the script always ran them. */
const NAMED = [
  "packages/core",
  "packages/mechanics",
  "packages/content-noir",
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
  "packages/run",
  "packages/lint",
  "packages/lookback",
  "packages/count",
  "tools/audio",
  "packages/shell",
  "harness/scaffold/client",
  "harness/scaffold/client/test",
  "harness/starter",
  "harness/ground",
  "harness/ground/client",
  "packages/shell/test/bench",
  "playtests/acts/hold-fast",
];

/** Every project `pnpm typecheck` runs: the named, then each game's found under games/. */
export const typecheckProjects = (): string[] => [...NAMED, ...tsProjects("games")];

/** One project's compile: what it said, printed whole when it ends, so two projects' lines never mix. */
export const compile = (project: string): Promise<{ readonly ok: boolean; readonly said: string }> =>
  new Promise((done, fail) => {
    const child = spawn(`${YARD}node_modules/.bin/tsc`, ["-p", project], { cwd: YARD, stdio: ["ignore", "pipe", "pipe"] });
    let said = "";
    child.stdout.on("data", (b) => (said += b));
    child.stderr.on("data", (b) => (said += b));
    child.once("error", fail);
    child.once("close", (code) => done({ ok: code === 0, said }));
  });

if (import.meta.main) {
  const projects = typecheckProjects();
  const left = [...projects];
  const failed = new Set<string>();
  // tsc uses more than one core itself, so half the cores' worth of projects at once keeps the machine full and no more.
  const lane = async () => {
    for (let p = left.shift(); p !== undefined; p = left.shift()) {
      const r = await compile(p);
      process.stdout.write(r.said);
      if (!r.ok) failed.add(p);
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(4, Math.floor(availableParallelism() / 2))) }, lane));
  console.log(failed.size === 0 ? `typecheck: ${projects.length} projects clean` : `typecheck: FAILED in ${projects.filter((p) => failed.has(p)).join(", ")}`);
  process.exit(failed.size === 0 ? 0 : 1);
}
