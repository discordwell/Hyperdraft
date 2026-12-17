// A scratch repository for N2's tests, in the OS temp folder: a bare remote, a trunk checkout with a small `yard/`
// tree, the lanes' config (`makeLanes`), and the demo game's four lanes, made as a stage start makes them
// (game-lanes.ts `ensureLane`). Nothing here touches the repository the tests run from.
//
// Git reads a config of the test's own (no hooks, no signing, no LFS filters from the machine's config), set before
// any git command runs.

import { execFileSync, spawn, type ChildProcess } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { ensureLane } from "../../run/game-lanes.ts";
import { LANES, type LaneConfig, commonDir, configPath, makeLanes, writeJson } from "../../run/lanes.ts";

export const CONFIG_DIR = mkdtempSync(join(tmpdir(), "yard-n2-git-"));
writeFileSync(join(CONFIG_DIR, "gitconfig"), "[user]\n\tname = yard test\n\temail = test@example.com\n[init]\n\tdefaultBranch = main\n[advice]\n\tdetachedHead = false\n[protocol \"file\"]\n\tallow = always\n");
process.env["GIT_CONFIG_GLOBAL"] = join(CONFIG_DIR, "gitconfig");
process.env["GIT_CONFIG_NOSYSTEM"] = "1";

/** A git command of the test's own. `quiet`: a failure returns "" instead of throwing. */
export const run = (cwd: string, args: readonly string[], quiet = false): string => {
  try {
    return execFileSync("git", [...args], { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  } catch (e) {
    if (quiet) return "";
    throw e;
  }
};

export const write = (root: string, path: string, text: string): void => {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), text);
};

/** What the lane's loop does, read from a file the test writes: pass, fail, fail-test|<step>|<config>|<file>|<test> (a
 * failed step naming one test, as \`pnpm game\` prints it), sleep, wait <ms> (its own tests take that
 * long), fail-after <ms> (red after that long), slots <asked> <ms> (a step under the worker lock N2_LOCK_MODULE names), over-once <marker> <ms> (past its budget
 * once), alone <ms> <work> (a step run again alone for <ms>, then <work> ms of its own), machine (only the machine failed it: exit 75), race (another session pushes once), race-runs (another game's advance pushes its run folder once, and each
 * run of the loop is counted), or litter and litter-fail (it leaves a process of a group of its own working in the lane,
 * changes a tracked file and writes an untracked one, then passes or fails). */
