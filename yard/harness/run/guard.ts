// The guard on a stage's diff (DESIGN 2.3, step 1 of `stage end`). It reads what the stage changed since it last met
// the trunk and refuses the merge when the diff:
//
//   path.outside     leaves the stage's declared paths (its lanes' paths, 2.3)
//   check-file       touches a file on the check-files list (3.7) and the stage is not a `harness:` stage
//   pin.*            moves a game's release pin (2.4; pin.ts)
//   diff.shrink      shrinks a tracked source file by more than half with no stated reason (P11)
//   secret.*         adds a key, an address, or one of this machine's host or account names (the repository is public)
//   late-note.*      leaves a late-note row unlisted in the stage's results (1.4)
//
// Every fault is collected; nothing stops at the first. The check-files list, the game's extra lane paths and the
// pin are read at the base commit, so a stage cannot loosen the rules its own diff is read by.

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import type { Lane } from "../graph.ts";
import { type GameLanes, gitTry, isHarnessStage, lanePaths } from "./lanes.ts";
import { PIN_STAGE, pinFaults, pinPath } from "./pin.ts";

export type Fault = { readonly code: string; readonly path: string; readonly message: string };

// ---- globs ------------------------------------------------------------------------------------------------------------

/** A glob as a RegExp over a path from the repository root: `**` is any depth, `*` and `?` stay inside one folder. */
export function globRe(glob: string): RegExp {
  let re = "";
  for (let i = 0; i < glob.length; i++) {
    const ch = glob[i]!;
    if (ch === "*" && glob[i + 1] === "*") {
      const slashAfter = glob[i + 2] === "/";
      re += slashAfter ? "(?:.*/)?" : ".*";
      i += slashAfter ? 2 : 1;
    } else if (ch === "*") re += "[^/]*";
    else if (ch === "?") re += "[^/]";
    else re += ch.replace(/[.+^${}()|[\]\\]/g, "\\$&");
  }
  return new RegExp(`^${re.replace(/\/\.\*$/, "(?:/.*)?")}$`);
}

export const matchesAny = (path: string, globs: readonly string[]): boolean => globs.some((g) => globRe(g).test(path));

// ---- reading at a commit --------------------------------------------------------------------------------------------

const show = (repo: string, rev: string, path: string): string | null => {
  const r = gitTry(repo, ["show", `${rev}:${path}`]);
  return r.code === 0 ? r.out : null;
};

/** The check-files list (3.7) at `rev`, as globs from the repository root. Its lines are written from `yard/`. */
export function readCheckFiles(repo: string, rev: string): readonly string[] {
  const text = show(repo, rev, "yard/harness/check-files.txt");
  if (text === null) return [];
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l !== "" && !l.startsWith("#"))
    .map((l) => `yard/${l.replace(/^\/+/, "")}`);
}

/** The paths a game adds to its lanes, from `games/<id>/game.json`'s `lanes` at `rev`. */
export function readGameLanes(repo: string, rev: string, game: string): GameLanes {
  const text = show(repo, rev, `yard/games/${game}/game.json`);
  if (text === null) return {};
  try {
    const lanes = (JSON.parse(text) as { lanes?: unknown }).lanes;
    if (typeof lanes !== "object" || lanes === null) return {};
    const out: Record<string, readonly string[]> = {};
    for (const [k, v] of Object.entries(lanes)) if (Array.isArray(v)) out[k] = v.filter((x): x is string => typeof x === "string");
    return out as GameLanes;
  } catch {
    return {};
  }
}

/** Everything a stage may write: its lanes' paths, and for F7 its game's release pin. */
export function declaredPaths(repo: string, base: string, stage: string, game: string, lanes: readonly Lane[]): readonly string[] {
  const extra = readGameLanes(repo, base, game);
  const checks = readCheckFiles(repo, base);
  return [...lanes.flatMap((l) => lanePaths(l, game, extra, checks)), ...(stage === PIN_STAGE ? [pinPath(game)] : [])];
}

