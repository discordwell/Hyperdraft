// The table's parts the shell draws (game.ts `CardFace`, `CardSlots`, `PlateModel`, `Intent`, `StatusChip`), as the
// page contract says them (page.ts ATTR): a card says its uid and zone and draws its rarity on every face, a null cost
// draws no mark and a game's slots draw in place of the shell's; a plate says whose it is and which of the engine's
// numbers it shows, its health in the owner's ink, its statuses under it; an intent is glyph and number, or the unread
// stamp; label mode prints each glyph's name under it; a glyph the game lacks is drawn as a dashed box and counted.

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { CardFace } from "../src/game.ts";
import { Card } from "../src/ui/card/Card.tsx";
import { ThingOffer } from "../src/ui/Offer.tsx";
import { textParts } from "../src/ui/card/keywords.ts";
import { IntentRow, UNREAD_GLYPH } from "../src/ui/plate/IntentChips.tsx";
import { Plate } from "../src/ui/plate/Plate.tsx";
import { faceOf, plates, tiny } from "./fixture/game.tsx";
import { newRun, observe } from "./fixture/engine.ts";
import { render, tagsWith, testStore } from "./helpers.ts";

const face = (over: Partial<CardFace> = {}): CardFace => ({ ...faceOf(7, "hit"), ...over });

describe("a card", () => {
  it("says its uid, zone and rarity, draws its glyphs and marks its keywords", () => {
    const { store } = testStore();
    const m = render(store, createElement(Card, { face: face({ text: "Deal 6 {glyph:hit}. Gain 2 Block." }), w: 152, h: 212, zone: "bench:2" }));
    expect(tagsWith(m, { "data-card-uid": "7", "data-card-zone": "bench:2", "data-rarity": "starter" })).toHaveLength(1);
    expect(tagsWith(m, { "data-glyph": "hit" }).length).toBeGreaterThanOrEqual(1);
    expect(tagsWith(m, { "data-keyword": "Block" })).toHaveLength(1);
    expect(m).toContain('class="card-cost');
  });

  it("draws no cost mark for a null cost, and a corner for an uncommon or a rare", () => {
    const { store } = testStore();
    const plain = render(store, createElement(Card, { face: face({ cost: null }), w: 152, h: 212 }));
    expect(plain).not.toContain("card-cost");
    expect(tagsWith(plain, { "data-rarity-mark": "uncommon" })).toHaveLength(0);
    for (const r of ["uncommon", "rare"] as const) expect(tagsWith(render(store, createElement(Card, { face: face({ rarity: r }), w: 152, h: 212 })), { "data-rarity-mark": r }), r).toHaveLength(1);
  });

  // Regression (ask beast T7-trophy-keywords, 2026-12-11): a trophy's text printed plain where a card's marks the game's
  // keywords, so its terms had no meaning a hover away.
  it("marks the game's keywords in a thing offered, as on a card", () => {
    const { store } = testStore();
    const m = render(store, createElement(ThingOffer, { thing: { picture: "relic/x", name: "A Tin", text: "Gain 2 Block each fight." }, actionKey: null, width: 300, take: { title: "Take it", line: "" } }));
    expect(tagsWith(m, { "data-keyword": "Block" })).toHaveLength(1);
  });

  // Seen on the shop's page, 2026-12-24: "Give a thing 4 Chills. Frighten it" and under it, alone, "2.".
  it("joins a number a sentence stops on to the word before it, plain or marked as new", () => {
    const text = (t: string) => textParts(t, { Chill: "Cold." }).map((p) => (p.t === "glyph" ? p.name : p.text)).join("").replaceAll("\u00a0", "_");
    expect(text("Give a thing 4 Chills. Frighten it 2.")).toBe("Give a thing 4_Chills. Frighten it_2.");
    expect(text("Hit it 3, +2 for each. Draw 2 cards.")).toBe("Hit it_3, +2 for each. Draw 2 cards.");
    const m = render(testStore().store, createElement(Card, { face: face({ text: "Hit a thing 8.", was: { text: "Hit a thing 5.", cost: null } }), w: 152, h: 212 }));
    expect(m).toContain('thing\u00a0<span style="white-space:nowrap"><mark class="card-new">8</mark>.</span>');
  });
});

