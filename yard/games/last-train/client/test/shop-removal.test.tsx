// The Cash Cow's card removal (LN539, the owner, 2026-12-19): on both forms the removal shows as one control with its
// price; Daisy's deck opens only on a press of it (a click or a tap); BACK leaves it without removing a card or paying;
// Escape shuts it as BACK does. The engine is untouched: the deck opens and shuts in the page's own state, and no
// engine step is taken until a card is pressed. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/shop-removal.test.tsx

import type { ReactElement, ReactNode } from "react";
import { afterEach, describe, expect, it } from "vitest";
import type { Size } from "../../../../packages/shell/src/game.ts";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import type { Form } from "../../../../packages/shell/src/layout/screens.ts";
import { REMOVE_BACK, RemoveCard, Shop } from "../pages.tsx";
import { PhoneShop } from "../phone/views.tsx";
import { cancel } from "../slice.tsx";
import type { Model } from "../shape.tsx";
import { CONTROL, ZONE, pageObs } from "../shape.tsx";
import { PHONES, attr, drawnAt, redraw, tagsWith } from "./page-at.tsx";

afterEach(() => setInputKind("mouse", undefined));

/** The boxes each clause is held on: the desk's corners and the phones. */
const BOXES: readonly (readonly [Form, Size])[] = [
  ["desk", { w: 1440, h: 900 }],
  ["desk", { w: 1024, h: 768 }],
  ...PHONES.map((s) => ["phone", s] as const),
];

/** The removal's actions the engine offers on the shop's page. */
const removeKeys = (m: Model): readonly string[] => m.legal.flatMap((l) => (l.action.t === "inner" && l.action.action.t === "removeCard" ? [l.key] : []));

/** Every element of a tree a view returned (its function components not called), depth first. */
function elementsOf(node: ReactNode): ReactElement[] {
  if (node === null || node === undefined || typeof node !== "object") return [];
  if (Array.isArray(node)) return node.flatMap(elementsOf);
  const el = node as ReactElement<{ readonly children?: ReactNode }>;
  return [el, ...elementsOf(el.props.children)];
}

describe("the shop's card removal (LN539)", () => {
  it("shows as one control with its price, the deck shut, no card's removal drawn", () => {
    for (const [form, size] of BOXES) {
      const { markup, model } = drawnAt("shop", size, form);
      const keys = removeKeys(model);
      expect(keys.length, `${form} ${size.w}x${size.h}`).toBeGreaterThan(0);
      const control = tagsWith(markup, { "data-control": CONTROL.removeCard });
      expect(control.length, `${form} ${size.w}x${size.h}`).toBe(1);
      const price = (pageObs(model)!.inner.screen as { readonly removalPrice: number }).removalPrice;
      expect(attr(control[0]!, "data-tip")).toBe(`Remove a card: ${price}`);
      // The price on it says what the removal costs, of every card's removal.
      const priced = tagsWith(markup, { "data-says": "costs" }).filter((t) => attr(t, "data-says-of") === "gold" && attr(t, "data-says-n") === String(price));
      expect(priced.length, `${form} ${size.w}x${size.h}`).toBeGreaterThan(0);
      expect(tagsWith(markup, { "data-zone": ZONE.remove })).toEqual([]);
      for (const k of keys) expect(markup).not.toContain(`data-action-key="${k}"`);
    }
  });

  it("opens the deck only on a press of its control, each card of it the control that removes it", () => {
    // The control's press, and nothing else on the page, sends the deck open.
    const sent: unknown[] = [];
    const el = RemoveCard({ price: 50, on: [], onOpen: () => sent.push("open") }) as ReactElement<{ readonly onClick: () => void }>;
    el.props.onClick();
    expect(sent).toEqual(["open"]);
    for (const [form, size] of BOXES) {
      const before = drawnAt("shop", size, form);
      const view = form === "desk" ? Shop : PhoneShop;
      const page = view({ model: before.model, box: before.box, send: (m) => sent.push(m) }) as ReactElement;
      const opens = elementsOf(page).filter((e) => e.type === RemoveCard);
      expect(opens.length, `${form} ${size.w}x${size.h}`).toBe(1);
      const { markup, model } = drawnAt("shop", size, form, "mouse", (s) => s.send({ kind: "local", msg: { t: "removing", open: true } }));
      expect(tagsWith(markup, { "data-zone": ZONE.remove }).length, `${form} ${size.w}x${size.h}`).toBe(1);
      for (const k of removeKeys(model)) expect(markup).toContain(`data-action-key="${k}"`);
      expect(tagsWith(markup, { "data-control": CONTROL.removeCard })).toEqual([]);
    }
    expect(sent.filter((x) => typeof x === "object")).toEqual([]);
  });

  it("leaves the deck by BACK, or Escape, without removing a card or paying", () => {
    for (const [form, size] of BOXES) {
      const { markup, model, store } = drawnAt("shop-remove", size, form);
      const back = tagsWith(markup, { "data-control": CONTROL.removeBack });
      expect(back.length, `${form} ${size.w}x${size.h}`).toBe(1);
      expect(attr(back[0]!, "data-tip-line")).toBe(REMOVE_BACK.line);
      const o = pageObs(model)!.inner;
      store.send({ kind: "local", msg: { t: "removing", open: false } });
      const after = redraw(store, size, form);
      const a = pageObs(after.model)!.inner;
      expect(a.run.gold).toBe(o.run.gold);
      expect(a.run.deck.map((c) => c.uid)).toEqual(o.run.deck.map((c) => c.uid));
      expect(after.model.legal.map((l) => l.key)).toEqual(model.legal.map((l) => l.key));
      expect(tagsWith(after.markup, { "data-zone": ZONE.remove })).toEqual([]);
      expect(tagsWith(after.markup, { "data-control": CONTROL.removeCard }).length).toBe(1);
    }
    const local = { aim: null, rest: null, seamAt: 0, taken: [], removing: true as const };
    expect(cancel(local)).toEqual({ aim: null, rest: null, seamAt: 0, taken: [] });
    expect(cancel({ aim: null, rest: null, seamAt: 0, taken: [] })).toBeNull();
  });
});
