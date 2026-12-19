// Intake's writes (DESIGN 1.4, steps 1 and 5): the message goes to the inbox outside git; the bound rows go to the
// ledger, their stage binding to carry.json, and each row (and each fix item) to the run's late-notes file, placed at
// the stage that owns it; `intake.jsonl` in the run folder records what was read, for the stop page's "Read as".
//
// And the one-word change (1.3): "L19 example", "L126 kept", "L53 Four Dollars because <why it is that game's alone>",
// "L80 every game".

import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { appendLateNote, everyGamesNotes, readLateNotes } from "../brief/late-notes.ts";
import type { Registry } from "../checks/registry.ts";
import { STAGES } from "../graph.ts";
import { type Block, blockFor, nextIn } from "../ledger/blocks.ts";
import { heldLine } from "../ledger/held.ts";
import { HARNESS_UNIT, type Holder, MARKS, type LedgerRow, type Mark, parseRows, parseThen } from "../ledger/schema.ts";
import { asksFile, readAsks } from "../run/asks.ts";
import { appendDecisions } from "../run/decisions.ts";
import { appendJournal } from "../run/journal.ts";
import { type Carry, briefHeld, readCarry, writeCarry } from "./carry.ts";
import { EXAMPLE_LINE, TELLS, bindingOf, forbidden, isGate } from "./rules.ts";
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
  /** An owner's message read; one word that changed a reading; a row bound or rebound by `yard note --bind`. */
  readonly kind: "message" | "word" | "bind";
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

/** The next `LN<n>`s, past every id in the ledger and the late-notes files, inside the trunk's block (ledger/blocks.ts). */
function nextIds(n: number, taken: Iterable<string>, block: Block): string[] {
  const held = [...taken].map((id) => Number(/^LN(\d+)$/.exec(id)?.[1] ?? 0));
  const out: string[] = [];
  for (let i = 0; i < n; i++) {
    held.push(nextIn(block, held));
    out.push(`LN${held.at(-1)}`);
  }
  return out;
}

export type Applied = {
  readonly rows: readonly LedgerRow[];
  readonly fixes: readonly string[];
  readonly carry: Carry;
  /** The remarks written, in the order of `rows`. */
  readonly bound: IntakeResult["bound"];
  /** The remarks a row holds already, in the same words: not written again. */
  readonly already: readonly { readonly id: string; readonly rule: string }[];
};

const said = (s: string) => s.replace(/\s+/g, " ").trim().toLowerCase();

/**
 * The row that holds a remark already: the same words, the same rule, for the same game or every game; or null. A
 * remark filed twice (a message given to intake again, a note written again) was a second row, and every seat of every
 * later game read the rule twice in its brief.
 */
export function filedAs(rows: readonly LedgerRow[], r: Pick<LedgerRow, "quote" | "rule" | "scope">): LedgerRow | null {
  return rows.find((x) => x.scope === r.scope && said(x.quote) === said(r.quote) && said(x.rule) === said(r.rule)) ?? null;
}

/** The rows of a ledger file. */
export function ledgerRows(file: string): readonly LedgerRow[] {
  return readLedger(file).rows;
}

