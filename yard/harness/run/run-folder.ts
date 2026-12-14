// The run's folder, `yard/runs/<game>/`, is the run's record and is tracked in git (DESIGN 2.1): the journal, the
// state, the late notes, the asks, the results, the verdicts, STATUS.md. `advance` writes it, and so do `yard ask`,
// `yard note` and the stages' agents (their notes and reports), all in the trunk's checkout. Nobody committed it, so it
// sat there uncommitted and would have been lost with the checkout (2026-12-08).
//
// The runner commits it, by name, at the end of each advance: on the trunk, in the trunk's checkout, under the trunk's
// lock, so a commit never lands between a stage end's merge and its fast-forward. The next stage end's push carries it
// to the remote. No lane's paths hold `yard/runs/`, so a stage never commits a run folder and a lane's merge of the
// trunk never conflicts on one; and a stage end whose trunk moved only in run folders does not run its loop again
// (stage.ts `onlyRunFolders`). A key or a token in what would be committed (guard.ts) commits nothing, and the line
// names each file and line.
//
// The repository is public (harness unit HY, gap 2: 223 record files named the account's home folder on 2026-12-14).
// Before it commits, the runner writes every path of this machine it can place in its record form (record-path.ts)
// into the folder's changed and new files; what still names a machine (an absolute folder, this machine's host name or
// a machine file's ssh alias, an address) commits nothing, and the line names each file and line. A signed file (a
// job's result, a lab tool's) and a job's plan (job-start.ts, which writes its own form) are never rewritten.

import { existsSync, readFileSync, realpathSync, statSync, writeFileSync } from "node:fs";
import { isAbsolute, join, relative } from "node:path";
import { secretsIn } from "./guard.ts";
import { type RecordRoots, hostNames, machineNames, recordRootsOf, recordText } from "./record-path.ts";
import { readMachinesFile } from "./machines.ts";
import { workerFolder } from "../brief/worker.ts";
import * as L from "./lanes.ts";
import { underTrunkLock } from "./stage.ts";

export type Committed = { readonly commit: string | null; readonly lines: readonly string[] };

const NONE: Committed = { commit: null, lines: [] };

/** Where a file to be committed holds a key or a token: `path:line`, never what was found (the repository is public). */
function secretsInChanges(top: string, rel: string): string[] {
  const out: string[] = [];
  let file = "";
  let n = 0;
  for (const l of L.git(top, ["diff", "-U0", "--no-color", "--no-ext-diff", "--no-textconv", "--", rel]).split("\n")) {
    if (l.startsWith("+++ ")) file = l.slice(4).replace(/^"?b\//, "").replace(/"$/, "");
    else if (/^@@ -\S+ \+(\d+)/.test(l)) n = Number(/^@@ -\S+ \+(\d+)/.exec(l)![1]);
    else if (l.startsWith("+") && file !== "/dev/null") {
      if (secretsIn(l.slice(1)).length > 0) out.push(`${file}:${n}`);
      n += 1;
    }
  }
  for (const f of L.git(top, ["ls-files", "--others", "--exclude-standard", "--", rel]).split("\n").filter(Boolean)) {
    const p = join(top, f);
    if (!existsSync(p) || statSync(p).size > 1 << 24) continue;
    const text = readFileSync(p);
    if (text.includes(0)) continue;
    text
      .toString("utf8")
      .split("\n")
      .forEach((line, i) => {
        if (secretsIn(line).length > 0) out.push(`${f}:${i + 1}`);
      });
  }
  return out;
}

/** The folder's files git would commit: changed or new (renamed to), never deleted. */
function changedFiles(top: string, rel: string): readonly string[] {
  const out: string[] = [];
  const entries = L.git(top, ["status", "--porcelain=v1", "-z", "--untracked-files=all", "--", rel]).split("\0");
  for (let i = 0; i < entries.length; i++) {
    const e = entries[i]!;
    if (e.length < 4) continue;
    const xy = e.slice(0, 2);
    if (xy.includes("R") || xy.includes("C")) i++; // the next entry is the name it was renamed from
    if (xy.includes("D")) continue;
    out.push(e.slice(3));
  }
  return out;
}

/** Whether a record file is one the runner never rewrites: a signed result, or a job's plan (its own form). */
function keptAsWritten(path: string, text: string): boolean {
  if (path.endsWith(".job.json")) return true;
  if (!path.endsWith(".json")) return false;
  try {
    const v = JSON.parse(text) as unknown;
    return typeof v === "object" && v !== null && !Array.isArray(v) && typeof (v as Record<string, unknown>)["sig"] === "string";
  } catch {
    return false;
  }
}

/** A record file's text, or null for one that is not text (a picture) or too large to read. */
function textOf(file: string): string | null {
  if (!existsSync(file) || statSync(file).size > 1 << 24) return null;
  const b = readFileSync(file);
  return b.includes(0) ? null : b.toString("utf8");
}

/**
 * Writes the record form (record-path.ts) into each of `files` (from `top`) that is text and not kept as written; the
 * files it changed. Run twice, the second changes nothing.
 */
export function writeRecordForm(top: string, files: readonly string[], roots: RecordRoots): readonly string[] {
  const changed: string[] = [];
  for (const f of files) {
    const p = join(top, f);
    const text = textOf(p);
    if (text === null || keptAsWritten(f, text)) continue;
    const out = recordText(text, roots);
    if (out === text) continue;
    writeFileSync(p, out);
    changed.push(f);
  }
  return changed;
}

