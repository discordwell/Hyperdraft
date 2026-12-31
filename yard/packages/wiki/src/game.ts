// What the wiki reads for Her Mark: the Game, its wiki data (glossary,
// player rules, the "how it differs" page) and its art keys, through
// content-noir's public index and the client's glyph and cast tables; and
// every executable example. Other authors add content while the wiki is built,
// so nothing here names a card, relic or enemy: tables are read whole, and
// examples are found among the index's exports by shape, so a new exported
// example (or an exported list of them) shows up without a wiki change.

import type { Game, WikiData } from "@yard/core";
import * as noirIndex from "@yard/content-noir";
import type { EnemyId } from "@yard/core";
import { ALT_FIGURES, BUST_OF, CAST, CAST_FIGURES, DRAWN_AS_ENEMY, FIGURES, PAINTED_IN, PEOPLE, SPEAKERS, WEARS } from "../../client/src/assets/cast.ts";
import { DERIVED_ENEMY, artIdOf, hasOwnFace, ownPainting, peopleOf } from "../../client/src/shared/assets/catalog.ts";
import type { SymbolName } from "../../client/src/shared/theme/symbols.ts";
import { HOW_SYMBOL, STATUS_SYMBOL, SYMBOLS } from "../../client/src/shared/theme/symbols.ts";
import { SHADE } from "../../client/src/stage/figure-shade.ts";
import type { EnemyLook, GameArt } from "./art.ts";
import type { AnyExample, ExampleStyle, ExampleWords } from "./examples.ts";
import { terms } from "../../../games/four-dollars/wiki/terms.ts";
import type { WikiGame } from "./build.ts";
import type { WikiOwn } from "./own.ts";
import { noirOwn } from "./noir/own.ts";
import type { ComesBack } from "./pack.ts";
import type { Letters } from "./site/letters.ts";
import type { WikiLook } from "./site/look.ts";
import { entriesOf, glossaryOf } from "./pack.ts";
import { BASELINE_PATH } from "./checks.ts";
import { BIBLE_PATH, NO_EXAMPLE_PATH, RULES_JSON_PATH } from "./rules.ts";
import { wikiExamples } from "./examples/index.ts";

/** An encounter example or a run example (`kind: "run"`), told apart later by `isRunExample`. */
function isExample(x: unknown): x is AnyExample {
  if (typeof x !== "object" || x === null) return false;
  const e = x as Partial<AnyExample>;
  return typeof e.id === "string" && Array.isArray(e.teaches) && typeof e.setup === "object" && Array.isArray(e.script);
}

/** Every example exported by content-noir's index, singly or in arrays, in export order, without repeats. */
function contentExamples(index: Record<string, unknown>): AnyExample[] {
  const out: AnyExample[] = [];
  const seen = new Set<string>();
  const add = (e: AnyExample) => {
    if (seen.has(e.id)) return;
    seen.add(e.id);
    out.push(e);
  };
  for (const value of Object.values(index)) {
    if (isExample(value)) add(value);
    else if (Array.isArray(value)) for (const v of value) if (isExample(v)) add(v);
  }
  return out;
}

export type Source = {
  readonly game: Game;
  readonly wiki: WikiData;
  readonly art: GameArt;
  /** What the game's wiki says in its own words: its manual and its pages' lines (own.ts). */
  readonly own: WikiOwn;
  /** Content's examples first, then the wiki's own. Ids are unique. */
  readonly examples: readonly AnyExample[];
  /** The game's sentences for its modules' checks in its examples (examples.ts `ExampleWords`), or none. */
  readonly exampleWords?: ExampleWords;
  /** How the game's examples name what they show (examples.ts `ExampleStyle`), or the first game's way. */
  readonly exampleStyle?: ExampleStyle;
  /** `left out`: the site holds nothing of the last act's own foes and fights (left-out.ts); absent, it folds them away until asked. */
  readonly lastAct?: "left out";
  /** The first act it holds back, where that is earlier than the last (ask.ts `foldsFrom`). */
  readonly foldsFrom?: number;
  /** The foes that come back as others when they fall (pack.ts `PackWikiData.comesBack`). */
  readonly comesBack?: ComesBack;
  /** The game's own look (site/look.ts); absent, the site's own. */
  readonly look?: WikiLook;
  /** The game's own letter files, which its pages are set in (site/letters.ts); absent, the web's, or for a game with a look what the device has. */
  readonly letters?: Letters;
};

const busted = new Set<string>([...PEOPLE, ...SPEAKERS, ...Object.keys(BUST_OF)]);
const PAINTED_AT: Readonly<Record<string, readonly [number, number]>> = { trapped_sandhog: [76, 26] };
const figured = new Set<string>([...FIGURES, ...ALT_FIGURES, ...Object.keys(DRAWN_AS_ENEMY), ...Object.keys(WEARS)]);

/**
 * The enemy drawn as people in a fight (the client's catalog draws the Debtor so: cast.ts CAST_FIGURES). Content casts no
 * Debtor since the words build (BUILD-WORDS W7, 2026-12-09): each is drawn as one of the strangers, the yard men, and is
 * named by its kind, so its page shows those figures, each a Debtor.
 */
const CAST_FIGURE_ENEMY = "debtor";

