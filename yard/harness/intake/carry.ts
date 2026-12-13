// Which stages' briefs carry a ledger row's line (DESIGN 1.4, step 4; 1.5): a row held by a brief line, and a row told
// while it waits for its check (BRIEF 5.27; the HN check, 2026-12-10: a kept remark of one game reached the next game's
// briefs only once a harness unit built its check). Before the map, every brief printed every brief-held row: a G4 brief
// carried 26, most of them for story beats and art tools. Now a row is carried by the stages intake bound it to, in
// `carry.json`, and by no other; a row a check holds keeps its entry, and its line stays where its check does not run.
//
// A row held by a brief line and missing from the map is carried by every brief, as before, so nothing is dropped
// silently; a told line is carried only where named. The tests hold that every such row of the ledger has its entry.

import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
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

/**
 * Whether a brief of `stage` carries a row's line: where its entry names. A brief line with no entry is carried by every
 * brief, as before, so none is dropped silently; a line told while a row waits, and a row a check holds, only where named.
 */
export function carriedAt(carry: Carry, r: LedgerRow, stage: StageId): boolean {
  const e = carry[r.id];
  // A told line (a row that waits, or one a judge holds) is carried only where carry.json names; a brief line everywhere.
  if (e === undefined) return lineOf(r) !== null && !((r.holder.kind === "pending" || r.holder.kind === "none") && r.holder.told !== undefined);
  return e === "every" || e.includes(stage);
}

/**
 * The line a brief carries for a row, or null: a brief line, bound or pending as one, or the line a row waiting on a
 * check or a default is told meanwhile (schema.ts `told`).
 */
export function lineOf(r: LedgerRow): string | null {
  const h = r.holder;
  if (h.kind === "brief") return h.line;
  if (h.kind === "none") return h.told ?? null;
  if (h.kind !== "pending") return null;
  if (h.then.startsWith("brief:")) return h.then.replace(/^brief:/, "").replace(/ \| observation:.*$/, "");
  return h.told ?? null;
}

/** Whether a row is held by a brief line, bound or pending, or told by one while it waits. */
export const briefHeld = (r: LedgerRow): boolean => lineOf(r) !== null;

/** Adds or replaces entries, and removes those given as null, written whole and renamed into place. */
export function writeCarry(entries: Readonly<Record<string, Carry[string] | null>>, file = CARRY): void {
  const raw: Record<string, unknown> = existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>) : {};
  for (const [id, v] of Object.entries(entries)) {
    if (v === null) delete raw[id];
    else raw[id] = v;
  }
  const text = `{\n${Object.entries(raw).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v).replace(/","/g, '", "')}`).join(",\n")}\n}\n`;
  writeFileSync(`${file}.tmp`, text);
  renameSync(`${file}.tmp`, file);
}
