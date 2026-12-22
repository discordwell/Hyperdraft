// The game's terms (wiki/terms.ts) as every reader of them takes them: the right shape, no term of the pack's glossary
// left out, no question or everyday word on a page that isn't there, and the words a player meets on cards marked as the
// right terms.

import { describe, expect, it } from "vitest";
import { noir, wiki } from "../../../packages/content-noir/src/index.ts";
import { termsShapeFaults } from "../../../packages/wiki/src/load-terms.ts";
import { compileTerms, findTerms } from "../../../packages/wiki/src/registry.ts";
import { terms } from "../wiki/terms.ts";

const compiled = compileTerms(terms, wiki.title);
const marked = (text: string): string[] => findTerms(compiled, text).map((h) => h.term.id);

describe("Harrow's terms", () => {
  it("have the registry's shape, and one for each of the pack's own words", () => {
    expect(termsShapeFaults(terms)).toEqual([]);
    expect(wiki.terms.map((t) => t.id).filter((id) => !compiled.byId.has(id))).toEqual([]);
    expect(Object.values(noir.statuses ?? []).map((s) => s.id).filter((id) => compiled.byId.get(id)?.kind !== "status")).toEqual([]);
  });

  it("answer questions and everyday words only on pages that are there", () => {
    const pages = [...Object.keys(terms.questions ?? {}), ...Object.keys(terms.asks ?? {})];
    expect(pages.filter((p) => !compiled.byId.has(p.replace(/^t:/, "")))).toEqual([]);
    const words = Object.values(terms.asks ?? {}).flat();
    expect(words.filter((w, i) => words.indexOf(w) !== i && !["reinforcements", "rest site"].includes(w)), "a word brought to two pages").toEqual([]);
  });

  it("say no rule by its number, and nothing unread from the pack", () => {
    const lines = terms.terms.flatMap((t) => [t.short, ...t.page]);
    expect(lines.filter((l) => /\brules? \d|undefined|NaN|null/.test(l))).toEqual([]);
    expect(terms.terms.filter((t) => t.page.length === 0).map((t) => t.id)).toEqual([]);
  });

  it("are found in a card's words as the word is meant", () => {
    expect(marked("Deal 9 damage. Apply 1 Exposed.")).toEqual(["exposed"]);
    expect(marked("Scry 3. Draw 1 card.")).toEqual(["scry", "draw"]);
    expect(marked("The next card you play this turn has Both.")).toEqual(["both"]);
    expect(marked("Both cards stay in your hand.")).toEqual(["hand"]);
    expect(marked("Both routes go to the same house.")).toEqual([]);
    expect(marked("Whenever the Floor gives you a wild, gain 2 Grit.")).toEqual(["floor", "wild", "grit"]);
    expect(marked("Your spend limit is 1 higher this turn.")).toEqual(["spend-limit"]);
    expect(marked("Put a Bruise into your discard pile.")).toEqual(["discard-pile"]);
    expect(marked("Fills 2 more of the red track.")).toEqual(["rival"]);
    // A thing's name takes its words whole.
    expect(marked("Double Shift and Black Coffee")).toEqual([]);
  });
});