function enemyLook(id: EnemyId): EnemyLook {
  const shade = SHADE[id] ?? null;
  if (id === CAST_FIGURE_ENEMY) {
    const strangers = CAST_FIGURES.filter((f) => f.includes("yard_man"));
    const figures = strangers.map((f) => ({ art: `char/${f}/idle`, label: "Debtor" }));
    return { art: `char/${strangers[0]}/idle`, figures, sharesWith: null, shade };
  }
  // Art top-up 4 (the maintainer's late notes, 2026-12-07 22:55) painted the Runner and the Debtor their own figures, so
  // no enemy is drawn with another's now; the client's DERIVED_ENEMY is only its fallback for an art set without them.
  void DERIVED_ENEMY;
  // A trade painted as several people: each of them is met under its name.
  const people = peopleOf(id).map((who) => (who === artIdOf(id) ? id : who));
  return { art: `char/${id}/idle`, figures: people.length < 2 ? [] : people.map((who) => ({ art: `char/${who}/idle`, label: noirIndex.noir.content.enemies[id]!.name })), sharesWith: null, shade };
}

/**
 * An intent glyph's words for the wiki's key: the screen's name for it, and its line with the fight's own numbers and
 * names written as any (the screen fills them in from the fight).
 */
const ANY: Readonly<Record<string, string>> = { n: "N", card: "Junk card", pile: "discard pile, or on top of your draw pile", meaning: "what it sets, in its own words" };
const LINES: Partial<Record<SymbolName, string>> = {
  arrive: "Enemies come in at the end of the enemy turn and act from the next.",
  gift: "Puts a card into your hand.",
  pour: "Adds N Drunk to you.",
  advance: "Fills N boxes of the rival's meter; when it is full, its result happens.",
  rewrite: "A step becomes another. Progress on it stays.",
  swap: "One move of an enemy or the Scene becomes another.",
  heal: "Heals N HP.",
  coin: "Pays N gold.",
  // R7 (story v2 BUILD K6, 2026-12-09): the clue's line is its flag's casebook meaning (symbols.ts), and the tip's is the
  // story's; with no elite left the tip is drawn as its gold.
  tip: "A hot tip: a hard case tomorrow, for one day.",
};
function glyphWords(glyph: string): { name: string; line: string } | null {
  const d = (SYMBOLS as Readonly<Record<string, { name: string; line: string }>>)[glyph];
  if (d === undefined) return null;
  const line = LINES[glyph as SymbolName] ?? d.line.replace(/\{(\w+)\}/g, (_, k: string) => ANY[k] ?? k);
  return { name: d.name, line };
}

/** Her Mark's art keys, as the client's catalog names them (client/src/shared/assets/catalog.ts). */
export const noirArt: GameArt = {
  glyphs: Object.fromEntries(Object.entries(SYMBOLS).map(([k, v]) => [k, v.svg])),
  partGlyph: (p) => {
    switch (p.part) {
      case "hit":
        return p.how === null ? "fist" : HOW_SYMBOL[p.how];
      case "block":
        return "shield";
      case "status":
        return STATUS_SYMBOL[p.status];
      case "arrives":
        return p.himself === true ? "rises" : "arrive";
      case "call":
        return "arrive";
      case "rewrite":
        return p.empties === true ? "emptied" : "rewrite";
      case "flees":
        return "flee";
      case "cuff":
        return "cuff";
      case "energy":
        return "energy";
      case "tag":
        return "tag";
      case "trade":
        return "swap";
      case "junk":
        return "junk";
      case "card":
        return "gift";
      case "drinks":
        return "pour";
      case "gold":
        return "coin";
      case "flag":
        return "clue";
      // Rule 60's water, as the screen draws it (client symbols.ts partSymbol): the Scene's harm to a kind as the water's
      // hit, a drain as the advance glyph.
      case "harm":
        return p.how === null ? "water" : HOW_SYMBOL[p.how];
      case "drain":
        return "advance";
      case "fill":
        return "wild";
      default:
        return p.part;
    }
  },
  glyphWords,
  card: (id) => `card/${id}`,
  relic: (id) => `relic/${id}`,
  enemy: enemyLook,
  place: (caseId) => `bg/case/${caseId}`,
  person: (person) => (busted.has(person) || hasOwnFace(person) ? { art: `bust/${person}`, kind: "portrait" } : figured.has(person) ? { art: `person/${person}`, kind: "figure" } : ownPainting(person) !== null ? { art: `own/${person}`, kind: "figure" } : null),
  // Where each is painted (the plate as art-acts painted it: the trapped sandhog's arm in Section Four's upper right).
  paintedIn: Object.fromEntries(PAINTED_IN.map((p) => [p, PAINTED_AT[p] ?? [50, 50]])),
  castBust: (name) => {
    const who = CAST[name];
    return who === undefined || who === null ? null : `bust/${who}`;
  },
};

/**
 * The game under its default tuning (loose) and every example. The wiki states the default tuning's numbers: its worked
 * examples check them (BRIEF 5.11; extra loose's differences are listed in yard/notes/tune-extra-loose.notes.md).
 */
export function loadSource(): Source {
  const fromContent = contentExamples(noirIndex as unknown as Record<string, unknown>);
  const ids = new Set(fromContent.map((e) => e.id));
  const examples = [...fromContent, ...wikiExamples.filter((e) => !ids.has(e.id))];
  // The glossary is the game's own terms, the list its page's words and its ask box read (games/four-dollars/wiki), so a
  // word says one thing in the game and here. Its rules are the pack's numbered book's.
  const book = { rules: Object.keys(noirIndex.wiki.rules).map((n) => ({ id: n, n: Number(n) })) };
  return { game: noirIndex.noir, wiki: { ...noirIndex.wiki, terms: glossaryOf(terms, book) }, art: noirArt, own: { ...noirOwn, ...entriesOf(terms) }, examples };
}

/** Her Mark's wiki as the builder takes a game's (build.ts `WikiGame`): the manifest's `wiki` names this module. */
export const wikiGame: WikiGame = { source: loadSource, rules: RULES_JSON_PATH, bible: BIBLE_PATH, noExample: NO_EXAMPLE_PATH, baseline: BASELINE_PATH };
