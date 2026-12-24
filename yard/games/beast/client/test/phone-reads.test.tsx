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
import { STARSTRUCK } from "../../content/keys.ts";
import { engine } from "../engine.tsx";
import { frames } from "../facts.tsx";
import { PILE_TIPS } from "../fight.tsx";
import client from "../index.tsx";
import { TabMarks } from "../phone/marks.tsx";
import { PHONE_CSS, PhoneSheet } from "../phone/parts.tsx";
import { BAR_H, PHONE_SIZES, TAP } from "../phone/rect.tsx";
import type { BeastObs, Model, Shape } from "../shape.tsx";
import { DRAWER, VALUE, ZONE, thingFigure } from "../shape.tsx";
import { cageOf, cardNumbers, encounterOf, faceOf, presentedHand } from "../table.tsx";
import { script } from "./scripted.ts";

afterEach(() => setInputKind("mouse", undefined));

/** The kit's four phones and the shell's shortest phone box. */
const PHONES: readonly Size[] = [{ w: 712, h: 300 }, ...PHONE_SIZES];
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

/** Every keyword marked in `markup`, each with the words a tap on it opens (null: none). */
const keywords = (markup: string): { readonly name: string | null; readonly words: string | null }[] => tagsWith(markup, { class: "kw" }).map((t) => ({ name: attr(t, "data-keyword"), words: attr(t, "data-tip-line") }));

describe("a keyword's meaning under a finger", () => {
  // Fault 1 (the beast-phone verifier, r1): the card's sheet drew its keywords without their words, so no keyword's meaning
  // (Frighten, Loud, bar, door...) could be read anywhere on a phone.
  it("marks every keyword on the sheet a hold on the card picked opens, each with its meaning", () => {
    const store = framed("fight");
    const o = engine.observe(record("fight").save as never) as BeastObs;
    const hand = encounterOf(o)?.hand as unknown as readonly (CardFaceView & { readonly uid: number })[] | undefined;
    expect(hand?.length ?? 0).toBeGreaterThan(0);
    let read = 0;
    for (const card of hand ?? []) {
      const sheet = drawn(store, PHONE, () => createElement(PhoneSheet, { size: PHONE, card, uid: card.uid, o, close: () => {} }));
      const face = between(sheet, "data-sheet-face", 'data-control="sheet-close"');
      for (const k of keywords(face)) expect(k.words, `${card.name}: ${k.name}`).toBeTruthy();
      if (keywords(face).length > 0) read++;
    }
    expect(read, "a hand card with a keyword on its sheet").toBeGreaterThan(0);
  });
});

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

describe("a card's marks on its tab", () => {
  /** What each mark in `markup` writes, by its glyph. */
  const marksOf = (markup: string) => [...markup.matchAll(/data-card-number="(\w+)"[^>]*>(.*?)<\/span>(?=<span|<\/span>|$)/g)].map((m) => [m[1], m[2]!.replace(/<[^>]*>/g, "")]);
  const tab = (card: string, w: number, loud: number | null = null, tier = 0) =>
    marksOf(drawn(framed("fight"), PHONE, () => createElement(TabMarks, { numbers: cardNumbers(null, { card, tier } as never), loud, w, most: 2 })));

  // The coordinator's look, 2026-12-21: at 844 by 390 Mic Drop's tab, a card for every 8 panic, read as "draw 8",
  // Shake It Off's Fright, once the panic, as 100, and Duck's calm, half of it, as 50.
  it("writes a scaler's number as a share or a count of what it reads, never as a plain amount", () => {
    expect(tab("beast_mosh_pit", 120)).toEqual([["scare", "4"], ["scare", "1×"]]);
    expect(tab("beast_mosh_pit", 120, null, 1)).toEqual([["scare", "4"], ["scare", "1½×"]]);
    // On the page too: on every Duck the hand was dealt.
    const calms = marksOf(drawn(framed("fight"), PHONE)).filter(([glyph]) => glyph === "calm").map(([, n]) => n);
    expect([...new Set(calms)]).toEqual(["½×"]);
  });

  it("drops a mark with no number first where they do not all stand beside its Loud", () => {
    expect(tab("beast_mic_drop", 120, 6)).toEqual([["calm", ""], ["draw", "1/8"]]);
    expect(tab("beast_mic_drop", 60, 6)).toEqual([["draw", "1/8"]]);
  });
});

