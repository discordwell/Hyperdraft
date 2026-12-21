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
import type { EndOut, Landed } from "../../run/stage.ts";
import type { Fault } from "../../run/guard.ts";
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

/** What the lane's loop does when a landed commit is read, read from a file the test writes: pass, fail,
 * fail-test|<step>|<config>|<file>|<test> (a failed step naming one test, as \`pnpm game\` prints it), sleep, wait <ms>,
 * or machine (only the machine failed it: exit 75). Each run is a line in \`<file>.runs\`: the folder it ran in and its
 * head. */
const LOOP = `import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const file = process.env.N2_LOOP_FILE;
const mode = file && existsSync(file) ? readFileSync(file, "utf8").trim() : "pass";
if (file) appendFileSync(file + ".runs", process.cwd() + " " + execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }));
if (mode === "fail") { console.error("the test loop is red"); process.exit(1); }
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
if (mode === "machine") {
  // \`pnpm game\`'s exit when only the machine failed it (loops/steps.ts MACHINE_EXIT).
  console.log("FAIL fast tests (245.0 s): Test Files 61 passed (62); Tests 1875 passed");
  console.log("\\npnpm game: 1 of 30 steps FAILED for the machine alone: fast tests (a test worker killed by SIGILL twice, with no failing test) in 400.0 s");
  process.exit(75);
}
`;

/** Whether the demo game can be played through, in \`yard playable\`'s place. The tree it stands in decides: a file
 * \`yard/games/<game>/content/broken.json\` lists the findings (\`breaks\` writes one). A mode the test writes makes it
 * the machine's (machine), wrong of a lane alone (wrong), slow (wait <ms>), or raced: race <remote> <other> <marker> (another session pushes once
 * meanwhile), race-runs (another game's advance pushes its run folder once); litter leaves a process of a group of its
 * own in the lane, changes a tracked file and writes an untracked one. Each run is a line in \`<file>.runs\`. */
const PLAYABLE = `import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync, spawn } from "node:child_process";
const arg = (n) => process.argv[process.argv.indexOf(n) + 1];
const file = process.env.N2_PLAYABLE_FILE;
const mode = file && existsSync(file) ? readFileSync(file, "utf8").trim() : "pass";
const head = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
if (file) appendFileSync(file + ".runs", process.cwd() + " " + head + "\\n");
if (mode.startsWith("wait ")) await new Promise((r) => setTimeout(r, Number(mode.slice(5))));
if (mode.startsWith("race")) {
  const [how, remote, other, marker] = mode.split(" ");
  if (!existsSync(marker)) {
    writeFileSync(marker, "");
    execFileSync("git", ["clone", "-q", remote, other]);
    const path = how === "race" ? "/yard/packages/sim/raced.ts" : "/yard/runs/other/journal.jsonl";
    mkdirSync(other + "/yard/runs/other", { recursive: true });
    writeFileSync(other + path, "export const raced = 1;\\n");
    execFileSync("git", ["-C", other, "add", "-f", "." + path]);
    execFileSync("git", ["-C", other, "commit", "-qm", "another session's commit"]);
    execFileSync("git", ["-C", other, "push", "-q", "origin", "main"]);
  }
}
if (mode === "litter") {
  spawn(process.execPath, ["-e", "setTimeout(() => {}, 120000)"], { cwd: process.cwd(), detached: true, stdio: "ignore" }).unref();
  writeFileSync("packages/sim/src/sim.ts", "export const sim = 2; // rewritten by the test\\n");
  writeFileSync("playable-out.txt", "the test's own output\\n");
}
const broken = "games/" + arg("--game") + "/content/broken.json";
const findings = [...(existsSync(broken) ? JSON.parse(readFileSync(broken, "utf8")) : []), ...(mode === "wrong" && !process.cwd().includes("/scratch/") ? [{ kind: "crash", where: "the test itself", what: "a fault of the test's own", again: "pnpm yard playable" }] : [])];
writeFileSync(arg("--out"), JSON.stringify({ game: arg("--game"), commit: head, seconds: 1, findings, said: "one run played to its end", advice: [], machine: mode === "machine" ? "the browser did not start" : null }));
`;

export const CHECK_FILES = ["harness/check-files.txt", "harness/checks/**", "packages/content-anchor/**", "packages/client/src/shared/hooks/words.ts", ""].join("\n");

