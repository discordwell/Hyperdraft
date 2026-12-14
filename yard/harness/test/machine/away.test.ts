// A job's measures on a second machine (harness unit HX, gap 2): the Mac stood at a load of 20 to 150 for a day while a
// box the owner allowed stood idle. Here the box is a folder of the test's own and ssh a stand-in that runs each line on
// this machine, so the whole road is played: the lane's commit pushed and checked out there, the lab folder sent, the
// tool run detached under the box's rules, its progress fed back while it runs, its cache merged, its result where the
// gate reads it, a lost connection and a lost tool lived through, and a stopped job stopping it there by its id.

import { execFileSync, spawn } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chunksFor, parseSpec, runJob } from "../../cmd/job.ts";
import { awayArgv, hereText, placesOn } from "../../jobs/away.ts";
import { type Machine, machinesOf, parseMachine } from "../../run/machines.ts";
import { alive, scratch, until } from "./scratch.ts";

const s = scratch("away");
afterAll(() => s.cleanup());

const git = (cwd: string, args: readonly string[]) => execFileSync("git", [...args], { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });

// The tool: plays N "chunks" of M ms, each kept in a cache beside its --out (a chunk the cache holds is not played
// again), writes a progress file as the lab's tools do, and its result and a summary at the end.
const TOOL = `import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
const at = (k) => process.argv[process.argv.indexOf(k) + 1];
const out = at("--out"), summary = at("--summary"), n = Number(at("--n")), ms = Number(at("--ms"));
const cache = join(dirname(out), "toy-cache");
mkdirSync(cache, { recursive: true });
const file = join(cache, "cache.jsonl");
const have = new Map((existsSync(file) ? readFileSync(file, "utf8") : "").split("\\n").filter(Boolean).map((l) => JSON.parse(l)).map((r) => [r.k, r.v]));
const prog = out.replace(/\\.json$/, ".progress.json");
const started = new Date().toISOString();
let played = 0, cached = 0;
const put = (state, done) => { writeFileSync(prog + ".tmp", JSON.stringify({ version: 1, tool: "toy", game: "toy", pid: process.pid, started, updated: new Date().toISOString(), state, total: n, done, cached, running: [], fence: null, fenceWhy: "toy", stuck: [], stopped: null, error: null, where: dirname(out) })); renameSync(prog + ".tmp", prog); };
let sum = 0;
for (let i = 0; i < n; i++) {
  const k = "chunk-" + i;
  if (have.has(k)) { cached++; sum += have.get(k); put("running", i + 1); continue; }
  await new Promise((r) => setTimeout(r, ms));
  const v = i * i;
  appendFileSync(file, JSON.stringify({ k, v, ms }) + "\\n");
  played++; sum += v;
  put("running", i + 1);
}
put("done", n);
writeFileSync(out, JSON.stringify({ sum, from: dirname(out) }));
writeFileSync(summary, JSON.stringify({ tool: "toy", sum, played, cached }));
`;

let lane = "";
let runs = "";
let sha = "";
let machine: Machine;
const saved = { ...process.env };

beforeAll(() => {
  // The lane: a repository whose yard/ holds the tool, committed.
  const repo = s.dir("lane");
  git(repo, ["init", "-q"]);
  s.write("lane/yard/tool.mjs", TOOL);
  git(repo, ["add", "-A"]);
  git(repo, ["-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qm", "the tool"]);
  sha = git(repo, ["rev-parse", "HEAD"]).trim();
  lane = join(repo, "yard");
  runs = s.dir("runs");
  // The stand-in ssh: drops its options and the host, and runs the line here; fails while `cut` exists (a lost
  // connection).
  const ssh = s.write(
    "bin/ssh",
    `#!/bin/bash\nwhile [ "$1" = "-o" ]; do shift 2; done\nshift\nif [ -e ${JSON.stringify(join(s.root, "cut"))} ]; then echo "ssh: connect to host: Operation timed out" >&2; exit 255; fi\nexec bash -c "$*"\n`,
  );
  chmodSync(ssh, 0o755);
  const box = s.dir("box");
  const m = parseMachine({ name: "box", ssh: "thebox", root: box, workers: 2, priority: ["nice", "-n", "19"] });
  if (typeof m === "string") throw new Error(m);
  machine = m;
  Object.assign(process.env, { YARD_SSH: ssh, YARD_AWAY_BEAT_MS: "150", YARD_LOCK_DIR: s.dir("lock"), YARD_LOCK_SLOTS: "2", YARD_READER_KEY_FILE: join(s.root, "key"), YARD_TEST_VOLUME_BYTES: String(1024 ** 4), YARD_TEST_VOLUME_ROOT: s.root });
});
afterAll(() => {
  process.env = { ...saved };
});

