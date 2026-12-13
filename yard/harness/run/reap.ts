// The reaper (DESIGN 2.3 step 4, 2.5, L83, L90): a stage leaves no process behind, and only a stage's own processes
// are stopped.
//
// What counts as a stage's:
//   - Everything a stage end or a job started through `runTracked`. Each such command writes its process id to a
//     record file before it runs, and the record is removed once its process group is gone. So when the `advance`
//     that started one is killed, the record stays, and the next reap stops that command, its group and its children.
//   - A process that works in one of the stage's lanes or names one in its command, started after the stage did, and
//     every child and group member of such a process.
//
// What is never touched, whatever it works in: this process and its parents; a process under another live session
// (a `claude` process that is not one of this process's parents); the owner's play copies; the standing processes a
// lane config names (the repository's backup daemon). A process that started before the stage is not the stage's.
//
// `ownTree` is the same scan read the other way, for the bench (bench.ts): which load on the machine is the harness's.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, statSync } from "node:fs";
import { homedir, platform } from "node:os";
import { basename, dirname, join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { type Timed, runTimed } from "./push.ts";

// ---- the process table ---------------------------------------------------------------------------------------------

/** One process: its id, parent, group, seconds it has run, CPU in percent of one core (ps's average), command. */
export type ProcRow = { readonly pid: number; readonly ppid: number; readonly pgid: number; readonly age: number; readonly cpu: number; readonly command: string };

/** `ps`'s elapsed time, `[[dd-]hh:]mm:ss`, in seconds. */
export const etimeSeconds = (etime: string): number => {
  const [d, rest] = etime.includes("-") ? (etime.split("-") as [string, string]) : ["0", etime];
  return rest.split(":").reduce((n, x) => n * 60 + Number(x), 0) + Number(d) * 86_400;
};

/** Every process on the machine but the zombies: a zombie has ended, and only its parent can clear it. */
export function processTable(): ProcRow[] {
  const r = spawnSync("ps", ["-axww", "-o", "pid=,ppid=,pgid=,etime=,pcpu=,stat=,command="], { cwd: "/", encoding: "utf8", maxBuffer: 1 << 26 });
  return (r.stdout ?? "")
    .split("\n")
    .map((l) => /^\s*(\d+)\s+(\d+)\s+(\d+)\s+([\d:-]+)\s+([\d.,]+)\s+(\S+)\s+(.*)$/.exec(l))
    .filter((m): m is RegExpExecArray => m !== null && !m[6]!.startsWith("Z"))
    .map((m) => ({ pid: Number(m[1]), ppid: Number(m[2]), pgid: Number(m[3]), age: etimeSeconds(m[4]!), cpu: Number(m[5]!.replace(",", ".")), command: m[7]! }));
}

/** Whether a process still runs: it exists and is not a zombie (`kill -0` answers yes for a zombie). */
export function running(pids: readonly number[]): ReadonlySet<number> {
  if (pids.length === 0) return new Set();
  const r = spawnSync("ps", ["-o", "pid=,stat=", "-p", pids.join(",")], { cwd: "/", encoding: "utf8" });
  const out = new Set<number>();
  for (const l of (r.stdout ?? "").split("\n")) {
    const m = /^\s*(\d+)\s+(\S+)/.exec(l);
    if (m !== null && !m[2]!.startsWith("Z")) out.add(Number(m[1]));
  }
  return out;
}

/** The working folder of each of these processes, where the OS shows it (another user's are not shown). */
export function workingDirs(pids: readonly number[]): ReadonlyMap<number, string> {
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
  // lsof takes a list; a long one is split so the command line stays short.
  for (let i = 0; i < pids.length; i += 400) {
    const r = spawnSync("lsof", ["-nP", "-a", "-d", "cwd", "-Fpn", "-p", pids.slice(i, i + 400).join(",")], { cwd: "/", encoding: "utf8", maxBuffer: 1 << 26 });
    let pid = 0;
    for (const l of (r.stdout ?? "").split("\n")) {
      if (l.startsWith("p")) pid = Number(l.slice(1));
      else if (l.startsWith("n") && pid > 0) out.set(pid, l.slice(1));
    }
  }
  return out;
}

/** This process and every parent of it. */
export function mineOf(table: readonly ProcRow[], self = process.pid): ReadonlySet<number> {
  const parent = new Map(table.map((p) => [p.pid, p.ppid]));
  const mine = new Set<number>();
  for (let p: number | undefined = self; p !== undefined && p > 0 && !mine.has(p); p = parent.get(p)) mine.add(p);
  return mine;
}

/** A Claude Code session: the `claude` command. Tests pass their own stand-in. */
export const SESSION: RegExp = /^(?:\S*\/)?claude(?:\s|$)/;

/** The live session a process runs under, other than this process's own: its nearest parent that is a session. */
function otherSession(p: ProcRow, byPid: ReadonlyMap<number, ProcRow>, mine: ReadonlySet<number>, session: RegExp): ProcRow | null {
  const seen = new Set<number>();
  for (let q: ProcRow | undefined = p; q !== undefined && q.pid > 1 && !seen.has(q.pid); q = byPid.get(q.ppid)) {
    seen.add(q.pid);
    if (mine.has(q.pid)) return null;
    if (session.test(q.command)) return q;
  }
  return null;
}

/** The owner's play copies (DESIGN 2.4): the play server (run from a checkout's code, or bundled by `yard play`) and
 * the builds it serves. Never a stage's to stop. */
export const PLAY_COPY: readonly string[] = ["tools/play-server/serve.ts", "play-server.mjs", "play-build"];

/** The repository's standing processes: they belong to no stage (stage.ts's own list). */
export const STANDING: readonly string[] = ["wip_autobackup"];

/** A path as a whole word: `/lanes/graphics` is not named by `/lanes/graphics-old`. */
const named = (root: string): RegExp => new RegExp(`${root.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=$|[/\\s"':])`);

const withReal = (roots: readonly string[]): string[] => [...new Set(roots.flatMap((r) => (existsSync(r) ? [r, realpathSync(r)] : [r])))];

// ---- what a stage started --------------------------------------------------------------------------------------------

/** Where a stage's started commands record their process ids: `<common>/yard/started/<game>/<stage>/`. */
export const startedDir = (yardDir: string, game: string, stage: string): string => join(yardDir, "started", game, stage.replace(":", "-"));

let seq = 0;

/**
 * `runTimed` (a process group of its own, killed whole at its limit and when it ends), with its process id in a record
 * file under `dir` for as long as the group lives. `what` names it in the file (`play`, `loop`, `chunk-3`).
 * A kill of this process leaves the record, and the next `reapStage` (or `reapLeft`) given `dir` stops what it names.
 */
export async function runTracked(dir: string, what: string, cmd: string, args: readonly string[], cwd: string, limitMs: number, env: NodeJS.ProcessEnv = process.env): Promise<Timed> {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(what)) throw new Error(`'${what}' is not a record name`);
  mkdirSync(dir, { recursive: true });
  const file = join(dir, `${what}.${process.pid}.${Date.now()}.${++seq}.pid`);
  try {
    // The shell writes its own id and becomes the command (exec), so the id is on disk before the command runs.
    return await runTimed("/bin/sh", ["-c", 'echo $$ > "$0"; exec "$@"', file, cmd, ...args], cwd, limitMs, env);
  } finally {
    rmSync(file, { force: true });
  }
}

