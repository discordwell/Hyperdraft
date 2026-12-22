// A play preview never holds a lane (harness unit HV, 2026-12-12). The session served a stop's play copy with the play
// server started from a lane's yard/ folder: the server worked in that lane, so the third game's style stage could not
// start ("T7 is not parked"), and the second game's map round, every gate check passing, failed its end on
// `process.left` and was given a third look-fix round. Now:
//
//   - `pnpm yard stage-play` started in a lane runs the server outside every checkout, prints its address and process, and
//     returns: the stage it started in ends, and a second run says the same server is serving;
//   - a play server on a folder outside the lane, left in it by hand, is named at the stage's end with the command that
//     stops it, and the stage lands with it serving;
//   - a stage whose lane it works in is parked, and it serves on.
//
// On scratch repositories with a bare remote (the dry run's).

import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { afterAll, describe, expect, it } from "vitest";
import { alive, laneWorktree, writeJson, yardDir } from "../../run/lanes.ts";
import { copyRecordPath } from "../../run/play-copy.ts";
import { checkpoint, endStage, parkStage, startStage, whereStage } from "../../run/stage.ts";
import { previewOutside, processesUnder } from "../../run/procs.ts";
import type { JournalRow } from "../../run/journal.ts";
import { DryRun, drive } from "../dryrun/session.ts";
import { CONFIG_DIR, landed } from "../stage/scratch.ts";
import { laneRepo } from "./repo.ts";
import { YARD } from "../toy.ts";

const removed: (() => void)[] = [];
const pids: number[] = [];
afterAll(() => {
  for (const pid of pids) if (alive(pid)) process.kill(pid, "SIGTERM");
  removed.forEach((r) => r());
  rmSync(CONFIG_DIR, { recursive: true, force: true });
});

/** A stop's play copy in the repository's shared git folder, and its record in a run folder, as a stage's end leaves them. */
function plantCopy(repo: string, runs: string): string {
  const dir = join(yardDir(repo), "play", "probe", "stop-1");
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), "<!doctype html><title>The probe, drawn</title>");
  writeFileSync(join(dir, "play.json"), JSON.stringify({ name: "The probe, drawn", variants: [] }));
  writeJson(copyRecordPath(join(runs, "probe"), 1), { game: "probe", stop: 1, stage: "T7", commit: "0123456789abcdef", lane: "graphics", built: "2026-12-12T00:00:00.000Z", folder: "play/probe/stop-1", bytes: 1, imports: [] });
  return dir;
}

/** The play server as a session started it by hand before this unit: from a lane's folder, on a copy outside it. */
function serveByHand(cwd: string, dir: string, logs: string): ChildProcess {
  const p = spawn(process.execPath, [join(YARD, "tools/play-server/serve.ts"), "--dir", dir, "--port", "0", "--logs", logs], { cwd, stdio: "ignore" });
  pids.push(p.pid!);
  return p;
}

const stopped = async (pid: number): Promise<void> => {
  process.kill(pid, "SIGTERM");
  for (let i = 0; i < 50 && alive(pid); i++) await sleep(100);
};