/** The names a record must not hold: this machine's host names, and each machine file's ssh alias. */
export function forbiddenHosts(repo: string): readonly string[] {
  let aliases: string[] = [];
  try {
    const m = readMachinesFile(repo);
    aliases = (Array.isArray(m?.["machines"]) ? (m["machines"] as unknown[]) : []).flatMap((x) => {
      const ssh = typeof x === "object" && x !== null ? (x as Record<string, unknown>)["ssh"] : undefined;
      return typeof ssh === "string" && ssh.length >= 3 ? [ssh] : [];
    });
  } catch {
    // a file that does not parse names no alias here; the job's own reading refuses it
  }
  return [...new Set([...hostNames(), ...aliases])];
}

/**
 * The folders a record may name as they stand: the one that holds `worker.md`, which every brief opens by and its seat
 * reads as written (brief/worker.ts; under the home folder it is written from `~`, elsewhere, as on a second machine's
 * test run, as it is).
 */
export function allowedFolders(): readonly string[] {
  try {
    return [workerFolder()];
  } catch {
    return [];
  }
}

/** Where a file to be committed names a machine: `path:line (what)`, never the text found. */
export function machinesInChanges(top: string, rel: string, hosts: readonly string[], allowed: readonly string[] = allowedFolders()): string[] {
  const out: string[] = [];
  let file = "";
  let n = 0;
  const untracked = new Set(L.git(top, ["ls-files", "--others", "--exclude-standard", "--", rel]).split("\n").filter(Boolean));
  for (const l of L.git(top, ["diff", "-U0", "--no-color", "--no-ext-diff", "--no-textconv", "--", rel]).split("\n")) {
    if (l.startsWith("+++ ")) file = l.slice(4).replace(/^"?b\//, "").replace(/"$/, "");
    else if (/^@@ -\S+ \+(\d+)/.test(l)) n = Number(/^@@ -\S+ \+(\d+)/.exec(l)![1]);
    else if (l.startsWith("+") && file !== "/dev/null") {
      for (const x of machineNames(l.slice(1), hosts, allowed)) out.push(`${file}:${n} (${x.what})`);
      n += 1;
    }
  }
  for (const f of untracked) {
    const text = textOf(join(top, f));
    if (text === null) continue;
    for (const x of machineNames(text, hosts, allowed)) out.push(`${f}:${x.line} (${x.what})`);
  }
  return [...new Set(out)];
}

/**
 * Commits the run folder `dir` of `game` on the trunk, in the trunk's checkout `repo`, by its path alone: a file of
 * the checkout's own outside it stays as it was, staged or not. Nothing to commit, a run folder outside the repository
 * or one git ignores (a test's) commits nothing and says nothing. A checkout not on the trunk, a commit git refuses or
 * a secret commits nothing and says why.
 */
export async function commitRunFolder(a: { readonly repo: string; readonly dir: string; readonly game: string; readonly now: string }): Promise<Committed> {
  if (!existsSync(a.dir)) return NONE;
  const top = L.topOf(a.repo);
  const rel = relative(top, realpathSync(a.dir));
  if (rel === "" || rel.startsWith("..") || isAbsolute(rel)) return NONE;
  if (L.gitTry(top, ["check-ignore", "-q", "--", join(rel, "run.json")]).code === 0) return NONE;
  let trunk: string;
  try {
    trunk = L.readConfig(top).trunk;
  } catch {
    return { commit: null, lines: [`the run folder is not committed: this machine has no lanes, so the trunk is not known (\`pnpm yard stage lanes --make <folder>\`)`] };
  }
  const on = L.gitTry(top, ["symbolic-ref", "--quiet", "--short", "HEAD"]);
  if (on.code !== 0 || on.out.trim() !== trunk) return { commit: null, lines: [`the run folder is not committed: the checkout it is in is on ${on.code === 0 ? on.out.trim() : "a detached head"}, not the trunk ${trunk}`] };
  return underTrunkLock(top, async () => {
    if (L.git(top, ["status", "--porcelain=v1", "--untracked-files=all", "--", rel]).trim() === "") return NONE;
    const secrets = secretsInChanges(top, rel);
    if (secrets.length > 0) return { commit: null, lines: [`the run folder is not committed: it holds a key or a token at ${secrets.join(", ")}; take it out, and the next advance commits the folder`] };
    writeRecordForm(top, changedFiles(top, rel), await recordRootsOf(top));
    const named = machinesInChanges(top, rel, forbiddenHosts(top));
    if (named.length > 0) return { commit: null, lines: [`the run folder is not committed: it names a machine at ${named.slice(0, 12).join(", ")}${named.length > 12 ? ` and ${named.length - 12} more` : ""}; write each as a path from the repository's or the lane's root, or take it out, and the next advance commits the folder`] };
    L.git(top, ["add", "-A", "--", rel]);
    const r = L.gitTry(top, ["commit", "--quiet", "-m", `run(${a.game}): the run's record at ${a.now}`, "--", rel]);
    if (r.code !== 0) return { commit: null, lines: [`the run folder is not committed: ${(r.err || r.out).trim().split("\n")[0]}`] };
    return { commit: L.sha(top, "HEAD"), lines: [] };
  });
}
