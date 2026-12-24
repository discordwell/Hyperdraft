// X4b (yard/notes/harness-X4-check.md, finding 3): the wiki's card page reads a module's words for a card it fires
// (core Mechanic.cardText), as every screen does, and its text check reads those words as the card's effect.
// X4c (the X4b check's open item 4): the page lists those words at every tier to the game's top tier, each named as
// screens name it (core cardLabel), and a game with no energy pool shows no cost; the text check reads every tier.

import { describe, expect, it } from "vitest";
import type { CardId, Game } from "@yard/core";
import { TIER_WORDS, cairn, echo, fixture } from "../../sim/test/contract/fixture.ts";
import type { GameArt } from "../src/art.ts";
import { cardFaces } from "../src/checks.ts";
import type { Model } from "../src/model.ts";
import { buildModel, cardFacts } from "../src/model.ts";
import { buildManual } from "../src/manual.ts";
import { noir } from "@yard/content-noir";
import { noirOwn } from "../src/noir/own.ts";
import { ownOf } from "../src/pack.ts";
import { cardPage } from "../src/site/pages.ts";

const art = { card: () => "" } as unknown as GameArt;
const blankArt = { glyphs: {}, partGlyph: () => "", glyphWords: () => null, card: () => "", relic: () => "", enemy: () => ({ art: "", figures: [], sharesWith: null, shade: null }), place: () => "", person: () => null, paintedIn: {}, castBust: () => null } as unknown as GameArt;
const STRIKE = "scaffold_strike" as CardId;
const strikeOf = (game: Game) => cardFacts(game, art, [], game.content.cards[STRIKE]!);
const words = (tier: number) => cairn.cardText!(fixture, fixture.content.cards[STRIKE]!, tier);

/** The least of a model a card page reads. */
const modelOf = (game: Game): Model => ({ game, terms: [], book: { source: "", sections: [], rules: [] }, entities: [], cards: [strikeOf(game)], examples: [], own: ownOf(game) }) as unknown as Model;

describe("the wiki's card page of a card a module words", () => {
  it("prints the module's words, at the starting tier and as upgraded one tier up, each named by the module's word for the tier", () => {
    const facts = strikeOf(fixture);
    expect([facts.text, facts.upgraded]).toEqual([words(0), words(1)]);
    expect([facts.name, facts.upgradedName]).toEqual(["Scaffold Strike (rough)", "Scaffold Strike (dressed)"]);
  });

  it("lists the module's words for every tier to the top, named as screens name them, and no cost on a game with no pool", () => {
    const facts = strikeOf(fixture);
    expect(facts.tiers).toEqual(TIER_WORDS.map((w, tier) => ({ tier, name: `Scaffold Strike (${w})`, text: words(tier) })));
    expect([facts.cost, facts.upgradedCost]).toEqual([null, null]);
    const html = cardPage(modelOf(fixture), facts);
    for (const t of facts.tiers!) expect(html).toContain(`<dt>${t.name}</dt><dd>${t.text}</dd>`);
    expect(html).not.toContain("<dt>Cost</dt>");
    expect(html).not.toContain("cf-cost");
  });

  it("with no word for a tier, the + marks count tiers above the game's starting tier", () => {
    const { tierWord: _, ...plain } = cairn;
    const slate: Game = { ...fixture, content: { ...fixture.content, tuning: { ...fixture.content.tuning, starterTier: 1 } }, rules: { ...fixture.rules, mechanics: { defining: plain, risk: echo } } };
    const facts = strikeOf(slate);
    expect([facts.name, facts.upgradedName, facts.text]).toEqual(["Scaffold Strike", "Scaffold Strike+", words(1)]);
    // No card of a run is under the starting tier, so the page lists none there (2026-12-23).
    expect(facts.tiers!.map((t) => t.name)).toEqual(["Scaffold Strike", "Scaffold Strike+"]);
  });

  // The X4c check: with the manual's cost column put back, every wiki test still passed.
  it("the manual's card tables have no cost column on a game with no energy pool; the first game's keep it", () => {
    const heads = (game: Game) =>
      buildManual(buildModel({ game, wiki: { title: "", tagline: "", terms: [], rules: {}, sectionTitles: {}, people: [], differ: { lede: "", standard: [], different: [] } }, art: blankArt, own: game === noir ? noirOwn : ownOf(game) }, { source: "", sections: [], rules: [] }, []))
        .sections.flatMap((s) => s.blocks)
        .flatMap((b) => (b.kind === "table" && b.head.includes("Card") ? [b.head] : []));
    expect(heads(fixture).length).toBeGreaterThan(0);
    for (const h of heads(fixture)) expect(h).not.toContain("Cost");
    expect(heads(noir).every((h) => h.includes("Cost"))).toBe(true);
  });

  it("the text check reads a module's card by the module's words at every tier, not by its face", () => {
    const faces = cardFaces(modelOf(fixture));
    expect(faces).toEqual(TIER_WORDS.map((w, tier) => ({ who: `Scaffold Strike (${w})`, text: words(tier), effect: `module: ${words(tier)}` })));
  });
});
