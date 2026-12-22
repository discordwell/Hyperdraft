// The processes of this machine that work in a folder, by its process table: what a stage left in its lane (L83), what a
// killed command left running, and whether anything still works in a scratch checkout.

import { spawnSync } from "node:child_process";
import { existsSync, realpathSync } from "node:fs";
import { homedir, platform } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import * as L from "./lanes.ts";

export type Proc = { readonly pid: number; readonly command: string; readonly where: string; /** Its working folder, where the OS shows it. */ readonly cwd?: string; /** Seconds it has run. */ readonly age?: number };

/** `ps`'s elapsed time, `[[dd-]hh:]mm:ss`, in seconds. */
const seconds = (etime: string): number => {
  const [d, rest] = etime.includes("-") ? (etime.split("-") as [string, string]) : ["0", etime];
  return rest.split(":").reduce((n, x) => n * 60 + Number(x), 0) + Number(d) * 86_400;
};

/** Every process: its id, its parent, how many seconds it has run, its command. */
export function table(): { pid: number; ppid: number; age: number; command: string }[] {
  const r = spawnSync("ps", ["-axww", "-o", "pid=,ppid=,etime=,command="], { cwd: "/", encoding: "utf8", maxBuffer: 1 << 26 });
  return (r.stdout ?? "")
    .split("\n")
    .map((l) => /^\s*(\d+)\s+(\d+)\s+([\d:-]+)\s+(.*)$/.exec(l))
    .filter((m): m is RegExpExecArray => m !== null)
    .map((m) => ({ pid: Number(m[1]), ppid: Number(m[2]), age: seconds(m[3]!), command: m[4]! }));
}

/** The working folder of each of these processes, where the OS shows it. */
function workingDirs(pids: readonly number[]): ReadonlyMap<number, string> {
  const out = new Map<number, string>();
  if (pids.length === 0) return out;
  if (platform() === "linux") {
    for (const pid of pids)
      try {
        out.set(pid, realpathSync(`/proc/${pid}/cwd`));
      } catch {
        // gone, or not ours to read
      }
    return out;
  }
  // Listing every process's folder costs about half a second; a list of the young ones costs next to nothing.
  const r = spawnSync("lsof", ["-nP", "-a", "-d", "cwd", "-Fpn", "-p", pids.join(",")], { cwd: "/", encoding: "utf8", maxBuffer: 1 << 26 });
  let pid = 0;
  for (const l of (r.stdout ?? "").split("\n")) {
    if (l.startsWith("p")) pid = Number(l.slice(1));
    else if (l.startsWith("n") && pid > 0) out.set(pid, l.slice(1));
  }
  return out;
}

/**
 * Processes that belong to a stage: they work in one of its lanes' worktrees, or name one in their command.
 * This process and its parents are not counted (the session that runs `stage end` may stand in the lane), nor a
 * standing process the config names. `since` (the clock's milliseconds): only processes started after it count, for
 * a process the stage did not start is not one it left (L83). Two seconds of slack cover `ps`'s whole seconds.
 */
export function processesUnder(roots: readonly string[], standing: readonly string[], since?: number): readonly Proc[] {
  const all = [...new Set(roots.flatMap((r) => (existsSync(r) ? [r, realpathSync(r)] : [r])))];
  const table0 = table();
  const parent = new Map(table0.map((p) => [p.pid, p.ppid]));
  const mine = new Set<number>();
  for (let p: number | undefined = process.pid; p !== undefined && p > 0 && !mine.has(p); p = parent.get(p)) mine.add(p);
  const young = since === undefined ? Infinity : (Date.now() - since) / 1000 + 2;
  const procs = table0.filter((p) => p.age <= young && !mine.has(p.pid));
  const cwd = workingDirs(procs.map((p) => p.pid));
  const inside = (path: string) => all.some((r) => path === r || path.startsWith(`${r}/`));
  // A lane's path as a whole word of a command: `/lanes/graphics` is not named by `/lanes/graphics-old`.
  const named = all.map((r) => new RegExp(`${r.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=$|[/\\s"':])`));
  const out: Proc[] = [];
  for (const p of procs) {
    if (mine.has(p.pid) || standing.some((s) => s !== "" && p.command.includes(s))) continue;
    const at = cwd.get(p.pid);
    const where = at !== undefined && inside(at) ? "works in the lane" : named.some((re) => re.test(p.command)) ? "names the lane in its command" : null;
    if (where !== null) out.push({ pid: p.pid, command: p.command, where, age: p.age, ...(at === undefined ? {} : { cwd: at }) });
  }
  return out;
}

