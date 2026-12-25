// What a finger reads on a phone (the YARD kit, beast stage 2, mender round 1, 2026-12-19): the beast-phone verifier's
// r1 faults, each as the page's markup on a phone's box shows it, on the client's own frames. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/phone-reads.test.tsx
import { createElement } from "react";
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import type { CardFaceView } from "../../../../packages/core/src/index.ts";
import type { GameShape, Size } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { forgetPages, setPagesFile } from "../../../../packages/shell/src/wiki/pages.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { engine } from "../engine.tsx";
import { frames } from "../facts.tsx";
import client from "../index.tsx";
import { PhoneSheet } from "../phone/parts.tsx";
import { BAR_H, TAP } from "../phone/rect.tsx";
import type { BeastObs, Model, Shape } from "../shape.tsx";
import { DRAWER } from "../shape.tsx";
import { encounterOf, faceOf } from "../table.tsx";
import { script } from "./scripted.ts";

afterEach(() => setInputKind("mouse", undefined));

const PHONE: Size = { w: 844, h: 390 };

let made: ReturnType<typeof script> | null = null;
const record = (id: string) => {
  made ??= script(null);
  const f = made.frames.find((x) => x.id === id);
  if (f === undefined) throw new Error(`no frame ${id}`);
  return f;
};

function phoneBox(size: Size) {
  const b = boxFor(size, "phone");
  if (!b.ok || b.box.form !== "phone") throw new Error(`no phone box at ${size.w} by ${size.h}`);
  return b.box;
}

/** A store on the frame `id` as the shell places it (its save, its tags), under a finger. */
function framed(id: string): Store<Shape> {
  setInputKind("touch", undefined);
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  const f = record(id);
  if (f.save === null) store.toTitle();
  else store.loadFixture(f.save as never);
  store.settleNow();
  frames.place(f.tags, store.send);
  return store;
}

/** `el` (the page, as App gives it) drawn on a phone's box of `size` over `store`. */
function drawn(store: Store<Shape>, size: Size, el?: (box: ReturnType<typeof phoneBox>) => ReactElement): string {
  const box = phoneBox(size);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, el?.(box) ?? createElement(Page, { box }))));
}

/** The game's drawer `name` drawn over `store` on a phone's box of `size`, as the shell's drawer layer draws it. */
const drawer = (store: Store<Shape>, name: string, size: Size): string =>
  drawn(store, size, (box) => createElement(client.views.drawers[name]!, { box, model: store.getSnapshot().model, send: sendOf(store as unknown as Store<GameShape>) } as never));

const modelOf = (store: Store<Shape>): Model => store.getSnapshot().model as unknown as Model;

/** The opening tags in markup that carry every attribute given (a value of null: the attribute at all). */
const tagsWith = (markup: string, attrs: Readonly<Record<string, string | null>>): string[] =>
  [...markup.matchAll(/<[a-z][^>]*>/g)].map((m) => m[0]).filter((t) => Object.entries(attrs).every(([k, v]) => (v === null ? new RegExp(` ${k}(=|[ >])`).test(t) : t.includes(`${k}="${v}"`))));
const attr = (tag: string, k: string): string | null => new RegExp(` ${k}="([^"]*)"`).exec(tag)?.[1]?.replaceAll("&#x27;", "'").replaceAll("&amp;", "&") ?? null;
const px = (tag: string, k: string): number => Number(new RegExp(`(?:^|[;"])${k}:(-?[\\d.]+)px`).exec(tag)?.[1]);
/** The markup between the first `from` and the next `to` after it. */
const between = (markup: string, from: string, to: string): string => {
  const a = markup.indexOf(from);
  if (a < 0) return "";
  const b = markup.indexOf(to, a + from.length);
  return markup.slice(a, b < 0 ? undefined : b);
};

