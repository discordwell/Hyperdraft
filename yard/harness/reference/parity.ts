// The parity tables a game's screen list is marked against (DESIGN 6.6): at T2 and G2 every line is marked present, or
// absent with its reason. One table is the reference game's, which research unit R1 wrote (`reference/parity.json`).
// A game whose theme names a second reference game (the second game's founder) keeps that game's table in its own
// documents, `<docs>/research/parity.json`, in the same shape with a `serves` line on each row (T1-parity,
// 2026-12-08). Both are read here, the reference's first, and the game's marks of their lines beside them, from its
// bible (`bible/screens.json`): the check `parity.screen-list` reads every line of both.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Manifest } from "../../packages/core/node/manifest.ts";
import { readManifest } from "../../packages/core/node/manifest.ts";

export type ParityRow = {
  readonly screen: string;
  readonly affordances: readonly string[];
  readonly words_at_rest: string;
  /** Why the screen is there, for a game's own table: a reference is read for its reasons (L80). */
  readonly serves?: string;
  readonly source: string;
  readonly checked: string;
};

export type ParityTable = {
  /** Where it was read, from the repository's root. */
  readonly from: string;
  /** Whose screens: the reference game's, or the game a theme named. */
  readonly of: string;
  readonly rows: readonly ParityRow[];
};

export class ParityError extends Error {
  override name = "ParityError";
}

const REFERENCE = join(import.meta.dirname, "parity.json");
const REFERENCE_FROM = "yard/harness/reference/parity.json";

/**
 * One table's rows, checked at the boundary: a row with no screen or no affordances is no line to mark, and neither is
 * one whose affordances are an empty list or hold a blank (ask T1-parity-empty, 2026-12-13: such a row loaded).
 */
function tableOf(file: string, from: string, of: (raw: Record<string, unknown>) => string): ParityTable {
  const raw = JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
  const screens = raw["screens"] as { rows?: unknown } | undefined;
  if (typeof screens !== "object" || screens === null || !Array.isArray(screens.rows)) throw new ParityError(`${from}: no screens.rows`);
  const rows = screens.rows.map((r, i) => {
    const x = r as Partial<ParityRow>;
    if (typeof x.screen !== "string" || x.screen === "" || !Array.isArray(x.affordances) || typeof x.words_at_rest !== "string") throw new ParityError(`${from}: row ${i + 1} needs a screen, its affordances and its words at rest`);
    if (x.affordances.length === 0 || x.affordances.some((a) => typeof a !== "string" || a.trim() === ""))
      throw new ParityError(`${from}: row ${i + 1} (${x.screen}) names no affordance, or a blank one: a line marks what is on its screen`);
    return { screen: x.screen, affordances: x.affordances, words_at_rest: x.words_at_rest, ...(typeof x.serves === "string" ? { serves: x.serves } : {}), source: String(x.source ?? ""), checked: String(x.checked ?? "") };
  });
  return { from, of: of(raw), rows };
}

/** The tables a game's screen list is marked against: the reference game's, then the game's own where it has one. */
export function parityTablesOf(m: Manifest): readonly ParityTable[] {
  const out = [tableOf(REFERENCE, REFERENCE_FROM, () => "the reference game")];
  if (m.docs !== undefined) {
    const from = `${m.docs}/research/parity.json`;
    const file = join(m.root, from);
    if (existsSync(file)) out.push(tableOf(file, from, (raw) => String((raw["meta"] as { game?: unknown } | undefined)?.game ?? `${m.id}'s second reference`)));
  }
  return out;
}

/** `parityTablesOf` for a game by its id. */
export const parityTables = (gameId: string): readonly ParityTable[] => parityTablesOf(readManifest(gameId));

// ---- the marks of a game's screen list ---------------------------------------------------------------------------

export type Mark = "ours" | "changed" | "absent";

/** One line of a table, marked for a game: `ours`, `changed` (with how, in `why`) or `absent` (with why). */
export type ScreenMark = { readonly table: string; readonly screen: string; readonly mark: Mark; readonly why?: string };

/** `yard/games/<id>/bible/screens.json`: the story stage writes it (T2's synthesis), one entry a line of each table. */
export type ScreenMarks = { readonly marks: readonly ScreenMark[] };

/** Where a game's marks are, from the repository's root. */
export const marksPath = (gameId: string): string => `yard/games/${gameId}/bible/screens.json`;

const MARKS: readonly Mark[] = ["ours", "changed", "absent"];

/** The game's marks, checked at the boundary, or why there are none to read. */
export function readMarks(m: Manifest): ScreenMarks | { readonly missing: string } {
  const from = marksPath(m.id);
  const file = join(m.root, from);
  if (!existsSync(file)) return { missing: `${from} does not exist: the story stage writes the screen list's marks there` };
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(file, "utf8"));
  } catch (e) {
    return { missing: `${from} is not JSON: ${e instanceof Error ? e.message : String(e)}` };
  }
  const list = (raw as { marks?: unknown } | null)?.marks;
  if (!Array.isArray(list)) return { missing: `${from} has no \`marks\` list` };
  const marks: ScreenMark[] = [];
  for (const [i, x] of list.entries()) {
    const r = x as Partial<ScreenMark>;
    if (typeof r.table !== "string" || typeof r.screen !== "string" || !MARKS.includes(r.mark as Mark)) return { missing: `${from}: entry ${i + 1} needs a table, a screen and a mark (${MARKS.join(", ")})` };
    marks.push({ table: r.table, screen: r.screen, mark: r.mark as Mark, ...(typeof r.why === "string" ? { why: r.why } : {}) });
  }
  return { marks };
}

/** A line of a table the marks leave open: no mark, or a mark that owes its reason and gives none. */
export type Unmarked = { readonly table: string; readonly screen: string; readonly why: string };

/** Every line of every table the marks leave open, in the tables' order. A line is matched by its table and its screen. */
export function unmarkedLines(tables: readonly ParityTable[], marks: ScreenMarks): readonly Unmarked[] {
  const out: Unmarked[] = [];
  for (const t of tables)
    for (const r of t.rows) {
      const m = marks.marks.find((x) => x.table === t.from && x.screen === r.screen);
      if (m === undefined) out.push({ table: t.from, screen: r.screen, why: "is not marked" });
      else if (m.mark !== "ours" && (m.why ?? "").trim() === "") out.push({ table: t.from, screen: r.screen, why: `is marked ${m.mark} with no reason` });
    }
  return out;
}

/**
 * Every mark that names a line no table read holds: the table lost the line, or the game's own table is no longer
 * where its manifest's documents say, or the mark spells the table or the screen otherwise. Read alone, the lines left
 * would all be marked and the check would pass on a table that lost a line, or on the reference game's alone (the HB
 * check, 2026-12-08).
 */
export function strayMarks(tables: readonly ParityTable[], marks: ScreenMarks): readonly Unmarked[] {
  const read = tables.map((t) => t.from);
  return marks.marks
    .filter((m) => !tables.some((t) => t.from === m.table && t.rows.some((r) => r.screen === m.screen)))
    .map((m) => ({ table: m.table, screen: m.screen, why: read.includes(m.table) ? "is marked, but its table holds no such line" : `is marked, but its table was not read (the tables read: ${read.join(", ")})` }));
}