/** One record: the file, the id it names, when it was written (ms). */
export type PidRecord = { readonly file: string; readonly pid: number; readonly written: number; readonly what: string };

/** The records under `dir` and every folder below it; or `dir` itself when it is one record file (`*.pid`). */
export function records(dir: string): PidRecord[] {
  if (!existsSync(dir)) return [];
  const out: PidRecord[] = [];
  const one = (f: string): void => {
    let pid = 0;
    try {
      pid = Number(readFileSync(f, "utf8").trim());
    } catch {
      return;
    }
    if (Number.isInteger(pid) && pid > 1) out.push({ file: f, pid, written: statSync(f).mtimeMs, what: basename(f).split(".")[0] ?? "" });
  };
  const walk = (d: string): void => {
    let entries;
    try {
      entries = readdirSync(d, { withFileTypes: true });
    } catch {
      return; // removed while it was read (a job that just ended)
    }
    for (const e of entries) {
      const f = join(d, e.name);
      if (e.isDirectory()) walk(f);
      else if (e.name.endsWith(".pid")) one(f);
    }
  };
  if (dir.endsWith(".pid")) one(dir);
  else walk(dir);
  return out;
}

// ---- the scan --------------------------------------------------------------------------------------------------------

export type Found = { readonly pid: number; readonly command: string; readonly why: string };
export type Spared = { readonly pid: number; readonly command: string; readonly why: string };

export type ScanOptions = {
  /** The stage's lanes: their worktrees. */
  readonly roots: readonly string[];
  /** When the stage started (ms): a process older than this is not the stage's. Undefined: any age. */
  readonly since?: number;
  /** Folders of records (`startedDir`) whose processes are the stage's whatever their folder. */
  readonly recorded?: readonly string[];
  /** Command patterns never stopped: the play copies, the standing processes. Default PLAY_COPY and STANDING. */
  readonly protect?: readonly string[];
  /** The session pattern (SESSION). */
  readonly session?: RegExp;
  /** For a test: the process to count as this one. */
  readonly self?: number;
};

