// Intake's writes (DESIGN 1.4, steps 1 and 5): the message goes to the inbox outside git; the bound rows go to the
// ledger, their stage binding to carry.json, and each row (and each fix item) to the run's late-notes file, placed at
// the stage that owns it; `intake.jsonl` in the run folder records what was read, for the stop page's "Read as".
//
// And the one-word change (1.3): "L19 example", "L126 kept", "L53 Four Dollars", "L80 every game".

import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, relative, resolve } from "node:path";
import { appendLateNote, readLateNotes } from "../brief/late-notes.ts";
import { MARKS, type LedgerRow, type Mark, parseRows } from "../ledger/schema.ts";
import { appendDecisions } from "../run/decisions.ts";
import { appendJournal } from "../run/journal.ts";
import { type Carry, briefHeld, writeCarry } from "./carry.ts";
import { EXAMPLE_LINE, bindingOf, forbidden, isGate } from "./rules.ts";
import type { IntakeResult, Message } from "./types.ts";

/** The repository's root: the inbox may not be inside it. */
const REPO = resolve(import.meta.dirname, "..", "..", "..");

/** `~/.yard/inbox/<game>/`, or `YARD_INBOX/<game>/`. Never inside the repository: it never receives raw messages. */
export function inboxOf(game: string, env = process.env, home = homedir()): string {
  const dir = join(resolve(env["YARD_INBOX"] ?? join(home, ".yard", "inbox")), game);
  if (!relative(REPO, dir).startsWith("..")) throw new Error(`the inbox ${dir} is inside the repository; it never receives raw messages`);
  return dir;
}

/** Step 1: the text as typed, to the inbox. Returns the file. */
export function record(m: Message, inbox: string): string {
  mkdirSync(inbox, { recursive: true });
  const file = join(inbox, `${m.at.replace(/[:.]/g, "-")}.txt`);
  if (!existsSync(file)) writeFileSync(file, m.text.endsWith("\n") ? m.text : `${m.text}\n`);
  return file;
}

export type Places = {
  /** The run folder, `runs/<game>/`. */
  readonly dir: string;
  /** The ledger, `harness/ledger/rows.json`. */
  readonly ledger: string;
  readonly carry: string;
};

export const intakeLog = (dir: string): string => join(dir, "intake.jsonl");

export type IntakeEntry = {
  readonly at: string;
  readonly kind: "message" | "word";
  readonly judge?: string;
  readonly restate?: readonly string[];
  /** The rows made (or changed, for a word) from the owner's sentences. */
  readonly rows: readonly string[];
  readonly fixes?: readonly string[];
  readonly conflicts?: readonly { readonly remark: string; readonly row: string }[];
  /** A word's change: the row's reading before. */
  readonly before?: string;
  readonly after?: string;
};

export function readIntakeLog(dir: string): IntakeEntry[] {
  const file = intakeLog(dir);
  if (!existsSync(file)) return [];
  return readFileSync(file, "utf8")
    .split("\n")
    .filter((l) => l.trim() !== "")
    .flatMap((l) => {
      try {
        return [JSON.parse(l) as IntakeEntry];
      } catch {
        return [];
      }
    });
}

function readLedger(file: string): { raw: Record<string, unknown>[]; rows: readonly LedgerRow[] } {
  const raw = JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>[];
  const { rows, faults } = parseRows(raw);
  if (faults.length > 0) throw new Error(`${file} has rows that do not read: ${faults.slice(0, 3).join("; ")}`);
  return { raw, rows };
}

function writeLedger(file: string, raw: readonly unknown[]): void {
  writeFileSync(`${file}.tmp`, `${JSON.stringify(raw, null, 2)}\n`);
  renameSync(`${file}.tmp`, file);
}

