// The Rules control one press away wherever a game gives its terms (ui/RunBar.tsx `RulesControl`): on the run bar, and
// where a layer covers the bar (the introduction, a drawer) or the page has none (the new-run page, the ending). A game
// without terms draws none of them.
// Regression (shell-mend, 2026-12-20; the owner: "I should be able to ask it to explain how a particular mechanic
// works"): on 6 of bench-wiki's 28 frames (the new-run page, the introduction's three pages, the fight's deck drawer,
// the ending) no Rules control was one press away.

import type { ReactNode } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import type { GameTerms } from "../../wiki/src/registry.ts";
import type { DesignBox, GameClient, GameShape, Intro, StageProps } from "../src/game.ts";
import { App } from "../src/app/App.tsx";
import { BoxContext } from "../src/app/box.ts";
import { PartsContext, StoreContext } from "../src/app/context.tsx";
import { titleOf } from "../src/app/early-draw.tsx";
import type { Store } from "../src/app/store.ts";
import { IntroPanel } from "../src/app/Intro.tsx";
import { boxOf } from "../src/layout/screens.ts";
import { Drawer } from "../src/ui/Drawer.tsx";
import { PageRules } from "../src/ui/RunBar.tsx";
import { Settings } from "../src/ui/Settings.tsx";
import { tiny } from "./fixture/game.tsx";
import { paged, render, tagsWith, testStore } from "./helpers.ts";

const TERMS: GameTerms = { game: "tiny", terms: [{ id: "block", name: "Block", kind: "keyword", short: "Taken off a hit before health.", page: [], rules: [], makes: [], reads: [] }] };
const stores = (game = tiny) => ({ with: testStore({ game: { ...game, words: { ...game.words, terms: TERMS } } }).store, without: testStore({ game }).store });

const at = (w: number, h: number): DesignBox => {
  const r = boxOf({ w, h }, ["desk", "phone"]);
  if (!r.ok) throw new Error(`no box at ${w}x${h}`);
  return r.box;
};
const BOXES = [at(1440, 900), at(844, 390)];
const rules = (store: ReturnType<typeof stores>["with"], box: DesignBox, node: ReactNode) => tagsWith(render(store, createElement(BoxContext.Provider, { value: box }, node)), { "data-control": "rules" }).length;

const was = (globalThis as { window?: unknown }).window;
/** The whole app as the page draws it at one window's size. */
const page = (store: ReturnType<typeof stores>["with"], w: number, h: number) => {
  (globalThis as { window?: unknown }).window = { innerWidth: w, innerHeight: h, devicePixelRatio: 1, matchMedia: () => ({ matches: false }) };
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(PartsContext.Provider, { value: { Stage: (_: StageProps) => null } }, createElement(App))));
};
const SIZES = [
  [1440, 900],
  [844, 390],
] as const;
afterEach(() => {
  (globalThis as { window?: unknown }).window = was;
});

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
      expect(rules(s.with, box, createElement(PageRules))).toBe(1);
      expect(rules(s.without, box, createElement(PageRules))).toBe(0);
    }
  });

  it("stands on the new-run page of a game that has one, which has no run bar", () => {
    for (const [w, h] of SIZES) {
      const s = stores(paged());
      s.with.send({ kind: "newRunPage" });
      s.without.send({ kind: "newRunPage" });
      const withTerms = page(s.with, w, h);
      expect(withTerms, `${w}x${h}`).toContain('data-region="new-run"');
      expect(tagsWith(withTerms, { "data-control": "rules" }), `${w}x${h}`).toHaveLength(1);
      expect(tagsWith(page(s.without, w, h), { "data-control": "rules" })).toHaveLength(0);
    }
  });

  // Regression (2026-12-22): a title a game draws itself had no way to its wiki at all, though the owner plans a run
  // from it before he plays; it opened from the new-run page on. The shell's one stands on every title.
  it("stands on a title that a game draws itself, which gives none of its own", () => {
    const Title = () => createElement("div", { "data-region": "own-title" }, "PLAY");
    for (const [w, h] of SIZES) {
      const store = testStore({ game: { ...tiny, words: { ...tiny.words, terms: TERMS }, views: { ...tiny.views, title: Title } } }).store;
      const drawn = page(store, w, h);
      expect(drawn, `${w}x${h}`).toContain('data-region="own-title"');
      expect(tagsWith(drawn, { "data-control": "rules" }), `${w}x${h}`).toHaveLength(1);
    }
  });
});

describe("the way to the page a run is planned from", () => {
  it("stands on the title and the new-run page of a game that has the page, with or without terms of its own", () => {
    for (const [w, h] of SIZES)
      for (const words of [{ ...tiny.words, terms: TERMS }, tiny.words]) {
        const planned = testStore({ planned: true, game: paged({ ...tiny, words }) }).store;
        const none = testStore({ game: paged({ ...tiny, words }) }).store;
        for (const turn of [false, true]) {
          if (turn) for (const s of [planned, none]) s.send({ kind: "newRunPage" });
          expect(tagsWith(page(planned, w, h), { "data-control": "plan" }), `${w}x${h}`).toHaveLength(1);
          expect(tagsWith(page(none, w, h), { "data-control": "plan" }), `${w}x${h}`).toHaveLength(0);
        }
      }
  });

  // The title before the script (app/early.ts) is drawn by itself, in Node: what the app stands over its title is on it too.
  it("stands on the title before the script as on the script's, and so does every other control", () => {
    const controls = (html: string) => [...html.matchAll(/data-control="([^"]*)"/g)].map((m) => m[1]);
    const game = { ...tiny, words: { ...tiny.words, terms: TERMS } };
    for (const [w, h] of SIZES)
      for (const planned of [false, true]) {
        const early = controls(titleOf(game as unknown as GameClient<GameShape>, { save: false, runs: 0, streak: false, device: null }, planned)(at(w, h)));
        expect(early.includes("plan"), `${w}x${h}`).toBe(planned);
        expect(early, `${w}x${h}`).toEqual(controls(page(testStore({ planned, game }).store, w, h)));
      }
  });

  it("does not stand on the ending, where a run is over", () => {
    const planned = testStore({ planned: true }).store;
    for (const box of BOXES) expect(tagsWith(render(planned, createElement(BoxContext.Provider, { value: box }, createElement(PageRules))), { "data-control": "plan" })).toHaveLength(0);
  });
});
