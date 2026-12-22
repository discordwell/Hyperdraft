// Beast's pages drawn on a phone's box (the YARD kit, beast stage 2, 2026-12-19): each page's markup, rendered through
// the shell's Page at the phone sizes the kit names and the shell's shortest (712 by 300), stands its parts where the
// phone's layouts put them (phone/fight.tsx, phone/pages.tsx), every tap target a finger's size; the words that name a
// mouse's gesture name a finger's for touch and stay the desk's for a mouse. The desk's own pages are the other tests';
// the layouts' own rules are test/phone-layout.test.tsx's. Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/phone-pages.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import type { CardFaceView } from "../../../../packages/core/src/index.ts";
import { cardTextAt, relicText, topTier } from "../../../../packages/core/src/index.ts";
import type { GameShape, Rect, Size } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import type { InputKind } from "../../../../packages/shell/src/app/input.ts";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { bagWords } from "../bag.tsx";
import { closing } from "../dress.tsx";
import { script } from "../facts.tsx";
import { PILE_OPENS } from "../fight.tsx";
import { layerOf } from "../grid.tsx";
import { Book, bookPageWords } from "../history.tsx";
import client from "../index.tsx";
import { RAISE_LINE, openRaised, raisedOf } from "../raised.tsx";
import { engine } from "../engine.tsx";
import type { BeastState, Model, Shape } from "../shape.tsx";
import { HERO } from "../shape.tsx";
import { layoutOf, pageObs } from "../table.tsx";
import { WAY_BACK } from "../../../../packages/shell/src/page.ts";
import { OPEN_TAKE_OUT, choiceParts, rewardParts, shopParts } from "../views.tsx";
import { phoneHandSlots } from "../phone/fight.tsx";
import type { PhoneFightLayout } from "../phone/fight.tsx";
import { fullestOf } from "../offer.tsx";
import { phoneRewardLayout, phoneRunLayout, phoneShopLayout, phoneTitleLayout } from "../phone/pages.tsx";
import { AIM_WHY } from "../phone/play.tsx";
import { BAR_H, FOOT, PHONE_SIZES, TAP } from "../phone/rect.tsx";
import { barNeedsOf } from "../phone/views.tsx";
import { RAISE_LINE_TOUCH, TOUCH_SAYS, sayFor } from "../phone/words.tsx";

/** The kit's four phones and the shell's shortest phone box. */
const PHONES: readonly Size[] = [{ w: 712, h: 300 }, ...PHONE_SIZES];

afterEach(() => setInputKind("mouse", undefined));

/** The client's frames, played once for the file. */
let played: ReturnType<typeof script>["frames"] | null = null;
const frame = (id: string): BeastState => {
  played ??= script(null).frames;
  const f = played.find((x) => x.id === id);
  if (f === undefined || f.save === null) throw new Error(`no frame ${id}`);
  return f.save as BeastState;
};

function phoneBox(size: Size) {
  const b = boxFor(size, "phone");
  if (!b.ok) throw new Error(`no phone box at ${size.w} by ${size.h}`);
  expect(b.box.form).toBe("phone");
  return b.box;
}

/** A store on `state` (`then` may move it on), and its page's markup on a phone's box of `size`, as App gives it. */
function onPhone(state: BeastState, size: Size, kind: InputKind = "mouse", then?: (store: Store<Shape>) => void): { readonly markup: string; readonly model: Model; readonly box: ReturnType<typeof phoneBox> } {
  setInputKind(kind, undefined);
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state);
  store.settleNow();
  then?.(store);
  const box = phoneBox(size);
  const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }))));
  return { markup, model: store.getSnapshot().model as unknown as Model, box };
}

/** The opening tags in markup that carry every attribute given (a value of null: the attribute at all). */
const tagsWith = (markup: string, attrs: Readonly<Record<string, string | null>>): string[] =>
  [...markup.matchAll(/<[a-z][^>]*>/g)].map((m) => m[0]).filter((t) => Object.entries(attrs).every(([k, v]) => (v === null ? new RegExp(` ${k}(=|[ >])`).test(t) : t.includes(`${k}="${v}"`))));

