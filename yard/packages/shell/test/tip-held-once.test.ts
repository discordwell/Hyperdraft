// "Right-click to keep this open." (ui/Tip.tsx `rememberHeld`) stands on words with marked words in them until the mouse has held
// some, and never again in that browser (as asked, 2026-12-23).

import { createElement } from "react";
import { expect, it, vi } from "vitest";

const el = () => ({ isConnected: true, parentElement: null, hasAttribute: () => false, matches: () => false, getAttribute: () => null, closest: () => null, querySelectorAll: () => [] }) as unknown as HTMLElement;

/** The page loaded in a browser that keeps `kept`: a load is the modules read again over the same storage. */
async function load(kept: Map<string, string>) {
  vi.resetModules();
  const { TipLayer, rememberHeld, tips } = await import("../src/ui/Tip.tsx");
  const { setInputKind } = await import("../src/app/input.ts");
  const { render, tagsWith, testStore } = await import("./helpers.ts");
  const { tiny } = await import("./fixture/game.tsx");
  setInputKind("mouse");
  const storage = { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) };
  const { store } = testStore({ storage, game: { ...tiny, words: { ...tiny.words, terms: { game: "tiny", terms: [{ id: "block", name: "Block", kind: "term", short: "Hits take it before health.", page: [], rules: [], makes: [], reads: [] }] } } } });
  rememberHeld(store);
  const words = { title: "Guard", line: "Gain 5 Block." };
  return {
    says: () => (tips.clear(), tips.show(tips.id(), words, el(), false), tagsWith(render(store, createElement(TipLayer)), { "data-tip-hold-mouse": "" }).length > 0),
    hold: () => {
      const e = el();
      tips.hold({ id: tips.id(), words, el: e, from: e, page: null }, "mouse");
    },
  };
}

it("the line that says a right click keeps words open stands until that has been done, over a reload too", async () => {
  const kept = new Map<string, string>();
  const page = await load(kept);
  expect([page.says(), page.says()]).toEqual([true, true]);
  page.hold();
  expect(page.says()).toBe(false);
  expect((await load(kept)).says()).toBe(false);
  expect((await load(new Map())).says(), "another browser").toBe(true);
});
