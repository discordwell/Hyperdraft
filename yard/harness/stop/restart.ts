// The restart job (DESIGN 2.8; 10, row 14). Only a session can launch a workflow, and a wake-up set inside a session
// ends with it. So a job on the machine runs `yard restart tick` every few minutes. A tick looks at each run: when no
// session holds it and it has work to do, it starts a headless session with one instruction, run `pnpm yard advance`
// and carry on; when the run has ended, it starts one once to tell the owner.
//
// The job is system configuration: `install` refuses without the owner's yes in their words, and no test installs it.
//
// Who holds a run is a lease outside git, `~/.yard/sessions/<game>.json`: the pid of the session that coordinates it.
// The session writes it with `yard restart claim`; a headless session started by a tick claims it as its first step.

import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, openSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync, appendFileSync } from "node:fs";
import { homedir, platform } from "node:os";
import { join, resolve } from "node:path";
import { type RunConfig, type RunState, haltsRun, readRun, readState } from "../run/state.ts";

export type Lease = { readonly game: string; readonly pid: number; readonly kind: "session" | "headless" | "tell"; readonly at: string; readonly told?: readonly string[] };

/** `~/.yard`, or YARD_HOME: outside git. */
export const yardHome = (env = process.env, home = homedir()): string => resolve(env["YARD_HOME"] ?? join(home, ".yard"));
export const leaseFile = (home: string, game: string): string => join(home, "sessions", `${game}.json`);
export const logFile = (home: string, game: string): string => join(home, "sessions", `${game}.log`);

export function readLease(home: string, game: string): Lease | null {
  const f = leaseFile(home, game);
  if (!existsSync(f)) return null;
  try {
    return JSON.parse(readFileSync(f, "utf8")) as Lease;
  } catch {
    return null;
  }
}

export function writeLease(home: string, l: Lease): void {
  const f = leaseFile(home, l.game);
  mkdirSync(join(f, ".."), { recursive: true });
  writeFileSync(`${f}.tmp`, `${JSON.stringify(l)}\n`);
  renameSync(`${f}.tmp`, f);
}

/** Whether a process is alive. EPERM is alive: it exists and is someone else's. */
export function alive(pid: number): boolean {
  if (!Number.isInteger(pid) || pid <= 1) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return (e as NodeJS.ErrnoException).code === "EPERM";
  }
}

/** The pid of the session this command runs under: the nearest ancestor that is a `claude` process, else the shell's parent. */
export function sessionPid(start = process.ppid): number {
  let pid = start;
  let fallback: number | null = null;
  for (let i = 0; i < 12 && pid > 1; i++) {
    let line = "";
    try {
      line = execFileSync("ps", ["-o", "ppid=,command=", "-p", String(pid)], { encoding: "utf8" }).trim();
    } catch {
      break;
    }
    const m = /^(\d+)\s+(.*)$/.exec(line);
    if (!m) break;
    const command = m[2]!;
    if (/(^|\/)claude(\s|$)/.test(command)) return pid;
    if (fallback === null && !/(^|\/)(node|pnpm|npm|sh|bash|zsh)(\s|$)/.test(command)) fallback = pid;
    pid = Number(m[1]);
  }
  return fallback ?? start;
}

// ---- what a tick does for one run -----------------------------------------------------------------------------------

export type Verdict =
  | { readonly do: "start"; readonly why: string }
  | { readonly do: "tell"; readonly key: string; readonly what: string }
  | { readonly do: "nothing"; readonly why: string };

/** Pure: what a tick does for a run, given its config, state and lease. */
export function decide(run: RunConfig, s: RunState, lease: Lease | null, isAlive: (pid: number) => boolean): Verdict {
  const told = new Set(lease?.told ?? []);
  if (s.finished !== null) {
    const key = `finished|${s.finished}`;
    return told.has(key) ? { do: "nothing", why: "finished; the owner was told" } : { do: "tell", key, what: `The run of ${run.game} is finished: read stops/3/index.html, the last page.` };
  }
  if (s.halt !== null) {
    const key = `halt|${s.halt.at}`;
    if (haltsRun(s)) return told.has(key) ? { do: "nothing", why: "halted; the owner was told" } : { do: "tell", key, what: `The run of ${run.game} is halted: ${s.halt.message} The owner's answer goes in with \`pnpm yard advance --resume\`.` };
    // A halt that holds one stage alone at its gate is told once; then the rest of the run goes on, as with no halt.
    if (!told.has(key)) return { do: "tell", key, what: s.halt.message };
  }
  const waiting = ([1, 2, 3] as const).find((n) => s.stops[`${n}`].reached !== null && s.stops[`${n}`].left === null && run.stops.includes(n));
  if (waiting !== undefined) return { do: "nothing", why: `at stop ${waiting}: it waits for the owner's go` };
  if (lease !== null && isAlive(lease.pid)) return { do: "nothing", why: `held by ${lease.kind} ${lease.pid}` };
  return { do: "start", why: lease === null ? "no session holds it" : `its ${lease.kind} (${lease.pid}) has ended` };
}

