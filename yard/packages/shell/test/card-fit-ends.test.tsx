// The fit of a card's face ends, whatever its steps do to one another (ui/card/Card.tsx `fitFace`, `ends`). Regression
// (Pelagic, 2026-12-28): Trickster Octopus on a phone, 98 by 206, had room for its picture beside its cost only while the
// picture was not there. Each fit asked for the other, React gave up (error 185), and the page was thrown out to its title.

import { createElement, useSyncExternalStore } from "react";
import { expect, it } from "vitest";
import { BoxContext } from "../src/app/box.ts";
import { StoreContext } from "../src/app/context.tsx";
import type { Store } from "../src/app/store.ts";
import type { CardFace, GameShape } from "../src/game.ts";
import { Card } from "../src/ui/card/Card.tsx";
import { testStore } from "./helpers.ts";
import { mounted } from "./mounted.ts";

const face = { uid: 1, id: "trickster", title: "Trickster Octopus", text: "When it joins, it is a copy of another follower.", kind: "follower", rarity: "common", art: "trickster", glyph: null, cost: 3, upgraded: false } as unknown as CardFace;
const PHONE = { form: "phone", w: 844, h: 390 };

type Knot = HTMLElement & { all(): HTMLElement[] };
/** A phone's page with cards on it, each with so much room for its words and its picture, over them or beside its cost. A name fits on a row of its own alone. */
async function page() {
  let cards: readonly number[] = [], told = () => {}, high = 0;
  const Page = () => {
    useSyncExternalStore((tell) => ((told = tell), () => {}), () => cards);
    return cards.map((n) => createElement(Card, { key: n, face: { ...face, uid: n, text: `${face.text} ${n}` }, w: 98, h: 206 }));
  };
  const { store } = testStore();
  const it = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: PHONE as never }, createElement(Page))));
  const make = document.createElement.bind(document);
  const px = (x: unknown): number => Number.parseFloat(String(x)) || 0;
  const rules = (el: Element): boolean => el.getAttribute("data-words") === "rules", name = (el: Element): boolean => el.getAttribute("data-card-name") !== null;
  const words = (el: HTMLElement): number => px(el.style.fontSize) * 3.6;
  const room = (el: HTMLElement): number => high - (el.parentElement as unknown as Knot).all().filter((x) => x.getAttribute("class") === "card-window").reduce((sum, x) => sum + px(x.style.height), 0);
  document.createElement = ((tag: string) =>
    Object.defineProperties(make(tag), {
      clientWidth: { get(this: HTMLElement) { return rules(this) || name(this) ? 84 : 0; } },
      scrollWidth: { get(this: HTMLElement) { return name(this) && this.parentElement!.style.flex !== "1 1 100%" ? 120 : this.clientWidth; } },
      clientHeight: { get(this: HTMLElement) { return rules(this) ? room(this) : 0; } },
      scrollHeight: { get(this: HTMLElement) { return rules(this) ? words(this) : 0; } },
      offsetHeight: { get(this: HTMLElement) { return this.parentElement !== null && rules(this.parentElement) ? words(this.parentElement) : 0; } },
    })) as typeof document.createElement;
  return {
    /** Shows one more card with this much room, and says how many stand on the page. */
    async show(room: number): Promise<number> {
      high = room;
      await it.after(() => ((cards = [room]), told()));
      return it.of("div").filter((d) => d["data-words"] === "rules").length;
    },
  };
}

it("a face with room for its picture only while that is not there is drawn once and for all", async () => {
  const on = await page();
  for (let room = 40; room <= 120; room += 4) expect(await on.show(room), `${room} px`).toBe(1);
});
