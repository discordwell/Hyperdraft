// The rows the steps write: one JSON a line, in DIR/<what>.<part>.jsonl, a file for each of the parts a step was split into. A
// command may be stopped in the middle of a line, and may go on in the same folder with another number of parts: so a row is
// looked for in every part's file, counts once however often it was played, and a line that was cut off is no row.

import { appendFileSync, existsSync, readdirSync, readFileSync, truncateSync } from "node:fs";

/** The whole lines of a file: what stands after the last line's end was cut off while it was written. */
const whole = (text: string): string => text.slice(0, text.lastIndexOf("\n") + 1);

/** Every row of this name in DIR[,DIR], whoever wrote it, once for each key. */
export function rowsIn<T>(dirs: string, what: string, key: (row: T) => string): T[] {
  const lines = dirs.split(",").flatMap((dir) => readdirSync(dir).filter((f) => f.startsWith(`${what}.`)).sort().flatMap((f) => whole(readFileSync(`${dir}/${f}`, "utf8")).split("\n").filter(Boolean)));
  const by = new Map<string, T>();
  for (const l of lines) { const row = JSON.parse(l) as T, k = key(row); if (!by.has(k)) by.set(k, row); }
  return [...by.values()];
}
/** The keys that are there already: what need not be played again. */
export const playedIn = <T>(dir: string, what: string, key: (row: T) => string): Set<string> => new Set(rowsIn(dir, what, key).map(key));

const mended = new Set<string>();
/** Adds rows to a file, whole lines after whole lines. */
export function add(file: string, rows: readonly unknown[]): void {
  if (!mended.has(file) && existsSync(file)) truncateSync(file, Buffer.byteLength(whole(readFileSync(file, "utf8"))));
  mended.add(file);
  if (rows.length > 0) appendFileSync(file, rows.map((r) => `${JSON.stringify(r)}\n`).join(""));
}

/** A fight by its own name, the same in every folder that has its run: which run, and the how-manieth of it. */
export type Named = { readonly seed: number; readonly nth: number };
export const fightOf = (f: Named): string => `${f.seed}/${f.nth}`;
