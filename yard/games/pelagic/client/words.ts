// Pelagic's words for the shell (packages/shell/src/game.ts `GameWords`), and `WORDS`: every string the client's
// controls and pages say at rest and in their tooltips, in one table (the T7 words unit, round 1, 2026-12-20). Every
// string here is the game's own words to the player, held to docs/yard/harness/WORDS.md and the voice page
// (docs/yard/pelagic/words/VOICE.md): plain, with no word of the voice page's list and nothing from the workshop.
//
// The keywords are the game's terms (yard/games/pelagic/wiki/terms.ts, the gameplay lane's, read and never changed here:
// LN2087), each meaning a term's own `short`, so a tip says what the wiki's popout says (LN2011, LN2061b). Which words
// are keywords is read from the cards' and the keepsakes' own words at every tier a run reaches, so a card T5 tunes or
// adds brings its terms with it (LN381).

import type { CardDef, Game, RelicDef } from "../../../packages/core/src/index.ts";
import { mechCardText, relicText, topTier } from "../../../packages/core/src/index.ts";
import { keywordsIn } from "../../../packages/shell/src/ui/card/keywords.ts";
import type { GameWords } from "../../../packages/shell/src/game.ts";
import type { CompiledTerm, GameTerms } from "../../../packages/wiki/src/registry.ts";
import { compileTerms, findTerms } from "../../../packages/wiki/src/registry.ts";
import { game } from "../content/index.ts";
import manifest from "../game.json" with { type: "json" };
import { terms } from "../wiki/terms.ts";
import { KEEPSAKE_DRAWER, MAP_DRAWER, SAY } from "./bar.tsx";
import { KIND_WORD } from "./cards.tsx";
import { ORDER } from "./foes.ts";
import { GANG_DRAWER, GANG_WORDS } from "./gang.tsx";
import { hardLine, neverCleanedOut } from "./hard.ts";
import { SHOP_WORDS } from "./shop.tsx";
import { STOP_WORDS } from "./stops.tsx";
import { TERM } from "../content/term-ids.ts";

// ---- the keywords -----------------------------------------------------------------------------------------------------

/** Every rules text a player reads on a face or a thing offered: each card's at every tier a run reaches, each keepsake's. */
export function rulesTexts(g: Game): readonly string[] {
  const cards = (Object.values(g.content.cards) as CardDef[]).flatMap((def) => Array.from({ length: topTier(g) + 1 }, (_, tier) => mechCardText(g, def, tier) ?? ""));
  const keepsakes = (Object.values(g.content.relics) as RelicDef[]).map((def) => relicText({ game: g, combat: null }, def));
  return [...cards, ...keepsakes].filter((t) => t !== "");
}

/** The keywords, and the words the shell cannot mark without marking a plain word too. */
export type Keywords = { readonly keywords: Readonly<Record<string, string>>; readonly leftOut: readonly string[] };

/**
 * The terms the texts name, as the shell's keywords: each word the wiki's matcher finds a term by (packages/wiki
 * match.ts), with its term's `short`. The shell marks a keyword in any case with a plural s (packages/shell/src/ui/card/
 * keywords.ts), where the wiki holds a capitalised form to its case, so:
 * - a word the shell would also mark where the wiki finds no term is left out (`leftOut`): Through, the keyword, would
 *   put its meaning on "lives through the hunt's turn" (ask T7-keyword-case);
 * - two terms found by the same word in two cases share one keyword, with the meaning of the term the texts name by it
 *   most: Tend 2 and a follower's tend are one keyword, and so are a follower's eats and the hunt's Eats.
 * A keyword is written as the texts write it most, since the shell titles its tip with it.
 */
