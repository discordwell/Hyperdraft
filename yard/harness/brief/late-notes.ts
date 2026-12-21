// The late-notes file, `runs/<game>/late-notes.md` (DESIGN 1.4). A row the owner or a maintainer adds while a run
// is going reaches every running stage without a restart: each brief says to read the file before starting, at
// each append to the notes file, and before finishing, and each agent's result lists every row it read as `taken`
// or `not mine`. From those results this module says where each row stands:
//
//   taken    a stage's result took it
//   placed   intake or the sweep placed it (a stage, a check, a path), so a stage owns it whoever said `not mine`
//   open     a stage that must read it has not come back, or it is owed (below) and the round it is owed to has not
//            come back
//   red      one cycle has passed and nobody took it. It goes back to intake.
//
// Timing. A result lists the rows its agents read. A stage running when a row was written may have read the file for
// the last time before it: if its result leaves the row out, the row was written after its last read, and it is
// owed by the next round launched after it (a fix round or another stage). The cycle is the stages running when it
// was written, if each of them listed it; otherwise the first rounds launched after it. A round launched after a row
// was written that returns without listing it fails its stage's end (`unlistedFaults`, which `stage end` reads), and
// the last stage does not close while a row is owed (`owedRows`, which `advance` reads).

import { existsSync, readFileSync, readdirSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { appendJournal, type JournalRow, readJournal } from "../run/journal.ts";
import type { Fault } from "../run/guard.ts";
import { type Block, blockFor, nextIn } from "../ledger/blocks.ts";
import type { Tx } from "../run/state.ts";

export type LateRow = {
  readonly id: string;
  readonly at: string;
  readonly by: "owner" | "maintainer";
  /** The row, in one sentence. */
  readonly rule: string;
  /** The owner's words about the game, when the row is the owner's. Never a raw message: that stays in the inbox. */
  readonly quote: string | null;
  readonly mark: string | null;
  readonly binding: "kept" | "loose" | null;
  /** Where intake or the sweep placed it: a stage id, a check id or a path. */
  readonly placed: string | null;
};

export type Listing = { readonly id: string; readonly status: "taken" | "not mine"; readonly by: readonly string[] };

export const lateNotesFile = (dir: string): string => join(dir, "late-notes.md");
export const ROW_ID = /^[A-Z][A-Z0-9.-]*[0-9][a-z0-9-]*$/;

const HEAD = (game: string) =>
  [
    `# Late notes: ${game}`,
    "",
    "Rows the owner or a maintainer added while the run was going, oldest first, written by `pnpm yard note`.",
    "Every brief says: read this file before you start, at each append to your notes file, and before you finish.",
    "Its rows outrank the brief where the two differ, but a row adds work to a round and never narrows it: every finding",
    "is still taken. List every row id in your result as `taken` or `not mine`.",
    "",
  ].join("\n");

const one = (s: string) => s.replace(/\s+/g, " ").trim();

/** Every row of the file, in order. A file that does not exist holds none. */
export function readLateNotes(dir: string): LateRow[] {
  const file = lateNotesFile(dir);
  if (!existsSync(file)) return [];
  const rows: LateRow[] = [];
  for (const block of readFileSync(file, "utf8").split(/^## /m).slice(1)) {
    const [head, ...lines] = block.split("\n");
    const id = head!.trim();
    const f: Record<string, string> = {};
    for (const l of lines) {
      const m = /^- ([a-z]+): (.*)$/.exec(l);
      if (m) f[m[1]!] = m[2]!;
    }
    if (!ROW_ID.test(id) || !f["at"] || !f["rule"]) continue;
    const [mark, binding] = (f["mark"] ?? "").split(",").map((x) => x.trim());
    rows.push({
      id,
      at: f["at"],
      by: f["by"] === "owner" ? "owner" : "maintainer",
      rule: f["rule"],
      quote: f["quote"] ?? null,
      mark: mark || null,
      binding: binding === "kept" || binding === "loose" ? binding : null,
      placed: f["placed"] ?? null,
    });
  }
  return rows;
}

function render(game: string, rows: readonly LateRow[]): string {
  const block = (r: LateRow) =>
    [
      `## ${r.id}`,
      "",
      `- at: ${r.at}`,
      `- by: ${r.by}`,
      `- rule: ${one(r.rule)}`,
      ...(r.quote ? [`- quote: ${one(r.quote)}`] : []),
      ...(r.mark ? [`- mark: ${r.mark}${r.binding ? `, ${r.binding}` : ""}`] : []),
      ...(r.placed ? [`- placed: ${one(r.placed)}`] : []),
      "",
    ].join("\n");
  return `${HEAD(game)}\n${rows.map(block).join("\n")}`;
}

function write(dir: string, game: string, rows: readonly LateRow[]): void {
  const file = lateNotesFile(dir);
  writeFileSync(`${file}.tmp`, render(game, rows));
  renameSync(`${file}.tmp`, file);
}

// ---- the id space of late notes ----------------------------------------------------------------------------------
//
// One counter for every game's late notes and the ledger (found 2026-12-10). A late note was numbered within its game,
// LN<n> one past the highest of that game's file, while the ledger's ids are one space for all games: the second game's
// LN35 and the third game's LN35 were two notes, a game's note bound to the ledger could take an id another game's row
// held, and a test fixture that copied the live ledger met a real id and refused a stage's end. Now a new note is LN<n>
// one past the highest LN number in every game's late-notes file and in the ledger, so no two notes and no note and
// row of different games share an id again. The ids numbered within a game before that (LN1 to `PER_GAME_UNTIL`) keep
// their meaning: a ledger row of them says its game by its scope, and each game's briefs and stop pages print its own
// notes, as before. `pnpm yard ledger check` fails a clash above them (`noteIdClashes`).

/** The highest id numbered within its game, before one counter: the second game's last at the change (LN109). */
export const PER_GAME_UNTIL = 109;

const lnOf = (id: string): number => Number(/^LN(\d+)(?:-[a-z0-9-]+)?$/.exec(id)?.[1] ?? 0);

/**
 * The ledger beside a run folder `dir` (`<yard>/runs/<game>`): `<yard>/harness/ledger/rows.json`, the one a note's id is
 * counted against unless another is named; null for a runs folder with none beside it (a test's).
 */
export function ledgerBeside(dir: string): string | null {
  const f = join(dirname(dirname(dir)), "harness", "ledger", "rows.json");
  return existsSync(f) ? f : null;
}

/** Every game's late notes in the runs folder that holds `dir`, by game. */
export function everyGamesNotes(runs: string): ReadonlyMap<string, readonly LateRow[]> {
  const out = new Map<string, readonly LateRow[]>();
  if (!existsSync(runs)) return out;
  for (const g of readdirSync(runs, { withFileTypes: true })) if (g.isDirectory() && existsSync(lateNotesFile(join(runs, g.name)))) out.set(g.name, readLateNotes(join(runs, g.name)));
  return out;
}

/** The ids of a ledger file, or none when it cannot be read. */
function ledgerIds(ledger: string | null): readonly string[] {
  if (ledger === null || !existsSync(ledger)) return [];
  try {
    const raw = JSON.parse(readFileSync(ledger, "utf8")) as unknown;
    return Array.isArray(raw) ? raw.flatMap((r) => (typeof r === "object" && r !== null && typeof (r as { id?: unknown }).id === "string" ? [(r as { id: string }).id] : [])) : [];
  } catch {
    return [];
  }
}

/**
 * The next free id: `LN<n>`, one past the highest LN number in this game's file, every other game's in the runs folder
 * that holds it, and the ledger (`ledger`: the one beside the runs folder, or a test's copy; null for none), counted
 * inside this trunk's block of numbers (ledger/blocks.ts: every number, unless a blocks file beside the ledger names
 * the trunk or another one).
 */
export function nextId(dir: string, ledger: string | null = ledgerBeside(dir), block: Block = blockFor(ledger)): string {
  const ids = [...readLateNotes(dir).map((r) => r.id), ...[...everyGamesNotes(dirname(dir)).values()].flat().map((r) => r.id), ...ledgerIds(ledger)];
  return `LN${nextIn(block, ids.map(lnOf))}`;
}

/**
 * The clashes that stand (ledger/clashes-kept.json): an id two games held before the machines that wrote them numbered
 * in blocks of their own. Exactly those two games under that id pass; a third game, or another id, does not.
 */
export function keptClashes(file: string): ReadonlyMap<string, readonly string[]> {
  const out = new Map<string, readonly string[]>();
  if (!existsSync(file)) return out;
  const raw = JSON.parse(readFileSync(file, "utf8")) as unknown;
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) throw new Error(`${file} is not an object of note ids and the games that hold each`);
  for (const [id, games] of Object.entries(raw)) {
    if (id === "_") continue;
    if (!Array.isArray(games) || games.length < 2 || games.some((g) => typeof g !== "string")) throw new Error(`${file}: ${id} does not name the games that hold it`);
    out.set(id, games as string[]);
  }
  return out;
}

/** A ledger row as the clash check reads it. */
export type LedgerId = { readonly id: string; readonly scope: string; readonly rule: string; readonly quote: string };

/**
 * Every clash of note ids above `PER_GAME_UNTIL`: one id that is a late note of two games, or a ledger row of one game
 * (its scope) that another game's late note also numbers. Each a sentence. Below it, the ids were numbered within each
 * game, and their clashes keep their meaning.
 */
export function noteIdClashes(runs: string, rows: readonly LedgerId[], kept: ReadonlyMap<string, readonly string[]> = new Map()): string[] {
  const byId = new Map<string, string[]>();
  for (const [game, notes] of everyGamesNotes(runs)) for (const n of notes) if (lnOf(n.id) > PER_GAME_UNTIL) byId.set(n.id, [...(byId.get(n.id) ?? []), game]);
  const out: string[] = [];
  const isKept = (id: string, games: readonly string[]) => [...new Set(games)].sort().join("|") === [...(kept.get(id) ?? [])].sort().join("|");
  for (const [id, games] of byId) if (new Set(games).size > 1 && !isKept(id, games)) out.push(`${id} is a late note of ${[...new Set(games)].sort().join(" and ")}: one counter numbers every game's notes, so two notes never share an id`);
  for (const r of rows) {
    const base = r.id.replace(/-.*$/, "");
    if (lnOf(base) <= PER_GAME_UNTIL || !r.scope.startsWith("game:")) continue;
    const others = (byId.get(base) ?? []).filter((g) => g !== r.scope.slice("game:".length));
    if (others.length > 0) out.push(`${r.id} is a ledger row of ${r.scope.slice("game:".length)}, and ${base} is a late note of ${[...new Set(others)].sort().join(" and ")}: an id names one note`);
  }
  return out.sort();
}

/** Appends one row, journals it, and returns it. The id is the next free `LN<n>` (`nextId`) unless one is given. */
export function appendLateNote(dir: string, game: string, row: Omit<LateRow, "id"> & { readonly id?: string }, ledger: string | null = ledgerBeside(dir)): LateRow {
  const rows = readLateNotes(dir);
  const id = row.id ?? nextId(dir, ledger);
  if (!ROW_ID.test(id)) throw new Error(`'${id}' is not a row id (LN<n>, L<n>, B<section>-<name>)`);
  if (rows.some((r) => r.id === id)) throw new Error(`${id} is in the late-notes file already`);
  if (one(row.rule).length < 10) throw new Error("the row needs its rule, one sentence");
  const added: LateRow = { ...row, id, rule: one(row.rule) };
  write(dir, game, [...rows, added]);
  appendJournal(dir, [{ at: row.at, key: `note|${id}`, event: "note", row: id, by: row.by, what: "appended to late-notes.md", ...(row.placed ? { placed: row.placed } : {}) }]);
  return added;
}

/**
 * Marks a late note already written as the maintainer's (harness unit HR's "not built": `yard note` once defaulted to the
 * owner, and the third game's late notes still hold the maintainer's steps as the owner's words, which a stop page's "you
 * said" and a send-back's warrant read as his). Its words, time and place stay; who wrote it changes, and the journal
 * says why. A note that carries the owner's words in its quote is his, and is refused: his words a maintainer files are
 * a ledger row (`yard note --bind`). Run twice, it changes nothing.
 */
export function noteIsMaintainers(dir: string, game: string, id: string, why: string, at: string): { readonly row: LateRow; readonly changed: boolean } {
  const rows = readLateNotes(dir);
  const row = rows.find((r) => r.id === id);
  if (row === undefined) throw new Error(`no row ${id} in ${lateNotesFile(dir)}`);
  if (row.by === "maintainer") return { row, changed: false };
  if ((row.quote ?? "").trim() !== "") throw new Error(`${id} carries the owner's words in its quote ("${one(row.quote!).slice(0, 80)}"), so it is his: bind it in the ledger (pnpm yard note --game ${game} --bind ${id} --held "<holder>") rather than mark it the maintainer's`);
  if (why.trim().length < 10) throw new Error("say why the note is the maintainer's, in a sentence");
  const mine: LateRow = { ...row, by: "maintainer" };
  write(dir, game, rows.map((r) => (r.id === id ? mine : r)));
  appendJournal(dir, [{ at, key: `note-by|${id}|maintainer`, event: "note", row: id, by: "maintainer", what: `${id} was written as the owner's and is the maintainer's: ${one(why)}` }]);
  return { row: mine, changed: true };
}

/** Records where intake or the sweep placed a row (a stage, a check, a path). Run twice, it changes nothing. */
export function placeLateNote(dir: string, game: string, id: string, where: string, at: string): LateRow {
  const rows = readLateNotes(dir);
  const i = rows.findIndex((r) => r.id === id);
  if (i < 0) throw new Error(`no row ${id} in ${lateNotesFile(dir)}`);
  const placed: LateRow = { ...rows[i]!, placed: one(where) };
  if (rows[i]!.placed !== placed.placed) {
    write(dir, game, rows.map((r, j) => (j === i ? placed : r)));
    appendJournal(dir, [{ at, key: `note-placed|${id}|${placed.placed}`, event: "note", row: id, what: "placed", placed: placed.placed }]);
  }
  return placed;
}

// ---- what the results say -----------------------------------------------------------------------------------------

/** The rows a stage's result lists: a shape's merged `late_notes`, and each of its `agents`' own. */
export function listingOf(raw: unknown): Map<string, Listing> {
  const out = new Map<string, Listing>();
  const take = (list: unknown) => {
    if (!Array.isArray(list)) return;
    for (const x of list) {
      if (typeof x !== "object" || x === null) continue;
      const { id, status, by } = x as { id?: unknown; status?: unknown; by?: unknown };
      if (typeof id !== "string" || (status !== "taken" && status !== "not mine")) continue;
      const was = out.get(id);
      const by_ = Array.isArray(by) ? by.map(String) : [];
      out.set(id, { id, status: was?.status === "taken" || status === "taken" ? "taken" : "not mine", by: [...(was?.by ?? []), ...by_] });
    }
  };
  if (typeof raw !== "object" || raw === null) return out;
  const r = raw as { late_notes?: unknown; agents?: unknown };
  take(r.late_notes);
  if (Array.isArray(r.agents)) for (const a of r.agents) take(typeof a === "object" && a !== null ? (a as { late_notes?: unknown }).late_notes : undefined);
  return out;
}

/** One part of a stage's round run by agents (a shape, not a job or the session), as the journal and results show it. */
type Part = { readonly key: string; readonly stage: string; readonly round: number; readonly started: string; readonly returned: string | null; readonly listing: Map<string, Listing> };

const AGENT_WORK = new Set(["solo", "several", "build", "author", "look-fix", "review", "tune-round", "play", "art-batch"]);

/** Every agent part the journal has started, with when it was launched (its first start: a revive carries on the same
 * agents), when it came back, and what its result lists. */
function partsOf(dir: string, journal: readonly JournalRow[]): Part[] {
  const parts = new Map<string, { stage: string; round: number; started: string; returned: string | null; file: string | null }>();
  for (const r of journal) {
    const key = `${String(r.stage)} r${String(r.round)} p${String(r["part"])}`;
    if (r.event === "started" && AGENT_WORK.has(String(r["work"]))) {
      if (!parts.has(key)) parts.set(key, { stage: String(r.stage), round: Number(r.round), started: r.at, returned: null, file: null });
    } else if (r.event === "result" && parts.has(key)) {
      const p = parts.get(key)!;
      p.returned ??= r.at;
      p.file ??= typeof r["result"] === "string" ? r["result"] : null;
    }
  }
  return [...parts].map(([key, p]) => {
    let listing = new Map<string, Listing>();
    if (p.file !== null) {
      try {
        listing = listingOf(JSON.parse(readFileSync(join(dir, p.file), "utf8")));
      } catch {
        // a result file not yet written whole: read as listing nothing
      }
    }
    return { key, stage: p.stage, round: p.round, started: p.started, returned: p.returned, listing };
  });
}

/**
 * The rounds that decide a row (see the head of this file). The stages running when it was written, when each that
 * has come back listed it. Otherwise it is `owed`: the first rounds launched after it decide, and the stages still
 * out from before it may yet take it.
 */
function cycleOf(row: LateRow, parts: readonly Part[]): { readonly decide: readonly Part[]; readonly wait: readonly Part[]; readonly owed: boolean } {
  const running = parts.filter((p) => p.started <= row.at && (p.returned === null || p.returned > row.at));
  if (running.length > 0 && running.every((p) => p.returned === null || p.listing.has(row.id))) return { decide: running, wait: running, owed: false };
  const later = parts.filter((p) => p.started > row.at);
  const first = later.reduce<string | null>((m, p) => (m === null || p.started < m ? p.started : m), null);
  const decide = later.filter((p) => p.started === first);
  return { decide, wait: [...decide, ...running], owed: true };
}

export type NoteState = {
  readonly row: LateRow;
  readonly state: "taken" | "placed" | "open" | "red";
  /** The stage parts whose results took it, or said `not mine`, or must still come back. */
  readonly taken: readonly string[];
  readonly notMine: readonly string[];
  readonly waiting: readonly string[];
  /** Written after the last read of every stage running then: the next round launched carries it. */
  readonly owed: boolean;
};

/** Where every row stands, from the journal and the result files alone. */
export function noteStates(dir: string, journal: readonly JournalRow[]): NoteState[] {
  const parts = partsOf(dir, journal);
  return readLateNotes(dir).map((row) => {
    const taken = parts.filter((p) => p.listing.get(row.id)?.status === "taken").map((p) => p.key);
    const notMine = parts.filter((p) => p.listing.get(row.id)?.status === "not mine").map((p) => p.key);
    const { decide, wait, owed } = cycleOf(row, parts);
    const waiting = wait.filter((p) => p.returned === null).map((p) => p.key);
    const state = taken.length ? "taken" : row.placed ? "placed" : decide.length > 0 && waiting.length === 0 ? "red" : "open";
    return { row, state, taken, notMine, waiting, owed };
  });
}

/** Rows no round has decided yet. While one is, the last stage does not close (it has no round after it). */
export const owedRows = (dir: string, journal: readonly JournalRow[]): readonly NoteState[] => noteStates(dir, journal).filter((n) => n.state === "open");

/**
 * What fails a stage's end (1.4): a row its latest round leaves unlisted although a part of that round was launched
 * after the row was written. A row written after every part's launch is the next round's, not this one's.
 */
export function unlistedFaults(dir: string | null, stage: string): Fault[] {
  if (dir === null || !existsSync(lateNotesFile(dir))) return [];
  const mine = partsOf(dir, readJournal(dir)).filter((p) => p.stage === stage && p.returned !== null);
  const round = Math.max(0, ...mine.map((p) => p.round));
  const last = mine.filter((p) => p.round === round);
  return readLateNotes(dir)
    .filter((r) => last.some((p) => p.started > r.at) && !last.some((p) => p.listing.has(r.id)))
    .map((r) => ({ code: "late-note.unlisted", path: "late-notes.md", message: `row ${r.id} is listed as neither taken nor not mine in ${stage} round ${round}, which was launched after it was written (1.4)` }));
}

/** `advance`'s step 3: journals each row the first time it is taken, and the first time it turns red. */
export function lateNotesStep(dir: string, journal: readonly JournalRow[], tx: Tx): void {
  for (const n of noteStates(dir, journal)) {
    if (n.state === "taken") tx.log("note", `note-taken|${n.row.id}`, { row: n.row.id, state: "taken", by: n.taken });
    if (n.state === "red") tx.log("note", `note-red|${n.row.id}`, { row: n.row.id, state: "red", notMine: n.notMine, then: "back to intake" });
  }
}

/** The red lines `advance` prints: each row nobody took in one cycle, going back to intake. */
export function redLines(dir: string, journal: readonly JournalRow[], game: string): string[] {
  return noteStates(dir, journal)
    .filter((n) => n.state === "red")
    .map(
      (n) =>
        `red: late note ${n.row.id} ("${n.row.rule}") was taken by no stage in one cycle${n.notMine.length ? ` (not mine: ${n.notMine.join(", ")})` : ""}, and nothing placed it. Back to intake: place it with \`pnpm yard note --game ${game} --place ${n.row.id}=<stage, check or path>\`, or bind it in the ledger.`,
    );
}

/** One line for STATUS.md. */
export function notesStatusLine(dir: string, journal: readonly JournalRow[]): string {
  const states = noteStates(dir, journal);
  if (states.length === 0) return "Late notes: none.";
  const count = (s: NoteState["state"]) => states.filter((n) => n.state === s);
  const red = count("red");
  return `Late notes: ${states.length} rows; ${count("taken").length} taken, ${count("placed").length} placed, ${count("open").length} open, ${red.length} red${red.length ? ` (${red.map((n) => n.row.id).join(", ")}: back to intake)` : ""}.`;
}