/** Step 5: writes the rows, their stage binding, the late notes, the record, and a decision for each conflict. */
export function applyIntake(result: IntakeResult, m: Message, p: Places): Applied {
  for (const b of result.bound) {
    const wrong = forbidden(b.row);
    if (wrong.length > 0) throw new Error(`refused "${b.row.rule}": ${wrong.join("; ")}`);
    // A line carried to no stage is told to nobody (judge.ts refuses such a reading; this holds whoever bound it).
    if (briefHeld({ id: "", ...b.row }) && (b.carry === null || b.carry.length === 0)) throw new Error(`refused "${b.row.rule}": it names no stage whose briefs carry it`);
  }
  const { raw, rows: held } = readLedger(p.ledger);
  const already = result.bound.flatMap((b) => {
    const x = filedAs(held, b.row);
    return x === null ? [] : [{ id: x.id, rule: b.row.rule }];
  });
  const bound = result.bound.filter((b) => filedAs(held, b.row) === null);
  if (bound.length === 0 && already.length > 0) return { rows: [], fixes: [], carry: {}, bound, already };
  const late = readLateNotes(p.dir);
  // One counter numbers every game's notes (brief/late-notes.ts `nextId`): another game's maintainer notes hold ids
  // the ledger has no row for, and a counter that read this game's file alone gave them out again (2026-12-11: the
  // second game's rows took LN124 to LN127, which the third game's notes held).
  const others = [...everyGamesNotes(dirname(p.dir)).values()].flat().map((r) => r.id.replace(/-.*$/, ""));
  const ids = nextIds(bound.length + bound.reduce((n, b) => n + b.fixes.length, 0), [...raw.map((r) => String(r["id"])), ...late.map((r) => r.id), ...others], blockFor(p.ledger));
  const rows: LedgerRow[] = bound.map((b, i) => ({ id: ids[i]!, ...b.row }));
  const check = parseRows([...raw, ...rows]);
  if (check.faults.length > 0) throw new Error(`the new rows do not read: ${check.faults.join("; ")}`);
  writeLedger(p.ledger, [...raw, ...rows]);

  const carry: Record<string, readonly string[] | "every"> = {};
  bound.forEach((b, i) => {
    if (b.carry !== null && briefHeld(rows[i]!)) carry[rows[i]!.id] = b.carry;
  });
  if (Object.keys(carry).length) writeCarry(carry, p.carry);

  const game = m.game;
  const fixes: string[] = [];
  let next = bound.length;
  bound.forEach((b, i) => {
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
      overrule: `name the row and the word, as in "${c.row} ${title(game)} because <why it is this game's alone>"`,
      key: `intake-conflict|${m.at}|${i}`,
    })),
  );
  fileCheckAsks(p.dir, rows, m.at);
  const entry: IntakeEntry = { at: m.at, kind: "message", judge: result.judge, restate: result.restate, rows: rows.map((r) => r.id), fixes, conflicts: result.conflicts };
  appendFileSync(intakeLog(p.dir), `${JSON.stringify(entry)}\n`);
  appendJournal(p.dir, [{ at: m.at, key: `intake|${m.at}`, event: "note", what: "intake", rows: entry.rows, fixes }]);
  return { rows, fixes, carry, bound, already };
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

/**
 * Applies "<row id> <word>" to the ledger and records it. A word that would break 1.5 is refused with the reason. A
 * game's name scopes a row to that game only with the reason it is that game's alone: "L53 Four Dollars because <why>"
 * (BRIEF 5.27); "every game" drops the reason.
 */
export function applyWord(line: string, p: Places, at: string, games: readonly string[]): { readonly row: LedgerRow; readonly before: string } {
  const m = /^\s*(\S+)\s+(.+?)\s*$/.exec(line);
  if (!m) throw new Error('say the row and the word, as in "L19 example"');
  const [, id, said] = m as unknown as [string, string, string];
  const cut = /\s+because\s+/i.exec(said);
  const [word, because] = cut === null ? [said, undefined] : [said.slice(0, cut.index), said.slice(cut.index + cut[0].length)];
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
    if (change.mark === "philosophy") {
      const { alone: _was, ...every } = row;
      row = { ...every, scope: "every-game" };
    }
  } else if ("binding" in change) {
    const fixed = bindingOf(row.mark);
    if (row.mark !== "complaint" && row.mark !== "verdict" && fixed !== change.binding) throw new Error(`${markName(row.mark)} is ${fixed}; give the mark instead (an instruction is kept, a guideline loose)`);
    row = { ...row, binding: change.binding };
    if (row.binding === "loose" && isGate(row.holder) && row.holder.kind === "pending") row = { ...row, holder: { ...row.holder, then: row.holder.then.replace(/^check:gate:(.+)$/, "check:advisory:$1-census") } };
  } else {
    if (row.mark === "philosophy" && change.scope !== "every-game") throw new Error("design philosophy belongs to every game; give the mark instead");
    if (change.scope === "every-game") {
      const { alone: _was, ...every } = row;
      row = { ...every, scope: "every-game" };
    } else {
      if (because === undefined || because.trim() === "") throw new Error(`${id} ${word}: say why it is that game's alone, as in "${id} ${word} because <its theme, its own content, a verdict on its build>"; else it is every game's lesson`);
      row = { ...row, scope: change.scope, alone: because.trim().replace(/\.$/, "") };
    }
  }
  if (because !== undefined && !("scope" in change)) throw new Error(`"because" gives the reason a row is one game's alone; ${word} is not a game's name`);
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