/** A tag's box as its style places it. */
const boxOf = (tag: string): Rect => {
  const n = (k: string) => Number(new RegExp(`(?:^|[;"])${k}:(-?[\\d.]+)(?:px|(?=[;"]))`).exec(tag)?.[1]);
  return { x: n("left"), y: n("top"), w: n("width"), h: n("height") };
};

const near = (a: Rect, b: Rect, what: string): void => {
  for (const k of ["x", "y", "w", "h"] as const) expect(Math.abs(a[k] - b[k]), `${what}: ${k} ${a[k]} against ${b[k]}`).toBeLessThanOrEqual(1);
};

const at = (s: Size): string => `${s.w}x${s.h}`;
const attr = (tag: string, k: string): string | null => new RegExp(` ${k}="([^"]*)"`).exec(tag)?.[1]?.replaceAll("&#x27;", "'").replaceAll("&amp;", "&") ?? null;
/** Every tooltip line the markup carries (`data-tip-line`). */
const tipLines = (markup: string): string[] => [...markup.matchAll(/ data-tip-line="([^"]*)"/g)].map((m) => m[1]!.replaceAll("&#x27;", "'").replaceAll("&amp;", "&").replaceAll("&quot;", '"'));
const MOUSE_WORDS = /\b(right-)?click(ed|s)?\b/i;

describe("the fight on a phone", () => {
  it("stands the hand's tabs, the columns, the captions and the ends where the layout puts them, each a finger's size", () => {
    for (const s of PHONES) {
      const { markup, model, box } = onPhone(frame("fight"), s);
      const l = layoutOf(model, box) as PhoneFightLayout | null;
      expect(l !== null && "phone" in l, at(s)).toBe(true);
      if (l === null) continue;
      // The hand: tabs, none of the desk's fanned cards.
      const tabs = tagsWith(markup, { "data-tab": null });
      expect(tabs.length, at(s)).toBeGreaterThan(0);
      const names = tabs.map((t) => attr(t, "aria-label")!.split(": ")[0]!);
      const slots = phoneHandSlots(l, names);
      // A name a face draws wider than its tab breaks inside a word and is clamped with an ellipsis, never cut mid-glyph.
      // Regression (beast-wiki, 2026-12-20): in Chromium on a machine without the DIN faces, "Mixed Company" spilled
      // past its tab at 750 by 340 and was clipped.
      const names0 = [...markup.matchAll(/<button[^>]*data-tab[^>]*>\s*<span class="display" style="([^"]*)"/g)].map((m) => m[1]!);
      expect(names0.length, at(s)).toBe(tabs.length);
      for (const st of names0) expect(st, at(s)).toMatch(/overflow-wrap:anywhere/);
      tabs.forEach((t, i) => {
        near(boxOf(t), slots.slots[i]!, `${at(s)} tab ${i + 1}`);
        expect(Math.min(slots.slots[i]!.w, slots.slots[i]!.h), `${at(s)} tab ${i + 1}`).toBeGreaterThanOrEqual(TAP);
      });
      // A column for him, the cage and each thing the page shows, a finger wide, where the layout stands it.
      const columns = tagsWith(markup, { "data-column-of": null });
      const want = [{ id: HERO, r: l.phone.heroColumn }, { id: "cage", r: l.phone.cageColumn }, ...l.phone.columns.filter((c) => c.id !== HERO && c.id !== "cage")];
      for (const c of want) {
        const tag = columns.find((t) => attr(t, "data-column-of") === c.id);
        if (tag === undefined && c.id !== HERO && c.id !== "cage") continue;
        expect(tag, `${at(s)} ${c.id}'s column`).toBeDefined();
        near(boxOf(tag!), c.r, `${at(s)} ${c.id}'s column`);
        expect(c.r.w, `${at(s)} ${c.id}'s column`).toBeGreaterThanOrEqual(TAP);
      }
      expect(columns.length, at(s)).toBeGreaterThanOrEqual(3);
      // The captions' band and the ends, at the layout's.
      const captions = tagsWith(markup, { "data-region": "captions" });
      if (captions.length > 0) near(boxOf(captions[0]!), l.phone.caption, `${at(s)} captions`);
      const ends = tagsWith(markup, { "data-region": "ends" });
      expect(ends.length, at(s)).toBe(1);
      near(boxOf(ends[0]!), l.ends, `${at(s)} ends`);
      expect(l.ends.h, at(s)).toBeGreaterThanOrEqual(TAP);
      expect(tagsWith(markup, { "data-control": "end-turn" }).length, at(s)).toBe(1);
    }
  });

  // Regression (beast-phone's touch play, 2026-12-19): a step on the plan into a fight threw as the fight was drawn
  // ("Cannot read properties of undefined (reading 'hp')"), and the page went blank: a thing the layout stands while
  // the page has not shown it yet (the presented view's things still coming in) had its column's words read from no
  // enemy. It draws no column for it, as the desk draws no tooltip for it.
  it("draws a fight whose things the page has not shown yet", () => {
    for (const s of PHONES) {
      const { model, box } = onPhone(frame("fight"), s);
      const enc = model.view?.encounter;
      expect(enc, "the fight's presented view").toBeDefined();
      const coming = { ...model, view: { ...model.view!, encounter: { ...enc!, enemies: [] } } } as Model;
      const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
      const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(client.views.fight as never, { model: coming, send: () => {}, box } as never))));
      expect(markup, at(s)).toContain('data-region="fight"');
      const columns = tagsWith(markup, { "data-column-of": null }).map((t) => attr(t, "data-column-of"));
      expect(columns, at(s)).toContain(HERO);
      expect(columns, at(s)).toContain("cage");
    }
  });
});

