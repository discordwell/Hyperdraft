// What the wiki reads for Four Dollars: the Game, its wiki data (glossary,
// player rules, the "how it differs" page) and its art keys, through
// content-noir's public index and the client's glyph and cast tables; and
// every executable example. Other authors add content while the wiki is built,
// so nothing here names a card, relic or enemy: tables are read whole, and
// examples are found among the index's exports by shape, so a new exported
// example (or an exported list of them) shows up without a wiki change.

import type { Game, WikiData } from "@yard/core";
import * as noirIndex from "@yard/content-noir";
import { BUST_OF, CAST, PEOPLE, SPEAKERS } from "../../client/src/assets/cast.ts";
import { HOW_SYMBOL, STATUS_SYMBOL, SYMBOLS } from "../../client/src/shared/theme/symbols.ts";
import type { GameArt } from "./art.ts";
import type { AnyExample } from "./examples.ts";
import { wikiExamples } from "./examples/index.ts";

/** An encounter example or a run example (`kind: "run"`), told apart later by `isRunExample`. */
function isExample(x: unknown): x is AnyExample {
  if (typeof x !== "object" || x === null) return false;
  const e = x as Partial<AnyExample>;
  return typeof e.id === "string" && Array.isArray(e.teaches) && typeof e.setup === "object" && Array.isArray(e.script);
}

/** Every example exported by content-noir's index, singly or in arrays, in export order, without repeats. */
export function contentExamples(index: Record<string, unknown>): AnyExample[] {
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
  /** Content's examples first, then the wiki's own. Ids are unique. */
  readonly examples: readonly AnyExample[];
};

const busted = new Set<string>([...PEOPLE, ...SPEAKERS, ...Object.keys(BUST_OF)]);

/** Four Dollars' art keys, as the client's catalog names them (client/src/shared/assets/catalog.ts). */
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
      case "call":
        return "arrive";
      case "flees":
        return "flee";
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
      default:
        return p.part;
    }
  },
  card: (id) => `card/${id}`,
  relic: (id) => `relic/${id}`,
  enemy: (id) => `char/${id}/idle`,
  place: (caseId) => `bg/case/${caseId}`,
  bust: (person) => (busted.has(person) ? `bust/${person}` : null),
  castBust: (name) => {
    const who = CAST[name];
    return who === undefined || who === null ? null : `bust/${who}`;
  },
};

export function loadSource(): Source {
  const fromContent = contentExamples(noirIndex as unknown as Record<string, unknown>);
  const ids = new Set(fromContent.map((e) => e.id));
  const examples = [...fromContent, ...wikiExamples.filter((e) => !ids.has(e.id))];
  return { game: noirIndex.noir, wiki: noirIndex.wiki, art: noirArt, examples };
}