/** The next `LN<n>`, past every id in the ledger and the late-notes file. */
function nextIds(n: number, taken: Iterable<string>): string[] {
  let top = 0;
  for (const id of taken) top = Math.max(top, Number(/^LN(\d+)$/.exec(id)?.[1] ?? 0));
  return Array.from({ length: n }, (_, i) => `LN${top + 1 + i}`);
}

export type Applied = { readonly rows: readonly LedgerRow[]; readonly fixes: readonly string[]; readonly carry: Carry };

/** Step 5: writes the rows, their stage binding, the late notes, the record, and a decision for each conflict. */
export function applyIntake(result: IntakeResult, m: Message, p: Places): Applied {
  for (const b of result.bound) {
    const wrong = forbidden(b.row);
    if (wrong.length > 0) throw new Error(`refused "${b.row.rule}": ${wrong.join("; ")}`);
  }
  const { raw } = readLedger(p.ledger);
  const late = readLateNotes(p.dir);
  const ids = nextIds(result.bound.length + result.bound.reduce((n, b) => n + b.fixes.length, 0), [...raw.map((r) => String(r["id"])), ...late.map((r) => r.id)]);
  const rows: LedgerRow[] = result.bound.map((b, i) => ({ id: ids[i]!, ...b.row }));
  const check = parseRows([...raw, ...rows]);
  if (check.faults.length > 0) throw new Error(`the new rows do not read: ${check.faults.join("; ")}`);
  writeLedger(p.ledger, [...raw, ...rows]);

  const carry: Record<string, readonly string[] | "every"> = {};
  result.bound.forEach((b, i) => {
    if (b.carry !== null && briefHeld(rows[i]!)) carry[rows[i]!.id] = b.carry.length ? b.carry : "every";
  });
  if (Object.keys(carry).length) writeCarry(carry, p.carry);

  const game = m.game;
  const fixes: string[] = [];
  let next = result.bound.length;
  result.bound.forEach((b, i) => {
    const row = rows[i]!;
    const place = b.remark.stages[0] ?? (row.holder.kind === "pending" ? row.holder.unit : null);
    appendLateNote(p.dir, game, { id: row.id, at: m.at, by: "owner", rule: row.rule, quote: row.quote, mark: row.mark, binding: row.binding, placed: place });
    for (const fix of b.fixes) {
      const id = ids[next++]!;
      appendLateNote(p.dir, game, { id, at: m.at, by: "maintainer", rule: `${fix} (from ${row.id}).`, quote: null, mark: null, binding: null, placed: place });
      fixes.push(id);
    }
  });

  appendDecisions(
    p.dir,
    result.conflicts.map((c, i) => ({
      at: m.at,
      stage: "intake",
      kind: "owner-seat",
      what: `Read "${c.remark}" against the every-game row ${c.row}: both variants are kept`,
      alternative: `let ${c.row} stand, or let the new remark replace it`,
      evidence: relative(p.dir, intakeLog(p.dir)),
      overrule: `name the row and the word, as in "${c.row} Four Dollars"`,
      key: `intake-conflict|${m.at}|${i}`,
    })),
  );
  const entry: IntakeEntry = { at: m.at, kind: "message", judge: result.judge, restate: result.restate, rows: rows.map((r) => r.id), fixes, conflicts: result.conflicts };
  appendFileSync(intakeLog(p.dir), `${JSON.stringify(entry)}\n`);
  appendJournal(p.dir, [{ at: m.at, key: `intake|${m.at}`, event: "note", what: "intake", rows: entry.rows, fixes }]);
  return { rows, fixes, carry };
}

// ---- one word changes a reading (1.3) ------------------------------------------------------------------------------

const title = (game: string) => game.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