// ---- a row waits on a check: the harness is asked (T1-census-holders, 2026-12-10) ----------------------------------

/**
 * A row intake binds to a check that is not written yet waits on the harness, the one writer of checks (2.3, a
 * `harness:` stage), never on the game's stage it bears on: the third game's three census rows waited on T1, which
 * writes no check, and stayed pending after it, as the second game's LN4 had. Each such row is an ask to the harness
 * in the run's asks.jsonl: write the check for every game, or bind the row to a holder that exists
 * (`pnpm yard note --bind`). Run twice, it asks once.
 */
export function fileCheckAsks(dir: string, rows: readonly LedgerRow[], at: string): readonly string[] {
  const have = new Set(readAsks(dir).map((a) => a.id));
  const lines: string[] = [];
  for (const r of rows) {
    if (r.holder.kind !== "pending" || r.holder.unit !== HARNESS_UNIT) continue;
    const then = parseThen(r.holder.then);
    if (then.kind !== "check") continue;
    const id = `${r.id}-holder`;
    if (have.has(id)) continue;
    have.add(id);
    lines.push(JSON.stringify({ id, from: "intake", to: "harness", what: `Row ${r.id} ("${r.rule}") waits on ${then.cls} check ${then.id}, which no check holds yet. Write it for every game (a check that holds a game's rows sets gameRows), or bind the row to a holder that exists: pnpm yard note --game <game> --bind ${r.id} --held "<holder>".`, path: "yard/harness/ledger/rows.json", status: "open", at }));
  }
  if (lines.length > 0) appendFileSync(asksFile(dir), `${lines.join("\n")}\n`);
  return lines;
}

// ---- a late note bound in the ledger: `yard note --bind` (T1-ln12-rows, 2026-12-10) ---------------------------------

export type BindInput = {
  /** A late note's id (LN12), or a part of one (LN12-licence): the note itself must be in the run's late-notes.md. */
  readonly id: string;
  readonly game: string;
  readonly at: string;
  readonly held: Holder;
  /** Its mark; a new row takes its note's when none is given, and a row rebound keeps its own. */
  readonly mark?: Mark;
  /** Its rule, one sentence; a new row of a whole note takes the note's. */
  readonly rule?: string;
  /**
   * The stages whose briefs carry a row held by a brief line, or told while it waits; by default the stages it is carried
   * to already, then the stage its note is placed at. A brief line with none is carried by every stage; a told line with
   * none is refused, with what to give.
   */
  readonly carry?: readonly string[];
  /**
   * Why the row is this game's alone. Given, the row is scoped to the game with it; not given, a new row is every game's
   * lesson and a row rebound keeps its scope and reason (BRIEF 5.27).
   */
  readonly alone?: string;
};

export type BindOut = { readonly row: LedgerRow; readonly before: LedgerRow | null; readonly carry: readonly string[] | "every" | null };

/** The notes a row id may belong to, longest first: the id itself, then the id before each "-<part>" ("LN12-send-up": LN12-send-up, LN12-send, LN12). */
const noteOf = (id: string): readonly string[] => [id, ...[...id.matchAll(/-/g)].map((m) => id.slice(0, m.index)).reverse()];