/** The headless session's one instruction. */
export function instruction(game: string): string {
  return [
    `You are the coordinating session of the YARD run \`${game}\`. The restart job started you because the last session ended; everything you need is on disk.`,
    `From the \`yard/\` folder: run \`pnpm yard restart claim --game ${game}\`, then \`pnpm yard status --game ${game}\`, then \`pnpm yard advance --game ${game}\`.`,
    "Do what advance prints: launch each line and record it with `--launched`, revive a stopped stage with the revive-workflow-agents skill and never start it fresh, send each message it prints and record it with `--sent`, and run advance again whenever anything returns.",
    "Never answer for the owner at a stop or a halt.",
  ].join(" ");
}

export const tellInstruction = (what: string): string => `${what} Tell the owner this in one short message, with the page's path, using the tools you have for messages to the owner, then end.`;

export type TickOptions = {
  readonly runs: string;
  readonly home: string;
  /** The headless session's command; `{prompt}` is replaced by the instruction. */
  readonly cmd: readonly string[];
  /** Where it runs: the repository's root. */
  readonly cwd: string;
  readonly game?: string;
  readonly now: string;
  readonly isAlive?: (pid: number) => boolean;
};

export const DEFAULT_CMD: readonly string[] = ["claude", "-p", "{prompt}"];

function start(o: TickOptions, game: string, prompt: string): number {
  mkdirSync(join(o.home, "sessions"), { recursive: true });
  const out = openSync(logFile(o.home, game), "a");
  const argv = o.cmd.map((a) => a.replace("{prompt}", prompt));
  const child = spawn(argv[0]!, argv.slice(1), { cwd: o.cwd, detached: true, stdio: ["ignore", out, out], env: { ...process.env, YARD_RESTARTED: "1" } });
  child.unref();
  if (child.pid === undefined) throw new Error(`${argv[0]}: did not start`);
  return child.pid;
}

/** One tick over every run (or one): starts what `decide` says. Returns a line a run. */
export function tick(o: TickOptions): string[] {
  const isAlive = o.isAlive ?? alive;
  const games = o.game !== undefined ? [o.game] : existsSync(o.runs) ? readdirSync(o.runs).filter((g) => existsSync(join(o.runs, g, "run.json"))).sort() : [];
  const lines: string[] = [];
  for (const game of games) {
    const dir = join(o.runs, game);
    let run: RunConfig;
    let s: RunState;
    try {
      run = readRun(dir);
      s = readState(dir);
    } catch (e) {
      lines.push(`${game}: unreadable (${e instanceof Error ? e.message : String(e)})`);
      continue;
    }
    const lease = readLease(o.home, game);
    const v = decide(run, s, lease, isAlive);
    let line: string;
    if (v.do === "start") {
      const pid = start(o, game, instruction(game));
      writeLease(o.home, { game, pid, kind: "headless", at: o.now, ...(lease?.told ? { told: lease.told } : {}) });
      line = `${game}: started a headless session (${pid}): ${v.why}`;
    } else if (v.do === "tell") {
      const pid = start(o, game, tellInstruction(v.what));
      writeLease(o.home, { game, pid: lease?.pid ?? pid, kind: lease?.kind ?? "tell", at: lease?.at ?? o.now, told: [...(lease?.told ?? []), v.key] });
      line = `${game}: told the owner (${pid}): ${v.what}`;
    } else line = `${game}: nothing (${v.why})`;
    appendFileSync(join(mkdirp(join(o.home, "sessions")), "ticks.log"), `${o.now}\t${line}\n`);
    lines.push(line);
  }
  return lines;
}

const mkdirp = (d: string): string => (mkdirSync(d, { recursive: true }), d);

// ---- installing it --------------------------------------------------------------------------------------------------

export const LABEL = "dev.yard.restart";