describe("the run's pages on a phone", () => {
  it("draws the plan across, each room a finger's size inside it, and the key where the layout puts them", () => {
    for (const s of PHONES) {
      const { markup, model, box } = onPhone(frame("run-1a"), s);
      const o = pageObs(model)!;
      const map = layerOf(model).map!;
      const rows = Math.max(12, ...map.stops.map((x) => (x.row ?? 0) + 1));
      const perRow = Array.from({ length: rows }, (_, r) => map.stops.filter((x) => (x.row ?? 0) === r).length);
      const choice = choiceParts(model);
      const l = phoneRunLayout(box.size, { bar: barNeedsOf(o, true), rows, perRow, offers: choice.things.map((t) => t.what), rested: model.rest?.heal != null, plain: choice.plain.length });
      const plan = tagsWith(markup, { "data-plan-across": null });
      expect(plan.length, at(s)).toBe(1);
      near(boxOf(plan[0]!), l.plan, `${at(s)} the plan`);
      const stops = tagsWith(markup, { "data-stop": null });
      expect(stops.length, at(s)).toBe(map.stops.length);
      for (const t of stops) {
        const r = boxOf(t);
        const id = attr(t, "data-stop");
        expect(Math.min(r.w, r.h), `${at(s)} room ${id}`).toBeGreaterThanOrEqual(TAP);
        expect(r.y >= 0 && r.y + r.h <= l.plan.h + 0.5, `${at(s)} room ${id} inside the plan's height`).toBe(true);
      }
      expect(tagsWith(markup, { "data-stop-been": "next" }).every((t) => /data-control="stop-/.test(t)), at(s)).toBe(true);
      const key = tagsWith(markup, { "data-control": "plan-key" });
      expect(key.length, at(s)).toBe(1);
      near(boxOf(key[0]!), l.parts.find((p) => p.name === "key")!.r, `${at(s)} the key`);
      expect(boxOf(key[0]!).y, at(s)).toBeGreaterThanOrEqual(BAR_H);
    }
  });

  it("stands the reward's cards at the layout's faces, each a tap's whole, and its way on in the column", () => {
    for (const s of PHONES) {
      const { markup, model, box } = onPhone(frame("reward"), s);
      const o = pageObs(model)!;
      const parts = rewardParts(model);
      expect(parts.cards.length, at(s)).toBeGreaterThan(0);
      const faces = tagsWith(markup, { "data-card-zone": "reward" }).filter((t) => /data-control="face-/.test(t));
      expect(faces.length, at(s)).toBe(parts.cards.length);
      const l = phoneRewardLayout(box.size, {
        bar: barNeedsOf(o, true),
        cell: fullestOf(o).length > 0,
        cards: parts.cards.length,
        trophies: parts.trophies.map((t) => `${t.name} ${t.text}`),
        paid: o.paid !== undefined,
        story: (() => {
          const close = o.screen.view === "reward" && o.screen.choice.choice === "bossRelic" ? null : closing(o);
          return close === null ? null : `${close.by} ${close.text}`;
        })(),
        opening: o.screen.view === "reward" && o.screen.opening === true,
        ways: parts.plain.length,
        bag: bagWords(o, 1, true),
      });
      for (const t of faces) {
        expect(boxOf(t).w, at(s)).toBe(l.face.w);
        expect(boxOf(t).h, at(s)).toBe(l.face.h);
        expect(Math.min(l.face.w, l.face.h)).toBeGreaterThanOrEqual(TAP);
      }
      // Regression (beast-phone's touch play, 2026-12-19): a tap on a face opened the tooltip of a mark in its words
      // (its kind, a keyword) and not its sheet. Nothing drawn inside the face takes a pointer.
      for (const m of markup.matchAll(/data-control="face-\d+"[^>]*>(<[^>]*>)/g)) expect(m[1]).toContain("pointer-events:none");
      for (const w of tagsWith(markup, { "data-way": null })) {
        expect(boxOf(w).h, at(s)).toBeGreaterThanOrEqual(TAP);
        expect(boxOf(w).y + boxOf(w).h, at(s)).toBeLessThanOrEqual(s.h);
      }
    }
  });

  it("stands Nan's trays at the layout's, each one control with its two things and its tag, the take-out behind one, and LEAVE", () => {
    for (const s of PHONES) {
      const { markup, model, box } = onPhone(frame("shop"), s);
      const o = pageObs(model)!;
      const parts = shopParts(model);
      const trays = tagsWith(markup, { "data-tray": null });
      expect(trays.length, at(s)).toBe(parts.trays.length);
      const l = phoneShopLayout(box.size, { bar: barNeedsOf(o, true), trays: parts.trays.length, removal: true, story: null });
      for (const [i, t] of trays.entries()) {
        expect(boxOf(t), at(s)).toEqual(l.parts.find((p) => p.name === `tray ${i + 1}`)!.r);
        expect(Math.min(boxOf(t).w, boxOf(t).h), at(s)).toBeGreaterThanOrEqual(TAP);
      }
      expect(tagsWith(markup, { "data-mini": null }).length, at(s)).toBe(2 * parts.trays.length);
      expect(tagsWith(markup, { "data-tag": null }).length, at(s)).toBe(parts.trays.length);
      // The take-out is one control; his deck is not drawn until it is pressed.
      const open = tagsWith(markup, { "data-control": "take-out-open" });
      expect(open.length, at(s)).toBe(1);
      expect(Math.min(boxOf(open[0]!).w, boxOf(open[0]!).h), at(s)).toBeGreaterThanOrEqual(TAP);
      expect(tagsWith(markup, { "data-card-zone": "remove" }), at(s)).toEqual([]);
      expect(tagsWith(markup, { "data-way": null }).length, at(s)).toBeGreaterThan(0);
      // Pressed, it opens the deck over the shelf, which is out of reach until Back shuts it.
      const opened = onPhone(frame("shop"), s, "touch", (store) => store.send({ kind: "local", msg: OPEN_TAKE_OUT })).markup;
      expect(tagsWith(opened, { "data-region": "take-out" }), at(s)).toHaveLength(1);
      expect(tagsWith(opened, { "data-control": WAY_BACK }), at(s)).toHaveLength(1);
      expect(tagsWith(opened, { inert: "" }), at(s)).toHaveLength(1);
      expect(opened, `${at(s)}: no card is one press from gone`).not.toContain('data-action-key="removeCard');
    }
  });
});

describe("the cover on a phone", () => {
  // The cover's card stood taller than a 712 by 300 box, its title cut off the top (the frames' sweep, 2026-12-19): on a
  // phone it is laid out by phoneTitleLayout, standing whole above the page's foot.
  it("stands the card whole in the box, its title at the layout's size, every button a finger tall", () => {
    for (const s of PHONES) {
      setInputKind("touch", undefined);
      const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
      const box = phoneBox(s);
      const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }))));
      const card = tagsWith(markup, { "data-region": "cover" });
      expect(card.length, at(s)).toBe(1);
      const l = phoneTitleLayout(s, { buttons: 2, ran: false, titleChars: client.words.title.length, hookChars: client.words.hook?.length ?? 0 });
      const want = l.parts.find((p) => p.name === "card")!.r;
      expect(card[0], at(s)).toContain(`width:${want.w}px`);
      expect(card[0], at(s)).toContain(`max-height:${s.h - 2 * FOOT}px`);
      expect(markup, at(s)).toContain(`font-size:${l.titlePx}px`);
      for (const t of tagsWith(markup, { "data-control": null }).filter((x) => ["settings", "credits"].includes(attr(x, "data-control") ?? ""))) expect(t, at(s)).toContain(`min-height:${TAP}px`);
    }
  });
});