const LOOP = `import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync, spawn } from "node:child_process";
const file = process.env.N2_LOOP_FILE;
const mode = file && existsSync(file) ? readFileSync(file, "utf8").trim() : "pass";
if (mode === "fail") { console.error("the test loop is red"); process.exit(1); }
if (mode.startsWith("fail-after ")) setTimeout(() => { console.error("the test loop is red"); process.exit(1); }, Number(mode.slice(11)));
if (mode.startsWith("fail-test|")) {
  // A step that fails on one test, printed as \`pnpm game\` prints a failed step (loops/steps.ts finish): its config, if
  // any, then vitest's FAIL line naming the file and the test.
  const [, step, config, file, ...test] = mode.split("|");
  console.log("FAIL " + step + " (12.0 s): Test Files 1 failed");
  console.log("\\n---- " + step + " failed: node_modules/.bin/vitest run" + (config ? " --config " + config : "") + "\\n FAIL  " + file + " > " + test.join("|") + "\\nAssertionError: expected [ 'a' ] to deeply equal [ 'a', 'b' ]");
  console.log("\\npnpm game: 1 of 30 steps FAILED in 99.0 s");
  process.exit(1);
}
if (mode === "sleep") setTimeout(() => {}, 60000);
if (mode.startsWith("wait ")) setTimeout(() => {}, Number(mode.slice(5)));
if (mode.startsWith("thin ")) {
  // A step that started on fewer workers than it asked for (the lock's patience), then works: noted as loops/steps.ts does.
  const { appendFileSync } = await import("node:fs");
  const [, asked, got, work] = mode.split(" ");
  const waits = process.env.YARD_LOOP_WAITS;
  if (waits) appendFileSync(waits, "g " + asked + " " + got + " " + Date.now() + "\\n");
  await new Promise((r) => setTimeout(r, Number(work)));
}
if (mode.startsWith("lockwait ")) {
  // A step that stands waiting for the machine's worker lock, then works: it notes the wait as loops/steps.ts does.
  const { appendFileSync } = await import("node:fs");
  const [, wait, work] = mode.split(" ");
  const waits = process.env.YARD_LOOP_WAITS;
  if (waits) appendFileSync(waits, "+ " + Date.now() + "\\n");
  await new Promise((r) => setTimeout(r, Number(wait)));
  if (waits) appendFileSync(waits, "- " + Date.now() + "\\n");
  await new Promise((r) => setTimeout(r, Number(work)));
}
if (mode.startsWith("alone ")) {
  // A step run again alone to ask whether the machine failed it, then work: it notes the run as loops/steps.ts does.
  const [, alone, work] = mode.split(" ");
  const waits = process.env.YARD_LOOP_WAITS;
  if (waits) appendFileSync(waits, "a+ " + Date.now() + "\\n");
  await new Promise((r) => setTimeout(r, Number(alone)));
  if (waits) appendFileSync(waits, "a- " + Date.now() + "\\n");
  await new Promise((r) => setTimeout(r, Number(work)));
}
if (mode.startsWith("slots ")) {
  // A step that asks the machine's worker lock (N2_LOCK_MODULE) for <asked> slots as loops/steps.ts runStep does, notes
  // its wait and its grant, and works <work> ms on all of them, that many times longer on fewer.
  const [, asked, work] = mode.split(" ");
  const { withSlots } = await import(process.env.N2_LOCK_MODULE);
  const waits = process.env.YARD_LOOP_WAITS;
  if (waits) appendFileSync(waits, "+ " + Date.now() + "\\n");
  await withSlots(Number(asked), async ({ slots }) => {
    if (waits) appendFileSync(waits, "- " + Date.now() + "\\ng " + asked + " " + slots + " " + Date.now() + "\\n");
    console.log("ran on " + slots + " of " + asked + " workers");
    await new Promise((r) => setTimeout(r, (Number(work) * Number(asked)) / slots));
  }, { what: "a stage end's tests" });
}
if (mode.startsWith("over-once ")) {
  // Past any budget the first time it runs (it writes <marker>), quick after.
  const [, marker, ms] = mode.split(" ");
  if (!existsSync(marker)) {
    writeFileSync(marker, "");
    await new Promise((r) => setTimeout(r, Number(ms)));
  }
}
if (mode === "machine") {
  // \`pnpm game\`'s exit when only the machine failed it (loops/steps.ts MACHINE_EXIT).
  console.log("FAIL fast tests (245.0 s): Test Files 61 passed (62); Tests 1875 passed");
  console.log("\\npnpm game: 1 of 30 steps FAILED for the machine alone: fast tests (a test worker killed by SIGILL twice, with no failing test) in 400.0 s");
  process.exit(75);
}
if (mode.startsWith("race ")) {
  const [, remote, other, marker] = mode.split(" ");
  if (!existsSync(marker)) {
    writeFileSync(marker, "");
    execFileSync("git", ["clone", "-q", remote, other]);
    writeFileSync(other + "/yard/packages/sim/raced.ts", "export const raced = 1;\\n");
    execFileSync("git", ["-C", other, "add", "-A"]);
    execFileSync("git", ["-C", other, "commit", "-qm", "another session's commit"]);
    execFileSync("git", ["-C", other, "push", "-q", "origin", "main"]);
  }
}
if (mode.startsWith("race-runs ")) {
  const [, remote, other, marker, count] = mode.split(" ");
  appendFileSync(count, "a run of the loop\\n");
  if (!existsSync(marker)) {
    writeFileSync(marker, "");
    execFileSync("git", ["clone", "-q", remote, other]);
    mkdirSync(other + "/yard/runs/other", { recursive: true });
    writeFileSync(other + "/yard/runs/other/journal.jsonl", "{}\\n");
    execFileSync("git", ["-C", other, "add", "-f", "yard/runs/other/journal.jsonl"]);
    execFileSync("git", ["-C", other, "commit", "-qm", "run(other): the run's record"]);
    execFileSync("git", ["-C", other, "push", "-q", "origin", "main"]);
  }
}
if (mode === "litter" || mode === "litter-fail") {
  spawn(process.execPath, ["-e", "setTimeout(() => {}, 120000)"], { cwd: process.cwd(), detached: true, stdio: "ignore" }).unref();
  writeFileSync("packages/sim/src/sim.ts", "export const sim = 2; // rewritten by the loop\\n");
  writeFileSync("loop-out.txt", "the loop's own output\\n");
  if (mode === "litter-fail") process.exit(1);
}
`;

export const CHECK_FILES = ["harness/check-files.txt", "harness/checks/**", "packages/content-anchor/**", "packages/client/src/shared/hooks/words.ts", ""].join("\n");

const ENGINE = Array.from({ length: 40 }, (_, i) => `export const rule${i} = ${i};`).join("\n") + "\n";

export type Scratch = {
  readonly root: string;
  readonly repo: string;
  readonly remote: string;
  /** The lanes of the game `lanesOf` names (the demo game's unless said), by kind. */
  readonly lanes: Readonly<Record<string, string>>;
  readonly loopFile: string;
  readonly game: string;
  /** The first commit, which the pin names. */
  readonly first: string;
  config(patch: Partial<LaneConfig>): void;
  loop(mode: string): void;
  procs: ChildProcess[];
  remove(): void;
};

/** `lanes`: sets the lanes up in the folder, at the trunk (default: the config, and the demo game's four lanes made).
 * `lanesOf`: the game whose lanes `lanes` lists. */