/** A command as it may be printed and logged: no absolute paths that name the account. */
export function plain(command: string, lanes: Readonly<Record<string, string>>): string {
  let s = command;
  for (const [lane, root] of Object.entries(lanes)) {
    s = s.split(root).join(`<${lane} lane>`);
    if (existsSync(root)) s = s.split(realpathSync(root)).join(`<${lane} lane>`);
  }
  s = s.split(homedir()).join("~");
  return s.length > 120 ? `${s.slice(0, 117)}...` : s;
}

const STANDING = ["wip_autobackup"];
export const standingOf = (c: L.LaneConfig): readonly string[] => c.standing ?? STANDING;

/** A play server's command line: run from a checkout's own code, or the one `yard play` runs (cmd/play.ts SERVER_FILE). */
const PLAY_SERVER = /(?:^|[\s/])(?:tools\/play-server\/serve\.ts|play-server\.mjs)(?=\s|$)/;

/**
 * The folder a play server serves, when it lies outside every one of `roots`; else null (no play server, its folder
 * inside a lane, or a relative folder whose base the OS did not show). Such a server is a preview of a recorded copy or
 * of another checkout's build, which reads nothing of the lane: the session started it, by hand from the lane's folder
 * or by a `yard play` that ran the server where it was started (2026-12-12: the third game's style stage could not
 * start, "T7 is not parked", and the second game's map round failed its end on it). A play server on a folder inside
 * the lane serves the stage's own build (a looker's) and is the stage's to close (L83).
 */
export function previewOutside(p: Proc, roots: readonly string[]): string | null {
  // `yard play` as it ran before harness unit HV, serving a stop's recorded copy in its own process: the copy lies in
  // the repository's shared git folder, outside every lane (a `--build`, `--copy` or `--text` run reads the lane's tree).
  if (/(?:^|[\s/])harness\/bin\/yard\.ts\s+play\b/.test(p.command) && !/\s--(?:build|copy|text)\b/.test(p.command)) return "the stop's recorded play copy";
  if (!PLAY_SERVER.test(p.command)) return null;
  const given = /\s--dir(?:=|\s+)(\S+)/.exec(p.command)?.[1];
  if (given === undefined) return null;
  const dir = given.startsWith("/") ? given : p.cwd === undefined ? null : join(p.cwd, given);
  if (dir === null) return null;
  const real = existsSync(dir) ? realpathSync(dir) : dir;
  const all = roots.flatMap((r) => (existsSync(r) ? [r, realpathSync(r)] : [r]));
  return all.some((r) => [dir, real].some((d) => d === r || d.startsWith(`${r}/`))) ? null : dir;
}

/** Each process and its group (a gate runs in a group of its own), then waits until they are gone. */
export async function reapGroups(pids: readonly number[]): Promise<void> {
  const signal = (pid: number, s: NodeJS.Signals) => {
    for (const target of [-pid, pid])
      try {
        process.kill(target, s);
      } catch {
        // gone, or not a group
      }
  };
  for (const p of pids) signal(p, "SIGTERM");
  for (let i = 0; i < 50 && pids.some(L.alive); i++) await sleep(100);
  for (const p of pids) if (L.alive(p)) signal(p, "SIGKILL");
  for (let i = 0; i < 50 && pids.some(L.alive); i++) await sleep(100);
}
