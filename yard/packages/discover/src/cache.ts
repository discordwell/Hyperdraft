// Results kept on disk, so a discovery that is stopped (a crash, a shared machine, a budget changed part-way) starts
// again where it was. One line a result, keyed by everything that decides it: the game's content, the job, the fight.

import { createHash } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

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

  static key(parts: unknown): string {
    return createHash("sha1").update(JSON.stringify(parts)).digest("hex");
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