describe("the drawers on a phone", () => {
  // The Site's book: each page's class mark and moves are too small for a finger one by one (18 and 38 by 20 px in the
  // frames' sweep at 844 by 390), so on a phone the page is one thing a tap reads whole; the desk's marks keep theirs.
  it("reads a book page by a tap on the page, its class and its moves together; the desk's marks keep their own", () => {
    const ids = Object.keys(game.content.enemies).slice(0, 4);
    const model = { ...onPhone(frame("run-1a"), PHONES[1]!).model, history: { videos: [], book: ids } } as Model;
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    const draw = (box: ReturnType<typeof phoneBox>) =>
      renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Book, { model, send: () => {}, box } as never))));
    const phone = draw(phoneBox(PHONES[1]!));
    const pages = tagsWith(phone, { "data-book-page": null });
    expect(pages.length).toBe(ids.length);
    for (const t of pages) {
      const e = game.content.enemies[attr(t, "data-book-page") as keyof typeof game.content.enemies]!;
      expect(attr(t, "data-tip")).toBe(e.name);
      expect(attr(t, "data-tip-line")).toBe(bookPageWords(e).line);
      expect(boxOf(t).h).toBeGreaterThanOrEqual(TAP);
    }
    // What is drawn inside each page (its name, its class mark, its moves) takes no pointer: the page takes the tap.
    const inner = [...phone.matchAll(/<div class="col" style="([^"]*)"/g)].map((m) => m[1]!);
    expect(inner.length).toBe(ids.length);
    for (const st of inner) expect(st).toContain("pointer-events:none");
    const desk = boxFor({ w: 1440, h: 900 });
    if (!desk.ok) throw new Error("no desk box");
    const onDesk = draw(desk.box);
    expect(tagsWith(onDesk, { "data-book-page": null }).every((t) => attr(t, "data-tip") === null)).toBe(true);
    expect(onDesk).not.toContain("pointer-events:none");
  });
});

