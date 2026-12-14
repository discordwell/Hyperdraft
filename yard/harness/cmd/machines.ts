// `pnpm yard machines`: the machines a job may run on (run/machines.ts), each with its workers, its measured speed a
// worker against this machine, the jobs it runs at once and those running there now (run/jobs-at.ts).
//
//   pnpm yard machines             lists them
//   pnpm yard machines --measure   plays the same work on one worker here and on each machine the file names for
//                                  measures, under that machine's rules, and writes each one's speed into the file
//
// The speed is measured, never typed (harness unit HY, gap 1c): the second machine played a census chunk about four
// times slower a worker than this one, and nothing in the file said so. The work is the sim's step bench on a fixture
// game (packages/sim/bin/bench.ts): one thread, no worker lock, no cache, a few seconds; its time for a million actions
// is the machine's `speed.seconds`. Set aside: one census chunk of a fixture game (it takes a lock slot, which a full
// lock holds back for hours, and its cache answers it the second time).

import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { prepare, placesOn, sh } from "../jobs/away.ts";
import { speedFactor } from "../jobs/estimate.ts";
import { runningAt } from "../run/jobs-at.ts";
import { topOf } from "../run/lanes.ts";
import { type Machine, type Speed, machinesFile, machinesOf, writeSpeeds } from "../run/machines.ts";

export const about = "[--measure]: the machines a job may run on, their speed a worker, their jobs at once and now";

const YARD = resolve(fileURLToPath(new URL("..", import.meta.url)), "..");

/** The bench's encounters: a few seconds on one worker of this machine. */
export const BENCH_ENCOUNTERS = 20000;
/** The fixture game the bench plays. */
export const BENCH_GAME = "stub";
const BENCH_ARGS = ["packages/sim/bin/bench.ts", String(BENCH_ENCOUNTERS), "--game", BENCH_GAME];
export const BENCH_BY = `the sim's step bench: seconds a million actions take on one worker (node ${BENCH_ARGS.join(" ")})`;

/** The bench's printout read: microseconds an action, choosing and stepping, which is seconds a million actions take. */
export function benchSeconds(out: string): number | null {
  const m = /choose and step:\s+([0-9.]+)\s+µs per action/.exec(out);
  const n = m === null ? NaN : Number(m[1]);
  return Number.isFinite(n) && n > 0 ? n : null;
}

/** Plays the bench here, in `yard`. */
function benchHere(yard: string): number | string {
  const r = spawnSync(process.execPath, BENCH_ARGS, { cwd: yard, encoding: "utf8" });
  return benchSeconds(r.stdout ?? "") ?? `the bench did not run here: ${(r.stderr || r.stdout || "").trim().split("\n").slice(-2).join(" ")}`;
}

/** Plays the bench on `m`, at the commit of `yard`, under the machine's rules. */
function benchThere(m: Machine, yard: string): number | string {
  const sha = spawnSync("git", ["-C", yard, "rev-parse", "HEAD"], { encoding: "utf8" }).stdout.trim();
  if (!/^[0-9a-f]{40}$/.test(sha)) return "this folder has no commit to play there";
  const p = placesOn(m, BENCH_GAME, "machines-bench");
  const why = prepare(m, p, yard, sha, BENCH_GAME);
  if (why !== null) return why;
  const q = (x: string): string => `'${x.replace(/'/g, `'\\''`)}'`;
  const r = sh(m, `${m.path === null ? "" : `export PATH=${q(m.path)}:"$PATH"; `}cd ${q(p.yard)} && ${m.priority.map(q).join(" ")} node ${BENCH_ARGS.map(q).join(" ")}`);
  return benchSeconds(r.out) ?? `the bench did not run on ${m.name}: ${(r.err || r.out).trim().split("\n").slice(-2).join(" ")}`;
}

/** Measures each place's speed (`play` gives its seconds, or why not) and writes those it measured into the machines file. */
export function measureSpeeds(repo: string, places: readonly string[], play: (place: string) => number | string, now: string): { readonly lines: readonly string[]; readonly speeds: ReadonlyMap<string, Speed> } {
  const speeds = new Map<string, Speed>();
  const lines: string[] = [];
  for (const place of places) {
    const got = play(place);
    if (typeof got === "string") lines.push(`${place}: not measured: ${got}`);
    else {
      speeds.set(place, { seconds: got, measured: now, by: BENCH_BY });
      lines.push(`${place}: ${got.toFixed(2)} s a million actions on one worker`);
    }
  }
  if (speeds.size > 0) lines.push(`written into the machines file, ${writeSpeeds(repo, speeds)}`);
  return { lines, speeds };
}

/** The listing: each place, its workers, speed a worker against here, jobs at once and running now. */
export function machineLines(repo: string): readonly string[] {
  const m = machinesOf(repo);
  const run = (place: string): number => runningAt(repo, place).length;
  const speed = (s: Speed | null): string => (s === null ? "speed not measured" : `${s.seconds.toFixed(2)} s a million actions (measured ${s.measured.slice(0, 16)})`);
  const lines = [`here: ${speed(m.here.speed)}; ${run("here")} job${run("here") === 1 ? "" : "s"} running${m.here.jobs === null ? "" : `, ${m.here.jobs} at most`}`];
  for (const x of m.away) {
    const f = speedFactor(m.here.speed, x.speed);
    lines.push(`${x.name}: ${x.workers} workers; ${speed(x.speed)}${f.measured ? `, ${f.factor.toFixed(2)} of this machine's speed a worker` : ""}; ${run(x.name)} job${run(x.name) === 1 ? "" : "s"} running${x.jobs === null ? "" : `, ${x.jobs} at most`}`);
  }
  for (const r of m.refused) lines.push(`refused: ${r}`);
  if (m.away.length === 0 && m.refused.length === 0) lines.push("no other machine: every measure runs here");
  return lines;
}

export async function main(argv: readonly string[]): Promise<number> {
  if (argv.some((a) => a !== "--measure")) {
    console.error("usage: pnpm yard machines [--measure]");
    return 2;
  }
  let repo: string;
  try {
    repo = topOf(process.cwd());
  } catch {
    console.error("yard machines: run it inside the repository's checkout");
    return 2;
  }
  if (argv.includes("--measure")) {
    const m = machinesOf(repo);
    const byName = new Map(m.away.map((x) => [x.name, x]));
    const { lines } = measureSpeeds(repo, ["here", ...m.away.map((x) => x.name)], (place) => (place === "here" ? benchHere(YARD) : benchThere(byName.get(place)!, YARD)), new Date().toISOString());
    for (const l of lines) console.log(l);
  }
  for (const l of machineLines(repo)) console.log(l);
  return 0;
}