describe("a thing's marks on a phone", () => {
  // Fault 2 and 3 (the beast-phone verifier, r1): the phone's line drew only Fright and, on a line 96 px wide or more,
  // the push, so Jumpy (e2), Starstruck (e3) and a narrow line's push (e1, 81 px at 844 by 390) were on no part of the
  // page; the desk draws each as a chip under the thing.
  it("draws each thing's push, its marks and its statuses on its line at every phone size", () => {
    const o = engine.observe(record("marks").save as never) as BeastObs;
    const things = cageOf(o)?.things ?? [];
    const starstruck = (encounterOf(o)?.enemies ?? []).filter((e) => ((e.statuses as Readonly<Record<string, number>>)[STARSTRUCK] ?? 0) > 0);
    expect(things.some((x) => x.marks.length > 0)).toBe(true);
    expect(starstruck.length).toBeGreaterThan(0);
    for (const size of PHONES) {
      const markup = drawn(framed("marks"), size);
      const at = `${size.w}x${size.h}`;
      for (const x of things) {
        const fig = thingFigure(x.uid);
        expect(tagsWith(markup, { "data-value-of": VALUE.thingPush(fig) }).length, `${at} ${x.name}'s push`).toBe(1);
        for (const m of x.marks) expect(tagsWith(markup, { "data-mark": m.id, "data-mark-of": fig }).length, `${at} ${x.name}: ${m.name}`).toBe(1);
      }
      for (const e of starstruck) expect(tagsWith(markup, { "data-status": "starstruck", "data-status-of": thingFigure(e.uid as unknown as number) }).length, `${at} Starstruck`).toBe(1);
    }
  });
});

describe("the cards out this turn on a phone", () => {
  // Fault 4 (the beast-phone verifier, r1): the discard pile's drawer held the discard pile alone, so which cards were
  // out this turn was nowhere on a phone (its words, phone-parts.test.tsx, counted them); the desk names them.
  it("shows the cards played this turn and the cards used up in the discard pile's drawer", () => {
    const store = framed("marks");
    const m = modelOf(store);
    const out = presentedHand(m)?.out ?? [];
    expect(out.length).toBeGreaterThan(0);
    expect(m.view?.encounter?.exhausted.length ?? 0).toBeGreaterThan(0);
    const markup = drawer(store, DRAWER.discard, PHONE);
    const played = between(markup, `data-pile-section="${ZONE.played}"`, "</section>");
    expect(played).toContain(PILE_TIPS.played.title);
    for (const c of out) expect(played, "the drawer's played cards").toContain(c.name);
    expect(between(markup, `data-pile-section="${ZONE.exhausted}"`, "</section>")).toContain(PILE_TIPS.exhausted.title);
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

describe("a card in the Cardboard Box on a phone", () => {
  it("stands in the box on the floor by him, and is no used-up card in the discard pile's drawer", () => {
    const store = framed("fight-boxed");
    const boxed = presentedHand(modelOf(store))!.box;
    expect(boxed.map((c) => c.name)).toEqual(["Duck"]);
    for (const size of PHONES) {
      const markup = drawn(store, size);
      expect(tagsWith(markup, { "data-card-uid": String(boxed[0]!.uid), "data-card-zone": ZONE.box }).length, `${size.w}x${size.h}`).toBe(1);
      expect(tagsWith(markup, { "data-value-of": VALUE.box }).length, `${size.w}x${size.h}`).toBe(1);
    }
    expect(drawer(store, DRAWER.discard, PHONE)).not.toContain(`data-pile-section="${ZONE.exhausted}"`);
  });
});

describe("a finger's size on the run bar, the videos and the ending", () => {
  // Fault 5 (the beast-phone verifier, r1): the run bar's Likes item stood 37 px wide in a fight.
  it("makes each item of the run bar's dress a tap wide", () => {
    const rule = PHONE_CSS.split("}").find((r) => r.includes('[data-region="run-bar"] [data-dress="item"]'));
    expect(rule).toBeDefined();
    expect(rule).toContain(`min-width: ${TAP}px`);
  });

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

  // Fault 7 (the beast-phone verifier, r1): the ending card's block card drew "Locked up" at 28 px tall and each cell at
  // 40 px, and its heading wrapped across the lines' column over "You won the run!"; the cells caught at the gate stood
  // 27 px tall.
  it("reads the ending card's block by one tap inside the picture's share, and the gate's catch a tap tall", () => {
    const markup = drawn(framed("ending-card"), PHONE);
    const block = tagsWith(markup, { "data-block-read": null });
    expect(block.length).toBe(1);
    const b = block[0]!;
    expect(attr(b, "data-tip")).toBeTruthy();
    // It is the picture itself (2026-12-23): it keeps to the picture at whatever share of the window that takes.
    const at = [markup.indexOf('data-region="scene-picture"'), markup.indexOf(b), markup.indexOf("data-scene-lines")];
    expect(at).toEqual([...at].sort((x, y) => x - y));
    expect(at[0]).toBeGreaterThan(0);
    expect(attr(b, "style")).toMatch(/position:absolute;inset:0/);
    expect(markup.slice(markup.indexOf(b) + b.length)).toMatch(/^<div style="pointer-events:none">/);
    const gate = tagsWith(markup, { "data-gate-caught": null });
    expect(gate.length).toBeGreaterThan(0);
    for (const t of gate) expect(px(t, "min-height")).toBeGreaterThanOrEqual(TAP);
  });
});