// ---- what changed ---------------------------------------------------------------------------------------------------

export type Change = { readonly status: string; readonly path: string; readonly old: string | null };

export function changesOf(repo: string, base: string, head: string): readonly Change[] {
  const r = gitTry(repo, ["diff", "--name-status", "-z", "-M", "--no-ext-diff", base, head]);
  if (r.code !== 0) throw new Error(`git diff ${base} ${head}: ${r.err.trim()}`);
  const parts = r.out.split("\0").filter((p) => p !== "");
  const out: Change[] = [];
  for (let i = 0; i < parts.length; ) {
    const status = parts[i++]!;
    if (status.startsWith("R") || status.startsWith("C")) {
      const old = parts[i++]!;
      out.push({ status: status[0]!, path: parts[i++]!, old: status.startsWith("R") ? old : null });
    } else out.push({ status: status[0]!, path: parts[i++]!, old: status[0] === "A" ? null : parts[i - 1]! });
  }
  return out;
}

// ---- P11: a source file that shrank by more than half ---------------------------------------------------------------

/** Files that hold source. A shim in place of one of these is what P11 is about. */
export const SOURCE = /\.(ts|tsx|mts|cts|js|jsx|mjs|cjs|py|sh|rs|go|css|scss|html|vue|svelte)$/;

const lines = (text: string | null): number => (text === null || text === "" ? 0 : text.split("\n").length - (text.endsWith("\n") ? 1 : 0));

/**
 * The reasons a stage gave for a shrink: lines `Shrinks: <path> <reason>` in the messages of its commits
 * (`yard stage checkpoint --shrinks <path>=<reason>` writes them).
 */
export function shrinkReasons(repo: string, base: string, head: string): ReadonlyMap<string, string> {
  const r = gitTry(repo, ["log", "--format=%B%x00", `${base}..${head}`]);
  const out = new Map<string, string>();
  for (const m of r.out.matchAll(/^Shrinks:\s+(\S+)\s+[:\-—]?\s*(\S.*)$/gm)) out.set(m[1]!, m[2]!.trim());
  return out;
}

function shrinkFaults(repo: string, base: string, head: string, changes: readonly Change[]): Fault[] {
  const reasons = shrinkReasons(repo, base, head);
  const out: Fault[] = [];
  for (const c of changes) {
    if (c.old === null || !SOURCE.test(c.old)) continue;
    const before = lines(show(repo, base, c.old));
    const after = c.status === "D" ? 0 : lines(show(repo, head, c.path));
    if (before === 0 || after * 2 >= before) continue;
    if (reasons.has(c.old) || reasons.has(c.path)) continue;
    out.push({
      code: "diff.shrink",
      path: c.old,
      message: `${c.status === "D" ? "deleted" : `shrank from ${before} to ${after} lines`}${c.old !== c.path && c.status !== "D" ? ` (now ${c.path})` : ""} with no stated reason (P11); a checkpoint with --shrinks ${c.old}=<reason> states one`,
    });
  }
  return out;
}

// ---- secrets: the repository is public --------------------------------------------------------------------------------

const KEYS: readonly { readonly code: string; readonly re: RegExp; readonly what: string }[] = [
  { code: "secret.private-key", re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/, what: "a private key" },
  { code: "secret.token", re: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/, what: "a cloud access key" },
  { code: "secret.token", re: /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})\b/, what: "a code host token" },
  { code: "secret.token", re: /\bxox[abposr]-[A-Za-z0-9-]{10,}/, what: "a chat token" },
  { code: "secret.token", re: /\bsk-(?:ant-|proj-)?[A-Za-z0-9_-]{24,}/, what: "an API key" },
  { code: "secret.token", re: /\beyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/, what: "a signed token" },
  { code: "secret.address", re: /(?:\/Users|\/home)\/(?!Shared\b)[A-Za-z0-9._-]+\//, what: "a home folder, which names the account" },
];

