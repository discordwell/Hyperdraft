// A card offered as what it would become (game.ts `CardFace.was`) marks what is new on it, and any other card marks
// nothing.

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { CardFace } from "../src/game.ts";
import { Card } from "../src/ui/card/Card.tsx";
import { changeIn, movedIn, newIn } from "../src/ui/card/diff.ts";
import { tiny } from "./fixture/game.tsx";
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

  // Regression (gfx:input explain, 2026-12-23): on the better face of a card in two parts a listener heard "too.Couple:".
  it("keeps the space between the two parts of a card's words, marked or not", () => {
    const text = "Play: Deal 9 damage. Lay: Deal 3 damage.";
    const sides = (t: string) => [...t.matchAll(/(Play|Lay)(: )(.*?\.(?: |$))/g)].map((m) => ({ name: m[1]!, mark: m[2]!, text: m[3]! }));
    const skin = { ...tiny.skin.skins[0]!, card: { sides } };
    const { store } = testStore({ game: { ...tiny, skin: { skins: [skin], pick: () => skin } } });
    for (const was of [undefined, { text: "Play: Deal 6 damage. Lay: Deal 2 damage.", cost: 1 }]) {
      const html = render(store, createElement(Card, { face: { ...face, text, ...(was === undefined ? {} : { was }) }, w: 152, h: 212 }));
      expect(html.replace(/<[^>]*>/g, "").replaceAll("\u00a0", " ")).toContain(text);
    }
  });

  // Regression (a card's upgrade page, 2026-12-24): the mark ended inside a term, and the term was drawn as plain words.
  it("marks a term that is new in part by its whole name, drawn as the term it is", () => {
    const tricks = { ...tiny, words: { ...tiny.words, keywords: { "Hand trick": "A trick with the board held." } } };
    const html = render(testStore({ game: tricks }).store, createElement(Card, { face: { ...face, text: "Two hand tricks. Gain 4.", was: { text: "One hand trick. Gain 4.", cost: 1 } }, w: 152, h: 212 }));
    expect(marked(html)).toEqual(["Two hand tricks."]);
    expect(html).toMatch(/<mark class="card-new">Two <[^>]*data-keyword[^>]*>hand tricks</);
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

  it("marks a stretch that is read as one whole, wherever it is new in part, and leaves one that is not new", () => {
    const names = (text: string) => [...text.matchAll(/hand tricks?|big air/g)].map((m) => ({ start: m.index, end: m.index + m[0].length }));
    const marks = (before: string, after: string) => newIn(before, after, names).map((run) => run.map((p) => (p.fresh ? `[${p.text}]` : p.text)).join("")).join(" ");
    expect(marks("One hand trick, big air.", "Two hand tricks, big air.")).toBe("[Two hand tricks,] big air.");
    expect(marks("A hand trick. Gain (4).", "A hand trick. Gain (6).")).toBe("A hand trick. Gain ([6]).");
    expect(marks("{glyph:a}1 hand trick", "{glyph:a}2 hand tricks")).toBe("{glyph:a}[2] [hand tricks]");
    expect(marks("Air 2.", "2 big air.")).toBe("[2 big air.]");
  });

  it("says the whole of the text, whatever changed", () => {
    for (const [before, after] of [["", "Draw 2."], ["Draw 2.", ""], ["{glyph:a}1", "{glyph:b}1"], ["a-1 b", "a-2 b"], ["x", "{glyph:a}\u22122/3+4 {"]] as const)
      expect(newIn(before, after).map((run) => run.map((p) => p.text).join("")).join(" ")).toBe(after);
  });
});

describe("a text and what an upgrade makes of it, written once", () => {
  const said = (before: string, after: string) => changeIn(before, after).map((run) => run.map((c) => ("text" in c ? c.text : `[${c.was}>${c.now}]`)).join("")).join(" ");

  it("writes a number, a word and a count of the same word in the place of the old one", () => {
    expect(said("Deal 5 damage and draw a card.", "Deal 7 damage and draw 2 cards.")).toBe("Deal [5>7] damage and draw [a>2] cards.");
    expect(said("It fires again.", "It fires twice more.")).toBe("It fires [again>twice more].");
    expect(said("Deal damage equal to half of your Block.", "Deal damage equal to your Block.")).toBe("Deal damage equal to [half of>] your Block.");
  });

  it("marks the words added after a comma and not the comma", () => {
    expect(said("The first card fires it again.", "The first card fires it again, and so does the second.")).toBe("The first card fires it again, [>and so does the second].");
  });

  it("writes a sentence whose words change in many places as it now is", () => {
    expect(said("Gain 2. The first other car lost each turn comes back next turn.", "Gain 3. Whenever another car is lost, it comes back next turn.")).toBe("Gain [2>3]. [>Whenever another car is lost, it] comes back next turn.");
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
