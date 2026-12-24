// The story marks no term (ui/Words.tsx, ui/Caption.tsx, app/Intro.tsx): a mark says "this is a rule of the game", and
// a line somebody says uses a word as anybody would.
// Regression (2026-12-22): of twenty lines said over one game's fights that marked a term, fifteen meant no term by it
// ("a brand-new fire door", "in his cell for eleven years"), and so did nearly every one its scenes marked.

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { GameTerms } from "../../wiki/src/registry.ts";
import { BoxContext } from "../src/app/box.ts";
import { IntroPanel } from "../src/app/Intro.tsx";
import type { DesignBox, Intro } from "../src/game.ts";
import { boxOf } from "../src/layout/screens.ts";
import { Captions } from "../src/ui/Caption.tsx";
import { Words } from "../src/ui/Words.tsx";
import { tiny } from "./fixture/game.tsx";
import { render, testStore } from "./helpers.ts";

const TERMS: GameTerms = { game: "tiny", terms: [{ id: "door", name: "door", kind: "term", forms: ["door", "doors"], short: "The cage's.", page: [], rules: [], makes: [], reads: [] }] };
const store = () => testStore({ game: { ...tiny, words: { ...tiny.words, terms: TERMS } } }).store;
const SAID = "Somebody left the fire door open.";
const at = (w: number, h: number): DesignBox => {
  const r = boxOf({ w, h }, ["desk", "phone"]);
  if (!r.ok) throw new Error(`no box at ${w}x${h}`);
  return r.box;
};

describe("a line of the story", () => {
  it("marks no term where it is said over a stage or told in a scene, though a rule's sentence marks the same word", () => {
    expect(render(store(), createElement(Words, { text: "Shut the door." }))).toContain('data-term="door"');
    for (const words of ["line", "story"] as const) {
      const drawn = render(store(), createElement(Captions, { lines: [{ by: "Night Guard", text: SAID }], words }));
      expect(drawn).toContain(SAID);
      expect(drawn).not.toContain("data-term");
      // Regression (2026-12-24): on the smallest phone "It's your book, O-5." ended on a row that said "5." alone.
      expect(drawn).toMatch(/<p data-caption=[^>]*text-wrap:pretty/);
    }
  });

  it("marks none in an introduction, in pictures or in lines alone, on the desk and on a phone", () => {
    const who = { who: "the courier", doing: "carrying the letter" };
    const intros: readonly Intro[] = [{ screens: [{ picture: "panel/road", lines: [SAID] }], ...who }, { lines: [SAID], ...who }];
    for (const box of [at(1440, 900), at(844, 390)])
      for (const intro of intros) {
        const drawn = render(store(), createElement(BoxContext.Provider, { value: box }, createElement(IntroPanel, { intro, at: 0, box, level: "off", onGo: () => {}, onSkip: () => {} })));
        expect(drawn).toContain(SAID);
        expect(drawn).not.toContain("data-term");
      }
  });
});
