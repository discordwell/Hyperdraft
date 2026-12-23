// The glossary is the harness's: a term a game's content adds is linked, with its tooltip, wherever it is used, with
// no change to the wiki's code; a game's word that maps onto a genre behaviour says so, and one that does not is the
// game's own.

import { describe, expect, it } from "vitest";
import type { WikiTerm } from "@yard/core";
import { CANONICAL, drunkChances, goldText } from "@yard/core";
import { wiki } from "@yard/content-noir";
import { buildWiki } from "../src/build.ts";
import { compileTerms, familiarLine, findTerms } from "../src/glossary.ts";
import { loadSource, wikiGame } from "../src/game.ts";
import { buildModel } from "../src/model.ts";
import { checkTermsLinked, unlinkedTerms } from "../src/player.ts";
import { loadNoExample, loadRules } from "../src/rules.ts";
import { rich } from "../src/site/html.ts";

const source = loadSource();
const book = loadRules();

describe("a term the content adds", () => {
  const fresh: WikiTerm = { id: "lucky-coin", name: "Lucky", kind: "keyword", short: "Flip a coin.", rules: [], canonical: "draw" };
  const terms = compileTerms([...wiki.terms, fresh]);

  it("is found in text and linked to its glossary entry, with a tooltip, from any page", () => {
    const html = rich("Lucky. Gain 5 Block.", { from: "cards/x.html", terms, book });
    expect(html).toContain('<a href="../glossary.html#t-lucky-coin" class="kw kw-keyword" data-tip="t:lucky-coin">Lucky</a>');
    expect(html).toContain('data-tip="t:block"');
  });

  // Regression (Pelagic's hunters, 2026-12-22): "Grows" stood cut to "Gro" in the round that is made for one sign.
  it("is a word among the words when it is a symbol with no drawing, and its sign alone when it has one", () => {
    const grow: WikiTerm = { id: "grow", name: "Grow", kind: "symbol", short: "Gets stronger.", rules: [] };
    const of = (t: WikiTerm) => rich("Then it will Grow.", { from: "cards/x.html", terms: compileTerms([t]), book, glyphOf: (x) => x.glyph ?? null });
    expect(of(grow)).toContain('class="kw kw-keyword" data-tip="t:grow">Grow</a>');
    expect(of({ ...grow, glyph: "boot" })).toContain('class="kw kw-symbol kw-grow"');
  });

  it("is linked on every card face the build prints, with no change to the wiki's code", () => {
    const model = buildModel({ ...source, wiki: { ...wiki, terms: [...wiki.terms, { id: "damage", name: "Damage", kind: "term", short: "HP taken.", forms: ["damage"], rules: [64] }] } }, book, [], loadNoExample());
    const card = model.cards.find((c) => c.def.id === "haymaker")!;
    expect(card.terms.map((t) => t.id)).toContain("damage");
  });

  it("adds a comparison only for terms with a familiar equivalent", () => {
    const grit = terms.find((t) => t.id === "grit")!;
    expect(familiarLine(grit)).toBe(`Familiar as ${CANONICAL.attackBonus.name}: ${CANONICAL.attackBonus.line}.`);
    expect(familiarLine(terms.find((t) => t.id === "hunch")!)).toBe("");
  });
});

describe("matching", () => {
  const terms = compileTerms(wiki.terms);
  it("takes a lower-case form in either case and an upper-case one only as written", () => {
    expect(findTerms(terms, "Waves come in").map((h) => h.term.id)).toEqual(["wave"]);
    expect(findTerms(terms, "you block it").map((h) => h.term.id)).toEqual([]);
  });

  it("never reads 'walk the beat' as a beat", () => {
    expect(findTerms(terms, "you walk the beat").some((h) => h.term.id === "beat")).toBe(false);
  });

  // Story v3 (BUILD.md K11): a sentence that names the game links no term inside its title, though a term says a word of
  // it. The owner, 2026-12-20: the title is "Harrow, 1931" (it was "Her Mark").
  it("links no term inside the game's title, and the same word outside it", () => {
    expect(wiki.title).toBe("Harrow, 1931");
    const town: WikiTerm = { id: "harrow", name: "Harrow", kind: "term", short: "A town.", forms: ["harrow"], rules: [] };
    const titled = compileTerms([...wiki.terms, town], wiki.title);
    const towns = (ts: ReturnType<typeof compileTerms>, text: string) => findTerms(ts, text).filter((h) => h.term.id === "harrow").map((h) => h.start);
    expect(towns(titled, "Harrow, 1931 is a roguelike deckbuilder.")).toEqual([]);
    expect(towns(titled, "Only in Harrow, 1931. Walk Harrow at night.")).toEqual([27]);
    expect(towns(compileTerms([...wiki.terms, town]), "Harrow, 1931 is a roguelike deckbuilder.")).toEqual([0]);
  });
});

