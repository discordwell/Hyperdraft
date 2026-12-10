// The reaper (BUILD.md N4a: "The reaper leaves no process of a stage's tree"; the brief: it counts only what the stage
// started, never touches a process of another session or of the owner's play copies, and records what a stage end
// starts so a killed advance leaves nothing).

import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, utimesSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { ensureLane } from "../../run/game-lanes.ts";
import { makeLanes } from "../../run/lanes.ts";
import { SESSION, records, reapLeft, reapStage, scanStage } from "../../run/reap.ts";
import { startStage } from "../../run/stage.ts";
import { SLEEPER, YARD, alive, scratch, until } from "./scratch.ts";

const s = scratch("reap");
afterAll(() => s.cleanup());

/** The test's stand-in for another Claude session: a node process running this file. */
const FAKE_SESSION = /fake-session\.cjs/;
let lane = "";
let elsewhere = "";
beforeAll(() => {
  lane = s.dir("lanes/gameplay");
  elsewhere = s.dir("elsewhere");
  // A session that starts a child in the lane and keeps it.
  s.write("fake-session.cjs", `const { spawn } = require("node:child_process"); const c = spawn(process.execPath, ["-e", ${JSON.stringify(SLEEPER)}, process.argv[3]], { cwd: process.argv[2], stdio: "ignore" }); setTimeout(() => {}, 120000);`);
  // A stage's tree: a parent in the lane, a child, and a grandchild that leaves its parent's group and outlives it.
  s.write(
    "stage-tree.cjs",
    `const { spawn } = require("node:child_process"); const fs = require("node:fs");
const [dir, out] = process.argv.slice(2);
const kid = spawn(process.execPath, ["-e", ${JSON.stringify(SLEEPER)}, out + ".kid"], { cwd: dir, stdio: "ignore" });
const loose = spawn(process.execPath, ["-e", ${JSON.stringify(SLEEPER)}, out + ".loose"], { cwd: dir, stdio: "ignore", detached: true });
loose.unref();
fs.writeFileSync(out, String(process.pid));
setTimeout(() => {}, 120000);`,
  );
});

const pidIn = (f: string): number => Number(readFileSync(f, "utf8"));

describe("yard reap stage", () => {
  it("leaves no process of a stage's tree: its own, their children, one that left the group, one that names the lane", async () => {
    const since = Date.now() - 1000;
    const out = join(s.root, "tree.pid");
    s.start(process.execPath, [join(s.root, "stage-tree.cjs"), lane, out], { cwd: lane });
    // Works elsewhere, but its command names the lane.
    const namer = s.start(process.execPath, ["-e", SLEEPER, join(lane, "namer.pid")], { cwd: elsewhere });
    await until(() => existsSync(out) && existsSync(`${out}.kid`) && existsSync(`${out}.loose`) && existsSync(join(lane, "namer.pid")), 10_000, "the stage's tree");
    const tree = [pidIn(out), pidIn(`${out}.kid`), pidIn(`${out}.loose`), namer.pid!];
    for (const p of tree) s.track(p);
    expect(tree.every(alive)).toBe(true);

    const r = await reapStage({ roots: [lane], since, session: FAKE_SESSION });
    expect(r.left).toEqual([]);
    await until(() => tree.every((p) => !alive(p)), 5000, "the tree to be gone");
    expect(r.stopped.map((p) => p.pid).sort()).toEqual([...tree].sort());
    expect(r.lines.join("\n")).toMatch(/stopped 4/);
  });

  it("counts only what the stage started: a process in the lane from before the stage is left alone", async () => {
    const before = s.start(process.execPath, ["-e", SLEEPER], { cwd: lane });
    await sleep(3000); // ps counts whole seconds: the stage starts well after it
    const since = Date.now();
    const during = s.start(process.execPath, ["-e", SLEEPER], { cwd: lane });
    await sleep(300);
    const r = await reapStage({ roots: [lane], since, session: FAKE_SESSION });
    expect(r.stopped.map((p) => p.pid)).toEqual([during.pid]);
    expect(alive(before.pid!)).toBe(true);
    await until(() => !alive(during.pid!), 5000, "the stage's process to be gone"); // this test's child: cleared once its exit is read
    before.kill("SIGKILL");
  });

  it("never touches a process of another session, nor the owner's play copy, even in the lane", async () => {
    const since = Date.now() - 1000;
    const kidFile = join(s.root, "session-kid.pid");
    const session = s.start(process.execPath, [join(s.root, "fake-session.cjs"), lane, kidFile], { cwd: elsewhere });
    // The owner's play copy, as its command reads (DESIGN 2.4): the play server serving a build.
    s.write("play-build/serve.cjs", SLEEPER);
    const play = s.start(process.execPath, [join(s.root, "play-build", "serve.cjs")], { cwd: lane });
    const mine = s.start(process.execPath, ["-e", SLEEPER], { cwd: lane });
    await until(() => existsSync(kidFile), 10_000, "the session's child");
    const kid = pidIn(kidFile);
    s.track(kid);

    const dry = scanStage({ roots: [lane], since, session: FAKE_SESSION });
    expect(dry.found.map((p) => p.pid)).toEqual([mine.pid]);
    expect(dry.spared.find((p) => p.pid === kid)?.why).toMatch(new RegExp(`another session \\(process ${session.pid}\\)`));
    expect(dry.spared.find((p) => p.pid === play.pid)?.why).toMatch(/play copy/);

    const r = await reapStage({ roots: [lane], since, session: FAKE_SESSION });
    expect(r.stopped.map((p) => p.pid)).toEqual([mine.pid]);
    expect([session.pid!, kid, play.pid!].every(alive)).toBe(true);
    for (const p of [session, play]) p.kill("SIGKILL");
  });

  it("the default session pattern is the claude command, and only it", () => {
    expect(SESSION.test("/usr/local/bin/claude --model x")).toBe(true);
    expect(SESSION.test("claude")).toBe(true);
    expect(SESSION.test("node /x/claude-tools/run.js")).toBe(false);
    expect(SESSION.test("/bin/zsh -c source ~/.claude/shell-snapshots/a.sh")).toBe(false);
  });
});