/** The launchd job: `yard restart tick` every `minutes`, from the repository's root. Paths are this machine's. */
export function plist(o: { readonly node: string; readonly yard: string; readonly runs: string; readonly minutes: number; readonly home: string }): string {
  const args = [o.node, join(o.yard, "harness", "bin", "yard.ts"), "restart", "tick", "--runs", o.runs];
  const x = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return `<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0">
<dict>
  <key>Label</key><string>${LABEL}</string>
  <key>ProgramArguments</key>
  <array>
${args.map((a) => `    <string>${x(a)}</string>`).join("\n")}
  </array>
  <key>WorkingDirectory</key><string>${x(join(o.yard, ".."))}</string>
  <key>StartInterval</key><integer>${Math.round(o.minutes * 60)}</integer>
  <key>EnvironmentVariables</key><dict><key>YARD_HOME</key><string>${x(o.home)}</string><key>PATH</key><string>${x(process.env["PATH"] ?? "/usr/bin:/bin")}</string></dict>
  <key>StandardOutPath</key><string>${x(join(o.home, "sessions", "job.log"))}</string>
  <key>StandardErrorPath</key><string>${x(join(o.home, "sessions", "job.log"))}</string>
</dict>
</plist>
`;
}

export type InstallOptions = {
  readonly ownerSaid: string | undefined;
  readonly agents: string;
  readonly yard: string;
  readonly runs: string;
  readonly home: string;
  readonly minutes: number;
  /** Runs launchctl; false writes the file only (tests). */
  readonly load: boolean;
};

/** Writes and loads the job. Refuses without the owner's yes, in their words. Records the yes outside git. */
export function install(o: InstallOptions): { readonly file: string; readonly loaded: boolean } {
  if (o.ownerSaid === undefined || o.ownerSaid.trim().length < 2)
    throw new Error("the restart job is system configuration: it is installed only after the owner's yes; pass their words with --owner-said");
  if (platform() !== "darwin" && o.load) throw new Error("the restart job is written for launchd (macOS); elsewhere, run `yard restart tick --runs <runs>` from cron every few minutes");
  mkdirSync(o.agents, { recursive: true });
  const file = join(o.agents, `${LABEL}.plist`);
  writeFileSync(file, plist({ node: process.execPath, yard: o.yard, runs: o.runs, minutes: o.minutes, home: o.home }));
  mkdirSync(join(o.home, "sessions"), { recursive: true });
  writeFileSync(join(o.home, "restart-job.json"), `${JSON.stringify({ installed: new Date().toISOString(), ownerSaid: o.ownerSaid.trim(), file })}\n`);
  if (o.load) {
    const uid = String(process.getuid?.() ?? "");
    try {
      execFileSync("launchctl", ["bootout", `gui/${uid}/${LABEL}`], { stdio: "ignore" });
    } catch {
      // not loaded yet
    }
    execFileSync("launchctl", ["bootstrap", `gui/${uid}`, file], { stdio: "inherit" });
  }
  setRunsFlag(o.runs, true);
  return { file, loaded: o.load };
}

export function uninstall(o: Pick<InstallOptions, "agents" | "runs" | "home" | "load">): boolean {
  const file = join(o.agents, `${LABEL}.plist`);
  if (o.load) {
    try {
      execFileSync("launchctl", ["bootout", `gui/${String(process.getuid?.() ?? "")}/${LABEL}`], { stdio: "ignore" });
    } catch {
      // not loaded
    }
  }
  const had = existsSync(file);
  rmSync(file, { force: true });
  rmSync(join(o.home, "restart-job.json"), { force: true });
  setRunsFlag(o.runs, false);
  return had;
}

/** `run.json`'s `restartJob`, which STATUS.md reads, for every run on this machine. */
function setRunsFlag(runs: string, on: boolean): void {
  if (!existsSync(runs)) return;
  for (const g of readdirSync(runs)) {
    const f = join(runs, g, "run.json");
    if (!existsSync(f)) continue;
    const run = JSON.parse(readFileSync(f, "utf8")) as RunConfig;
    if (run.restartJob === on) continue;
    writeFileSync(`${f}.tmp`, `${JSON.stringify({ ...run, restartJob: on }, null, 2)}\n`);
    renameSync(`${f}.tmp`, f);
  }
}

/** Whether the job is installed here: its file, and the yes it was installed on. */
export function installed(o: Pick<InstallOptions, "agents" | "home">): { readonly file: boolean; readonly ownerSaid: string | null } {
  const yes = join(o.home, "restart-job.json");
  const said = existsSync(yes) ? ((JSON.parse(readFileSync(yes, "utf8")) as { ownerSaid?: string }).ownerSaid ?? null) : null;
  return { file: existsSync(join(o.agents, `${LABEL}.plist`)), ownerSaid: said };
}