// Her Mark's words: which map onto the genre's and which are its own (reported to the owner, 2026-12-06).
describe("Her Mark's mapping", () => {
  it("maps the genre's behaviours and keeps its own words its own", () => {
    const by = new Map(wiki.terms.map((t) => [t.id, t.canonical ?? null]));
    expect(by.get("grit")).toBe("attackBonus");
    expect(by.get("exposed")).toBe("takeMore");
    expect(by.get("shaken")).toBe("dealLess");
    expect(by.get("bleeding")).toBe("damageOverTime");
    expect(by.get("pocket")).toBe("retain");
    // Regression (wiki-v2 look, defect 15): Study was the game's own while Rest and Off duty both mapped to "Rest site".
    expect(by.get("off-duty")).toBe("restSite");
    expect(by.get("rest")).toBe("rest");
    expect(by.get("study")).toBe("smith");
    for (const own of ["hunch", "floor", "drunk", "both", "paired", "wave", "beat"]) expect(by.get(own), own).toBeNull();
  });
});

// Regression (wiki-v2 look, defect 2): the Drunk entry, which every Drunk tooltip shows, and "How it differs" said dead
// symbols start at 3 Drunk; the tuning starts them at 4.
describe("Drunk's thresholds", () => {
  const t = source.game.content.tuning;
  const first = (k: "miss" | "dead") => {
    for (let d = 0; d <= t.drunkCap; d++) if (drunkChances(d, t)[k] > 0) return d;
    return null;
  };
  // The words table's phrasing (2026-12-09): "may lose its symbols" for dead symbols.
  const says = (text: string) => ({ miss: /from (\d+) Drunk each Attack card you draw may miss/.exec(text)?.[1], dead: /from (\d+) any card you draw may (?:have dead symbols|lose its symbols)/.exec(text)?.[1] });
  const want = { miss: String(first("miss")), dead: String(first("dead")) };

  it("are the tuning's in the glossary entry and on the how-it-differs page", () => {
    expect(says(wiki.terms.find((x) => x.id === "drunk")!.short)).toEqual(want);
    expect(says(wiki.differ.different.find((x) => x.title === "Drinking")!.text)).toEqual(want);
  });
});

// Regression (trunk check A, 2026-12-07, defect 2): "How it differs" listed Scry among what works as usual and did not
// say a scry stacks or that a short draw pile shuffles (rules 87 and 90, the owner's scry, BRIEF 5.12); nor that one who
// comes in during your turn waits a turn (rule 54, BRIEF 5.8).
describe("How it differs", () => {
  it("calls Scry no usual thing and names the owner's departures: the one-panel scry that stacks and shuffles, and the just in", () => {
    const usual = findTerms(compileTerms(wiki.terms), wiki.differ.standard.join(" ")).map((h) => h.term.id);
    expect(usual).not.toContain("scry");
    const cited = wiki.differ.different.flatMap((d) => d.rules);
    for (const r of [86, 87, 90, 54]) expect(cited, `rule ${r}`).toContain(r);
    const said = wiki.differ.different.map((d) => d.text).join(" ");
    // In the words table's words (2026-12-09): a second scry stacks on the first, the discard pile is shuffled in, and
    // one who comes in during your turn skips the next enemy turn.
    expect(said).toMatch(/A second scry can move or discard what the first kept/);
    expect(said).toMatch(/shuffled in/);
    expect(said).toMatch(/comes in during your turn skips the next enemy turn/);
  });
});

describe("the linked-term check", () => {
  const result = buildWiki(wikiGame, { seeds: 20 });
  const model = buildModel(source, book, [], loadNoExample());

  it("holds on the built wiki", () => {
    expect(result.checks.find((c) => c.id === "termsLinked")?.details).toEqual([]);
  });

  it("fails a card's text that leaves a term unlinked", () => {
    expect(unlinkedTerms(model, "Gain 5 Block. Exhaust.")).toEqual(["Block", "Exhaust"]);
    const page = "cards/haymaker.html";
    const html = result.files.get(page)!.replace(/<p class="cf-text">[\s\S]*?<\/p>/, '<p class="cf-text">Gain 5 Block.</p>');
    expect(checkTermsLinked(model, new Map([[page, html]])).ok).toBe(false);
  });

  it("fails a symbol written as a word rather than drawn", () => {
    expect(unlinkedTerms(model, 'Put a <a data-tip="t:boot">boot</a> or a boot here.')).toEqual(["Boot"]);
  });
});

// Regression (Her Mark 4a, 2026-12-09): the elite's entry still said "a choice of 3 rares" after the one tuning
// (2026-12-08) made an elite's card reward and its take one choice of 5 (rule 100), and no check read the glossary's
// numbers against the game's.
describe("the elite's glossary line", () => {
  it("says what an elite pays as the game pays it: its gold, its relic choice and its one card choice", () => {
    const eco = source.game.content.economy;
    const elite = wiki.terms.find((t) => t.id === "elite")!;
    const choice = 2 + eco.offerSize;
    expect(elite.short).toContain(`It pays ${goldText(eco.gold.elite)} gold, a choice of ${eco.eliteRelicOffer} relics and a choice of ${choice} cards.`);
  });
});