describe("`yard reap stage` on real lanes", () => {
  it("reads the stage's lanes and start from the lane records, and stops only what started in its lane after it", async () => {
    const cfg = s.write("git/gitconfig", "[user]\n\tname = yard test\n\temail = test@example.com\n[init]\n\tdefaultBranch = main\n[advice]\n\tdetachedHead = false\n");
    process.env["GIT_CONFIG_GLOBAL"] = cfg;
    process.env["GIT_CONFIG_NOSYSTEM"] = "1";
    const repo = s.dir("repo");
    const git = (...a: string[]) => execFileSync("git", ["-C", repo, ...a], { encoding: "utf8" });
    git("init", "-q");
    s.write("repo/yard/packages/core/src/engine.ts", "export {};\n");
    git("add", "-A");
    git("commit", "-qm", "base");
    makeLanes(repo, s.dir("lanes4"), { trunk: "main", remote: null });
    const lane = ensureLane(repo, "toy", "gameplay").record!.worktree;
    const other = ensureLane(repo, "toy", "graphics").record!.worktree;
    const before = s.start(process.execPath, ["-e", SLEEPER], { cwd: lane });
    await sleep(3000);
    expect(startStage({ repo, game: "toy", stage: "A3" }).ok).toBe(true);
    const during = s.start(process.execPath, ["-e", SLEEPER], { cwd: lane });
    const otherLane = s.start(process.execPath, ["-e", SLEEPER], { cwd: other });
    await sleep(300);
    const bin = (...a: string[]) => spawnSync(process.execPath, [join(YARD, "harness", "bin", "yard.ts"), "reap", "stage", "A3", "--game", "toy", "--repo", repo, ...a], { encoding: "utf8" });
    const dry = bin("--dry-run");
    expect(dry.stdout).toContain(`would stop 1:`);
    expect(dry.stdout).toContain(`${during.pid} works in the lane`);
    const r = bin();
    expect(r.status).toBe(0);
    expect(r.stdout).toMatch(/stopped 1:/);
    await until(() => !alive(during.pid!), 5000, "the stage's process to be gone");
    expect(alive(before.pid!)).toBe(true); // in the lane, but from before the stage started
    expect(alive(otherLane.pid!)).toBe(true); // another lane's
    for (const p of [before, otherLane]) p.kill("SIGKILL");
    for (const w of [lane, other]) git("worktree", "remove", "--force", w);
  });
});

describe("what a stage end starts is recorded, so a killed advance leaves nothing", () => {
  it("a killed advance's command, its group and its children are stopped by the next reap", async () => {
    const started = s.dir("yard/started/g/A1");
    const kids = join(s.root, "advance-kids");
    // An advance that runs the play rebuild through runTracked: the rebuild starts two children in its group.
    const rebuild = s.write("rebuild.cjs", `const { spawn } = require("node:child_process"); for (const n of [1, 2]) spawn(process.execPath, ["-e", ${JSON.stringify(SLEEPER)}, process.argv[2] + "." + n], { stdio: "ignore" }); require("node:fs").writeFileSync(process.argv[2], String(process.pid)); setTimeout(() => {}, 120000);`);
    const advance = s.write(
      "advance.ts",
      `import { runTracked } from ${JSON.stringify(join(YARD, "harness", "run", "reap.ts"))};\nawait runTracked(${JSON.stringify(started)}, "play", process.execPath, [${JSON.stringify(rebuild)}, ${JSON.stringify(kids)}], ${JSON.stringify(s.root)}, 600000);\n`,
    );
    const a = s.start(process.execPath, [advance]);
    await until(() => existsSync(kids) && existsSync(`${kids}.1`) && existsSync(`${kids}.2`), 15_000, "the rebuild and its children");
    const group = [pidIn(kids), pidIn(`${kids}.1`), pidIn(`${kids}.2`)];
    for (const p of group) s.track(p);
    expect(records(started).map((r) => r.pid)).toEqual([group[0]]);

    a.kill("SIGKILL"); // the advance dies; its rebuild runs on in a group of its own
    await until(() => !alive(a.pid!), 5000, "the advance to die");
    await sleep(300);
    expect(group.every(alive)).toBe(true);
    expect(records(started)).toHaveLength(1);

    const r = await reapLeft(join(s.root, "yard"), { session: FAKE_SESSION });
    expect(r.left).toEqual([]);
    await until(() => group.every((p) => !alive(p)), 5000, "the rebuild's group to be gone");
    expect(r.stopped.map((p) => p.pid).sort()).toEqual([...group].sort());
    expect(readdirSync(started)).toEqual([]);
  });

  it("a record whose process id now names another process (given out again) is not acted on", async () => {
    const dir = s.dir("yard/started/g/A2");
    const other = s.start(process.execPath, ["-e", SLEEPER]);
    await sleep(500);
    const f = join(dir, `loop.1.${Date.now()}.1.pid`);
    writeFileSync(f, String(other.pid));
    const later = new Date(Date.now() + 120_000);
    utimesSync(f, later, later); // the record was written two minutes after that process started: not the record's
    const r = await reapStage({ roots: [], recorded: [dir], session: FAKE_SESSION });
    expect(r.stopped).toEqual([]);
    expect(alive(other.pid!)).toBe(true);
    other.kill("SIGKILL");
  });
});