describe("the raised face under a finger", () => {
  // Wave 1's fault (b) (the shell-touch verifier, 2026-12-19): what a tap on the raised face outside a chip does. It
  // opens the face's own words, the card made better; a tap on a mark in its words opens that mark's alone, as the
  // innermost anchor under the finger takes the press (the shell's gfx/input/tip.touch.spec.ts, run on beast).
  it("carries the face's own words over its marks, and each mark its own", () => {
    const state = frame("fight");
    const o = engine.observe(state as never);
    if (o.screen.view !== "encounter") throw new Error("no fight");
    const hand = o.screen.hand as unknown as readonly (CardFaceView & { readonly uid: number })[];
    const card = hand.find((c) => {
      const r = raisedOf(c, c.uid, o);
      return r !== null && Object.keys(client.words.keywords ?? {}).some((k) => r.face.text.toLowerCase().includes(k.toLowerCase()));
    });
    expect(card, "a hand card whose face made better says a keyword").toBeDefined();
    const said = raisedOf(card!, card!.uid, o)!.said;
    const desk = boxFor({ w: 1280, h: 720 });
    if (!desk.ok) throw new Error("no desk box");
    setInputKind("touch", undefined);
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(state);
    store.settleNow();
    openRaised(card!.uid);
    try {
      const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: desk.box }, createElement(Page, { box: desk.box }))));
      const at0 = markup.indexOf('data-region="raised"');
      expect(at0).toBeGreaterThan(0);
      const region = markup.slice(markup.lastIndexOf("<", at0), markup.indexOf("data-raised-badge", at0));
      const tags = [...region.matchAll(/<[a-z][^>]*>/g)].map((m) => m[0]);
      expect(attr(tags[0]!, "data-tip"), "the face's own words").toBe(said.title);
      const marks = tags.slice(1).filter((t) => attr(t, "data-tip") !== null);
      expect(marks.length, "the marks in its words, each an anchor of its own").toBeGreaterThan(0);
      for (const t of marks) expect(attr(t, "data-tip")).not.toBe(said.title);
    } finally {
      openRaised(null);
    }
  });
});

