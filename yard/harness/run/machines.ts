// The machines a job's measures may run on besides this one (harness unit HX, gap 2: the Mac stood at a load of 20 to
// 150 for a day while a second machine the owner allowed stood idle). Named in a file outside the repository, which is
// public: no host name, address or account is ever committed. No file: every measure runs here, as before.
//
//   <the repository's git folder>/yard/machines.json, or the file YARD_MACHINES names:
//   {
//     "measures": "<a machine's name>",            the machine a job's measures run on (absent: here)
//     "machines": [{
//       "name": "<letters, digits, dashes>",       how lines and folders name it; never its host
//       "ssh": "<what ssh and git push take>",     an alias of the session's ssh config
//       "root": "/<folder>",                       every file of this project there lives under it, and nothing else
//       "workers": 3,                              the most worker slots a measure takes there
//       "priority": ["nice", "-n", "19", ...],     the machine's rules: every command there starts under them
//       "path": "/<folder>/node/bin"               the node and pnpm its rules give (optional: the machine's own)
//     }]
//   }
//
// A machine is refused, and the measure runs here saying why, when it states no rules: no root under which everything
// stays, no priority every command starts under, no worker count.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { yardDir } from "./lanes.ts";

export type Machine = {
  readonly name: string;
  readonly ssh: string;
  readonly root: string;
  readonly workers: number;
  readonly priority: readonly string[];
  readonly path: string | null;
};

/** Where the measures run: here, or a machine; and why a file named one and it runs here anyway. */
export type MeasuresAt = { readonly at: "here"; readonly refused: string | null } | { readonly at: "away"; readonly machine: Machine };

/** The machines file: `YARD_MACHINES`, or `machines.json` in the repository's git folder's `yard/`. */
export function machinesFile(repo: string): string {
  const env = process.env["YARD_MACHINES"];
  return env !== undefined && env !== "" ? env : join(yardDir(repo), "machines.json");
}

const NAME = /^[a-z0-9][a-z0-9-]{0,31}$/;

/** One machine read at the boundary, or why it is refused. */
export function parseMachine(raw: unknown): Machine | string {
  const o = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  const name = typeof o["name"] === "string" && NAME.test(o["name"]) ? o["name"] : null;
  if (name === null) return "a machine's 'name' is lower-case letters, digits and dashes";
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
  return { name, ssh, root, workers, priority: priority as string[], path };
}

/** Where a job's measures run, from the machines file of `repo`. No file, or a file that names none: here. */
export function measuresAt(repo: string): MeasuresAt {
  const file = machinesFile(repo);
  if (!existsSync(file)) return { at: "here", refused: null };
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(file, "utf8"));
  } catch (e) {
    return { at: "here", refused: `the machines file does not parse (${e instanceof Error ? e.message : String(e)})` };
  }
  const o = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  const wanted = o["measures"];
  if (wanted === undefined || wanted === null) return { at: "here", refused: null };
  const list = Array.isArray(o["machines"]) ? o["machines"] : [];
  const found = list.find((m) => typeof m === "object" && m !== null && (m as Record<string, unknown>)["name"] === wanted);
  if (found === undefined) return { at: "here", refused: `the machines file's 'measures' names ${String(wanted)}, which it does not list` };
  const m = parseMachine(found);
  return typeof m === "string" ? { at: "here", refused: m } : { at: "away", machine: m };
}
