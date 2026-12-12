// The bench (DESIGN 2.5, L86): how much the machine's load from outside the harness slows a loop, read before the
// loop runs, as a scale for its budget. At most `loop.bench-scale` (2), and never for load the harness put there.
//
// The workload is fixed and owes nothing to the repository's code (an integer hash loop, the same forever), so a loop
// that got slower by its own tests earns no longer budget: the bench reads the same on its tree as on the last one.
//
//   1. The load split (reap.ts `loadSplit`): cores busy on the machine, and the share of them the harness's own process
//      tree uses (processes that work in a lane, or name one, and their children).
//   2. The workload on `threads` threads (a loop's own width; default the worker lock's slots). Each thread does the
//      same fixed work and reports its wall time and the CPU time it got.
//   3. The slowdown: the threads' mean wall time against the time the work takes on a free fast core. That time comes
//      from the best speed (work per CPU millisecond) any thread has shown on this machine: the fastest thread of this
//      reading or of any earlier one, kept outside git (`~/.cache/yard/bench.json`, or YARD_BENCH_FILE).
//   4. The scale: 1 + (slowdown - 1) x the outside share of the busy cores, between 1 and 2. A machine loaded only by
//      the harness scales nothing; a machine loaded only from outside scales by the whole slowdown, up to 2.
//   5. The memory: the pressure level the system itself reports, and its swap. The workload is a tight loop that pages
//      nothing, so a machine out of memory reads as fast here while a loop's test workers wait on the disk for their
//      pages. On 2026-12-12 a system process held 48 GB, swap was full, the bench read a scale of 1.04, and a loop ran
//      past four times its budget: the stage was held at fault for it. A machine the system reports as short of memory
//      before the loop begins is the machine's fault for a loop that then runs past its budget (stage.ts).

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { availableParallelism, homedir, loadavg } from "node:os";
import { dirname, join } from "node:path";
import { Worker } from "node:worker_threads";
import { machineSlots } from "../../packages/lock/src/index.ts";
import { LIMITS } from "../targets.ts";
import { type Load, loadSplit } from "./reap.ts";

/** The workload's version: change it and every stored best speed is set aside. */
export const WORKLOAD = "fnv-imul-1";
/** Iterations a thread does: about a second on a free fast core of this machine (2026-12-07). */
export const UNITS = 250_000_000;
const WARM = 10_000_000;
const NODE_MAJOR = process.versions.node.split(".")[0] ?? "";

const CODE = `
const { parentPort, workerData } = require("node:worker_threads");
const spin = (n) => { let h = 0x811c9dc5 | 0; for (let i = 0; i < n; i++) { h = Math.imul(h ^ i, 16777619); h ^= h >>> 13; } return h; };
spin(${WARM});
const c0 = process.threadCpuUsage();
const t0 = performance.now();
const h = spin(workerData);
const c = process.threadCpuUsage(c0);
parentPort.postMessage({ wallMs: performance.now() - t0, cpuMs: (c.user + c.system) / 1000, h });
`;

export type ThreadRun = { readonly wallMs: number; readonly cpuMs: number };

/** The fixed workload on `threads` threads at once. */
export async function runWorkload(threads: number, units = UNITS): Promise<readonly ThreadRun[]> {
  const one = (): Promise<ThreadRun> =>
    new Promise((resolve, reject) => {
      const w = new Worker(CODE, { eval: true, workerData: units });
      w.once("message", (m: { wallMs: number; cpuMs: number }) => {
        void w.terminate();
        resolve({ wallMs: m.wallMs, cpuMs: m.cpuMs });
      });
      w.once("error", reject);
    });
  return Promise.all(Array.from({ length: threads }, one));
}

/** Where the best speed seen on this machine is kept: outside git, beside the worker lock's folder. */
export const benchFile = (): string => process.env["YARD_BENCH_FILE"] || join(homedir(), ".cache", "yard", "bench.json");

