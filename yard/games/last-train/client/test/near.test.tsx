// The pages whose things lie on a flatcar close by (near.ts): the shop, her deck laid out there, the engine shed. What a
// mouse, the keys and a finger meet on them. Where the keys go once a page has changed under them is a browser's to show.
// From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/near.test.tsx

import { afterEach, describe, expect, it } from "vitest";
import type { Size } from "../../../../packages/shell/src/game.ts";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import type { Form } from "../../../../packages/shell/src/layout/screens.ts";
import { TAKE_OUT } from "../../../../packages/shell/src/ui/TakeOut.tsx";
import { KEYS_AT, meantBefore } from "../keys.ts";
import { benchLay, leverAt, middleIn, overCards, PLATE, plateNeeds, shopLay } from "../near.ts";
import { WHY_AT } from "../../../../packages/shell/src/ui/refused.ts";
import { ATTR } from "../../../../packages/shell/src/page.ts";
import { TAP_WHOLE } from "../../../../packages/shell/src/ui/Tip.tsx";
import { wordSizes } from "../ticket.tsx";
import { sellsOf } from "../outs.tsx";
import { SELL_OPEN } from "../shop.tsx";
import type { Shape } from "../shape.tsx";
import { nightLine } from "../skin.tsx";
import { FITTINGS, attr, boxAt, drawnAt, frameOf, redraw, tagsWith } from "./page-at.tsx";

afterEach(() => setInputKind("mouse", undefined));

const BOXES: readonly (readonly [Form, Size])[] = [
  ["desk", { w: 1728, h: 934 }],
  ["desk", { w: 1280, h: 720 }],
  ["phone", { w: 844, h: 390 }],
];
const opens = (open: true | "sell") => (store: Store<Shape>) => store.send({ kind: "local", msg: { t: "removing", open } });
const press = (store: Store<Shape>, key: string): void => {
  expect(store.press(key)).toBeNull();
  store.settleNow();
};