const ENGINE = Array.from({ length: 40 }, (_, i) => `export const rule${i} = ${i};`).join("\n") + "\n";

/** A scratch repository as plain data, to hand from one thread to another. */
export type ScratchData = {
  readonly root: string;
  readonly repo: string;
  readonly remote: string;
  /** The lanes of the game `lanesOf` names (the demo game's unless said), by kind. */
  readonly lanes: Readonly<Record<string, string>>;
  readonly loopFile: string;
  readonly playableFile: string;
  readonly game: string;
  /** The first commit, which the pin names. */
  readonly first: string;
};

export type Scratch = ScratchData & {
  config(patch: Partial<LaneConfig>): void;
  loop(mode: string): void;
  playable(mode: string): void;
  /** Plants what a person cannot get past in a checkout's game; none mends it. Returns the file's path. */
  breaks(checkout: string, ...findings: readonly { readonly kind: string; readonly where: string }[]): string;
  /** The runs of the loop, and of the playable test, one line each: the folder and its head. */
  runsOf(what: "loop" | "playable"): readonly string[];
  procs: ChildProcess[];
  remove(): void;
};

/** What a game's checkout holds of what a person cannot get past, by the file the playable stub reads. */
export const brokenFile = (game: string): string => `yard/games/${game}/content/broken.json`;
export const brokenText = (game: string, findings: readonly { readonly kind: string; readonly where: string }[]): string =>
  `${JSON.stringify(findings.map((f) => ({ ...f, what: "a player cannot get past it", again: `pnpm yard playable --game ${game}` })))}\n`;

/** A scratch repository's handles over its data: made here, or read back from another thread's. */
export function rig(d: ScratchData): Scratch {
  const s: Scratch = {
    ...d,
    procs: [],
    config(patch) {
      const c = JSON.parse(readFileSync(configPath(d.repo), "utf8")) as LaneConfig;
      writeJson(configPath(d.repo), { ...c, ...patch });
    },
    loop: (mode) => writeFileSync(d.loopFile, mode),
    playable: (mode) => writeFileSync(d.playableFile, mode),
    breaks(checkout, ...findings) {
      write(checkout, brokenFile(d.game), brokenText(d.game, findings));
      return brokenFile(d.game);
    },
    runsOf(what) {
      const f = `${what === "loop" ? d.loopFile : d.playableFile}.runs`;
      return existsSync(f) ? readFileSync(f, "utf8").split("\n").filter(Boolean) : [];
    },
    remove() {
      for (const p of s.procs) if (p.pid !== undefined) try {
        process.kill(-p.pid, "SIGKILL");
      } catch {
        // gone
      }
      rmSync(d.root, { recursive: true, force: true });
    },
  };
  return s;
}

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
  write(repo, "yard/playable.mjs", PLAYABLE);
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
  const playableFile = join(root, "playable-mode");
  process.env["N2_PLAYABLE_FILE"] = playableFile;
  const loops = Object.fromEntries(LANES.map((l) => [l, { cmd: ["node", "loop.mjs"], budget: 20, what: `the ${l} loop` }]));
  const game = o.lanesOf ?? "demo";
  const s = rig({ root, repo, remote, lanes: Object.fromEntries(LANES.map((l) => [l, join(root, "lanes", game, l)])), loopFile, playableFile, game, first });
  s.config({ loops, playable: ["node", "playable.mjs"], push: { limit: 20, tries: 3 }, standing: [] });
  s.loop("pass");
  s.playable("pass");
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

/** An end that landed, or the test fails on what it said instead. */
export function landed(r: EndOut): EndOut & Landed {
  if (r.state !== "landed") throw new Error(`not landed: ${JSON.stringify(r)}`);
  return r;
}
/** What holds an end, as faults. */
export const faultsOf = (r: EndOut): readonly Fault[] =>
  r.state === "landed" ? [] : r.state === "conflict" ? [r.fault] : r.state === "unplayable" ? r.playable.findings.map((f) => ({ code: f.kind, path: f.where, message: f.what })) : r.faults;
export const adviceOf = (r: Landed): readonly (readonly [string, string])[] => r.advice.map((f) => [f.code, f.path] as const).sort((a, b) => `${a}`.localeCompare(`${b}`));