/** What a reap would stop, and what it found and spared, with the reason for each. Reads; stops nothing. */
export function scanStage(o: ScanOptions): { readonly found: readonly Found[]; readonly spared: readonly Spared[]; readonly stale: readonly PidRecord[] } {
  const table = processTable();
  const byPid = new Map(table.map((p) => [p.pid, p]));
  const mine = mineOf(table, o.self ?? process.pid);
  const protect = o.protect ?? [...PLAY_COPY, ...STANDING];
  const session = o.session ?? SESSION;
  const now = Date.now();
  const found = new Map<number, Found>();
  const spared = new Map<number, Spared>();

  const judge = (p: ProcRow, why: string): void => {
    if (found.has(p.pid) || spared.has(p.pid) || p.pid <= 1) return;
    if (mine.has(p.pid)) return; // this process and its parents: not found, not spared, just not counted
    if (protect.some((s) => s !== "" && p.command.includes(s))) return void spared.set(p.pid, { pid: p.pid, command: p.command, why: "a play copy or a standing process" });
    const other = otherSession(p, byPid, mine, session);
    if (other !== null) return void spared.set(p.pid, { pid: p.pid, command: p.command, why: `runs under another session (process ${other.pid})` });
    found.set(p.pid, { pid: p.pid, command: p.command, why });
  };

  // 1. Recorded: the command a record names, if it is still the process that wrote the record, and its group.
  const stale: PidRecord[] = [];
  for (const dir of o.recorded ?? [])
    for (const r of records(dir)) {
      const p = byPid.get(r.pid);
      const started = p === undefined ? null : now - p.age * 1000;
      // ps's whole seconds and the write after the start: a process is the record's within a few seconds of it.
      const same = p !== undefined && started !== null && Math.abs(started - r.written) <= 5_000;
      if (same) judge(p, `recorded by ${basename(dirname(r.file))} (${r.what})`);
      // Its group outlives a leader that died: members started after the record are the record's.
      for (const q of table) if (q.pgid === r.pid && q.pid !== r.pid && now - q.age * 1000 >= r.written - 5_000) judge(q, `in the group of a recorded ${r.what}`);
      if (!same && !table.some((q) => q.pgid === r.pid && now - q.age * 1000 >= r.written - 5_000)) stale.push(r);
    }

  // 2. The lanes: works in one, or names one, and started after the stage.
  const roots = withReal(o.roots);
  const young = o.since === undefined ? Infinity : (now - o.since) / 1000 + 2;
  const candidates = roots.length === 0 ? [] : table.filter((p) => p.age <= young && !mine.has(p.pid));
  const cwd = workingDirs(candidates.map((p) => p.pid));
  const inside = (path: string): boolean => roots.some((r) => path === r || path.startsWith(`${r}/`));
  const names = roots.map(named);
  for (const p of candidates) {
    const at = cwd.get(p.pid);
    if (at !== undefined && inside(at)) judge(p, "works in the lane");
    else if (names.some((re) => re.test(p.command))) judge(p, "names the lane in its command");
  }

  // 3. Children and group members of what was found, to the bottom: a stage's process's child is the stage's.
  for (let grew = true; grew; ) {
    grew = false;
    const ids = new Set(found.keys());
    for (const p of table) {
      if (found.has(p.pid) || spared.has(p.pid) || mine.has(p.pid)) continue;
      if (ids.has(p.ppid)) judge(p, `a child of process ${p.ppid}`);
      else if (ids.has(p.pgid) && p.age <= young) judge(p, `in the group of process ${p.pgid}`);
      if (found.has(p.pid)) grew = true;
    }
  }
  return { found: [...found.values()], spared: [...spared.values()], stale };
}

export type ReapOut = {
  readonly stopped: readonly Found[];
  readonly spared: readonly Spared[];
  /** What is still running after the last round (should be empty). */
  readonly left: readonly Found[];
  readonly lines: readonly string[];
};

const signal = (pid: number, s: NodeJS.Signals): void => {
  try {
    process.kill(pid, s);
  } catch {
    // gone
  }
};

/** A command as it may be printed: the home folder as `~`, cut to a line. */
export const plainCommand = (command: string): string => {
  const s = command.split(homedir()).join("~");
  return s.length > 120 ? `${s.slice(0, 117)}...` : s;
};

/**
 * Stops what `scanStage` finds: TERM, then KILL after two seconds, then a fresh scan for anything started meanwhile,
 * up to three rounds. Records whose processes are gone are removed. `dryRun` stops nothing and lists what it would.
 */