/** What a word does to a row: a mark, kept or loose, "every game", or a game's name. Null when it is none of these. */
export function readWord(word: string, games: readonly string[]): { mark: Mark } | { binding: "kept" | "loose" } | { scope: LedgerRow["scope"] } | null {
  const w = word.trim().toLowerCase().replace(/\s+/g, " ");
  const mark = MARKS.find((m) => m === w || m.replace("-", " ") === w || (m === "philosophy" && w === "design philosophy"));
  if (mark) return { mark };
  if (w === "kept" || w === "loose") return { binding: w };
  if (w === "every game" || w === "every-game") return { scope: "every-game" };
  const g = games.find((id) => id === w || title(id).toLowerCase() === w);
  return g ? { scope: `game:${g}` } : null;
}

/** Applies "<row id> <word>" to the ledger and records it. A word that would break 1.5 is refused with the reason. */
export function applyWord(line: string, p: Places, at: string, games: readonly string[]): { readonly row: LedgerRow; readonly before: string } {
  const m = /^\s*(\S+)\s+(.+?)\s*$/.exec(line);
  if (!m) throw new Error('say the row and the word, as in "L19 example"');
  const [, id, word] = m as unknown as [string, string, string];
  const { raw, rows } = readLedger(p.ledger);
  const i = rows.findIndex((r) => r.id === id);
  if (i < 0) throw new Error(`no row ${id} in the ledger`);
  const was = rows[i]!;
  const change = readWord(word, games);
  if (change === null) throw new Error(`'${word}' is not a mark (${MARKS.join(", ")}), kept, loose, "every game" or a game's name`);
  let row: LedgerRow = { ...was };
  if ("mark" in change) {
    const binding = bindingOf(change.mark);
    row = { ...row, mark: change.mark, binding: change.mark === "complaint" ? was.binding : binding };
    // A row read again as loose loses a gate it would have had; an example is built first as given.
    if (change.mark === "example") row = { ...row, holder: { kind: "brief", line: EXAMPLE_LINE, observation: "changes.tsv rows on its paths, which head the change list" } };
    else if (row.binding === "loose" && isGate(row.holder) && row.holder.kind === "pending") row = { ...row, holder: { ...row.holder, then: row.holder.then.replace(/^check:gate:(.+)$/, "check:advisory:$1-census") } };
    if (change.mark === "philosophy") row = { ...row, scope: "every-game" };
  } else if ("binding" in change) {
    const fixed = bindingOf(row.mark);
    if (row.mark !== "complaint" && row.mark !== "verdict" && fixed !== change.binding) throw new Error(`${markName(row.mark)} is ${fixed}; give the mark instead (an instruction is kept, a guideline loose)`);
    row = { ...row, binding: change.binding };
    if (row.binding === "loose" && isGate(row.holder) && row.holder.kind === "pending") row = { ...row, holder: { ...row.holder, then: row.holder.then.replace(/^check:gate:(.+)$/, "check:advisory:$1-census") } };
  } else {
    if (row.mark === "philosophy" && change.scope !== "every-game") throw new Error("design philosophy belongs to every game; give the mark instead");
    row = { ...row, scope: change.scope };
  }
  const { otherReading: _drop, ...rest } = row;
  const after: LedgerRow = rest;
  const wrong = forbidden(after);
  if (wrong.length > 0) throw new Error(`${id} ${word}: ${wrong.join("; ")}`);
  const before = `${was.mark}, ${was.binding}, ${was.scope}`;
  raw[i] = after as unknown as Record<string, unknown>;
  writeLedger(p.ledger, raw);
  const entry: IntakeEntry = { at, kind: "word", rows: [id], before, after: `${after.mark}, ${after.binding}, ${after.scope}` };
  appendFileSync(intakeLog(p.dir), `${JSON.stringify(entry)}\n`);
  appendJournal(p.dir, [{ at, key: `word|${id}|${at}`, event: "note", what: `one word: ${id} ${word}`, row: id, before }]);
  return { row: after, before };
}

const markName = (m: Mark) => (m === "owner-number" ? "an owner number" : m === "philosophy" ? "design philosophy" : `${/^[aeiou]/.test(m) ? "an" : "a"} ${m}`);
