// The Rules control one press away wherever a game gives its terms (ui/RunBar.tsx `RulesControl`): on the run bar, and
// where a layer covers the bar (the introduction, a drawer) or the page has none (the ending). A game without terms
// draws none of them.
// Regression (shell-mend, 2026-12-20; the owner: "I should be able to ask it to explain how a particular mechanic
// works"): on 5 of bench-wiki's 28 frames (the introduction's three pages, the fight's deck drawer, the ending) no Rules
// control was one press away.

import type { ReactNode } from "react";
import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { GameTerms } from "../../wiki/src/registry.ts";
import type { DesignBox, Intro } from "../src/game.ts";
import { BoxContext } from "../src/app/box.ts";
import { IntroPanel } from "../src/app/Intro.tsx";
import { boxOf } from "../src/layout/screens.ts";
import { Drawer } from "../src/ui/Drawer.tsx";
import { EndingRules } from "../src/ui/RunBar.tsx";
import { Settings } from "../src/ui/Settings.tsx";
import { tiny } from "./fixture/game.tsx";
import { render, tagsWith, testStore } from "./helpers.ts";

const TERMS: GameTerms = { game: "tiny", terms: [{ id: "block", name: "Block", kind: "keyword", short: "Taken off a hit before health.", page: [], rules: [], makes: [], reads: [] }] };
const stores = () => ({ with: testStore({ game: { ...tiny, words: { ...tiny.words, terms: TERMS } } }).store, without: testStore().store });

const at = (w: number, h: number): DesignBox => {
  const r = boxOf({ w, h }, ["desk", "phone"]);
  if (!r.ok) throw new Error(`no box at ${w}x${h}`);
  return r.box;
};
const BOXES = [at(1440, 900), at(844, 390)];
const rules = (store: ReturnType<typeof stores>["with"], box: DesignBox, node: ReactNode) => tagsWith(render(store, createElement(BoxContext.Provider, { value: box }, node)), { "data-control": "rules" }).length;

const intro: Intro = { screens: [{ picture: "panel/road", lines: ["You are the courier."] }, { picture: "panel/gate", lines: ["The gate."] }], who: "the courier", doing: "carrying the letter" };
const oneLine: Intro = { lines: ["You are the courier."], who: "the courier", doing: "carrying the letter" };

describe("the Rules control", () => {
  it("stands among the introduction's controls, on every page of it", () => {
    const s = stores();
    for (const box of BOXES)
      for (const i of [intro, oneLine]) {
        for (const page of [0, 1]) expect(rules(s.with, box, createElement(IntroPanel, { intro: i, at: page, box, level: "off", onGo: () => {}, onSkip: () => {} })), `${box.form} ${page}`).toBe(1);
        expect(rules(s.without, box, createElement(IntroPanel, { intro: i, at: 0, box, level: "off", onGo: () => {}, onSkip: () => {} }))).toBe(0);
      }
  });

  it("stands by a drawer's close, and the settings keep their own one", () => {
    const s = stores();
    for (const box of BOXES) {
      expect(rules(s.with, box, createElement(Drawer, { title: "DECK", kind: "deck", children: "cards" }))).toBe(1);
      expect(rules(s.without, box, createElement(Drawer, { title: "DECK", kind: "deck", children: "cards" }))).toBe(0);
      expect(rules(s.with, box, createElement(Settings))).toBe(1);
    }
  });

  it("stands on the ending, which has no run bar", () => {
    const s = stores();
    for (const box of BOXES) {
      expect(rules(s.with, box, createElement(EndingRules))).toBe(1);
      expect(rules(s.without, box, createElement(EndingRules))).toBe(0);
    }
  });
});