export async function reapStage(o: ScanOptions & { readonly dryRun?: boolean }): Promise<ReapOut> {
  const stopped = new Map<number, Found>();
  let spared: readonly Spared[] = [];
  let left: readonly Found[] = [];
  for (let round = 0; round < 3; round++) {
    const s = scanStage(o);
    spared = s.spared;
    left = s.found;
    if (o.dryRun) break;
    for (const r of s.stale) rmSync(r.file, { force: true });
    if (s.found.length === 0) break;
    const ids = s.found.map((p) => p.pid);
    for (const p of ids) signal(p, "SIGTERM");
    for (let i = 0; i < 20 && running(ids).size > 0; i++) await sleep(100);
    for (const p of running(ids)) signal(p, "SIGKILL");
    for (let i = 0; i < 20 && running(ids).size > 0; i++) await sleep(100);
    const still = running(ids);
    for (const p of s.found) if (!still.has(p.pid)) stopped.set(p.pid, p);
  }
  if (!o.dryRun) {
    left = scanStage(o).found;
    // Records whose process and group are gone now.
    for (const dir of o.recorded ?? []) {
      const rs = records(dir);
      const live = running(rs.map((r) => r.pid));
      for (const r of rs) if (!live.has(r.pid)) rmSync(r.file, { force: true });
    }
  }
  const lines = o.dryRun
    ? [left.length === 0 ? "nothing of the stage's is running" : `would stop ${left.length}:`, ...left.map((p) => `  ${String(p.pid).padStart(6)} ${p.why}: ${plainCommand(p.command)}`)]
    : [
        stopped.size === 0 ? "nothing of the stage's was running" : `stopped ${stopped.size}:`,
        ...[...stopped.values()].map((p) => `  ${String(p.pid).padStart(6)} ${p.why}: ${plainCommand(p.command)}`),
        ...(left.length > 0 ? [`still running ${left.length}:`, ...left.map((p) => `  ${String(p.pid).padStart(6)} ${p.why}: ${plainCommand(p.command)}`)] : []),
      ];
  if (spared.length > 0) lines.push(`left alone ${spared.length}:`, ...spared.map((p) => `  ${String(p.pid).padStart(6)} ${p.why}: ${plainCommand(p.command)}`));
  return { stopped: [...stopped.values()], spared, left, lines };
}

/** Every record left under `<yardDir>/started` (each stage's), stopped: what killed advances and jobs left running. */
export function reapLeft(yardDir: string, o: Pick<ScanOptions, "protect" | "session" | "self"> & { readonly dryRun?: boolean } = {}): Promise<ReapOut> {
  return reapStage({ ...o, roots: [], recorded: [join(yardDir, "started")] });
}

// ---- the harness's own load, for the bench ------------------------------------------------------------------------------

export type Load = {
  /** Cores busy on the machine (ps's CPU over every process, in cores), less the `exclude` processes. */
  readonly total: number;
  /** Cores the harness's own process tree uses. */
  readonly own: number;
  readonly outside: number;
  /** The harness's processes found, for the printout. */
  readonly ownProcs: number;
};

/**
 * The machine's load split in two: the harness's own process tree (processes that work in, or name, one of `roots`,
 * the `pids` given, and every child of either) and everything else. `exclude`: processes counted in neither (the
 * bench's own workers). ps's CPU figure is an average over the last minute or so, so this is a reading of the recent
 * past, which is what a loop about to start will run beside.
 */
export function loadSplit(o: { readonly roots: readonly string[]; readonly pids?: readonly number[]; readonly exclude?: readonly number[] }): Load {
  const table = processTable();
  const skip = new Set([...(o.exclude ?? [])]);
  const roots = withReal(o.roots);
  // The folders of the busy processes and of every parent of one: an idle process in a lane (a loop's runner waiting
  // on its workers) makes its busy children the harness's, wherever they work.
  const parent = new Map(table.map((p) => [p.pid, p.ppid]));
  const ask = new Set<number>();
  for (const p of table) if (p.cpu > 0) for (let q: number | undefined = p.pid; q !== undefined && q > 1 && !ask.has(q); q = parent.get(q)) ask.add(q);
  const cwd = workingDirs([...ask]);
  const names = roots.map(named);
  const own = new Set<number>(o.pids ?? []);
  const inside = (path: string): boolean => roots.some((r) => path === r || path.startsWith(`${r}/`));
  for (const p of table) {
    const at = cwd.get(p.pid);
    if ((at !== undefined && inside(at)) || names.some((re) => re.test(p.command))) own.add(p.pid);
  }
  for (let grew = true; grew; ) {
    grew = false;
    for (const p of table)
      if (!own.has(p.pid) && own.has(p.ppid)) {
        own.add(p.pid);
        grew = true;
      }
  }
  let total = 0;
  let mineCpu = 0;
  let count = 0;
  for (const p of table) {
    if (skip.has(p.pid)) continue;
    total += p.cpu / 100;
    if (own.has(p.pid)) {
      mineCpu += p.cpu / 100;
      count++;
    }
  }
  return { total, own: mineCpu, outside: Math.max(0, total - mineCpu), ownProcs: count };
}