const specOf = (n: number, ms: number) =>
  parseSpec(
    {
      what: "a toy measure",
      fixed: 1,
      of: "the toy's chunks",
      arms: 1,
      chunks: [{ id: "toy", cmd: [process.execPath, "tool.mjs", "--out", join(runs, "toy", "lab", "toy.json"), "--summary", "{out}", "--n", String(n), "--ms", String(ms)], slots: "tool", measure: true }],
      chunkThreadSeconds: 1,
      workers: 2,
      wallBudget: 600,
    },
    "toy",
  );

describe("the machines file", () => {
  it("is read outside the repository, runs every measure here with none, and refuses a machine that states no rules", () => {
    process.env["YARD_MACHINES"] = join(s.root, "none.json");
    expect(machinesOf(s.root)).toEqual({ here: { jobs: null, speed: null }, away: [], refused: [] });
    const file = s.write("machines.json", JSON.stringify({ measures: "box", machines: [{ name: "box", ssh: "thebox", root: "/opt/x", workers: 3 }] }));
    process.env["YARD_MACHINES"] = file;
    expect(machinesOf(s.root)).toEqual({ here: { jobs: null, speed: null }, away: [], refused: [expect.stringMatching(/machine box: no rules stated: 'priority' is the command every job there starts under/)] });
    expect(parseMachine({ name: "box", ssh: "thebox", root: "relative", workers: 3, priority: ["nice"] })).toMatch(/no rules stated: 'root'/);
    expect(parseMachine({ name: "box", ssh: "thebox", root: "/opt/x", workers: 0, priority: ["nice"] })).toMatch(/no rules stated: 'workers'/);
    writeFileSync(file, JSON.stringify({ measures: "box", machines: [{ name: "box", ssh: "thebox", root: "/opt/x", workers: 3, priority: ["nice", "-n", "19"], path: "/opt/x/node/bin" }] }));
    expect(machinesOf(s.root)).toMatchObject({ away: [{ name: "box", root: "/opt/x", workers: 3, path: "/opt/x/node/bin", jobs: null, speed: null }], refused: [] });
    delete process.env["YARD_MACHINES"];
  });

  it("maps this machine's folders in a chunk's command to the box's, and refuses one it cannot map", () => {
    const p = placesOn(machine, "toy", "k");
    const here = { yard: lane, runs, node: process.execPath };
    expect(awayArgv([process.execPath, "tool.mjs", "--out", join(runs, "toy", "lab", "x.json"), `--from=${lane}/a.ts`], here, p)).toEqual(["node", "tool.mjs", "--out", `${p.runs}/toy/lab/x.json`, `--from=${p.yard}/a.ts`]);
    expect(awayArgv(["node", "x.ts", "--policy", "/Users/someone/elsewhere/p.json"], here, p)).toEqual({ refused: "its command names /Users/someone/elsewhere/p.json, a folder of this machine the other has not" });
    expect(hereText(`{"replay":"node packages/discover/bin/chunks.ts one ../../../runs/toy/lab/x.chunks/a.json","file":"${p.runs}/toy/lab/x.json"}`, here, p)).toBe(`{"replay":"node packages/discover/bin/chunks.ts one ${relative(lane, runs)}/toy/lab/x.chunks/a.json","file":"${runs}/toy/lab/x.json"}`);
  });
});