describe("a plate", () => {
  const o = observe({ ...newRun({ seed: 1, difficulty: "regular", variant: null }), block: 4 });
  it("says whose it is and the engine's fields its numbers show, its health in the owner's ink, statuses under it", () => {
    const { store } = testStore();
    const m = render(store, createElement(Plate, { plate: plates(o).hero, name: "You" }));
    expect(tagsWith(m, { "data-plate-of": "hero" })).toHaveLength(1);
    expect(tagsWith(m, { "data-value-of": "hero.hp" })).toHaveLength(1);
    expect(tagsWith(m, { "data-value-of": "hero.block" })).toHaveLength(1);
    expect(tagsWith(m, { "data-hp-bar": "hero" })).toHaveLength(1);
    expect(m).toContain("var(--hp-hero)");
    expect(tagsWith(m, { "data-status-of": "hero", "data-status": "guard" })).toHaveLength(1);
    expect(store.game.facts.truth(o)).toMatchObject({ "hero.hp": o.hp, "hero.block": 4 });
  });
});

describe("an intent", () => {
  // HG (ask T7-unread-chip): the stamp carried no chip glyph, so the facts read a hidden intent as an intent with no chip
  // and screen.glyphs failed every page with one; a game drew its own chip to pass.
  it("is one dashed stamp when it cannot be read, a chip with the unread glyph and no number, and nothing with no intent", () => {
    const { store } = testStore();
    const m = render(store, createElement(IntentRow, { figure: "foe", intent: { chips: [], unread: true }, u: 1 }));
    expect(tagsWith(m, { "data-intent-unread": "true", "data-chip-glyph": UNREAD_GLYPH })).toHaveLength(1);
    expect(m).not.toContain("data-chip-n");
    expect(m).toContain(">?<");
    expect(render(store, createElement(IntentRow, { figure: "foe", intent: null, u: 1 }))).toBe("");
  });
});

describe("the shell's own pages", () => {
  it("draw the title with the ways to begin and SETTINGS, Continue only with a save to load", () => {
    const { store } = testStore();
    const m = render(store);
    expect(m).toContain(tiny.words.title);
    for (const way of ["new-regular", "new-hard"]) expect(tagsWith(m, { "data-control": way }), way).toHaveLength(1);
    expect(tagsWith(m, { "data-control": "settings" })).toHaveLength(1);
    expect(tagsWith(m, { "data-control": "continue" })).toHaveLength(0);
  });
});

// Regression (ask T7-name-break, the third game's slice, 2026-12-11): the title's last step broke a word anywhere,
// "EVERYB / ODY / BACK IN" on a 72 px face; its last steps now keep each word whole and break one wider than the line
// only at a syllable, with a hyphen.
describe("a card title's last steps", () => {
  it("never break a word anywhere, and mark a long word's syllables with soft hyphens", async () => {
    const { nameBox, nameSteps, syllables, SOFT_HYPHEN } = await import("../src/ui/card/name.ts");
    for (const narrow of [true, false]) for (const step of nameSteps(narrow, true)) expect(nameBox(step).overflowWrap, `${step.px}`).toBe("normal");
    // A word stands whole a size under the one it would first be broken at.
    for (const narrow of [true, false])
      for (const words of [true, false]) {
        const steps = nameSteps(narrow, words);
        const breaks = steps.findIndex((s) => s.syllables === true);
        expect(steps[breaks - 1]!.px, `${narrow} ${words}`).toBeLessThan(steps[breaks]!.px);
        expect(steps.at(-1)).toMatchObject({ px: 9, syllables: true });
      }
    expect(syllables("EVERYBODY").split(SOFT_HYPHEN)).toEqual(["EVE", "RY", "BODY"]);
    expect(syllables("BARRIER").split(SOFT_HYPHEN)).toEqual(["BAR", "RIER"]);
    expect(syllables("EVERYBODY!").split(SOFT_HYPHEN)).toEqual(["EVE", "RY", "BODY!"]);
    expect(syllables("STRIKE")).toBe("STRIKE");
    for (const said of ["GROUND-SWELL", "DRIFT-WOOD", "LIGHT-KEE-PER", "MOON-STONE", "SEARCH-LIGHT", "BLACK-SMITH"]) expect(syllables(said.replaceAll("-", "")).split(SOFT_HYPHEN).join("-")).toBe(said);
  });
});
