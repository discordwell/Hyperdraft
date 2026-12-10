// The marks page (DESIGN 1.3): every ledger row once, in one line, as the harness reads the owner's words. The rows
// where two readings stand come first, then every-game rows held by a gate, then the rest of every game, then each
// game's own. `marksPage` gives the structure (a stop page embeds it); `renderMarks` gives the text.

import type { Registry } from "../checks/registry.ts";
import { heldAs } from "./check.ts";
import type { LedgerRow } from "./schema.ts";
import { parseThen } from "./schema.ts";

export type MarksSection = { readonly title: string; readonly lines: readonly string[] };
export type MarksPage = { readonly head: readonly string[]; readonly sections: readonly MarksSection[] };

const MARK_WORDS: Readonly<Record<LedgerRow["mark"], string>> = {
  example: "example",
  complaint: "complaint",
  instruction: "instruction",
  guideline: "guideline",
  "owner-number": "owner number",
  verdict: "verdict",
  philosophy: "design philosophy",
  direction: "direction",
  question: "question",
};

const CLASS_WORDS = { gate: "gate", band: "band", advisory: "census" } as const;

/** "game:four-dollars" reads "Four Dollars". */
export function scopeWords(scope: LedgerRow["scope"]): string {
  if (scope === "every-game") return "every game";
  return scope
    .slice("game:".length)
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

/** What holds a row, in a few words. */
export function holderWords(row: LedgerRow, registry: Registry): string {
  const h = row.holder;
  switch (h.kind) {
    case "check": {
      const cls = registry.checks.get(h.id)?.cls;
      return `${cls === undefined ? "check" : CLASS_WORDS[cls]} ${h.id}`;
    }
    case "default":
      return `default at ${h.path}: ${h.example}`;
    case "edge":
      return `edge ${h.from}>${h.to}`;
    case "brief":
      return h.observation === null ? "a brief line, prose alone" : `a brief line, seen in: ${h.observation}`;
    case "stop":
      return `the stop page's "${h.part}"`;
    case "none":
      return `nothing; proxy: ${h.proxy}`;
    case "pending": {
      const then = parseThen(h.then);
      const what =
        then.kind === "check" ? `${CLASS_WORDS[then.cls]} ${then.id}` :
        then.kind === "edge" ? `edge ${then.from}>${then.to}` :
        then.kind === "brief" ? `a brief line, seen in: ${then.observation}` :
        `default: ${then.what}`;
      return `${what} (pending ${h.unit}${h.told === undefined ? "" : "; told meanwhile to the stages it bears on"})`;
    }
  }
}

/** One row in one line: id, mark, binding, scope (and why a game's row is that game's alone), holder, the owner's words
 * (or the rule where none were kept), the reading. */
export function rowLine(row: LedgerRow, registry: Registry): string {
  const words = row.quote ? `"${row.quote}"` : "(no words kept)";
  const other = row.otherReading === undefined ? "" : ` Or: ${row.otherReading}`;
  const scope = row.alone === undefined ? scopeWords(row.scope) : `${scopeWords(row.scope)} alone, as ${row.alone}`;
  return `${row.id} · ${MARK_WORDS[row.mark]}, ${row.binding} · ${scope} · ${holderWords(row, registry)} · ${words} → ${row.rule}${other}`;
}

export function marksPage(rows: readonly LedgerRow[], registry: Registry): MarksPage {
  const unsure = rows.filter((r) => r.otherReading !== undefined);
  const rest = rows.filter((r) => r.otherReading === undefined);
  const every = rest.filter((r) => r.scope === "every-game");
  const gates = every.filter((r) => heldAs(r, registry) === "gate");
  const sections: MarksSection[] = [
    { title: `Two readings stand (${unsure.length})`, lines: unsure.map((r) => rowLine(r, registry)) },
    { title: `Every game, held by a gate (${gates.length})`, lines: gates.map((r) => rowLine(r, registry)) },
    { title: `Every game, the rest (${every.length - gates.length})`, lines: every.filter((r) => !gates.includes(r)).map((r) => rowLine(r, registry)) },
  ];
  const games = [...new Set(rest.map((r) => r.scope).filter((s) => s !== "every-game"))];
  for (const g of games) {
    const mine = rest.filter((r) => r.scope === g);
    sections.push({ title: `${scopeWords(g)} (${mine.length})`, lines: mine.map((r) => rowLine(r, registry)) });
  }
  const kept = rows.filter((r) => r.binding === "kept").length;
  return {
    head: [
      `The marks page: ${rows.length} rows, ${kept} kept and ${rows.length - kept} loose, ${unsure.length} with two readings.`,
      "Each line: the row · its mark, kept or loose · the game it binds · what holds it · your words → how the harness reads them.",
      // A game's name needs its reason since BRIEF 5.27 (apply.ts applyWord): what is said of one game is every game's.
      'One word changes a reading: name the row and the word, as in "L19 example", "L126 kept", "L53 every game" or "L53 Four Dollars because <why it is that game\'s alone>".',
    ],
    sections: sections.filter((s) => s.lines.length > 0 || s.title.startsWith("Two readings")),
  };
}

export function renderMarks(page: MarksPage): string {
  return [...page.head, ...page.sections.flatMap((s) => ["", s.title, ...s.lines.map((l) => `  ${l}`)])].join("\n");
}
