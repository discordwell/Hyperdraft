// A card offered as what it would become (game.ts `CardFace.was`) marks what is new on it, and any other card marks
// nothing.

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { CardFace } from "../src/game.ts";
import { Card } from "../src/ui/card/Card.tsx";
import { movedIn, newIn } from "../src/ui/card/diff.ts";
import { render, testStore } from "./helpers.ts";

const face: CardFace = { uid: 1, title: "Beam", text: "Deal 9 damage. Draw a card.", kind: "attack", rarity: "common", art: null, glyph: null, cost: 1, upgraded: true };
const drawn = (f: CardFace) => render(testStore().store, createElement(Card, { face: f, w: 152, h: 212 }));
const marked = (html: string) => [...html.matchAll(/<mark[^>]*>(.*?)<\/mark>/g)].map((m) => m[1]!.replace(/<[^>]*>/g, ""));

describe("a card against the card it was", () => {
  it("marks the words that are new and a cost that changed, and still says the whole of the card", () => {
    const html = drawn({ ...face, was: { text: "Deal 6 damage.", cost: 2 } });
    expect(marked(html)).toEqual(["9", "Draw a card."]);
    expect(html.replace(/<[^>]*>/g, "").replaceAll("\u00a0", " ")).toContain("Deal 9 damage. Draw a card.");
    expect(html).toContain("data-new");
  });

  it("marks in a run of glyphs only the number that changed, the run whole on one line", () => {
    const html = drawn({ ...face, text: "{glyph:hit}8\u00d71/2 {glyph:guard}4 {glyph:guard}+1", was: { text: "{glyph:hit}5\u00d71/2 {glyph:guard}4", cost: 1 } });
    expect(marked(html)).toEqual(["8", "+1"]);
    expect(html).toMatch(/<span style="white-space:nowrap"><[^>]*data-glyph-group[^]*?<mark class="card-new">8<\/mark>\u00d71\/2<\/span>/);
  });

  it("marks nothing where nothing changed, or on a card that was never another", () => {
    for (const f of [face, { ...face, was: { text: face.text, cost: 1 } }]) {
      expect(marked(drawn(f))).toEqual([]);
      expect(drawn(f)).not.toContain("data-new");
    }
  });
});

describe("a text read against what it was", () => {
  const said = (before: string, after: string) => newIn(before, after).map((run) => run.map((p) => (p.fresh ? `[${p.text}]` : p.text)).join("")).join(" ");

  it("marks a word that has another number by that number and its sign, and any other new word whole", () => {
    expect(said("Deal 6 damage twice.", "Deal 9 damage three times.")).toBe("Deal [9] damage [three times.]");
    expect(said("+3 to the line. Gain (4).", "+5 to the line. Gain (6).")).toBe("[+5] to the line. Gain ([6]).");
    expect(said("{glyph:a}1 {glyph:b}5\u00d71/2/4{glyph:c}", "{glyph:a}2 {glyph:b}8\u00d71/2/4{glyph:c}")).toBe("{glyph:a}[2] {glyph:b}[8]\u00d71/2/4{glyph:c}");
    expect(said("{glyph:a}1 {glyph:b}{glyph:c}+1\u00d7{glyph:d}", "{glyph:a}2 {glyph:b}{glyph:c}+2\u00d7{glyph:d} {glyph:a}+1 all")).toBe("{glyph:a}[2] {glyph:b}{glyph:c}[+2]\u00d7{glyph:d} [{glyph:a}+1 all]");
  });

  it("says the whole of the text, whatever changed", () => {
    for (const [before, after] of [["", "Draw 2."], ["Draw 2.", ""], ["{glyph:a}1", "{glyph:b}1"], ["a-1 b", "a-2 b"], ["x", "{glyph:a}\u22122/3+4 {"]] as const)
      expect(newIn(before, after).map((run) => run.map((p) => p.text).join("")).join(" ")).toBe(after);
  });
});

describe("a card whose numbers are others now than those it prints", () => {
  const said = (before: string, after: string) => movedIn(before, after).map((p) => (p.by === null ? p.text : `${p.by === "more" ? "+" : "-"}[${p.text}]`)).join("").replaceAll("\u00a0", " ");

  it("tells each number that is more from one that is less, and leaves the words round it alone", () => {
    expect(said("Deal 6 damage. Draw 2.", "Deal 9 damage. Draw 1.")).toBe("Deal +[9] damage. Draw -[1].");
    expect(said("Deal 6 damage.", "Deal 6 damage.")).toBe("Deal 6 damage.");
  });

  it("draws them in place on the card, which marks nothing as new", () => {
    const html = drawn({ ...face, was: { text: "Deal 6 damage. Draw a card.", cost: 1, now: true } });
    expect(html).toMatch(/<span class="card-now" data-by="more"[^>]*>9<\/span>/);
    expect([marked(html), html.includes("data-new")]).toEqual([[], false]);
    expect(html.replace(/<[^>]*>/g, "").replaceAll("\u00a0", " ")).toContain("Deal 9 damage. Draw a card.");
  });
});
