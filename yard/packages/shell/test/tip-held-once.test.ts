// "Right-click to keep this open." (ui/Tip.tsx `rememberHeld`) stands on a tooltip with marked words until the mouse has
// held one, and never again in that browser (as asked, 2026-12-23).
// A page's load is the modules' own state, so a reload here is the modules read again over the same storage.

import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Skin } from "../src/game.ts";
import type { KeyValueStore } from "../src/session/save.ts";

type RightClick = "own" | "outer" | "in" | "round";
/** An anchor; `right`: whose the right click on it is, its own, its card's, or that of what takes it round the anchor or in it. */
const el = (right?: RightClick): HTMLElement =>
  ({
    isConnected: true, parentElement: null, hasAttribute: () => false, matches: () => false,
    getAttribute: (name: string) => (name === "data-right-click" && (right === "own" || right === "outer") ? right : null),
    closest: (what: string) => (right === "in" && what.includes('[data-right-click="taken"]') ? {} : null),
    querySelectorAll: (what: string) => (right === "round" && what.includes('[data-right-click="taken"]') ? [{}] : []),
  }) as unknown as HTMLElement;

function browser(): KeyValueStore {
  const kept = new Map<string, string>();
  return { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => void kept.set(k, v), removeItem: (k) => void kept.delete(k) };
}
const refuses: KeyValueStore = {
  getItem: () => { throw new Error("refused"); },
  setItem: () => { throw new Error("refused"); },
  removeItem: () => { throw new Error("refused"); },
};

let leave = (): void => {};
/** The page loaded in a browser that keeps `storage`: what a hover's tooltip says there, and a right click or a finger on it. */
async function load(storage: KeyValueStore, tipsOf?: Skin["tips"]) {
  leave();
  vi.resetModules();
  const { TipLayer, rememberHeld, rightClickPutsBack, tips } = await import("../src/ui/Tip.tsx");
  const { setInputKind } = await import("../src/app/input.ts");
  const { render, tagsWith, testStore } = await import("./helpers.ts");
  const { tiny } = await import("./fixture/game.tsx");
  setInputKind("mouse");
  const skin = { ...tiny.skin.skins[0], ...(tipsOf === undefined ? {} : { tips: tipsOf }) };
  const { store } = testStore({ storage, game: { ...tiny, skin: { skins: [skin], pick: () => skin }, words: { ...tiny.words, terms: { game: "tiny", terms: [{ id: "block", name: "Block", kind: "term", short: "Hits take it before health.", page: [], rules: [], makes: [], reads: [] }] } } } });
  leave = rememberHeld(store);
  const words = { title: "Guard", line: "Gain 5 Block." };
  return {
    putsBack: rightClickPutsBack,
    says: (right?: RightClick): boolean => {
      tips.clear();
      tips.show(tips.id(), words, el(right), false);
      const drawn = render(store, createElement(TipLayer));
      expect(drawn).toContain("Guard");
      return tagsWith(drawn, { "data-tip-hold-mouse": "" }).length > 0;
    },
    holds: (by: "mouse" | "touch"): void => {
      const e = el();
      tips.hold({ id: tips.id(), words, el: e, from: e, page: null }, by);
      tips.clear();
    },
  };
}

describe("the line that says a right click keeps a tooltip open", () => {
  afterEach(() => leave());

  it("stands there before, is gone after the first right click, and is still gone after a reload", async () => {
    const kept = browser();
    const first = await load(kept);
    expect(first.says()).toBe(true);
    expect(first.says(), "said until it is done, not once").toBe(true);
    first.holds("mouse");
    expect(first.says()).toBe(false);
    expect((await load(kept)).says()).toBe(false);
    expect((await load(browser())).says(), "another browser").toBe(true);
  });

  // Regression (as asked, 2026-12-24): under the words on an offered card, whose right click opens the better card.
  it("is not said where a right click does something else than keep these words open", async () => {
    const page = await load(browser());
    expect(page.says("own")).toBe(true);
    for (const right of ["outer", "in", "round"] as const) expect(page.says(right), right).toBe(false);
    const down = page.putsBack();
    expect(page.says(), "while the right click puts back what is taken up").toBe(false);
    down();
    expect(page.says()).toBe(true);
  });

  it("never stands in a game that says so", async () => {
    expect((await load(browser(), { sayHold: false })).says()).toBe(false);
  });

  it("is not learnt by a finger's hold", async () => {
    const page = await load(browser());
    page.holds("touch");
    expect(page.says()).toBe(true);
  });

  it("goes for the page where the browser keeps nothing it is told", async () => {
    const page = await load(refuses);
    expect(page.says()).toBe(true);
    page.holds("mouse");
    expect(page.says()).toBe(false);
  });
});
