// Results kept on disk, so a discovery that is stopped (a crash, a shared machine, a budget changed part-way) starts
// again where it was. One line a result, keyed by everything that decides it: the game's content, the job, the fight.
//
// A key names no checkout (harness unit HX-b; builder A's proof of sameness, 2026-12-14): a job's input holds its game
// as the pack's address, a file URL by absolute path, so a cache made on the second machine, or in a lane, was never
// read in another checkout of the same commit. Inside the key every path or file URL under this yard/ folder is written
// from yard/, so two checkouts at one commit make the same keys, and a cache made on one is read on the other
// (`mergeCache`).

import { createHash } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

/** This checkout's yard/ folder, as a path and as a file URL, each with its closing slash. */
const YARD_PATH = fileURLToPath(new URL("../../..", import.meta.url));
const YARD_URL = pathToFileURL(YARD_PATH).href.replace(/\/?$/, "/");

/** A string as a key holds it: a path or file URL under yard/ written from yard/, anything else as it is. */
export function portable(s: string, root = YARD_PATH, url = YARD_URL): string {
  if (s.startsWith(url)) return `yard:${s.slice(url.length)}`;
  if (s.startsWith(root)) return `yard:${s.slice(root.length)}`;
  return s;
}

/** Bumped when a job's result changes meaning, so results kept by an older tool are not read. */
export const CACHE_VERSION = 1;

export class DiskCache {
  private readonly known = new Map<string, unknown>();
  /** Thread-milliseconds each kept result took to play (0 for a row kept before costs were recorded). */
  private readonly cost = new Map<string, number>();
  private readonly file: string;
  /** Results read from the file when it was opened. */
  readonly loaded: number;

  constructor(dir: string) {
    mkdirSync(dir, { recursive: true });
    this.file = join(dir, "cache.jsonl");
    if (existsSync(this.file)) {
      for (const line of readFileSync(this.file, "utf8").split("\n")) {
        if (line === "") continue;
        try {
          const row = JSON.parse(line) as { k: string; v: unknown; ms?: number };
          this.known.set(row.k, row.v);
          this.cost.set(row.k, row.ms ?? 0);
        } catch {
          // A line cut short by a stopped run: its result is played again.
        }
      }
    }
    this.loaded = this.known.size;
  }

  /** The key of everything that decides a result, with every path under yard/ written from yard/ (`portable`). */
  static key(parts: unknown): string {
    return createHash("sha1").update(JSON.stringify(parts, (_k, v: unknown) => (typeof v === "string" ? portable(v) : v))).digest("hex");
  }

  get(key: string): unknown {
    return this.known.get(key);
  }

  has(key: string): boolean {
    return this.known.has(key);
  }

  /** Thread-milliseconds the kept result took when it was played. */
  costOf(key: string): number {
    return this.cost.get(key) ?? 0;
  }

  put(key: string, value: unknown, ms = 0): void {
    this.known.set(key, value);
    this.cost.set(key, ms);
    appendFileSync(this.file, `${JSON.stringify({ k: key, v: value, ms: Math.round(ms) })}\n`);
  }
}

/** What merging one cache into another did: rows added, rows both held alike, and the keys both held differently. */
export type Merged = { readonly added: number; readonly same: number; readonly differ: readonly string[] };

/**
 * Merges cache rows (a `cache.jsonl`'s text, another machine's) into the cache in `dir`, by key: a row whose key the
 * cache lacks is appended; one it holds with the same result is skipped; one it holds with another result is a
 * difference, listed and never written (the same chunk measured two ways: a bug in the measure). A line cut short is
 * skipped. The time a row took is the machine's own and is not compared. Merging twice adds nothing.
 */
export function mergeCache(dir: string, rows: string): Merged {
  mkdirSync(dir, { recursive: true });
  const file = join(dir, "cache.jsonl");
  const have = new Map<string, string>();
  if (existsSync(file)) for (const r of parseRows(readFileSync(file, "utf8"))) have.set(r.k, JSON.stringify(r.v));
  let added = 0;
  let same = 0;
  const differ: string[] = [];
  const out: string[] = [];
  for (const r of parseRows(rows)) {
    const v = JSON.stringify(r.v);
    const was = have.get(r.k);
    if (was === undefined) {
      have.set(r.k, v);
      out.push(JSON.stringify({ k: r.k, v: r.v, ms: r.ms ?? 0 }));
      added++;
    } else if (was === v) same++;
    else differ.push(r.k);
  }
  if (out.length > 0) appendFileSync(file, `${out.join("\n")}\n`);
  return { added, same, differ };
}

/** A cache file's rows, a line cut short skipped. */
function parseRows(text: string): { readonly k: string; readonly v: unknown; readonly ms?: number }[] {
  const out: { k: string; v: unknown; ms?: number }[] = [];
  for (const line of text.split("\n")) {
    if (line === "") continue;
    try {
      const r = JSON.parse(line) as { k?: unknown; v?: unknown; ms?: number };
      if (typeof r.k === "string" && "v" in r) out.push({ k: r.k, v: r.v, ...(r.ms === undefined ? {} : { ms: r.ms }) });
    } catch {
      // A line cut short by a stopped run.
    }
  }
  return out;
}

/** Whether two caches agree: the keys both hold, those whose results differ, and the keys only one holds. */
export function sameCache(a: string, b: string): { readonly both: number; readonly differ: readonly string[]; readonly onlyA: number; readonly onlyB: number } {
  const read = (dir: string): Map<string, string> => {
    const file = join(dir, "cache.jsonl");
    return new Map(existsSync(file) ? parseRows(readFileSync(file, "utf8")).map((r) => [r.k, JSON.stringify(r.v)] as const) : []);
  };
  const A = read(a);
  const B = read(b);
  let both = 0;
  const differ: string[] = [];
  for (const [k, v] of A) {
    const w = B.get(k);
    if (w === undefined) continue;
    both++;
    if (w !== v) differ.push(k);
  }
  return { both, differ, onlyA: A.size - both, onlyB: B.size - both };
}
