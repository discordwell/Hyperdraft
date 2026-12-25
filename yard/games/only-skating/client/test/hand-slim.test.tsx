// A card of the hand where its place is too narrow for its words (hand-slim.tsx), at every size of TEXT.

import { createElement, useSyncExternalStore } from "react";
import { expect, it } from "vitest";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { CardProps } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { SlimFace } from "../hand-slim.tsx";
import { EDGES } from "../hand-face.tsx";
import client from "../index.tsx";
import { phoneCard } from "../phone/table.ts";
import type { Shape } from "../shape.tsx";

const face = { uid: 1, id: "ollie_180", title: "Ollie 180", text: "", kind: "spin", rarity: "common", art: null, glyph: null, marks: [[{ glyph: "spin" }, { text: "+4" }]], cost: 1, upgraded: false } as unknown as CardProps["face"];
const TEXTS = ["normal", "large", "largest"] as const;

// Regression (a hand of ten on a phone, 2026-12-25): at the largest TEXT her two-line names left so little picture that what
// a card brings to the multiplier lay on the wheel of its cost, and nobody could read what it costs.
it("keeps the wheel of its cost clear under what it brings, however large TEXT is", async () => {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer }), W = 52, H = phoneCard(b.box).h;
  const b = boxFor({ w: 844, h: 390 }, "phone");
  if (!b.ok) throw new Error("no box");
  let shown = false, told = () => {};
  const Page = () => (useSyncExternalStore((tell) => ((told = tell), () => {}), () => shown) ? createElement(SlimFace, { face, w: W, h: H, zone: "hand", inSight: 45 }) : null);
  const page = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page))));
  // Its words are laid out as a browser would: its name in two lines, its two signs one over the other.
  const make = document.createElement.bind(document), px = (el: HTMLElement): number => Number.parseFloat(String(el.style.fontSize)) || 0;
  document.createElement = ((name: string) =>
    Object.defineProperties(make(name), {
      scrollWidth: { get: () => 0 },
      offsetHeight: { get(this: HTMLElement) { return this.getAttribute("data-card-name") !== null ? 2 * 1.08 * px(this) : this.parentElement?.getAttribute("data-card-marks") != null ? 2 * (1.05 * px(this.parentElement) + 2) : 0; } },
    })) as typeof document.createElement;
  const left: number[] = [];
  for (const text of TEXTS) {
    await page.after(() => (store.setSettings({ text }), (shown = true), told()));
    const card = page.of("div").find((d) => d["data-slim"] !== undefined)!, at = (name: string): number => Number.parseFloat(String(card[`style ${name}`]));
    left.push(H - at("--own-strip") - at("--own") - EDGES * W);
  }
  console.log("LEFT", left);
  // The wheel, and the smallest that a phone writes a piece (brings.tsx).
  for (const [i, text] of TEXTS.entries()) expect(left[i], text).toBeGreaterThanOrEqual(Math.min(left[0]!, 22 + 11));
  expect(left.at(-1)).toBeGreaterThan(0);
});