export function keywordsOf(texts: readonly string[], t: GameTerms, title: string): Keywords {
  const compiled = compileTerms(t, title);
  const found = texts.map((text) => findTerms(compiled, text));
  const tally = new Map<string, { readonly spelt: Map<string, number>; readonly terms: Map<CompiledTerm, number> }>();
  found.forEach((hits, i) => {
    for (const h of hits) {
      const word = texts[i]!.slice(h.start, h.end);
      const key = word.toLowerCase();
      const at = tally.get(key) ?? { spelt: new Map(), terms: new Map() };
      at.spelt.set(word, (at.spelt.get(word) ?? 0) + 1);
      at.terms.set(h.term, (at.terms.get(h.term) ?? 0) + 1);
      tally.set(key, at);
    }
  });
  const spans = found.map((hits) => new Set(hits.map((h) => `${h.start}:${h.end}`)));
  const marksPlain = (key: string): boolean => texts.some((text, i) => keywordsIn(text, { [key]: "" }).some((m) => !spans[i]!.has(`${m.start}:${m.end}`)));
  const most = <T>(m: ReadonlyMap<T, number>): T => [...m.entries()].reduce((a, b) => (b[1] > a[1] ? b : a))[0];
  const keywords: Record<string, string> = {};
  const leftOut: string[] = [];
  for (const [key, at] of tally) {
    // A plural whose singular is a keyword of the same term is the shell's already (it marks a keyword with a plural s).
    const one = key.endsWith("s") ? tally.get(key.slice(0, -1)) : undefined;
    if (one !== undefined && most(one.terms) === most(at.terms) && !marksPlain(key.slice(0, -1))) continue;
    if (marksPlain(key)) leftOut.push(most(at.spelt));
    else keywords[most(at.spelt)] = most(at.terms).short;
  }
  return { keywords, leftOut };
}

/** The game's keywords, read with its title whole (the wiki's rule: no term is found inside the title). */
export const KEYWORDS: Keywords = keywordsOf(rulesTexts(game), terms, manifest.title);

/** A term's popout sentence by its id (wiki/terms.ts). */
function short(id: string): string {
  const term = terms.terms.find((x) => x.id === id);
  if (term === undefined) throw new Error(`client/words.ts: the game's terms have no ${id}`);
  return term.short;
}

// ---- the game's words for the shell -------------------------------------------------------------------------------------

/**
 * What each kind of card means on its kind tag (`GameWords.kinds`), by the word a face shows (cards.tsx `KIND_WORD`): a
 * follower, a trick and a source as their terms say them; Hard's junk card (core `hardJunk`, its type's word) as what
 * it does, which is nothing, and that the cleaners never take it (core run/fence.ts, rule 135).
 */
export function kindsOf(g: Game): Readonly<Record<string, string>> {
  return {
    [KIND_WORD.follower]: short(TERM.follower),
    [KIND_WORD.trick]: short("trick"),
    [KIND_WORD.source]: short(TERM.source),
    junk: neverCleanedOut(g.content, g.content.hardJunk) ? "It does nothing, and it can never be cleaned out." : "It does nothing.",
  };
}

/** The drawers' names, for their buttons' tooltips and titles: the bar's own words for them (bar.tsx `SAY`). */
export const DRAWERS: Readonly<Record<string, string>> = {
  [GANG_DRAWER]: SAY.gang.label,
  [MAP_DRAWER]: SAY.map.label,
  [KEEPSAKE_DRAWER]: SAY.keepsakes.tip.title,
};

/**
 * The game's words for the shell, all but the title, the hook, the intro and the credits, which index.tsx gives (the
 * manifest's, intro.ts and credits.ts). No `block`: Pelagic gives Maren no Block (mechanics/ink/observe.ts), and no
 * plate draws one.
 */
export const GAME_WORDS: Pick<GameWords, "drawers" | "keywords" | "kinds" | "hard"> = {
  drawers: DRAWERS,
  keywords: KEYWORDS.keywords,
  kinds: kindsOf(game),
  hard: hardLine(game.content),
};

// ---- the one table ----------------------------------------------------------------------------------------------------------

/**
 * Every string the client's controls and pages say at rest and in their tooltips, in one table, by the page that says
 * it. Each part stays where its page is drawn (the units' own tables), and this table is where they are read together:
 * client/test/words.test.tsx holds every string of it to WORDS.md and the voice page.
 */
export const WORDS = {
  game: GAME_WORDS,
  bar: SAY,
  orders: Object.fromEntries(Object.entries(ORDER).map(([k, o]) => [k, { word: o.word, line: o.line() }])),
  stops: STOP_WORDS,
  gang: GANG_WORDS,
  shop: SHOP_WORDS,
} as const;
