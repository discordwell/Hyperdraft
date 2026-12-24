// The key of the signs, in the glossary: each sign of the page once, with its title and its sentence as they stand where it is pointed at
// (client/signs/key.ts). What a foe's move shows is in the site's own key of those; a word or a status that has a row has its sign
// there; every other sign is among the symbols. Of the last fight there is none.

import type { Source } from "../../../packages/wiki/src/game.ts";
import type { PackWikiData } from "../../../packages/wiki/src/pack.ts";
import { game } from "../content/index.ts";
import { MOULT } from "../mechanics/kinds.ts";
import { looksAt } from "./marks.ts";
import type { Row } from "./pictures.ts";
import { glyphs, signs } from "./pictures.ts";
import { LAST } from "./run.ts";

/** The words of the glossary that have a sign on the page, and which. */
const WORDS: Readonly<Record<string, string>> = {
  holds: "guard", moult: "moult", soft: "soft", limb: "limb", cast: "cast", energy: "energy",
  "stop-fight": "fight", "stop-hard": "hard", "stop-event": "event", "stop-shop": "shop", "stop-rest": "rest", "stop-chest": "chest",
};
/** Those of a move that a fight says by their number alone. */
const MOVES: Readonly<Record<string, Omit<Row, "glyph">>> = {
  hit: { name: "Hit", line: "It hits you for the number beside it. Your Shell stops it first." },
  winds: { name: "Next turn", line: "It hits you for the number beside it next turn, and not in this one." },
  guard: { name: "Shell", line: "It gains the number beside it in Shell." },
  arrive: { name: "Arrives", line: "More of them come in." },
  health: { name: "Mends", line: "It heals the number beside it." },
  still: { name: "Does nothing", line: "Nothing this turn." },
};

type WikiTerm = NonNullable<PackWikiData["terms"]>[number];
/** The sign of every deed that is in a foe's moves, as the site's own key finds them. */
function moving(): ReadonlySet<string> {
  const found = new Set<string>();
  const walk = (x: unknown): void => {
    if (typeof x !== "object" || x === null) return;
    const op = x as { readonly op?: unknown; readonly id?: unknown; readonly ev?: unknown };
    if (op.op === "mech" && op.id === MOULT) found.add(signOfMove(String(op.ev), MOULT));
    Object.values(x).forEach(walk);
  };
  for (const [id, e] of Object.entries(game.content.enemies)) if (!LAST.is(id)) walk(e.pattern.actions.map((a) => a.effect));
  return found;
}

let made: { readonly moves: typeof glyphs; readonly symbols: readonly WikiTerm[]; readonly margin: readonly Row[] } | null = null;
function key() {
  if (made !== null) return made;
  const { feet, over } = signs.met(looksAt()), as = signs.paintOf, told = new Map(feet.map((r) => [as(r.glyph), r] as const));
  // What a rule says of its sign is more than what the move does by it.
  const moves = Object.fromEntries([...feet.map((r) => [r.glyph, r] as const), ...over.map((r) => [r.glyph, told.get(as(r.glyph)) ?? r] as const), ...Object.entries(MOVES)].map(([glyph, { name, line }]) => [glyph, { ...glyphs[glyph]!, title: name, line }]));
  const statuses = (game.statuses ?? []).map((s) => s.id as string), had = new Set([...moving(), ...Object.keys(MOVES), ...Object.values(WORDS), ...statuses].map(as)), margin = signs.margin();
  const symbols = [...signs.counters(), ...signs.hers(), ...margin, ...feet, ...over].filter((r) => !had.has(as(r.glyph)) && had.add(as(r.glyph)));
  return (made = { moves, margin, symbols: symbols.map((r) => ({ id: `sign-${r.glyph.replace(/[A-Z_]/g, (c) => `-${c.replace("_", "").toLowerCase()}`)}`, name: r.name, kind: "symbol" as const, short: r.line, forms: [], rules: [], glyph: r.glyph })) });
}

/** What a move does, by its sign: the first of the names that one drawing has, so that it is one row. */
const byPaint = new Map(Object.keys(MOVES).map((glyph) => [signs.paintOf(glyph), glyph] as const));
export function signOfMove(ev: string, by: string): string {
  const glyph = signs.deedGlyph(ev, by), as = signs.paintOf(glyph);
  if (!byPaint.has(as)) byPaint.set(as, glyph);
  return byPaint.get(as)!;
}

export const moveSigns = (): typeof glyphs => ({ ...glyphs, ...key().moves });
export const symbols = (): readonly WikiTerm[] => key().symbols;
/** The words and the statuses of the glossary with their signs, and what the margin says by each of what waits for the next fight. */
export function withSigns(s: Source): Source {
  const waits = (id: string): readonly string[] => key().margin.filter((r) => r.glyph === (WORDS[id] ?? id)).map((r) => `In the margin: ${r.line}`);
  return {
    ...s,
    wiki: { ...s.wiki, terms: s.wiki.terms.map((t) => (WORDS[t.id] === undefined ? t : { ...t, glyph: WORDS[t.id]! })) },
    // The manual tells of the first act alone, and the signs are of all three.
    own: { ...s.own, manual: (m) => s.own.manual({ ...m, terms: m.terms.filter((t) => t.kind !== "symbol") }), termPages: Object.fromEntries(s.wiki.terms.filter((t) => t.kind !== "symbol").map((t) => [t.id, [...(s.own.termPages?.[t.id] ?? []), ...waits(t.id)]])) },
  };
}