/**
 * Why the ledger would not take a row with its holder, or null: what DESIGN 1.5 forbids, a check that is not registered
 * or holds no game's rows, a gate on a loose row, a game's stage as the unit a check waits on. `yard note` asks it before
 * it writes a note, so a refused note is never half written.
 */
export function holderRefusal(row: LedgerRow, registry: Registry): string | null {
  const wrong = forbidden(row);
  if (wrong.length > 0) return `${row.id}: ${wrong.join("; ")}`;
  const held = row.holder;
  if (held.kind === "check") {
    const c = registry.checks.get(held.id);
    // A new check names its row before the row is written, and the registry refuses it for that alone: the row it waits
    // for is the one written here (harness unit HR-C; the ledger's own tool could write no new check's row).
    const why = registry.refused.filter((r) => r.id === held.id).map((r) => r.reason);
    const waitsForThisRow = why.length > 0 && why.every((r) => r === `names row ${row.id}, which is not in rows.json`);
    if (c === undefined && waitsForThisRow) return null;
    if (c === undefined) return `no check ${held.id} is registered (${[...registry.checks.keys()].filter((k) => k.split(".")[0] === held.id.split(".")[0]).join(", ") || "none of its group"})${why.length > 0 ? `; it is refused: ${why.join("; ")}` : ""}`;
    if (c.gameRows !== true && !c.rows.includes(row.id)) return `check ${c.id} holds no game's rows (Check.gameRows) and does not name ${row.id}`;
    if (c.cls === "gate" && row.binding === "loose") return `${row.id} is loose, and ${c.id} is a gate: a loose row never gets a gate (DESIGN 1.5)`;
  }
  if (held.kind === "pending" && held.unit !== HARNESS_UNIT && STAGES.some((s) => s.id === held.unit) && parseThen(held.then).kind === "check")
    return `a stage of a game writes no check: ${row.id} cannot wait on ${held.unit} for one; write pending:harness, or a holder that exists`;
  return null;
}

/**
 * Writes a late note's row in the ledger, or rebinds a row that is there: its holder, and its mark and rule where given.
 * Refused, with nothing written: a row whose note is not in the run's late notes, a holder the ledger would not read
 * (1.5's table: a loose row never gets a gate, an example no check), and a check that is not registered or holds no
 * game's rows. A brief line's stages are written to carry.json. Journaled, and recorded in intake.jsonl for the stop
 * page's "Read as". Run twice with the same words, the second changes nothing.
 */
/**
 * What a bound row is told while it waits (BRIEF 5.27): a new row of a remark that tells, held pending on a check or a
 * default, is told its rule at once; a row rebound keeps the line it was told; a `told:` given in `--held` is kept as
 * given. A row that waits to be a brief line is told by that line.
 */
export function toldWhileWaiting(held: Holder, mark: Mark, rule: string, before: LedgerRow | null): Holder {
  if (held.kind !== "pending" || held.told !== undefined || held.then.startsWith("brief:") || !TELLS(mark)) return held;
  const was = before?.holder.kind === "pending" ? before.holder.told : undefined;
  if (before !== null && was === undefined) return held;
  return { ...held, told: was ?? rule };
}

/**
 * The stages whose briefs carry a row's line: those given, those it is carried to already, the stage its note is placed
 * at; a brief line with none is carried by every stage, as before, and a told line with none is refused.
 */
export function carryOf(row: LedgerRow, given: readonly string[] | undefined, carry: Carry, placed: string | null): readonly string[] | "every" {
  if (given !== undefined && given.length > 0) return given;
  const had = carry[row.id];
  if (had !== undefined) return had;
  if (placed !== null && STAGES.some((s) => s.id === placed)) return [placed];
  if (row.holder.kind === "pending" && row.holder.told !== undefined)
    throw new Error(`${row.id} is told to the briefs of the stages it bears on until its check is built: give --carry <stage>,<stage> (${STAGES.map((s) => s.id).join(", ")}), or --placed <stage>`);
  return "every";
}