type Stored = { readonly workload: string; readonly node: string; readonly units: number; readonly best: number; readonly at: string };

function readBest(file: string, units: number): number | null {
  if (!existsSync(file)) return null;
  try {
    const s = JSON.parse(readFileSync(file, "utf8")) as Stored;
    return s.workload === WORKLOAD && s.node === NODE_MAJOR && s.units === units && s.best > 0 ? s.best : null;
  } catch {
    return null;
  }
}

function writeBest(file: string, best: number, units: number): void {
  mkdirSync(dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  writeFileSync(tmp, `${JSON.stringify({ workload: WORKLOAD, node: NODE_MAJOR, units, best, at: new Date().toISOString() } satisfies Stored, null, 2)}\n`);
  renameSync(tmp, file);
}

/** The scale for a loop's budget, from a slowdown and the load split (step 4). Pure: the rule is here and nowhere else. */
export function scaleFrom(slowdown: number, load: Pick<Load, "own" | "outside">, max: number = LIMITS["loop.bench-scale"].value): { readonly scale: number; readonly outsideShare: number; readonly capped: boolean } {
  const busy = load.own + load.outside;
  const outsideShare = busy <= 0 ? 0 : load.outside / busy;
  const raw = 1 + Math.max(0, slowdown - 1) * outsideShare;
  return { scale: Math.round(Math.min(raw, max) * 100) / 100, outsideShare, capped: raw > max };
}

/** The machine's memory as its system reports it. `pressure` is macOS's own level (1 normal, 2 warning, 4 critical);
 * swap is in megabytes. Null: not read on this platform, or the system gave none. */
export type Memory = { readonly pressure: number | null; readonly swapUsedMb: number | null; readonly swapTotalMb: number | null };

/** The pressure level from which the system itself calls the machine short of memory (macOS: 2, "warning"). The rule
 * is the system's, not a number of the harness's. */
export const MEMORY_SHORT_AT = 2;

/** `vm.swapusage` as sysctl prints it ("total = 39936.00M  used = 38898.94M  free = 1037.06M"), in megabytes. */
export function parseSwap(text: string): { readonly usedMb: number; readonly totalMb: number } | null {
  const n = (k: string): number | null => {
    const m = new RegExp(`${k} = ([\\d.]+)([MG])`).exec(text);
    return m === null ? null : Number(m[1]) * (m[2] === "G" ? 1024 : 1);
  };
  const total = n("total");
  const used = n("used");
  return total === null || used === null ? null : { usedMb: used, totalMb: total };
}

const NO_MEMORY: Memory = { pressure: null, swapUsedMb: null, swapTotalMb: null };

/** Reads the machine's memory (step 5). macOS only; elsewhere, or when the system does not answer, nothing is read. */
export function readMemory(): Memory {
  if (process.platform !== "darwin") return NO_MEMORY;
  try {
    const out = execFileSync("sysctl", ["-n", "kern.memorystatus_vm_pressure_level", "vm.swapusage"], { encoding: "utf8", timeout: 5000 }).trim().split("\n");
    const level = Number(out[0]);
    const swap = parseSwap(out[1] ?? "");
    return { pressure: Number.isFinite(level) && level > 0 ? level : null, swapUsedMb: swap?.usedMb ?? null, swapTotalMb: swap?.totalMb ?? null };
  } catch {
    return NO_MEMORY;
  }
}

/** Whether the system reports the machine as short of memory. Pure: the rule is here and nowhere else. */
export const memoryShort = (m: Memory): boolean => m.pressure !== null && m.pressure >= MEMORY_SHORT_AT;

const gb = (mb: number): string => (Math.round(mb / 102.4) / 10).toFixed(1);

/** The memory reading in a line, or null when nothing was read. */
export function memoryLine(m: Memory): string | null {
  if (m.pressure === null) return null;
  const level = m.pressure >= 4 ? "critical" : m.pressure >= MEMORY_SHORT_AT ? "warning" : "normal";
  const swap = m.swapUsedMb === null || m.swapTotalMb === null ? "" : `, swap ${gb(m.swapUsedMb)} of ${gb(m.swapTotalMb)} GB in use`;
  return `the memory: the system's pressure level is ${level} (${m.pressure})${swap}`;
}

export type Reading = {
  readonly threads: number;
  /** The threads' mean wall time, and what the work takes on a free fast core (ms). */
  readonly wallMs: number;
  readonly idealMs: number;
  readonly slowdown: number;
  readonly load: Load;
  readonly loadavg: number;
  readonly cores: number;
  readonly scale: number;
  readonly outsideShare: number;
  readonly capped: boolean;
  /** The memory read before the workload, and whether the system called the machine short of it (step 5). */
  readonly memory: Memory;
  readonly short: boolean;
  readonly lines: readonly string[];
};

export type BenchOptions = {
  /** The harness's own folders: the lanes' worktrees. A process that works in one is the harness's. */
  readonly roots: readonly string[];
  /** Processes of the harness besides those (a job's own process). */
  readonly pids?: readonly number[];
  /** Threads the workload runs on: the loop's width. Default: the worker lock's slots. */
  readonly threads?: number;
  /** For a test: the load split instead of the one read from the machine. */
  readonly load?: Load;
  /** For a test: the memory instead of the one read from the machine. */
  readonly memory?: Memory;
  readonly units?: number;
  readonly file?: string;
};

const r1 = (n: number): string => (Math.round(n * 10) / 10).toFixed(1);

/** Reads the machine (steps 1 to 4) and prints what it read. About a second at rest, more under load. */
export async function bench(o: BenchOptions): Promise<Reading> {
  const threads = Math.max(1, Math.min(o.threads ?? machineSlots(), availableParallelism()));
  const load = o.load ?? loadSplit({ roots: o.roots, ...(o.pids ? { pids: o.pids } : {}), exclude: [process.pid] });
  const la = loadavg()[0] ?? 0;
  const memory = o.memory ?? readMemory();
  const said = memoryLine(memory);
  const units = o.units ?? UNITS;
  const runs = await runWorkload(threads, units);
  const file = o.file ?? benchFile();
  const seen = Math.max(...runs.map((r) => units / Math.max(r.cpuMs, 1e-3)));
  // The machine's file keeps the standard workload's best; a smaller workload keeps one only in a file it names.
  const kept = units === UNITS || o.file !== undefined;
  const stored = kept ? readBest(file, units) : null;
  const best = Math.max(seen, stored ?? 0);
  if (kept && (stored === null || seen > stored)) writeBest(file, best, units);
  const wallMs = runs.reduce((a, r) => a + r.wallMs, 0) / runs.length;
  const idealMs = units / best;
  const slowdown = Math.max(1, wallMs / idealMs);
  const s = scaleFrom(slowdown, load);
  const lines = [
    `the machine: load ${r1(la)} on ${availableParallelism()} cores; busy ${r1(load.total)} cores, of them the harness's own ${r1(load.own)} (${load.ownProcs} processes) and from outside ${r1(load.outside)}`,
    ...(said === null ? [] : [said]),
    `the bench: ${threads} thread${threads > 1 ? "s" : ""} of fixed work, ${Math.round(wallMs)} ms each against ${Math.round(idealMs)} ms on a free fast core: ${slowdown.toFixed(2)} times slower`,
    `budget scale: ${s.scale.toFixed(2)} (${Math.round(s.outsideShare * 100)}% of the busy cores are from outside${s.capped ? `; capped at ${LIMITS["loop.bench-scale"].value}` : ""})`,
  ];
  return { threads, wallMs, idealMs, slowdown, load, loadavg: la, cores: availableParallelism(), scale: s.scale, outsideShare: s.outsideShare, capped: s.capped, memory, short: memoryShort(memory), lines };
}