describe("a play preview", () => {
  it("`yard stage-play` started in a lane serves from outside every checkout, and the stage it started in ends", async () => {
    const s = laneRepo();
    removed.push(() => s.remove());
    const runs = join(s.root, "runs");
    const a = { repo: s.repo, game: "probe", stage: "A3" };
    expect(startStage(a).ok).toBe(true);
    const gameplay = laneWorktree(s.repo, "probe", "gameplay")!;
    const dir = plantCopy(s.repo, runs);
    const play = () => spawnSync(process.execPath, [join(YARD, "harness/bin/yard.ts"), "stage-play", "--game", "probe", "--runs", runs, "--repo", s.repo, "--port", "0", "--logs", join(s.root, "logs")], { cwd: join(gameplay, "yard"), encoding: "utf8", timeout: 120_000 });
    const r = play();
    expect(r.status, r.stderr).toBe(0);
    const url = / at (http:\/\/127\.0\.0\.1:\d+\/)/.exec(r.stdout)?.[1];
    const pid = Number(/`kill (\d+)` stops it/.exec(r.stdout)?.[1]);
    pids.push(pid);
    expect(url).toBeDefined();
    expect(r.stdout).toContain("The server works in play/probe/stop-1 of the repository's shared git folder, outside every checkout, so no stage's lane holds it");
    expect(await (await fetch(url!)).text()).toContain("The probe, drawn");
    // The server neither works in the lane nor names it; the command that started it has returned.
    expect(processesUnder([gameplay], [])).toEqual([]);
    expect(previewOutside({ pid, command: `node play-server.mjs --dir ${dir}`, where: "" }, [gameplay])).toBe(dir);
    // Run again: the same server, nothing started.
    const again = play();
    expect(again.stdout).toMatch(new RegExp(`${url!.replace(/[.]/g, "\\.")}, the copy T7's end built at 0123456789ab, of 2026-12-12, \\d+ days old, served already`));
    expect(again.stdout).toContain(`\`kill ${pid}\` stops it`);
    // The stage's work ends with the preview still serving.
    writeFileSync(join(gameplay, "yard/packages/sim/src/pool-a3.ts"), "export const a3 = 1;\n");
    checkpoint({ ...a, unit: "a3", paths: ["yard/packages/sim/src"] });
    landed(await endStage({ ...a, runs: null }));
    expect(alive(pid)).toBe(true);
    await stopped(pid);
  });

  it("a play server on a folder outside the lane is named at the end with the command that stops it, serves on, and holds nothing", async () => {
    const run = new DryRun({ name: "a preview in T1's lane", stops: [], verdicts: {}, work: {} });
    removed.push(() => run.remove());
    const fails: string[] = [];
    await drive(run, (ok, what) => void (ok || fails.push(what)), () => run.state().stages["T1"]!.status === "running");
    const lane = whereStage({ repo: run.lanes.repo, game: "probe", stage: "T1" });
    const server = serveByHand(join(lane, "yard"), plantCopy(run.lanes.repo, run.runs), join(run.root, "logs"));
    await sleep(500);
    await drive(run, (ok, what) => void (ok || fails.push(what)), () => run.state().stages["T1"]!.status !== "running");
    expect(fails).toEqual([]);
    expect(run.state().stages["T1"]).toMatchObject({ status: "done", round: 1 });
    expect(readFileSync(join(run.dir, "results", "T1", "r1", "stage-end.log"), "utf8")).toMatch(new RegExp(`process ${server.pid} .* is not the stage's: it runs on\\. \`kill ${server.pid}\` stops it; \`pnpm yard stage-play --game probe\` serves a play copy from outside every lane`));
    expect(alive(server.pid!)).toBe(true);
    expect(run.journal().filter((r: JournalRow) => r.event === "round" && r.stage === "T1")).toEqual([]);
    await stopped(server.pid!);
  });

  it("a stage whose lane a play server holds is parked, and the server serves on", async () => {
    const s = laneRepo();
    removed.push(() => s.remove());
    const a = { repo: s.repo, game: "probe", stage: "A3" };
    expect(startStage(a).ok).toBe(true);
    const gameplay = laneWorktree(s.repo, "probe", "gameplay")!;
    const server = serveByHand(join(gameplay, "yard"), plantCopy(s.repo, join(s.root, "runs")), join(s.root, "logs"));
    await sleep(500);
    expect(parkStage(a).ok).toBe(true);
    expect(alive(server.pid!)).toBe(true);
    await stopped(server.pid!);
  });

  it("a play server on the lane's own build is the stage's to close", () => {
    const lane = "/lanes/gameplay";
    const own = { pid: 1, command: "node tools/play-server/serve.ts --dir packages/shell/dist/probe", where: "works in the lane", cwd: `${lane}/yard` };
    const copy = { pid: 2, command: "node /x/yard/tools/play-server/serve.ts --dir /repo/.git/yard/play/probe/stop-1", where: "works in the lane", cwd: `${lane}/yard` };
    const other = { pid: 3, command: "node tools/serve-something.ts --dir /elsewhere", where: "works in the lane", cwd: `${lane}/yard` };
    // `yard stage-play` as it ran before, serving the recorded copy in its own process; with --build it served the lane's tree.
    const before = { pid: 4, command: "node harness/bin/yard.ts play --game probe --port 4876", where: "works in the lane", cwd: `${lane}/yard` };
    const built = { pid: 5, command: "node harness/bin/yard.ts play --game probe --build", where: "works in the lane", cwd: `${lane}/yard` };
    expect([own, copy, other, before, built].map((p) => previewOutside(p, [lane]))).toEqual([null, "/repo/.git/yard/play/probe/stop-1", null, "the stop's recorded play copy", null]);
  });
});
