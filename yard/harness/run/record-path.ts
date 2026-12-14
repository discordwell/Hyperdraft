// A path as a run's record writes it (harness unit HY, gap 2). The repository is public, and on 2026-12-14 the run
// records under yard/runs/<game>/ held 223 files naming the account's home folder: seats' report paths in the results,
// lane paths in the checks' faults, the session's scratch folders in the decisions. A path in a record is written from
// a root the reader can find again on any machine, said by its form:
//
//   yard/runs/beast/results/T5/r1/p0/fixer.md    from the repository's root (a checkout of this repository)
//   lane:yard/games/beast/game.json              from the root of the lane the record's stage works in
//   scratch:beast/scratch/T5/r1/p0/fixer/x.txt   from the lanes' folder, which holds each game's scratch folders
//   ~/.cache/yard/workers                        from the account's home folder, which no record names
//   <a session's scratchpad>/draft3/story.ts     a coding session's scratch folder in the system's temp folder, gone
//                                                with the session: said, never read back
//
// `recordText` writes every path of this machine it can place in its record form, and changes nothing else; run twice it
// changes nothing. `readRecordPath` reads each form back, and the old absolute one as written, or, when that checkout is
// gone, from this repository by the first top-level folder it names. `machineNames` lists what a record's text still
// names of a machine: an absolute folder, a host name, an address. The commit of a run's records (run-folder.ts) writes
// the record form and refuses what is left.

import { existsSync, realpathSync } from "node:fs";
import { homedir, hostname } from "node:os";
import { isAbsolute, join, relative } from "node:path";

/** The folders a record's paths are written from, as absolute paths of this machine. */
export type RecordRoots = {
  /** Every checkout of this repository that is no lane: the trunk's, the session's, a builder's. */
  readonly checkouts: readonly string[];
  /** Every lane's worktree. */
  readonly lanes: readonly string[];
  /** The lanes' folder, which holds each game's scratch folders; null with no lanes. */
  readonly scratch: string | null;
  /** The account's home folder. */
  readonly home: string;
  /**
   * Whether this repository holds a path from its root (its first two folders are enough): an old absolute path of a
   * checkout this machine no longer has is written from the repository's root only where it does. Absent: never.
   */
  readonly inRepo?: (rel: string) => boolean;
};

export const LANE = "lane:";
export const SCRATCH = "scratch:";
export const SESSION_SCRATCH = "<a session's scratchpad>";

/** The repository's top-level folders a path's old absolute form is read back by, when its checkout is gone. */
export const ANCHORS = ["yard", "docs", "art-runs"] as const;

const both = (p: string): readonly string[] => {
  const out = [p.replace(/\/+$/, "")];
  try {
    if (existsSync(p)) {
      const real = realpathSync(p);
      if (real !== out[0]) out.push(real);
    }
  } catch {
    // a root that cannot be read is matched as written
  }
  return out;
};

/** What a path's character may be inside a record's text: anything but a space, a quote, a bracket or a separator. */
const PATHCHAR = "[^\\s\"'`<>|()\\[\\]{},;]";

const escape = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Each root with what it is written as, the longest first, so a lane inside the lanes' folder is a lane. */
function prefixes(r: RecordRoots): readonly (readonly [string, string])[] {
  const out: [string, string][] = [];
  for (const c of r.checkouts) for (const p of both(c)) out.push([p, ""]);
  for (const l of r.lanes) for (const p of both(l)) out.push([p, LANE]);
  if (r.scratch !== null) for (const p of both(r.scratch)) out.push([p, SCRATCH]);
  return out.filter(([p]) => p.length > 1).sort((a, b) => b[0].length - a[0].length);
}

/** A coding session's scratchpad in the system's temp folder: `/private/tmp/claude-<uid>/<project>/<session>/scratchpad`. */
const SESSION = new RegExp(`(?<![\\w.~:/-])(?:/private)?/tmp/claude-\\d+/${PATHCHAR}+?/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/scratchpad(?=/|${PATHCHAR.replace("[^", "[")}|$)`, "g");

/** A path in an account's folder: one of a checkout this machine no longer has, when it names the repository's tree. */
const ACCOUNT_PATH = new RegExp(`(?<![\\w.~:/-])/(?:Users|home)/${PATHCHAR}+`, "g");

