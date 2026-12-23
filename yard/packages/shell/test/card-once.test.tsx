// A face is measured once for each size it is drawn at (ui/card/Card.tsx `fits`, `measures`). Regression (measured
// 2026-12-23): every card played gave the rest of the hand another width, and each of them was tried at one size after
// another, twice over, the page laid out anew each time: it stood still for it, though it had measured the same before.

import { createElement, useSyncExternalStore } from "react";
import { expect, it } from "vitest";
import { StoreContext } from "../src/app/context.tsx";
import type { Store } from "../src/app/store.ts";
import type { CardFace, GameShape } from "../src/game.ts";
import { Card } from "../src/ui/card/Card.tsx";
import { testStore } from "./helpers.ts";
import { mounted } from "./mounted.ts";

const face: CardFace = { uid: 1, id: "beam", title: "Beam", text: "Deal 9 damage and then another 9 to whoever stands behind the one it struck.", kind: "attack", rarity: "common", art: null, glyph: "hit", cost: 1, upgraded: false };
const worded: CardFace = { ...face, id: "ray", title: "Ray", first: "Hit for 9", text: "and for another 9 whoever stands behind the one it struck." };

/** A page that lays its words out: a letter is half as wide as it is high. Every reading of how tall they stand is told. */
async function page() {
  const { store } = testStore();
  let shown: readonly { readonly face: CardFace; readonly w: number }[] = [], told = () => {}, reads = 0;
  const Page = () => {
    useSyncExternalStore((tell) => ((told = tell), () => {}), () => shown);
    return shown.map(({ face, w }) => createElement(Card, { key: face.uid, face, w, h: Math.round(w * 1.4) }));
  };
  const it = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page)));
  const make = document.createElement.bind(document);
  type Knot = HTMLElement & { all(): HTMLElement[] };
  const words = (el: Knot): string => [...el.childNodes].map((k) => (k.nodeType === 3 ? (k.nodeValue ?? "") : words(k as Knot))).join("");
  const wide = (el: Knot): number => Number.parseFloat(String(el.style.width)) || (el.parentNode === null ? 0 : wide(el.parentNode as Knot));
  const tall = (el: Knot, size: number): number => (reads++, Math.ceil((words(el).length * size * 0.5) / Math.max(1, wide(el) - 14)) * size * 1.2);
  const size = (el: Knot): number => Number.parseFloat(String(el.style.fontSize)) || 0;
  const rules = (el: Element | null): el is Knot => el?.getAttribute("data-words") === "rules";
  document.createElement = ((name: string) =>
    Object.defineProperties(make(name), {
      clientWidth: { get(this: Knot) { return rules(this) ? wide(this) - 14 : 0; } },
      scrollWidth: { get(this: Knot) { return this.clientWidth; } },
      clientHeight: { get(this: Knot) { return rules(this) ? 60 : 0; } },
      scrollHeight: { get(this: Knot) { return rules(this) ? tall(this, size(this)) : 0; } },
      offsetHeight: { get(this: Knot) { return rules(this.parentElement) ? tall(this, size(this.parentElement)) : 0; } },
    })) as typeof document.createElement;
  return {
    /** Shows these cards, and says how often the page was asked how tall their words stand, and how they are drawn. */
    async show(...all: typeof shown) {
      reads = 0;
      await it.after(() => ((shown = all), told()));
      return { reads, drawn: it.of("div").filter((d) => d["data-words"] === "rules").map((d) => [d["data-fit-text"], d["data-fit-art"], d["style --first"]].join()) };
    },
  };
}

it.each([["signs", face], ["words", worded]] as const)("a face of %s is measured once at each size, whoever holds it", async (_, one) => {
  const on = await page();
  const large = await on.show({ face: one, w: 152 }), small = await on.show({ face: one, w: 104 });
  expect(large.reads).toBeGreaterThan(0);
  expect(small.reads).toBeGreaterThan(0);
  expect(small.drawn).not.toEqual(large.drawn);
  expect(await on.show({ face: one, w: 152 })).toEqual({ reads: 0, drawn: large.drawn });
  expect(await on.show({ face: { ...one, uid: 2 }, w: 104 })).toEqual({ reads: 0, drawn: small.drawn });
  // Other words on it are another face.
  expect((await on.show({ face: { ...one, uid: 2, text: `${one.text} Twice.` }, w: 104 })).reads).toBeGreaterThan(0);
});