describe("the words for the hand that plays", () => {
  it("says a finger's gesture for each mouse's, and leaves every other word as it is", () => {
    expect(sayFor("touch", RAISE_LINE)).toBe(RAISE_LINE_TOUCH);
    expect(sayFor("mouse", RAISE_LINE)).toBe(RAISE_LINE);
    expect(sayFor("keys", PILE_OPENS)).toBe(PILE_OPENS);
    expect(sayFor("touch", PILE_OPENS)).toBe("Tap it to see its cards.");
    expect(sayFor("touch", AIM_WHY)).toBe("Tap a loose thing to play it on. One in the cage can't be picked.");
    for (const [, touch] of TOUCH_SAYS) expect(touch).not.toMatch(MOUSE_WORDS);
    // No false hits: the Clicker trophy keeps its name, and no card's or trophy's words change, at any tier.
    expect(sayFor("touch", "Clicker: Each time a thing runs into the cage, gain 2 Block.")).toBe("Clicker: Each time a thing runs into the cage, gain 2 Block.");
    const ctx = { game, combat: null };
    for (const c of Object.values(game.content.cards)) for (let tier = 0; tier <= topTier(game); tier++) expect(sayFor("touch", cardTextAt(ctx, c, tier))).toBe(cardTextAt(ctx, c, tier));
    for (const r of Object.values(game.content.relics)) {
      expect(sayFor("touch", r.name)).toBe(r.name);
      expect(sayFor("touch", relicText(ctx, r))).toBe(relicText(ctx, r));
    }
    // A finger's words are no keyword: the shell would mark one wherever a card's words said it.
    for (const k of Object.keys(client.words.keywords ?? {})) expect(k, k).not.toMatch(/^(tap|hold|swipe)s?$/i);
  });

  it("names no mouse gesture on touch in the fight, the reward, the shop or the plan, and keeps the mouse's words for a mouse", () => {
    const s = { w: 844, h: 390 };
    for (const id of ["fight", "reward", "shop", "run-1a", "study"]) {
      const touch = tipLines(onPhone(frame(id), s, "touch").markup);
      const mouse = tipLines(onPhone(frame(id), s, "mouse").markup);
      expect(touch.length, id).toBe(mouse.length);
      expect(touch.filter((x) => MOUSE_WORDS.test(x)), id).toEqual([]);
      // Each line the same on both but for the gesture's words.
      touch.forEach((x, i) => expect(x, id).toBe(sayFor("touch", mouse[i]!)));
    }
    // The mouse's own words where a mouse plays: the fight's piles, the faces on the reward.
    expect(tipLines(onPhone(frame("fight"), s, "mouse").markup).some((x) => x.includes(PILE_OPENS))).toBe(true);
    expect(tipLines(onPhone(frame("reward"), s, "mouse").markup).some((x) => x.endsWith("Click it to read it whole."))).toBe(true);
    expect(tipLines(onPhone(frame("reward"), s, "touch").markup).some((x) => x.endsWith("Tap it to read it whole."))).toBe(true);
  });
});