/**
 * `text` with every path of this machine under a known root written in its record form; nothing else changes. A root's
 * own name with nothing after it is written as the root's form alone (`.` for a checkout).
 */
export function recordText(text: string, r: RecordRoots): string {
  let out = text;
  for (const [p, form] of prefixes(r)) {
    const re = new RegExp(`(?<![\\w.~:/-])${escape(p)}(?=/|${PATHCHAR.replace("[^", "[")}|$)(/)?`, "g");
    out = out.replace(re, (_m, slash: string | undefined) => (slash === undefined ? (form === "" ? "." : form.replace(/:$/, ":.")) : form === "" ? "" : form));
  }
  out = out.replace(SESSION, SESSION_SCRATCH);
  const inRepo = r.inRepo;
  if (inRepo !== undefined)
    out = out.replace(ACCOUNT_PATH, (p) => {
      const rel = fromRepoOf(p);
      return rel !== null && inRepo(rel.split("/").slice(0, 2).join("/")) ? rel : p;
    });
  for (const h of both(r.home)) if (h.length > 1) out = out.replace(new RegExp(`(?<![\\w.~:/-])${escape(h)}(?=/|$|${PATHCHAR.replace("[^", "[")})`, "g"), "~");
  return out;
}

/** Every string in a JSON value written as `recordText` writes it. */
export function recordJson(v: unknown, r: RecordRoots): unknown {
  if (typeof v === "string") return recordText(v, r);
  if (Array.isArray(v)) return v.map((x) => recordJson(x, r));
  if (typeof v === "object" && v !== null) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, recordJson(x, r)]));
  return v;
}

/** Where a record's path is read from: the repository's checkout, and the lane its stage works in when there is one. */
export type ReadRoots = { readonly repo: string; readonly lane?: string | null; readonly scratch?: string | null };

/**
 * A record's path as an absolute path of this machine: each record form from its root (a lane's from the repository
 * when no lane is given: the same tree once the stage merged); an old absolute path as written where it exists, else
 * from the repository by the first top-level folder it names; null for a session's scratchpad, which is gone.
 */
export function readRecordPath(p: string, r: ReadRoots): string | null {
  if (p.startsWith(SESSION_SCRATCH)) return null;
  if (p.startsWith(LANE)) return join(r.lane ?? r.repo, p.slice(LANE.length));
  if (p.startsWith(SCRATCH)) return r.scratch === undefined || r.scratch === null ? null : join(r.scratch, p.slice(SCRATCH.length));
  if (p === "~" || p.startsWith("~/")) return join(homedir(), p.slice(1));
  if (!isAbsolute(p)) return join(r.repo, p);
  if (existsSync(p)) return p;
  const rel = fromRepoOf(p);
  return rel === null ? p : join(r.repo, rel);
}

/** An old absolute path's part from the repository's root: from the first top-level folder it names, or null. */
export function fromRepoOf(p: string): string | null {
  const parts = p.split("/");
  const i = parts.findIndex((x, k) => k > 0 && (ANCHORS as readonly string[]).includes(x));
  return i < 0 ? null : parts.slice(i).join("/");
}

/**
 * A record's path as the repository's tree names it, whatever its form: a lane's and an old absolute one alike (a lane
 * is a checkout of the same tree). Null for one outside the repository.
 */
