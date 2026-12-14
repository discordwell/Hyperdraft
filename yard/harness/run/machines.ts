// The machines a job's measures may run on besides this one (harness unit HX, gap 2: the Mac stood at a load of 20 to
// 150 for a day while a second machine the owner allowed stood idle). Named in a file outside the repository, which is
// public: no host name, address or account is ever committed. No file: every measure runs here, as before.
//
//   <the repository's git folder>/yard/machines.json, or the file YARD_MACHINES names:
//   {
//     "measures": "<a machine's name>" | ["<name>", ...],  the machines a job's measures may run on (absent: here only)
//     "here": {                                    this machine (optional)
//       "jobs": 3,                                 the most measuring jobs it runs at once (absent: no bound)
//       "speed": { "seconds": 9.6, "measured": "<ISO time>", "by": "<what was played>" }
//     },
//     "machines": [{
//       "name": "<letters, digits, dashes>",       how lines and folders name it; never its host
//       "ssh": "<what ssh and git push take>",     an alias of the session's ssh config
//       "root": "/<folder>",                       every file of this project there lives under it, and nothing else
//       "workers": 3,                              the most worker slots a measure takes there
//       "priority": ["nice", "-n", "19", ...],     the machine's rules: every command there starts under them
//       "path": "/<folder>/node/bin",              the node and pnpm its rules give (optional: the machine's own)
//       "jobs": 1,                                 the most measuring jobs it runs at once (absent: no bound)
//       "speed": { "seconds": 38.2, "measured": "<ISO time>", "by": "<what was played>" }
//     }]
//   }
//
// `speed` is written by `pnpm yard machines --measure` (harness/cmd/machines.ts), never typed: the seconds one worker of
// the machine takes for the same play (the sim's step bench on a fixture game), so a machine's speed a worker against
// this one's is here's seconds over its own (harness unit HY, gap 1c: the second machine played a census chunk about
// four times slower a worker than this one, and three jobs sent there at once ran slower than one here). A machine
// with no speed is priced as this one, and the job says so.
//
// A machine is refused, and the measure runs here saying why, when it states no rules: no root under which everything
// stays, no priority every command starts under, no worker count.

import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { yardDir } from "./lanes.ts";

/** What a machine's speed was measured by: the seconds one worker took for the play `by` names, and when. */
export type Speed = { readonly seconds: number; readonly measured: string; readonly by: string };

export type Machine = {
  readonly name: string;
  readonly ssh: string;
  readonly root: string;
  readonly workers: number;
  readonly priority: readonly string[];
  readonly path: string | null;
  /** The most measuring jobs it runs at once; null: no bound. */
  readonly jobs: number | null;
  readonly speed: Speed | null;
};

/** This machine's own lines in the file: its bound on jobs at once and its measured speed. */
export type Here = { readonly jobs: number | null; readonly speed: Speed | null };

/** The machines file read: this machine, the machines a job's measures may run on, and each machine refused with why. */
export type Machines = { readonly here: Here; readonly away: readonly Machine[]; readonly refused: readonly string[] };

/** The machines file: `YARD_MACHINES`, or `machines.json` in the repository's git folder's `yard/`. */
export function machinesFile(repo: string): string {
  const env = process.env["YARD_MACHINES"];
  return env !== undefined && env !== "" ? env : join(yardDir(repo), "machines.json");
}

const NAME = /^[a-z0-9][a-z0-9-]{0,31}$/;

