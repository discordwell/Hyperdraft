// The game's terms (wiki/terms.ts) as every reader of them takes them: the right shape, no term of the pack's glossary
// left out, no question or everyday word on a page that isn't there, and the words a player meets on cards marked as the
// right terms.

import { describe, expect, it } from "vitest";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { noir, wiki } from "../../../packages/content-noir/src/index.ts";
import { askFor } from "../../../packages/wiki/bin/ask.ts";
import { termsShapeFaults } from "../../../packages/wiki/src/load-terms.ts";
import { compileTerms, findTerms, questionLine } from "../../../packages/wiki/src/registry.ts";
import { behind } from "../wiki/rules.ts";
import { rules, terms } from "../wiki/terms.ts";

const compiled = compileTerms(terms, wiki.title);
const marked = (text: string): string[] => findTerms(compiled, text).map((h) => h.term.id);

describe("Harrow's terms", () => {
  it("have the registry's shape, and one for each of the pack's own words", () => {
    expect(termsShapeFaults(terms)).toEqual([]);
    expect(wiki.terms.map((t) => t.id).filter((id) => !compiled.byId.has(id))).toEqual([]);
    expect(Object.values(noir.statuses ?? []).map((s) => s.id).filter((id) => compiled.byId.get(id)?.kind !== "status")).toEqual([]);
  });

  it("answer questions and everyday words only on pages that are there", async () => {
    // On a card's page or a foe's too, one of a later act's included.
    const file = (await askFor(readManifest("four-dollars")))!;
    const ids = new Set([...file.pages, ...(file.later ?? [])].map((p) => p.id));
    expect([terms.questions, terms.asks].flatMap((given) => Object.keys(given ?? {})).filter((p) => !ids.has(p))).toEqual([]);
    const words = Object.values(terms.asks ?? {}).flat();
    expect(words.filter((w, i) => words.indexOf(w) !== i && !["reinforcements", "rest site"].includes(w)), "a word brought to two pages").toEqual([]);
  });

  it("name no friend of the story as an enemy before the act that makes him one", async () => {
    const people = new Set(Object.values(noir.content.people).map((p) => p.name));
    const later = (await askFor(readManifest("four-dollars")))!.later!;
    expect(later.filter((p) => people.has(p.title) && p.unsaid !== true).map((p) => p.title)).toEqual(["Alderman Ashworth"]);
  });

  it("say what a piece of the kit does in every last case", () => {
    const kinds = ["bell", "candle", "chant", "chalk"] as const;
    const last = noir.content.acts.at(-1)!;
    const others = (last.others?.bosses ?? []).map((b) => noir.content.cases[b.fallback]!);
    expect(others.length).toBeGreaterThan(0);
    for (const c of others) for (const kind of kinds) expect(c.beats.flatMap((b) => b.steps).filter((s) => (s.startFrom ?? []).some((f) => "piece" in f && f.piece === kind && f.amount === 1)), `${c.id} ${kind}`).toHaveLength(1);
    expect(last.boss.variants.length).toBeGreaterThan(0);
  });

  it("say no rule by its number, and nothing unread from the pack", () => {
    const lines = terms.terms.flatMap((t) => [t.short, ...t.page]);
    expect(lines.filter((l) => /\brules? \d|undefined|NaN|null/.test(l))).toEqual([]);
    expect(rules.filter((r) => /\brules? \d|\(order\)|\*|\s\s|\s[.,;]/.test(r.text)).map((r) => `${r.id}: ${r.text}`)).toEqual([]);
    const ids = new Set(rules.map((r) => r.id));
    expect(terms.terms.flatMap((t) => t.rules).filter((r) => !ids.has(r))).toEqual([]);
    expect(terms.terms.filter((t) => t.page.length === 0).map((t) => t.id)).toEqual([]);
  });

  it("take each of the pack's rules under a title, and stand when its lane rewrites one", () => {
    expect(behind()).toEqual([]);
    expect(behind({ ...wiki.rules, 126: "The shop sells cards.", 999: "A new rule." })).toEqual(["rule 999 has no title", `rule 126 no longer says "at rule 123's odds after a normal case"`]);
  });

  it("are found in a card's words as the word is meant", () => {
    expect(marked("Deal 9 damage. Apply 1 Exposed.")).toEqual(["exposed"]);
    expect(marked("Scry 3. Draw 1 card.")).toEqual(["scry", "draw"]);
    expect(marked("The next card you play this turn has Both.")).toEqual(["both"]);
    expect(marked("Both cards stay in your hand.")).toEqual(["hand"]);
    expect(marked("Both routes go to the same house.")).toEqual([]);
    expect(marked("Whenever a bad hand gives you a wild, gain 2 Grit.")).toEqual(["floor", "wild", "grit"]);
    expect(marked("Your spend limit is 1 higher this turn.")).toEqual(["spend-limit"]);
    expect(marked("Put a Bruise into your discard pile.")).toEqual(["discard-pile"]);
    expect(marked("Fills 2 more of the red track.")).toEqual(["rival"]);
    // A thing's name takes its words whole.
    expect(marked("Double Shift and Black Coffee")).toEqual([]);
  });

  it("are the pages of its ask file, with their questions and their numbered rules under a player's title", async () => {
    const f = (await askFor(readManifest("four-dollars")))!;
    expect(f.title).toBe("Harrow, 1931");
    const page = new Map(f.pages.map((p) => [p.id, p]));
    expect(terms.terms.filter((t) => !page.has(`t:${t.id}`)).map((t) => t.id)).toEqual([]);
    expect(page.get("u:26")!.title).toBe("Hunch");
    expect(page.get("t:hunch")!.links).toContain("u:26");
    expect(page.get("t:drunk")!.makes).toContain("c:needle_beer");
    // What takes Drunk away reads it.
    for (const id of ["r:breath_mints", "c:forty_winks"]) {
      expect(page.get("t:drunk")!.makes).not.toContain(id);
      expect(page.get("t:drunk")!.reads).toContain(id);
    }
    // A later act's foe has its page among those held back until then.
    const all = new Map([...f.pages, ...(f.later ?? [])].map((p) => [p.id, p]));
    for (const [id, qs] of Object.entries(terms.questions ?? {})) for (const x of qs) expect(all.get(id)!.text, id).toContain(questionLine(x));
    expect(f.pages.flatMap((p) => [...p.links, ...(p.makes ?? []), ...(p.reads ?? [])].filter((l) => !page.has(l)))).toEqual([]);
  });
});