export function treePath(p: string, repo: string | null = null): string | null {
  const bare = p.replace(/^\.\//, "");
  if (bare.startsWith(LANE)) return bare.slice(LANE.length).replace(/^\.\//, "");
  if (bare.startsWith(SCRATCH) || bare.startsWith(SESSION_SCRATCH) || bare.startsWith("~")) return null;
  if (!isAbsolute(bare)) return bare;
  if (repo !== null) {
    const r = relative(repo, bare);
    if (r !== "" && !r.startsWith("..") && !isAbsolute(r)) return r;
  }
  return fromRepoOf(bare);
}

// ---- what a record still names of a machine -------------------------------------------------------------------------

/**
 * The folders an absolute path of one machine starts with (an account's, a temp folder, a mount, a drive letter). The
 * system's own folders (`/usr/bin/env` in a script's first line) name no machine. A file link's path is one too
 * (`file:///Users/...`, as a browser check prints a page it opened).
 */
const ABSOLUTE = /(?:(?<=file:\/\/)|(?<![\w.~:/-]))(?:\/(?:Users|home|private|tmp|var|opt|Volumes|mnt|root|srv)\/[^\s"'`<>|()[\]{},;]*|[A-Z]:\\[^\s"'`<>|]*)/g;
/** An IPv4 address: no octet written with a leading zero, so a clock time (16.11.00.50) is not one; one that ends a sentence is. */
const IPV4 = /(?<![\w.])(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(?!\w|\.\d)/g;
const IPV6 = /(?<![\w:])(?:[0-9a-fA-F]{0,4}:){2,7}[0-9a-fA-F]{0,4}(?![\w:])/g;
/** Local addresses that name no machine. */
const LOCAL = new Set(["127.0.0.1", "0.0.0.0", "::1", "::"]);

/** One thing a record names of a machine, by line. */
export type Named = { readonly line: number; readonly what: "an absolute folder" | "a host name" | "an address"; readonly text: string };

/** This machine's host names: its full name and the part before the first dot, where long enough to mean it. */
export function hostNames(): readonly string[] {
  const h = hostname();
  return [...new Set([h, h.split(".")[0]!])].filter((x) => x.length >= 4 && x !== "localhost");
}

/**
 * What `text` names of a machine, line by line: an absolute folder outside `allowed`, one of `hosts` (this machine's
 * names, each machine file's ssh alias), an IPv4 or IPv6 address that is not a local one. A version number is not an address; an IPv6
 * form is one only with `::` or a hex letter, so a time of day is not one.
 */
export function machineNames(text: string, hosts: readonly string[], allowed: readonly string[] = []): readonly Named[] {
  const out: Named[] = [];
  const ok = (p: string): boolean => allowed.some((a) => a.length > 1 && (p === a || p.startsWith(`${a}/`)));
  const hostRes = hosts.filter((h) => h.trim() !== "").map((h) => new RegExp(`(?<![\\w.-])${escape(h)}(?![\\w-])`, "i"));
  text.split("\n").forEach((l, i) => {
    for (const m of l.matchAll(ABSOLUTE)) if (!ok(m[0])) out.push({ line: i + 1, what: "an absolute folder", text: m[0] });
    for (const re of hostRes) {
      const m = re.exec(l);
      if (m !== null) out.push({ line: i + 1, what: "a host name", text: m[0] });
    }
    for (const m of l.matchAll(IPV4)) if (!LOCAL.has(m[0]) && !/\bv$/i.test(l.slice(0, m.index))) out.push({ line: i + 1, what: "an address", text: m[0] });
    for (const m of l.matchAll(IPV6)) {
      const a = m[0];
      // Eight groups, or fewer with `::`, and a hex letter or `::`: a time of day and a label ("dead:1:") are not one.
      const groups = a.split(":").filter(Boolean).length;
      if (LOCAL.has(a) || !(a.includes("::") || /[a-fA-F]/.test(a)) || (a.includes("::") ? groups < 2 : groups !== 8)) continue;
      out.push({ line: i + 1, what: "an address", text: a });
    }
  });
  return out;
}

// ---- this machine's roots -------------------------------------------------------------------------------------------

/**
 * The roots of `repo` on this machine: every checkout of the repository git lists that holds no lane, every lane's and
 * spare's worktree, the lanes' folder and the account's home folder; and the repository's own tree, which an old
 * absolute path of a checkout gone since is written from.
 */
export async function recordRootsOf(repo: string): Promise<RecordRoots> {
  const L = await import("./lanes.ts");
  const top = L.topOf(repo);
  let lanes: readonly string[] = [];
  let scratch: string | null = null;
  try {
    lanes = L.everyWorktree(top);
    scratch = L.readConfig(top).folder;
  } catch {
    // no lanes on this machine
  }
  const laneSet = new Set(lanes.flatMap(both));
  const checkouts = [top, ...L.worktrees(top).map((w) => w.path)].filter((p) => !laneSet.has(p));
  return { checkouts: [...new Set(checkouts)], lanes, scratch, home: homedir(), inRepo: (rel) => rel !== "" && existsSync(join(top, rel)) };
}