describe("a measure on the box", () => {
  it("runs at the lane's commit, feeds its progress here while it runs, and brings its result, cache and summary back where the gate reads them", async () => {
    const out = join(runs, "toy", "results", "T5", "r1", "p0.json");
    const lines: string[] = [];
    const job = runJob({ stage: "T5", game: "toy", round: 1, out, spec: specOf(12, 150), chunks: chunksFor(out), cwd: lane, print: (l) => lines.push(l), away: { machine, sha, runs } });
    // Fed while it runs: the progress file here names this machine's folders and a live process.
    const prog = join(runs, "toy", "lab", "toy.progress.json");
    await until(() => existsSync(prog) && (JSON.parse(readFileSync(prog, "utf8")) as { state: string }).state === "running", 20_000);
    const p = JSON.parse(readFileSync(prog, "utf8")) as { where: string; pid: number };
    expect(p.where).toBe(join(runs, "toy", "lab"));
    expect(alive(p.pid)).toBe(true);
    expect(await job).toEqual({ code: 0, done: 1, of: 1 });
    // The box checked the commit out, ran the tool there and kept its own cache there.
    const box = placesOn(machine, "toy", "x");
    expect(git(box.wt, ["rev-parse", "HEAD"]).trim()).toBe(sha);
    expect(readFileSync(join(box.runs, "toy", "lab", "toy.json"), "utf8")).toContain(`"from":"${box.runs}/toy/lab"`);
    // Here: the result where the gate reads it, with this machine's folders; the cache's twelve rows; the chunk's summary.
    expect(JSON.parse(readFileSync(join(runs, "toy", "lab", "toy.json"), "utf8"))).toEqual({ sum: 506, from: join(runs, "toy", "lab") });
    expect(readFileSync(join(runs, "toy", "lab", "toy-cache", "cache.jsonl"), "utf8").trim().split("\n")).toHaveLength(12);
    const chunk = JSON.parse(readFileSync(join(chunksFor(out), "toy.json"), "utf8")) as { result: unknown; cmd: readonly string[] };
    expect(chunk.result).toEqual({ tool: "toy", sum: 506, played: 12, cached: 0 });
    // The chunk is signed with the command it runs, so one made here and one made there are the same chunk.
    expect(chunk.cmd).toEqual(specOf(12, 150).chunks[0]!.cmd);
  }, 120_000);

  it("lives through a lost connection, and a tool the box lost starts again from its cache there", async () => {
    const out = join(runs, "toy", "results", "T5", "r2", "p0.json");
    rmLab();
    const lines: string[] = [];
    const job = runJob({ stage: "T5", game: "toy", round: 2, out, spec: specOf(20, 150), chunks: chunksFor(out), cwd: lane, print: (l) => lines.push(l), away: { machine, sha, runs } });
    const jobs = join(machine.root, "jobs", "toy");
    await until(() => cacheRows(join(machine.root, "runs", "toy", "lab", "toy-cache", "cache.jsonl")) >= 4, 30_000);
    // The connection drops for a while: the tool runs on there.
    writeFileSync(join(s.root, "cut"), "");
    await new Promise((r) => setTimeout(r, 800));
    execFileSync("rm", ["-f", join(s.root, "cut")]);
    // The box loses the tool (a restart there): its group is killed by the id it recorded.
    const pid = runningThere(jobs);
    process.kill(-pid, "SIGKILL");
    expect(await job).toEqual({ code: 0, done: 1, of: 1 });
    const chunk = JSON.parse(readFileSync(join(chunksFor(out), "toy.json"), "utf8")) as { result: { sum: number; played: number; cached: number } };
    // The same measure, and fewer than all of it played on the second start: the rest came from the box's cache.
    expect(chunk.result.sum).toBe(Array.from({ length: 20 }, (_, i) => i * i).reduce((a, b) => a + b, 0));
    expect(chunk.result.cached).toBeGreaterThan(0);
    expect(chunk.result.played).toBeLessThan(20);
    expect(cacheRows(join(runs, "toy", "lab", "toy-cache", "cache.jsonl"))).toBe(20);
  }, 120_000);

  // Found on the box (2026-12-14): a start after a killed one restarted the tool there, since its command named this
  // start's {out} file; it continued from its cache, but played again what it was playing.
  it("finds the tool a killed start left running there and waits on it, starting nothing again", async () => {
    rmLab();
    const out = join(runs, "toy", "results", "T5", "r4", "p0.json");
    mkdirSync(chunksFor(out), { recursive: true });
    const wrapper = (pid: number) => {
      const tmp = join(chunksFor(out), `toy.json.out.${pid}.tmp`);
      const cmd = specOf(16, 150).chunks[0]!.cmd!.map((a) => (a === "{out}" ? tmp : a));
      const w = spawn(process.execPath, [join(import.meta.dirname, "..", "..", "jobs", "away.ts"), "--machine", JSON.stringify(machine), "--game", "toy", "--chunk", "toy", "--yard", lane, "--runs", runs, "--sha", sha, "--out", tmp, "--", ...cmd], { cwd: lane, stdio: "ignore", env: process.env });
      if (w.pid !== undefined) s.track(w.pid);
      return { w, tmp };
    };
    const first = wrapper(111);
    const jobs = join(machine.root, "jobs", "toy");
    await until(() => cacheRows(join(machine.root, "runs", "toy", "lab", "toy-cache", "cache.jsonl")) >= 3, 30_000);
    const pid = runningThere(jobs);
    first.w.kill("SIGKILL");
    const second = wrapper(222);
    const code = await new Promise<number | null>((r) => second.w.on("close", r));
    expect(code).toBe(0);
    expect(JSON.parse(readFileSync(second.tmp, "utf8"))).toEqual({ tool: "toy", sum: Array.from({ length: 16 }, (_, i) => i * i).reduce((a, b) => a + b, 0), played: 16, cached: 0 });
    const dir = readdirSync(jobs).find((d) => existsSync(join(jobs, d, "exit")) && Number(readFileSync(join(jobs, d, "pid"), "utf8")) === pid);
    expect(dir).toBeDefined();
  }, 120_000);

  it("stops the tool there by the id it recorded when the job's chunk is stopped here", async () => {
    rmLab();
    const out = join(runs, "toy", "results", "T5", "r3", "p0.json");
    const tmp = join(chunksFor(out), "toy.json.out.1.tmp");
    mkdirSync(chunksFor(out), { recursive: true });
    const cmd = specOf(400, 150).chunks[0]!.cmd!.map((a) => (a === "{out}" ? tmp : a));
    const w = spawn(process.execPath, [join(import.meta.dirname, "..", "..", "jobs", "away.ts"), "--machine", JSON.stringify(machine), "--game", "toy", "--chunk", "toy", "--yard", lane, "--runs", runs, "--sha", sha, "--out", tmp, "--", ...cmd], { cwd: lane, stdio: "ignore", env: process.env });
    if (w.pid !== undefined) s.track(w.pid);
    const jobs = join(machine.root, "jobs", "toy");
    await until(() => existsSync(jobs) && cacheRows(join(machine.root, "runs", "toy", "lab", "toy-cache", "cache.jsonl")) >= 2, 30_000);
    const pid = runningThere(jobs);
    expect(alive(pid)).toBe(true);
    w.kill("SIGTERM");
    await until(() => !alive(pid), 15_000);
  }, 120_000);
});

/** The process group id the box recorded for the one chunk still running there (no exit written). */
function runningThere(jobs: string): number {
  const dir = readdirSync(jobs).find((d) => existsSync(join(jobs, d, "pid")) && !existsSync(join(jobs, d, "exit")))!;
  return Number(readFileSync(join(jobs, dir, "pid"), "utf8").trim());
}

function cacheRows(file: string): number {
  return existsSync(file) ? readFileSync(file, "utf8").split("\n").filter(Boolean).length : 0;
}

function rmLab(): void {
  for (const d of [join(runs, "toy", "lab"), join(machine.root, "runs", "toy", "lab")]) execFileSync("rm", ["-rf", d]);
}