describe("a card's sheet and the wiki", () => {
  afterEach(() => forgetPages());
  // Regression (LN496, 2026-12-22): a card held on a phone opens its sheet, which led to its words' pages and not to its own.
  it("gives the way to the card's own page under its close mark", () => {
    const store = framed("fight");
    const o = engine.observe(record("fight").save as never) as BeastObs;
    const card = (encounterOf(o)?.hand as unknown as readonly (CardFaceView & { readonly uid: number })[])[0]!;
    setPagesFile({ v: 1, game: "t", title: "T", build: "", pages: [{ id: `c:${card.card}`, kind: "card", title: card.name, text: "", links: [] }] });
    const sheet = drawn(store, PHONE, () => createElement(PhoneSheet, { size: PHONE, card, uid: card.uid, o, close: () => {} }));
    const way = tagsWith(sheet, { "data-control": "card-page", "data-wiki-link": `c:${card.card}` });
    expect(way).toHaveLength(1);
    // Under the bar, whose map can be pulled up while a card is read (as asked, 2026-12-24).
    expect(px(tagsWith(sheet, { "data-region": "sheet" })[0]!, "top")).toBe(BAR_H);
    const close = tagsWith(sheet, { "data-control": "sheet-close" })[0]!;
    expect(px(way[0]!, "left")).toBe(px(close, "left"));
    expect(px(way[0]!, "top")).toBeGreaterThanOrEqual(px(close, "top") + TAP);
    for (const side of ["width", "height"]) expect(px(way[0]!, side)).toBeGreaterThanOrEqual(TAP);
  });
});

describe("his deck opened at the Shop's take-out on a phone", () => {
  // Regression (2026-12-23): two changes met without a conflict and left the list reading a style that was gone, so the
  // page fell as it opened; no test drew it on a phone.
  it("opens, each of his cards in it with its words", () => {
    const store = framed("shop-take-out"), o = modelOf(store).obs!;
    const deck = between(drawn(store, PHONE), 'data-region="take-out-deck"', "data-take-out-side").replace(/<[^>]*>/g, "").replaceAll("\u00a0", " ").replaceAll("&#x27;", "'");
    for (const c of o.run.deck) expect(deck, c.name).toContain(faceOf(c, c.uid, o).text);
  });
});

describe("a finger's size on the run bar, the videos and the ending", () => {
  // Fault 6 (the beast-phone verifier, r1): the videos drawer's act tabs stood 40 px wide and each room of a past plan
  // was its own 28 by 18 px anchor.
  it("opens a past video's acts by tabs a tap wide, and reads its plan and what it shut in each by one tap", () => {
    const markup = drawer(framed("video"), DRAWER.videos, PHONE);
    const acts = tagsWith(markup, { "data-control": null }).filter((t) => /data-control="sheet-\d"/.test(t));
    expect(acts.length).toBeGreaterThan(1);
    for (const t of acts) expect(px(t, "min-width"), attr(t, "data-control") ?? "").toBeGreaterThanOrEqual(TAP);
    const plan = tagsWith(markup, { "data-past-plan-read": null });
    expect(plan.length).toBe(1);
    expect(attr(plan[0]!, "data-tip")).toBeTruthy();
    // What the plan draws (each room, its marks, his chalk) takes no pointer: the plan takes the tap.
    const drawing = markup.slice(markup.indexOf(plan[0]!) + plan[0]!.length);
    expect(drawing).toMatch(/^<div style="pointer-events:none">/);
    const caught = tagsWith(markup, { "data-past-caught-read": null });
    // Nor has any of it words of its own. Regression (2026-12-24): the drawer's list, which gives up its foot rather than cut
    // a thing with words of its own, took each room for one and the plan stood wholly below its fold.
    expect(drawing.slice(0, drawing.indexOf(caught[0]!))).not.toMatch(/data-tip=|data-thing=/);
    expect(caught.length).toBe(1);
    expect(px(caught[0]!, "min-height")).toBeGreaterThanOrEqual(TAP);
  });
});