const IPV4 = /(?<![\d.])(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})(?![\d]|\.\d)/g;
const EMAIL = /(?<![\w.%+-])[A-Za-z0-9._%+-]+@([A-Za-z0-9-]+\.)+[A-Za-z]{2,}\b/g;

/** An address that names nothing: loopback, unspecified, a mask, or the ranges kept for examples (RFC 5737). */
function harmlessIp(o: readonly number[]): boolean {
  const [a, b, c] = o as [number, number, number, number];
  return a === 127 || a === 0 || a === 255 || (a === 192 && b === 0 && c === 2) || (a === 198 && b === 51 && c === 100) || (a === 203 && b === 0 && c === 113);
}

const harmlessEmail = (m: string): boolean => /@(?:example\.(?:com|org|net)|users\.noreply\.github\.com)$/i.test(m) || /^git@/i.test(m) || /@\d+x\.[a-z]+$/i.test(m);

/** What one added line holds that a public repository must not: a key, an address, a private word. */
export function secretsIn(line: string, privateWords: readonly string[]): readonly { readonly code: string; readonly what: string }[] {
  const out: { code: string; what: string }[] = [];
  for (const k of KEYS) if (k.re.test(line)) out.push({ code: k.code, what: k.what });
  for (const m of line.matchAll(IPV4)) {
    const o = m.slice(1, 5).map(Number);
    if (o.every((x) => x <= 255) && !harmlessIp(o)) out.push({ code: "secret.address", what: "an IP address" });
  }
  for (const m of line.matchAll(EMAIL)) if (!harmlessEmail(m[0])) out.push({ code: "secret.address", what: "a mail address" });
  for (const w of privateWords) if (w.length >= 4 && new RegExp(`(?<![A-Za-z0-9])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![A-Za-z0-9])`, "i").test(line)) out.push({ code: "secret.private-word", what: "a host or account name of this machine" });
  return out;
}

function secretFaults(repo: string, base: string, head: string, privateWords: readonly string[]): Fault[] {
  const r = gitTry(repo, ["diff", "-U0", "--no-color", "--no-ext-diff", "--no-textconv", "-M", base, head]);
  const out: Fault[] = [];
  let file = "";
  let lineNo = 0;
  for (const l of r.out.split("\n")) {
    if (l.startsWith("+++ ")) {
      file = l.slice(4).replace(/^"?b\//, "").replace(/"$/, "");
      continue;
    }
    const hunk = /^@@ -\S+ \+(\d+)/.exec(l);
    if (hunk) {
      lineNo = Number(hunk[1]);
      continue;
    }
    if (!l.startsWith("+") || file === "/dev/null") continue;
    // The message never repeats what was found: the fault is printed and logged, and the repository is public.
    for (const s of secretsIn(l.slice(1), privateWords)) out.push({ code: s.code, path: `${file}:${lineNo}`, message: `adds ${s.what}` });
    lineNo += 1;
  }
  return out;
}

// ---- the late-notes file (1.4) -----------------------------------------------------------------------------------------

/** A row of `runs/<game>/late-notes.md` as `yard note` writes it (N3): a `## <id>` block with a `- at: <iso>` line. */
export type LateNote = { readonly id: string; readonly at: string | null };

const ROW_ID = /^[A-Z][A-Z0-9.-]*[0-9][a-z0-9-]*$/;

