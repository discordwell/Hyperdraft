// A measure run on the second machine brings back only what it made (the HX check). The box keeps one lab folder for
// each game, shared by every run of it, and the lab is sent there without its progress files. Before the check, each
// beat brought back every progress file there and the tool's exit every file there: a stopped census's progress file
// left by an older run came back over this machine's finished one, so the gate read "the census measure stopped" of a
// census made whole here; and another run's results came into this run's folder. The box here is a folder of the
// test's own and ssh a stand-in that runs each line on this machine, as in away.test.ts.

import { execFileSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chunksFor, parseSpec, runJob } from "../../cmd/job.ts";
import { placesOn } from "../../jobs/away.ts";
import { type Machine, parseMachine } from "../../run/machines.ts";
import { scratch } from "./scratch.ts";

const s = scratch("hxck-away");
const git = (cwd: string, args: readonly string[]) => execFileSync("git", [...args], { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
const TOOL = `import { mkdirSync, writeFileSync, appendFileSync } from "node:fs";
import { dirname, join } from "node:path";
const at = (k) => process.argv[process.argv.indexOf(k) + 1];
const out = at("--out"), summary = at("--summary");
mkdirSync(join(dirname(out), "toy-cache"), { recursive: true });
for (let i = 0; i < 4; i++) { await new Promise((r) => setTimeout(r, 600)); appendFileSync(join(dirname(out), "toy-cache", "cache.jsonl"), JSON.stringify({ k: "c" + i, v: i, ms: 1 }) + "\\n"); writeFileSync(out.replace(/\\.json$/, ".progress.json"), JSON.stringify({ version: 1, tool: "toy", game: "toy", pid: process.pid, state: i === 3 ? "done" : "running", total: 4, done: i + 1, cached: 0, running: [], fence: null, fenceWhy: null, stuck: [], stopped: null, error: null })); }
writeFileSync(out, JSON.stringify({ sum: 6 }));
writeFileSync(summary, JSON.stringify({ tool: "toy", sum: 6 }));
`;

let lane = "";
let runs = "";
let sha = "";
let machine: Machine;
const saved = { ...process.env };

beforeAll(() => {
  const repo = s.dir("lane");
  git(repo, ["init", "-q"]);
  s.write("lane/yard/tool.mjs", TOOL);
  git(repo, ["add", "-A"]);
  git(repo, ["-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qm", "the tool"]);
  sha = git(repo, ["rev-parse", "HEAD"]).trim();
  lane = join(repo, "yard");
  runs = s.dir("runs");
  const ssh = s.write("bin/ssh", `#!/bin/bash\nwhile [ "$1" = "-o" ]; do shift 2; done\nshift\nexec bash -c "$*"\n`);
  chmodSync(ssh, 0o755);
  const m = parseMachine({ name: "box", ssh: "thebox", root: s.dir("box"), workers: 2, priority: ["nice", "-n", "19"] });
  if (typeof m === "string") throw new Error(m);
  machine = m;
  Object.assign(process.env, { YARD_SSH: ssh, YARD_AWAY_BEAT_MS: "100", YARD_LOCK_DIR: s.dir("lock"), YARD_LOCK_SLOTS: "2", YARD_READER_KEY_FILE: join(s.root, "key"), YARD_TEST_VOLUME_BYTES: String(1024 ** 4), YARD_TEST_VOLUME_ROOT: s.root });
});
afterAll(() => {
  process.env = { ...saved };
  s.cleanup();
});

describe("the HX check: a measure on the box", () => {
  it("brings back what it made, and nothing an older run left there", async () => {
    const lab = join(runs, "toy", "lab");
    const boxLab = join(placesOn(machine, "toy", "x").runs, "toy", "lab");
    mkdirSync(lab, { recursive: true });
    mkdirSync(boxLab, { recursive: true });
    // Here: a census made whole. There: an older run's census, stopped on a chunk, and another run's result.
    const done = JSON.stringify({ version: 1, tool: "discover:census", game: "toy", state: "done", total: 9, done: 9, stopped: null });
    writeFileSync(join(lab, "census.progress.json"), done);
    writeFileSync(join(lab, "census.json"), '{"made":"here"}');
    writeFileSync(join(boxLab, "census.progress.json"), JSON.stringify({ version: 1, tool: "discover:census", game: "toy", state: "stopped", total: 9, done: 3, stopped: { fault: "lab.chunk-stuck", key: "k", arm: "a", seeds: [1, 1], seconds: 900, replay: "x" } }));
    writeFileSync(join(boxLab, "other-run.json"), '{"made":"by another run"}');
    const out = join(runs, "toy", "results", "T5", "r1", "p0.json");
    const spec = parseSpec({ what: "a toy measure", fixed: 1, of: "its chunk", arms: 1, chunks: [{ id: "toy", cmd: [process.execPath, "tool.mjs", "--out", join(lab, "toy.json"), "--summary", "{out}"], slots: "tool", measure: true }], chunkThreadSeconds: 1, workers: 2, wallBudget: 600 }, "toy");
    expect(await runJob({ stage: "T5", game: "toy", round: 1, out, spec, chunks: chunksFor(out), cwd: lane, print: () => {}, away: { machine, sha, runs } })).toEqual({ code: 0, done: 1, of: 1 });
    // What it made came back: its result, its progress, its cache.
    expect(JSON.parse(readFileSync(join(lab, "toy.json"), "utf8"))).toEqual({ sum: 6 });
    expect((JSON.parse(readFileSync(join(lab, "toy.progress.json"), "utf8")) as { state: string }).state).toBe("done");
    expect(readFileSync(join(lab, "toy-cache", "cache.jsonl"), "utf8").trim().split("\n")).toHaveLength(4);
    // What it did not make stayed there.
    expect(readFileSync(join(lab, "census.progress.json"), "utf8")).toBe(done);
    expect(readFileSync(join(lab, "census.json"), "utf8")).toBe('{"made":"here"}');
    expect(existsSync(join(lab, "other-run.json"))).toBe(false);
  }, 60_000);

  // On the box (2026-12-14) no progress file came back while a census ran, with A's runner or this one: the tool keeps
  // each running chunk's job in its `.chunks/` folder and removes it as the chunk ends, so a file listed or offered for
  // the copy was gone by the time it was sent, rsync exited non-zero, and the whole beat was thrown away. Here the
  // listing names a file that is gone on every other reading.
  it("feeds its progress here while it runs though a file it listed is gone before the copy", async () => {
    const lab = join(runs, "toy3", "lab");
    mkdirSync(lab, { recursive: true });
    const ssh = s.write("bin/ssh-gone", `#!/bin/bash\nwhile [ "$1" = "-o" ]; do shift 2; done\nshift\nbash -c "$*"; rc=$?\ncase "$*" in *"find . -type f"*) n=${JSON.stringify(join(s.root, "finds"))}; c=$(($(cat $n 2>/dev/null || echo 0)+1)); echo $c > $n; if [ $((c % 2)) = 1 ]; then echo ./toy.chunks/gone.json; fi ;; esac\nexit $rc\n`);
    chmodSync(ssh, 0o755);
    const before = process.env["YARD_SSH"];
    process.env["YARD_SSH"] = ssh;
    try {
      const out = join(runs, "toy3", "results", "T5", "r1", "p0.json");
      const spec = parseSpec({ what: "a toy measure", fixed: 1, of: "its chunk", arms: 1, chunks: [{ id: "toy", cmd: [process.execPath, "tool.mjs", "--out", join(lab, "toy.json"), "--summary", "{out}"], slots: "tool", measure: true }], chunkThreadSeconds: 1, workers: 2, wallBudget: 600 }, "toy3");
      const seen = new Set<string>();
      const job = runJob({ stage: "T5", game: "toy3", round: 1, out, spec, chunks: chunksFor(out), cwd: lane, print: () => {}, away: { machine, sha, runs } });
      let ended = false;
      void job.then(() => (ended = true));
      while (!ended) {
        try {
          seen.add((JSON.parse(readFileSync(join(lab, "toy.progress.json"), "utf8")) as { state: string }).state);
        } catch {
          // not back yet
        }
        await new Promise((r) => setTimeout(r, 20));
      }
      expect(await job).toEqual({ code: 0, done: 1, of: 1 });
      expect([...seen]).toContain("running");
      // Named gone at every reading (no file is, but a beat must never hang on one): the measure still ends.
      writeFileSync(ssh, readFileSync(ssh, "utf8").replace("if [ $((c % 2)) = 1 ]; then echo ./toy.chunks/gone.json; fi", "echo ./toy.chunks/gone.json"));
      const out2 = join(runs, "toy3", "results", "T5", "r2", "p0.json");
      expect(await runJob({ stage: "T5", game: "toy3", round: 2, out: out2, spec, chunks: chunksFor(out2), cwd: lane, print: () => {}, away: { machine, sha, runs } })).toEqual({ code: 0, done: 1, of: 1 });
    } finally {
      process.env["YARD_SSH"] = before;
    }
  }, 60_000);
});