export function bindRow(input: BindInput, p: Places, registry: Registry): BindOut {
  const { raw, rows } = readLedger(p.ledger);
  const notes = readLateNotes(p.dir);
  const note = noteOf(input.id).map((id) => notes.find((n) => n.id === id)).find((n) => n !== undefined);
  const i = rows.findIndex((r) => r.id === input.id);
  const before = i < 0 ? null : rows[i]!;
  if (note === undefined && before === null) throw new Error(`no late note ${noteOf(input.id).at(-1)} in ${p.dir}/late-notes.md and no row ${input.id} in the ledger`);
  if (before !== null && before.scope !== `game:${input.game}` && before.scope !== "every-game") throw new Error(`${input.id} is a row of ${before.scope}, not of game:${input.game}`);
  const alone = input.alone?.trim();
  // Every game's unless a reason is given now or the row already has one.
  const scope: Pick<LedgerRow, "scope" | "alone"> =
    alone !== undefined && alone !== "" ? { scope: `game:${input.game}`, alone } : before !== null && before.scope !== "every-game" ? { scope: before.scope, ...(before.alone === undefined ? {} : { alone: before.alone }) } : { scope: "every-game" };
  const mark = input.mark ?? before?.mark ?? (MARKS.find((m) => m === note?.mark) as Mark | undefined);
  if (mark === undefined) throw new Error(`${input.id} has no mark: give --mark (${MARKS.join(", ")})`);
  const rule = input.rule ?? before?.rule ?? (note !== undefined && note.id === input.id ? note.rule : undefined);
  if (rule === undefined) throw new Error(`${input.id} is a part of ${note?.id}: give its own rule, one sentence`);
  const row: LedgerRow = {
    id: input.id,
    date: before?.date ?? note!.at.slice(0, 10),
    quote: before?.quote ?? note?.quote ?? "",
    rule,
    mark,
    binding: mark === before?.mark ? before.binding : bindingOf(mark),
    ...scope,
    holder: toldWhileWaiting(input.held, mark, rule, before),
    proposed: before?.proposed ?? [],
    // A new holder settles what holds the row, not how it is read: only the owner's one-word change settles a reading.
    ...(before?.otherReading === undefined ? {} : { otherReading: before.otherReading }),
  };
  const next = i < 0 ? [...raw, row] : raw.map((r, k) => (k === i ? (row as unknown as Record<string, unknown>) : r));
  const parsed = parseRows(next);
  const refused = holderRefusal(row, registry) ?? (parsed.faults.length > 0 ? `${input.id} does not read: ${parsed.faults.join("; ")}` : null);
  if (refused !== null) throw new Error(refused);
  const same = before !== null && JSON.stringify(before) === JSON.stringify(row);
  let carry: readonly string[] | "every" | null = null;
  if (briefHeld(row)) {
    // A row rebound with no stages named keeps the stages it is carried to (an every-game row has no note to place it).
    carry = carryOf(row, input.carry, readCarry(p.carry), note?.placed ?? null);
    writeCarry({ [row.id]: carry }, p.carry);
  } else if (row.holder.kind !== "check" && readCarry(p.carry)[row.id] !== undefined) {
    // A told row bound to a default, an edge or a stop part is held wherever a brief would tell it: its line is dropped
    // (a check's row keeps it where its check does not run). HR-C: L141 and L142, bound to the core's scry, kept theirs.
    writeCarry({ [row.id]: null }, p.carry);
  }
  if (!same) {
    writeLedger(p.ledger, next);
    const entry: IntakeEntry = { at: input.at, kind: "bind", rows: [row.id], before: before === null ? "no row" : heldLine(before.holder), after: heldLine(row.holder) };
    appendFileSync(intakeLog(p.dir), `${JSON.stringify(entry)}\n`);
    appendJournal(p.dir, [{ at: input.at, key: `bind|${row.id}|${input.at}`, event: "note", what: before === null ? "bound in the ledger" : "rebound in the ledger", row: row.id, holder: heldLine(row.holder), ...(before === null ? {} : { before: heldLine(before.holder) }) }]);
  }
  return { row, before, carry };
}
