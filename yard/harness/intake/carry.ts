// Which stages' briefs carry a ledger row held by a brief line (DESIGN 1.4, step 4; the wave 3a record's open item).
// Before this, every brief printed every such row: a G4 brief carried 26, most of them for story beats and art tools.
// Now a row is carried by the stages intake bound it to, in `carry.json`, and by no other.
//
// A row held by a brief line and missing from the map is carried by every brief, as before, so nothing is dropped
// silently; the tests hold that every such row of the ledger has its entry.

import { existsSync, readFileSync, renameSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { StageId } from "../graph.ts";
import type { LedgerRow } from "../ledger/schema.ts";

export const CARRY = join(import.meta.dirname, "carry.json");

export type Carry = Readonly<Record<string, readonly StageId[] | "every">>;

const isEntry = (v: unknown): v is readonly string[] | "every" => v === "every" || (Array.isArray(v) && v.length > 0 && v.every((s) => typeof s === "string"));

export function readCarry(file = CARRY): Carry {
  if (!existsSync(file)) return {};
  const raw = JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
  const out: Record<string, readonly string[] | "every"> = {};
  for (const [id, v] of Object.entries(raw)) {
    if (id === "_") continue;
    if (!isEntry(v)) throw new Error(`${file}: ${id} is neither "every" nor a list of stage ids`);
    out[id] = v;
  }
  return out;
}

let kept: { readonly file: string; readonly mtime: number; readonly carry: Carry } | null = null;

/** Whether a brief of `stage` carries the row. Read once a process while the file is unchanged. */
export function carries(rowId: string, stage: StageId, file = CARRY): boolean {
  const mtime = existsSync(file) ? statSync(file).mtimeMs : 0;
  if (kept === null || kept.file !== file || kept.mtime !== mtime) kept = { file, mtime, carry: readCarry(file) };
  const e = kept.carry[rowId];
  return e === undefined || e === "every" || e.includes(stage);
}

/** Whether a row is held by a brief line, bound or pending. */
export const briefHeld = (r: LedgerRow): boolean => r.holder.kind === "brief" || (r.holder.kind === "pending" && r.holder.then.startsWith("brief:"));

/** Adds or replaces entries, written whole and renamed into place. */
export function writeCarry(entries: Carry, file = CARRY): void {
  const raw: Record<string, unknown> = existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>) : {};
  for (const [id, v] of Object.entries(entries)) raw[id] = v;
  const text = `{\n${Object.entries(raw).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v).replace(/","/g, '", "')}`).join(",\n")}\n}\n`;
  writeFileSync(`${file}.tmp`, text);
  renameSync(`${file}.tmp`, file);
}
