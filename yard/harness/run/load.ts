// Who uses the machine now: the busy cores, split into this repository's own processes and everything else.

import { spawnSync } from "node:child_process";
import { existsSync, realpathSync } from "node:fs";
import { platform } from "node:os";

/** One process: its id, parent, group, seconds it has run, CPU in percent of one core (ps's average), command. */
type ProcRow = { readonly pid: number; readonly ppid: number; readonly pgid: number; readonly age: number; readonly cpu: number; readonly command: string };

/** `ps`'s elapsed time, `[[dd-]hh:]mm:ss`, in seconds. */
const etimeSeconds = (etime: string): number => {
  const [d, rest] = etime.includes("-") ? (etime.split("-") as [string, string]) : ["0", etime];
  return rest.split(":").reduce((n, x) => n * 60 + Number(x), 0) + Number(d) * 86_400;
};

/** Every process on the machine but the zombies: a zombie has ended, and only its parent can clear it. */
function processTable(): ProcRow[] {
  const r = spawnSync("ps", ["-axww", "-o", "pid=,ppid=,pgid=,etime=,pcpu=,stat=,command="], { cwd: "/", encoding: "utf8", maxBuffer: 1 << 26 });
  return (r.stdout ?? "")
    .split("\n")
    .map((l) => /^\s*(\d+)\s+(\d+)\s+(\d+)\s+([\d:-]+)\s+([\d.,]+)\s+(\S+)\s+(.*)$/.exec(l))
    .filter((m): m is RegExpExecArray => m !== null && !m[6]!.startsWith("Z"))
    .map((m) => ({ pid: Number(m[1]), ppid: Number(m[2]), pgid: Number(m[3]), age: etimeSeconds(m[4]!), cpu: Number(m[5]!.replace(",", ".")), command: m[7]! }));
}

/** The working folder of each of these processes, where the OS shows it (another user's are not shown). */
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

/** A command that names a folder. */
const named = (root: string): RegExp => new RegExp(`${root.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=$|[/\\s"':])`);

const withReal = (roots: readonly string[]): string[] => [...new Set(roots.flatMap((r) => (existsSync(r) ? [r, realpathSync(r)] : [r])))];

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