const record = (raw: unknown): Record<string, unknown> => (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;

/** A `speed` read at the boundary: null when absent, a string when it does not read. */
function speedOf(raw: unknown, who: string): Speed | null | string {
  if (raw === undefined || raw === null) return null;
  const o = record(raw);
  const seconds = o["seconds"];
  if (typeof seconds !== "number" || !Number.isFinite(seconds) || seconds <= 0) return `${who}: 'speed.seconds' is the seconds one worker took for the measured play (\`pnpm yard machines --measure\` writes it)`;
  return { seconds, measured: typeof o["measured"] === "string" ? o["measured"] : "", by: typeof o["by"] === "string" ? o["by"] : "" };
}

/** A `jobs` read at the boundary: null when absent, a string when it does not read. */
function jobsOf(raw: unknown, who: string): number | null | string {
  if (raw === undefined || raw === null) return null;
  return typeof raw === "number" && Number.isInteger(raw) && raw >= 1 ? raw : `${who}: 'jobs' is the most measuring jobs it runs at once, a whole number of at least 1`;
}

/** One machine read at the boundary, or why it is refused. */
export function parseMachine(raw: unknown): Machine | string {
  const o = record(raw);
  const name = typeof o["name"] === "string" && NAME.test(o["name"]) ? o["name"] : null;
  if (name === null) return "a machine's 'name' is lower-case letters, digits and dashes";
  if (name === "here") return "a machine's 'name' is not 'here', which names this machine";
  const ssh = typeof o["ssh"] === "string" && /^[A-Za-z0-9._@-]+$/.test(o["ssh"]) ? o["ssh"] : null;
  if (ssh === null) return `machine ${name}: 'ssh' is the alias ssh and git push take`;
  const root = typeof o["root"] === "string" ? o["root"].replace(/\/+$/, "") : "";
  if (!root.startsWith("/") || root.split("/").filter(Boolean).length < 1 || /\s|\.\./.test(root)) return `machine ${name}: no rules stated: 'root' is the absolute folder everything of this project there stays under`;
  const workers = o["workers"];
  if (typeof workers !== "number" || !Number.isInteger(workers) || workers < 1) return `machine ${name}: no rules stated: 'workers' is the most worker slots a measure takes there`;
  const priority = o["priority"];
  if (!Array.isArray(priority) || priority.length === 0 || !priority.every((x) => typeof x === "string" && /^[A-Za-z0-9._-]+$/.test(x))) return `machine ${name}: no rules stated: 'priority' is the command every job there starts under (as ["nice", "-n", "19", "ionice", "-c3"])`;
  const path = o["path"] === undefined ? null : typeof o["path"] === "string" && o["path"].startsWith(`${root}/`) && !/\s/.test(o["path"]) ? o["path"] : undefined;
  if (path === undefined) return `machine ${name}: 'path', when given, is a folder under its root`;
  const jobs = jobsOf(o["jobs"], `machine ${name}`);
  if (typeof jobs === "string") return jobs;
  const speed = speedOf(o["speed"], `machine ${name}`);
  if (typeof speed === "string") return speed;
  return { name, ssh, root, workers, priority: priority as string[], path, jobs, speed };
}

/** The machines file as it stands on disk, or null with none; throws when it does not parse. */
export function readMachinesFile(repo: string): Record<string, unknown> | null {
  const file = machinesFile(repo);
  if (!existsSync(file)) return null;
  return record(JSON.parse(readFileSync(file, "utf8")));
}

/** The machines file read: no file, or one that names no machine for measures, is this machine alone. */
export function machinesOf(repo: string): Machines {
  let o: Record<string, unknown> | null;
  try {
    o = readMachinesFile(repo);
  } catch (e) {
    return { here: { jobs: null, speed: null }, away: [], refused: [`the machines file does not parse (${e instanceof Error ? e.message : String(e)})`] };
  }
  if (o === null) return { here: { jobs: null, speed: null }, away: [], refused: [] };
  const refused: string[] = [];
  const h = record(o["here"]);
  const hereJobs = jobsOf(h["jobs"], "here");
  const hereSpeed = speedOf(h["speed"], "here");
  if (typeof hereJobs === "string") refused.push(hereJobs);
  if (typeof hereSpeed === "string") refused.push(hereSpeed);
  const here: Here = { jobs: typeof hereJobs === "string" ? null : hereJobs, speed: typeof hereSpeed === "string" ? null : hereSpeed };
  const wanted = o["measures"] === undefined || o["measures"] === null ? [] : Array.isArray(o["measures"]) ? o["measures"] : [o["measures"]];
  const list = Array.isArray(o["machines"]) ? o["machines"] : [];
  const away: Machine[] = [];
  for (const w of wanted) {
    const found = list.find((m) => record(m)["name"] === w);
    if (found === undefined) {
      refused.push(`the machines file's 'measures' names ${String(w)}, which it does not list`);
      continue;
    }
    const m = parseMachine(found);
    if (typeof m === "string") refused.push(m);
    else away.push(m);
  }
  return { here, away, refused };
}

/** Writes each named machine's measured speed into the machines file ("here" for this machine), keeping every other line. */
export function writeSpeeds(repo: string, speeds: ReadonlyMap<string, Speed>): string {
  const file = machinesFile(repo);
  const o = readMachinesFile(repo) ?? {};
  const out: Record<string, unknown> = { ...o };
  const here = speeds.get("here");
  if (here !== undefined) out["here"] = { ...record(o["here"]), speed: here };
  if (Array.isArray(o["machines"])) out["machines"] = o["machines"].map((m) => {
    const s = speeds.get(String(record(m)["name"]));
    return s === undefined ? m : { ...record(m), speed: s };
  });
  const tmp = `${file}.${process.pid}.tmp`;
  writeFileSync(tmp, `${JSON.stringify(out, null, 2)}\n`);
  renameSync(tmp, file);
  return file;
}