export function lateNoteRows(text: string): readonly LateNote[] {
  const out: LateNote[] = [];
  for (const block of text.split(/^## /m).slice(1)) {
    const [head, ...rest] = block.split("\n");
    const id = head!.trim();
    if (!ROW_ID.test(id)) continue;
    const at = rest.map((l) => /^- at: (\S+)/.exec(l)?.[1]).find((x) => x !== undefined) ?? null;
    out.push({ id, at });
  }
  return out;
}

/**
 * What a stage's results list, from every result file under `results/<stage>/`: the shape's `late_notes`
 * (`[{ "id": "L144", "status": "taken" }]`, N3's result), at the top and under each of its `agents`, and when the
 * newest result was written. Only `taken` and `not mine` count.
 */
export function listedRows(resultsDir: string): { readonly listed: ReadonlySet<string>; readonly newest: string | null } {
  const listed = new Set<string>();
  let newest: number | null = null;
  if (!existsSync(resultsDir)) return { listed, newest: null };
  const take = (list: unknown) => {
    if (!Array.isArray(list)) return;
    for (const n of list as { id?: unknown; status?: unknown }[])
      if (typeof n?.id === "string" && (n.status === "taken" || n.status === "not mine")) listed.add(n.id);
  };
  for (const e of readdirSync(resultsDir, { withFileTypes: true, recursive: true })) {
    if (!e.isFile() || !e.name.endsWith(".json")) continue;
    const file = join(e.parentPath, e.name);
    let r: { late_notes?: unknown; agents?: unknown };
    try {
      r = JSON.parse(readFileSync(file, "utf8")) as typeof r;
    } catch {
      continue;
    }
    newest = Math.max(newest ?? 0, statSync(file).mtimeMs);
    take(r?.late_notes);
    if (Array.isArray(r?.agents)) for (const a of r.agents as { late_notes?: unknown }[]) take(a?.late_notes);
  }
  return { listed, newest: newest === null ? null : new Date(newest).toISOString() };
}

/**
 * A row the stage's results leave unlisted fails its end (1.4). A row added after the stage's newest result was
 * written is not one the stage could have read: it goes to the stages still running, and to intake after a cycle.
 */
export function lateNoteFaults(runDir: string | null, stage: string): Fault[] {
  if (runDir === null) return [];
  const file = join(runDir, "late-notes.md");
  if (!existsSync(file)) return [];
  const { listed, newest } = listedRows(join(runDir, "results", stage));
  return lateNoteRows(readFileSync(file, "utf8"))
    .filter((r) => !listed.has(r.id) && (newest === null || r.at === null || r.at <= newest))
    .map((r) => ({ code: "late-note.unlisted", path: "late-notes.md", message: `row ${r.id} is listed as neither taken nor not mine in ${stage}'s results (1.4)` }));
}

// ---- the guard ----------------------------------------------------------------------------------------------------------

export type GuardInput = {
  readonly repo: string;
  /** Where the stage last met the trunk: the merge base of the trunk and the stage's head. */
  readonly base: string;
  readonly head: string;
  readonly stage: string;
  readonly game: string;
  readonly lanes: readonly Lane[];
  readonly privateWords: readonly string[];
};

export type GuardOut = {
  readonly faults: readonly Fault[];
  readonly changed: readonly string[];
  /** Check files the diff changes. A `harness:` stage may; they go to "Decided in your seat" (2.3). */
  readonly checkFiles: readonly string[];
};

export function guard(i: GuardInput): GuardOut {
  const changes = changesOf(i.repo, i.base, i.head);
  const declared = declaredPaths(i.repo, i.base, i.stage, i.game, i.lanes);
  const checks = readCheckFiles(i.repo, i.base);
  const faults: Fault[] = [];
  const touched = [...new Set(changes.flatMap((c) => (c.old !== null && c.old !== c.path ? [c.old, c.path] : [c.path])))];
  for (const p of touched) if (!matchesAny(p, declared)) faults.push({ code: "path.outside", path: p, message: `is outside ${i.stage}'s declared paths (the ${i.lanes.join(" and ")} lane${i.lanes.length > 1 ? "s" : ""})` });
  const checkFiles = touched.filter((p) => matchesAny(p, checks));
  if (!isHarnessStage(i.stage)) for (const p of checkFiles) faults.push({ code: "check-file", path: p, message: "is on the check-files list (3.7); only a harness: stage may change it" });
  faults.push(...pinFaults(i.repo, i.head, i.stage, i.game, touched));
  faults.push(...shrinkFaults(i.repo, i.base, i.head, changes));
  faults.push(...secretFaults(i.repo, i.base, i.head, i.privateWords));
  return { faults, changed: touched, checkFiles };
}
