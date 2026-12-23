// A face that says what it does in words (game.ts `CardFace.first`; 2026-12-23): the first thing the largest, its rest a
// sentence a line, and the height of the face shared between the words and the picture.

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { CardFace } from "../src/game.ts";
import type { Asks, Settable } from "../src/ui/card/Card.tsx";
import { Card, levelOf, shareFace, standsTall } from "../src/ui/card/Card.tsx";
import { wordsOf } from "../src/ui/card/faces.ts";
import { render, testStore } from "./helpers.ts";

const face: CardFace = { uid: 1, title: "Beam", first: "Hit 9", text: "every foe.\nDraw a card.", kind: "attack", rarity: "common", art: null, glyph: null, cost: 1, upgraded: false };
const drawn = (f: CardFace) => render(testStore().store, createElement(Card, { face: f, w: 152, h: 212 }));
const plain = (html: string) => html.replace(/<[^>]*>/g, "");

describe("a face of words", () => {
  it("says its first thing apart, its number apart from the verb, and each sentence after it", () => {
    const html = drawn(face);
    expect(plain(/<span class="card-first"[^>]*>.*?<\/span><\/span>/.exec(html)?.[0] ?? "")).toContain("Hit 9");
    expect(html).toMatch(/<span data-n="">9<\/span>/);
    expect(html.match(/data-card-line=""/g)).toHaveLength(2);
    expect(plain(html)).toContain("every foe.");
  });

  it("marks the number that is new against what it was, and no other word", () => {
    const html = drawn({ ...face, was: { first: "Hit 6", text: "every foe.\nDraw a card.", cost: 1 } });
    expect([...html.matchAll(/<mark[^>]*>(.*?)<\/mark>/g)].map((m) => plain(m[1]!))).toEqual(["9"]);
  });
});

// Regression (a hand of eleven at 1728 by 934, 2026-12-23): the last line of a card with much to say lost the lower parts of its
// letters, for a part of a px its words stood taller than was read, and for the line round a window with no picture.
describe("the last line of a face of words", () => {
  /** A face's words `tall` px high, drawn `k` times as large as they are laid out. */
  const set = (tall: number, k: number) => {
    const box = (w: number, h: number) => ({ getBoundingClientRect: () => ({ width: Math.fround(w * k), height: Math.fround(h * k) }), offsetWidth: w, offsetHeight: Math.round(h) });
    return { ...box(107, 95), firstElementChild: box(107, tall) } as unknown as HTMLElement;
  };

  it("has room for all of its words, down to a third of a px, at every size the face is drawn at", () => {
    for (const k of [0.8535, 1, 7 / 6, 1.211]) expect([95, 95.2, 95.45, 95.6].map((tall) => standsTall(set(tall, k))), `drawn ${k} times`).toEqual([95, 95, 96, 96]);
  });

  it("is drawn a little under its line too, where a letter's foot stands, and up to the frame", () => {
    const text = /<div class="card-text"[^>]*style="([^"]*)"/.exec(drawn(face))![1]!.replace(/ /g, "");
    expect(text).toContain("margin-bottom:-2px");
    expect(text).toContain("padding-bottom:2px");
  });

  it("gives up nothing to a window that holds no picture", () => {
    const window = (html: string) => /<div class="card-window"[^>]*style="([^"]*)"/.exec(html)![1]!.replace(/ /g, "");
    expect(window(render(testStore().store, createElement(Card, { face, w: 152, h: 212, windowMost: 0 })))).toMatch(/height:0.*border:0/);
    expect(window(drawn(face))).not.toContain("border:0");
  });
});

describe("what a card says, held", () => {
  it("is all of it as one text, and the game's own whole words where its face draws a part of them apart", () => {
    expect(wordsOf(face)).toBe("Hit 9 every foe.\nDraw a card.");
    expect(wordsOf({ text: "Gain 3 Block.", said: "+4. Gain 3 Block." })).toBe("+4. Gain 3 Block.");
  });
});

/** Words of so many sentences, each so many lines of a face, by the size they are set at; the first thing a line and a half. */
const words = (lines: readonly number[], opens = true): Settable => ({
  lines: lines.length,
  opens,
  at: (px, n) => ({ px, first: px * 1.2, broken: false, tall: 1.1 * px * ((opens ? 1.5 : 0) + lines.slice(0, n).reduce((a, b) => a + b, 0)) }),
});
const alone = () => 0;

describe("the height of a face of words", () => {
  // A hand's card at 1728 by 934: 159 by 204, 158 px of them under its name.
  const share = (w: Settable, short?: "first" | "sentences", room = 158, h = 204) => shareFace(w, h, room, 90, 15.5, short, alone);

  it("is the picture's as far as the words leave it, and the words' as large as they stand in what is left", () => {
    const few = share(words([1])), many = share(words([1, 2, 1]));
    expect(few.high).toBe(90);
    expect(few.px).toBeGreaterThan(20);
    expect(many.high).toBeLessThan(few.high);
    expect(many.high).toBeGreaterThanOrEqual(36);
    expect([many.px, many.lines]).toEqual([15.5, 3]);
  });

  it("has no picture lower than 36 px, and the words have its room", () => {
    const long = share(words([2, 3, 2]));
    expect([long.high, long.lines]).toEqual([0, 3]);
    expect(long.px).toBeGreaterThanOrEqual(15.5);
  });

  it("keeps the picture of a small face, by saying the first thing alone or the sentences that stand whole", () => {
    const w = words([2, 3, 2]);
    for (const [short, lines] of [["first", 0], ["sentences", 2]] as const) {
      const at = share(w, short);
      expect([at.lines, at.high >= 36, at.px >= 15.5], short).toEqual([lines, true, true]);
    }
    expect(share(words([1]), "first").lines).toBe(1);
  });

  it("with no first thing and no room for its words, a small face has its picture alone, or in a list its first sentence", () => {
    const w = words([3, 4], false);
    expect(share(w, "first")).toMatchObject({ lines: 0, high: 154 });
    expect(share(w, "sentences")).toMatchObject({ lines: 1 });
  });
});

describe("the cards of one row", () => {
  it("say what they do on one level, set by the longest of them and no lower than the pictures reach", () => {
    const asks = (need: number): Asks => ({ need, room: 154, most: 90 });
    expect(levelOf([asks(30), asks(40)])).toBe(64);
    expect(levelOf([asks(30), asks(100)])).toBe(100);
    const short = (level: number) => shareFace(words([1]), 204, 158, 90, 15.5, undefined, () => level);
    expect([short(64).high, short(100).high]).toEqual([90, 54]);
  });

  it("a card too long to keep a picture sets no level", () => {
    const told: (Asks | null)[] = [];
    shareFace(words([3, 3, 3]), 204, 158, 90, 15.5, undefined, (own) => (told.push(own), 0));
    expect(told).toEqual([null]);
  });
});