describe("a press or a drag", () => {
  // Regression (the look at the stops, 2026-12-23): a double click on REMOVE A CARD painted the page in the browser's blue.
  it("selects nothing on a page of the game, and still does in the wiki and in a field", () => {
    const rules = [...nightLine.sheet!.matchAll(/([^{}]*)\{([^{}]*user-select[^{}]*)\}/g)].map((m) => [m[1]!.replace(/\/\*[\s\S]*\*\//, "").trim(), / user-select: (\w+)/.exec(m[2]!)![1]]);
    expect(rules).toEqual([['[data-region="app"]', "none"], ['[data-region="app"] :is(input, textarea, [contenteditable="true"], [data-region="wiki"])', "text"]]);
  });
});

describe("the keys", () => {
  // Regression (the look at the stops, 2026-12-23): the shop's own cards could be walked with Tab, those of her deck and the shed's could not.
  it("walk her deck laid out as they walk the shop", () => {
    for (const [form, size] of BOXES)
      for (const [id, then] of [["shed", undefined], ["shop", opens(true)], ["shop", opens("sell")]] as const) {
        const wares = tagsWith(drawnAt(id, size, form, "keys", then).markup, { "data-ware": null, "data-copies": null });
        expect(wares.length, `${id} ${size.w}`).toBeGreaterThan(0);
        for (const t of wares) expect(attr(t, "tabindex"), t).toBe("0");
      }
  });

  it("keep their place on what is bought, and on what a control becomes", () => {
    const { store, markup } = drawnAt("shop", { w: 1728, h: 934 }, "desk", "keys");
    const place = (m: string, at: string): string => tagsWith(m, { [KEYS_AT]: at }).join();
    const buy = tagsWith(markup, { "data-ware": "", [KEYS_AT]: null })[0]!;
    const at = attr(buy, KEYS_AT)!;
    press(store, attr(buy, "data-action-key")!);
    expect(place(redraw(store, { w: 1728, h: 934 }, "desk").markup, at)).toContain('aria-label="Sold');
    for (const control of [TAKE_OUT.open, SELL_OPEN]) expect(place(markup, control)).toContain(`data-control="${control}"`);
    press(store, store.getSnapshot().legal.find((l) => l.key.includes("removeCard"))!.key);
    expect(place(redraw(store, { w: 1728, h: 934 }, "desk").markup, TAKE_OUT.open)).toContain('aria-disabled="true"');
  });

  it("do not press what they have just been brought to, by the second of a quick pair or a key held down", () => {
    expect(meantBefore({ key: "Enter", repeat: false }, 120)).toBe(true);
    expect(meantBefore({ key: "Enter", repeat: true }, 900)).toBe(true);
    expect(meantBefore({ key: "Enter", repeat: false }, 400)).toBe(false);
    expect(meantBefore({ key: "Tab", repeat: false }, 120)).toBe(false);
  });
});

describe("the button under a card picked", () => {
  // Regression (the look at the stops, 2026-12-23): SELL CALVING SEASON, of the first and best paid card, ran 57 px off the page's left.
  it("stands whole on the page under any card, whatever its words", () => {
    const left = (x: number, w: number, wide: number): number => {
      const [, least, most] = /^clamp\((-?[\d.]+)px, -50%, calc\((-?[\d.]+)px - 100%\)\) 0$/.exec(middleIn(x, w))!;
      return x + Math.max(Number(least), Math.min(-wide / 2, Number(most) - wide));
    };
    for (const w of [1024, 1728]) for (const wide of [140, 420]) for (const x of [100, w / 2, w - 100]) {
      const at = left(x, w, wide);
      expect(at).toBeGreaterThanOrEqual(8);
      expect(at + wide).toBeLessThanOrEqual(w - 8);
      if (x === w / 2) expect(at + wide / 2).toBe(x);
    }
  });

  it("says no name to sell by: the card is over it", async () => {
    const { model } = drawnAt("shop", { w: 1728, h: 934 }, "desk");
    const { givenLaid } = await import("../stop.tsx");
    const things = givenLaid(model.obs!, sellsOf(model));
    expect(things.length).toBeGreaterThan(0);
    for (const t of things) expect(t.take!.word).toBe("Sell it");
  });
});

describe("a fitting's plate in the shop", () => {
  // Regression (the look at the stops, 2026-12-23): every plate ended over the way out, so the longest had its words at 12.6 px
  // of the 16 a desk's page has, and half of most plates was empty.
  it("has its words as large as the page's, whatever the fitting, is as tall as they need, and leaves the lever alone", () => {
    let small = 0;
    let all = 0;
    for (const size of [{ w: 1728, h: 934 }, { w: 1920, h: 1080 }]) {
      const box = boxAt(size, "desk");
      for (let i = 0; i < FITTINGS.length; i++) {
        const three = [0, 7, 19].map((n) => FITTINGS[(i + n) % FITTINGS.length]!);
        const l = shopLay(box, 5, three);
        l.fittings.forEach((f, n) => {
          all++;
          if (f.px.words * box.scale < 15.9) small++;
          expect(f.r.h, `${three[n]!.name} at ${size.w}`).toBeGreaterThanOrEqual(plateNeeds(three[n]!, f.r.w, f.px.words, PLATE.desk, f.words, f.px.name) - 0.5);
          expect(f.r.y + f.r.h).toBeLessThanOrEqual(l.remove.y);
          expect(f.r.x + f.r.w, `${three[n]!.name} beside the lever`).toBeLessThanOrEqual(leverAt(box).r.x);
        });
      }
    }
    expect(small / all).toBeLessThan(0.01);
  });
});

describe("a finger", () => {
  // Regression (the look at the stops, 2026-12-23): a tap on what costs too much opened a page of words over three cards, and LEAVE then took two taps.
  it("is told what she lacks at the price of what it taps, and by no page of words", () => {
    const { markup } = drawnAt("shop", { w: 844, h: 390 }, "phone", "touch", (store) => {
      const poor = structuredClone(frameOf("shop").save!) as { inner: { run: { gold: number } } };
      poor.inner.run.gold = 7;
      store.loadFixture(poor as never);
      store.settleNow();
    });
    const dear = tagsWith(markup, { [ATTR.whyNot]: null });
    expect(dear.length).toBeGreaterThanOrEqual(8);
    for (const t of dear) expect(attr(t, TAP_WHOLE), t).toBe("");
    // Every price is where the words stand.
    expect(tagsWith(markup, { [WHY_AT]: "" }).length).toBeGreaterThanOrEqual(8);
  });

  // Regression (the look at the stops, 2026-12-23): a window 667 wide draws the page smaller, and 11 px and 44 px with it.
  it("has words of 11 px and presses of 44 on the smallest phone too, as the window draws them", () => {
    const box = boxAt({ w: 667, h: 375 });
    expect(box.scale).toBeLessThan(1);
    const l = shopLay(box, 5, []);
    for (const r of [l.remove, l.sell]) expect(r.h * box.scale).toBeGreaterThanOrEqual(43.9);
    for (const [w, h] of [[118, 190], [140, 218], [160, 200]] as const) for (const px of wordSizes(w, h, true, box.scale).read) expect(px * box.scale).toBeGreaterThanOrEqual(10.95);
  });
});

describe("her engine behind her deck laid out", () => {
  // Regression (the look at the stops, 2026-12-23): its funnel and roof alone stood on the cards, and on a phone the title lay across it and Daisy.
  it("is seen whole over the cards and past their title, or stands where it did", () => {
    const LONG = 1164 / 415;
    for (const [form, size] of [...BOXES, ["phone", { w: 667, h: 375 }], ["phone", { w: 932, h: 430 }], ["desk", { w: 1920, h: 1080 }]] as const) {
      const box = boxAt(size, form);
      for (const [what, by] of [["shop", {}], ["shop", { feet: true }], ["shed", { lever: true }]] as const)
        for (const n of [3, 8, 12, 25]) {
          const at = overCards(box, n, what, by, { title: "REMOVE A CARD", price: what === "shop" }, LONG);
          if (at === null) continue;
          const where = `${what} ${n} at ${size.w}`;
          expect(at.w, where).toBeGreaterThan(40);
          expect(at.x, where).toBeGreaterThan(form === "phone" ? 150 : 300);
          expect(at.x + at.w, where).toBeLessThan(box.size.w);
          // Its top is on the page, and it stands on its rail over the cards.
          expect(at.rail - at.w / LONG, where).toBeGreaterThanOrEqual(0);
          const l = benchLay(box, n, what, by);
          expect(at.rail, where).toBeLessThan(l.cards[0]!.y + (l.rolls?.r.y ?? 0));
        }
    }
    expect(overCards(boxAt({ w: 1728, h: 934 }, "desk"), 5, "shop", {}, { title: "REMOVE A CARD", price: true }, LONG)).toBeNull();
  });
});