export function scratch(o: { readonly lanes?: (repo: string, folder: string) => void; readonly lanesOf?: string } = {}): Scratch {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "yard-n2-")));
  const remote = join(root, "remote.git");
  const repo = join(root, "repo");
  run(root, ["init", "-q", "--bare", remote]);
  run(root, ["init", "-q", repo]);
  write(repo, "yard/harness/check-files.txt", CHECK_FILES);
  write(repo, "yard/harness/graph.ts", "export const stages = [];\n");
  write(repo, "yard/packages/core/src/engine.ts", ENGINE);
  write(repo, "yard/packages/sim/src/sim.ts", "export const sim = 1;\n");
  write(repo, "yard/packages/client/src/shared/hooks/words.ts", "export const MAX_AT_REST = 30;\n");
  write(repo, "yard/packages/client/src/app.ts", "export const app = 1;\n");
  write(repo, "yard/packages/content-anchor/src/index.ts", "export const anchor = { grit: 3 };\n");
  write(repo, "yard/packages/wiki/src/index.ts", "export const wiki = 1;\n");
  write(repo, "yard/loop.mjs", LOOP);
  write(repo, ".gitignore", "yard/runs/\n");
  run(repo, ["add", "-A"]);
  run(repo, ["commit", "-qm", "the scratch trunk"]);
  const first = run(repo, ["rev-parse", "HEAD"]).trim();
  write(repo, "yard/games/demo/release.json", `${JSON.stringify({ commit: first, yes: { said: "yes, put it up", at: "2026-12-01T00:00:00.000Z" }, moved: "2026-12-01T00:00:00.000Z" }, null, 2)}\n`);
  write(repo, "yard/games/demo/content/cards.ts", "export const cards = [];\n");
  run(repo, ["add", "-A"]);
  run(repo, ["commit", "-qm", "the demo game and its pin"]);
  run(repo, ["remote", "add", "origin", remote]);
  run(repo, ["push", "-q", "origin", "main"]);
  run(repo, ["fetch", "-q", "origin"]);
  const demoLanes = (r: string, f: string): void => {
    makeLanes(r, f);
    for (const l of LANES) {
      const e = ensureLane(r, "demo", l);
      if (e.fault !== null) throw new Error(e.fault.message);
    }
  };
  (o.lanes ?? demoLanes)(repo, join(root, "lanes"));
  const loopFile = join(root, "loop-mode");
  process.env["N2_LOOP_FILE"] = loopFile;
  const loops = Object.fromEntries(LANES.map((l) => [l, { cmd: ["node", "loop.mjs"], budget: 20, what: `the ${l} loop` }]));
  const s: Scratch = {
    root,
    repo,
    remote,
    lanes: Object.fromEntries(LANES.map((l) => [l, join(root, "lanes", o.lanesOf ?? "demo", l)])),
    loopFile,
    game: "demo",
    first,
    procs: [],
    config(patch) {
      const c = JSON.parse(readFileSync(configPath(repo), "utf8")) as LaneConfig;
      writeJson(configPath(repo), { ...c, ...patch });
    },
    loop(mode) {
      writeFileSync(loopFile, mode);
    },
    remove() {
      for (const p of s.procs) if (p.pid !== undefined) try {
        process.kill(-p.pid, "SIGKILL");
      } catch {
        // gone
      }
      rmSync(root, { recursive: true, force: true });
    },
  };
  // The bench before each loop: a small workload, its best speed kept here, and no load on the machine, so the budget
  // is the loop's own (a test of the bench gives its own load split).
  const bench = { threads: 1, units: 200_000, file: join(root, "bench.json"), load: { total: 0, own: 0, outside: 0, ownProcs: 0 } };
  s.config({ loops, push: { limit: 20, tries: 3 }, standing: [], bench });
  s.loop("pass");
  return s;
}

/** A detached process for a test to leave behind; killed by `remove` if the test does not. */
export function leave(s: Scratch, cwd: string, args: readonly string[]): ChildProcess {
  const p = spawn(process.execPath, ["-e", "setTimeout(() => {}, 120000)", ...args], { cwd, detached: true, stdio: "ignore" });
  p.unref();
  s.procs.push(p);
  return p;
}

/** Everything `stage end` could change: every ref here and on the remote, each lane's head and status, the records. */
export function snapshot(s: Scratch): string {
  const yard = join(commonDir(s.repo), "yard");
  const files = (dir: string): string[] => {
    try {
      return readdirSync(dir, { recursive: true, withFileTypes: true })
        .filter((e) => e.isFile() && !e.name.endsWith(".lock"))
        .map((e) => `${join(e.parentPath, e.name).slice(yard.length)}\n${readFileSync(join(e.parentPath, e.name), "utf8")}`)
        .sort();
    } catch {
      return [];
    }
  };
  return JSON.stringify({
    refs: run(s.repo, ["for-each-ref", "--format=%(refname) %(objectname)"]),
    remote: run(s.remote, ["for-each-ref", "--format=%(refname) %(objectname)"]),
    trunk: run(s.repo, ["status", "--porcelain"]),
    // A lane not made yet has nothing to say: a game's lanes are made by its first stage that needs one.
    lanes: Object.entries(s.lanes).map(([l, w]) => (existsSync(w) ? `${l} ${run(w, ["rev-parse", "HEAD"]).trim()} ${run(w, ["status", "--porcelain", "--branch"])}` : `${l} not made`)),
    records: files(yard),
  });
}
