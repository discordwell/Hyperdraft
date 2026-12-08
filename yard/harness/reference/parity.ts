// The parity tables a game's screen list is marked against (DESIGN 6.6): at T2 and G2 every line is marked present, or
// absent with its reason. One table is the reference game's, which research unit R1 wrote (`reference/parity.json`).
// A game whose theme names a second reference game (the second game's founder) keeps that game's table in its own
// documents, `<docs>/research/parity.json`, in the same shape with a `serves` line on each row (T1-parity,
// 2026-12-08). Both are read here, the reference's first; a check that marks a screen list reads every line of both.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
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

/** One table's rows, checked at the boundary: a row with no screen or no affordances is no line to mark. */
function tableOf(file: string, from: string, of: (raw: Record<string, unknown>) => string): ParityTable {
  const raw = JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
  const screens = raw["screens"] as { rows?: unknown } | undefined;
  if (typeof screens !== "object" || screens === null || !Array.isArray(screens.rows)) throw new ParityError(`${from}: no screens.rows`);
  const rows = screens.rows.map((r, i) => {
    const x = r as Partial<ParityRow>;
    if (typeof x.screen !== "string" || x.screen === "" || !Array.isArray(x.affordances) || typeof x.words_at_rest !== "string") throw new ParityError(`${from}: row ${i + 1} needs a screen, its affordances and its words at rest`);
    return { screen: x.screen, affordances: x.affordances, words_at_rest: x.words_at_rest, ...(typeof x.serves === "string" ? { serves: x.serves } : {}), source: String(x.source ?? ""), checked: String(x.checked ?? "") };
  });
  return { from, of: of(raw), rows };
}

/** The tables a game's screen list is marked against: the reference game's, then the game's own where it has one. */
export function parityTables(gameId: string): readonly ParityTable[] {
  const m = readManifest(gameId);
  const out = [tableOf(REFERENCE, "yard/harness/reference/parity.json", () => "the reference game")];
  if (m.docs !== undefined) {
    const from = `${m.docs}/research/parity.json`;
    const file = join(m.root, from);
    if (existsSync(file)) out.push(tableOf(file, from, (raw) => String((raw["meta"] as { game?: unknown } | undefined)?.game ?? `${gameId}'s second reference`)));
  }
  return out;
}
