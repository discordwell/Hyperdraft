// Delve's pages drawn on a phone's box (the YARD kit, delve stage 2, 2026-12-19): each page's markup, rendered through
// the shell's Page at the phone sizes the kit names and the shell's smallest (712 by 300, a phone's Chrome), stands its
// parts where the phone's layouts put them (phone/fight.tsx, phone/pages.tsx, phone/map.tsx), every tap target a
// finger's size; the words that name a mouse's gesture name a finger's for touch and stay the desk's for a mouse. The
// desk's own pages are the other tests'. Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/phone-pages.test.tsx

import { readsFirst } from "../named.tsx";
import { EVENTS } from "../../content/events.ts";
import { eventAt } from "./event-at.ts";
import { drags } from "../../../../packages/shell/src/ui/drag.ts";
import { tips } from "../../../../packages/shell/src/ui/Tip.tsx";
import { TAKE_OUT } from "../../../../packages/shell/src/ui/TakeOut.tsx";
import { PHONE_STRIP } from "../../../../packages/shell/src/ui/ScrollMore.tsx";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { GameShape, Rect, Size } from "../../../../packages/shell/src/game.ts";
import type { MapFacts } from "../../../../packages/shell/src/page.ts";
import { WAY_BACK } from "../../../../packages/shell/src/page.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import type { InputKind } from "../../../../packages/shell/src/app/input.ts";
import { inputKind, setInputKind } from "../../../../packages/shell/src/app/input.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { layerOf } from "../grid.tsx";
import { cardData, cardWidth } from "../../mechanics/course/data.ts";
import { KINDS, kindId } from "../../mechanics/course/kinds.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { courseTuning } from "../../mechanics/course/tuning.ts";
import { NOISE } from "../../mechanics/types.ts";
import { nightsAt, spentCard, spentWords } from "../bunk.tsx";
import type { NightCard } from "../bunk.tsx";
import client from "../index.tsx";
import { LOW, STRIP } from "../listed.tsx";
import { cardFace } from "../wiki.tsx";
import type { DelveState, Model, Shape } from "../shape.tsx";
import { CONTROL, DRAWER, DROP, FRAME, HERO, ZONE } from "../shape.tsx";
import { cellAt, faceOf, layoutOfModel } from "../table.tsx";
import { lampAt } from "../work-lamp.tsx";
import { isPhone, noteHolds, phoneCardSheet, phoneFightLayout, phoneHandSlots } from "../phone/fight.tsx";
import { AFTER_TITLE, RIM_TITLE, figureBox, putsBack } from "../fight.tsx";
import { BESIDE_TITLE, MARKS_LEAST, PHONE_MARKS_LEAST, rowMarksWidth } from "../course.tsx";
import { PHONE_CSS } from "../phone/css.ts";
import { PHONE_MARKS_CSS, anchorOf, marksAnchor, phoneMarksScales } from "../phone/course.tsx";
import type { MarksRow } from "../phone/course.tsx";
import { metalName } from "../bar.tsx";
import { acrossCentres } from "../phone/map.tsx";
import { COL_W, FORGE_LEAST, KEEPSAKE_PIC, TILE, phoneRewardLayout, phoneRunLayout, phoneTraderLayout } from "../phone/pages.tsx";
import { PHONE_SIZES, TAP, lineH, meets, textW, wrap } from "../phone/rect.tsx";
import { onMap } from "../frame/herself.tsx";
import { STONE, phoneRoom } from "../frame/room.ts";
import { SMALL, smallTall } from "../phone/small.tsx";
import { BLOCK_LINE_TOUCH, TOUCH_SAYS } from "../phone/words.tsx";
import { firstFight as startFight } from "./first-fight.tsx";
import { OPEN_REMOVAL, SHUT_REMOVAL, removalLine, shelvesOf, stallOf } from "../stall.tsx";
import { STALL_WHYS } from "./stall-whys.ts";
import { choiceLine, forgeOffers, forgeRaises, offerWords } from "../views.tsx";
import type { FenceView } from "../../../../packages/core/src/index.ts";
import { gameForRun, makeMap } from "../../../../packages/core/src/index.ts";
import { figureAspect, look } from "../art.tsx";
import { engine } from "../engine.tsx";
import { game } from "../../content/index.ts";
import { keepersHeld } from "../stats.tsx";
import { act3FightId } from "../../content/act3/fights.ts";
import { KIT, KIT_DOES } from "../../content/kit.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { script } from "./scripted.ts";

const html = (s: string): string => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("'", "&#x27;");
/** A page's text with its tags taken out: a sentence the page draws through Words keeps its terms in spans of their own. */
const textOf = (markup: string): string => markup.replace(/<[^>]*>/g, "");

/** The first fight the fight page's tests are written on (test/rendered.test.tsx). */
const firstFight = (): DelveState => startFight(2734, "regular");

/** The kit's four phones and the shell's smallest phone box. */
const PHONES: readonly Size[] = [{ w: 712, h: 300 }, ...PHONE_SIZES];

afterEach(() => setInputKind("mouse", undefined));

/** The trader's stock as the engine shows it at `s`. */
const fenceOf = (s: DelveState): FenceView => {
  const v = engine.observe(s).inner.screen;
  if (v.view !== "fence") throw new Error(`not at the trader: ${v.view}`);
  return v;
};

// The script plays every act to reach its frames, seconds a call: made once here, and each test takes its own copy of a save.
let staged: ReturnType<typeof script>["frames"] | undefined;
const frame = (id: string): DelveState => {
  const f = (staged ??= script(null).frames).find((x) => x.id === id);
  if (f === undefined || f.save === null) throw new Error(`no frame ${id}`);
  return structuredClone(f.save) as DelveState;
};

/** The page's store on a state. */
function storeOn(state: DelveState, clock = new ManualClock()): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state);
  return store;
}

/** A store on `state` (a new one, or `store`, for a page drawn at many sizes), and its page's markup on a phone's box of `size` (the box's context, as App gives it). */
function onPhone(state: DelveState, size: Size, kind: InputKind = "mouse", then?: (store: Store<Shape>) => void, store: Store<Shape> = storeOn(state)): { readonly markup: string; readonly model: Model; readonly box: ReturnType<typeof phoneBox> } {
  setInputKind(kind, undefined);
  then?.(store);
  const box = phoneBox(size);
  const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }))));
  return { markup, model: store.getSnapshot().model as unknown as Model, box };
}

function phoneBox(size: Size) {
  const b = boxFor(size, "phone");
  if (!b.ok) throw new Error(`no phone box at ${size.w} by ${size.h}`);
  expect(b.box.form).toBe("phone");
  return b.box;
}

/** The opening tags in markup that carry every attribute given (a value of null: the attribute at all). */
const tagsWith = (markup: string, attrs: Readonly<Record<string, string | null>>): string[] =>
  [...markup.matchAll(/<[a-z][^>]*>/g)].map((m) => m[0]).filter((t) => Object.entries(attrs).every(([k, v]) => (v === null ? new RegExp(` ${k}(=|[ >])`).test(t) : t.includes(`${k}="${v}"`))));

/** A tag's box as its style places it. */
const boxOf = (tag: string): Rect => {
  const n = (k: string) => Number(new RegExp(`(?:^|[;"])${k}:(-?[\\d.]+)(?:px|(?=[;"]))`).exec(tag)?.[1]);
  return { x: n("left"), y: n("top"), w: n("width"), h: n("height") };
};

/** The figure a tag carrying `attr` is of. */
const figOf = (tag: string, attr: string): string => new RegExp(`${attr}="([^"]*)"`).exec(tag)![1]!;

/** Where a foe's intent's foot stands on a phone page, and its centre. */
const headFoot = (markup: string, fig: string): { readonly x: number; readonly foot: number } => (({ x, y }) => ({ x, foot: y }))(boxOf(tagsWith(markup, { "data-head-of": fig })[0]!));

/**
 * A button's markup without the lines that read a tapped word first (named.tsx `readsFirst`), and without what a card's own
 * words say, on its face or in a list: no word of those looks like one to press (the shell's card/style.ts `data-worded`),
 * and all of the card is pressed for it.
 */
const pressing = (button: string): string => {
  const line = /<(span|div)\b[^>]* data-(?:reads-first|worded)=/.exec(button);
  if (line === null) return button;
  const [, tag] = line, from = line.index;
  let depth = 0;
  for (const m of button.slice(from).matchAll(new RegExp(`<${tag}\\b|</${tag}>`, "g"))) if ((depth += m[0].startsWith("</") ? -1 : 1) === 0) return pressing(button.slice(0, from) + button.slice(from + m.index + m[0].length));
  throw new Error("an unclosed line");
};
/** Every button of a page's markup. */
const buttonsOf = (markup: string): readonly string[] => markup.match(/<button\b[\s\S]*?<\/button>/g) ?? [];

/** The inner markup of the div whose opening tag starts at `from`. */
const innerDiv = (markup: string, from: number): string => {
  const start = markup.indexOf(">", from) + 1;
  let depth = 1;
  const re = /<div[\s>]|<\/div>/g;
  re.lastIndex = start;
  for (let m = re.exec(markup); m !== null; m = re.exec(markup)) {
    depth += m[0] === "</div>" ? -1 : 1;
    if (depth === 0) return markup.slice(start, m.index);
  }
  throw new Error("an unclosed div");
};

/** How many blocks each card takes as a run begins with it, by its name. */
const WIDE = new Map(Object.values(game.content.cards).map((c) => [c.name, cardWidth(c, cardData(game, c.id)!, courseTuning(game))] as const));

const near = (a: Rect, b: Rect, what: string): void => {
  for (const k of ["x", "y", "w", "h"] as const) expect(Math.abs(a[k] - b[k]), `${what}: ${k} ${a[k]} against ${b[k]}`).toBeLessThanOrEqual(1);
};

const at = (s: Size): string => `${s.w}x${s.h}`;

describe("the fight on a phone", () => {
  it("draws the hand as tabs where the layout stands them, the piles as one control, each figure's column, the blocks and Work", () => {
    for (const s of PHONES) {
      const { markup, model, box } = onPhone(firstFight(), s);
      const l = layoutOfModel(model, box);
      expect(isPhone(l), at(s)).toBe(true);
      if (!isPhone(l)) continue;
      // No hand card is drawn as a card on a phone: each is a tab.
      const tabs = tagsWith(markup, { "data-tab": null });
      expect(tabs.length, at(s)).toBeGreaterThan(0);
      expect(tabs.filter((t) => !t.includes("data-tip-through")), "a press on a card while words are open is the card's (2026-12-23)").toEqual([]);
      expect(markup).not.toContain('data-peekable="');
      const names = tabs.map((t) => /aria-label="([^"]*)"/.exec(t)![1]!.replaceAll("&#x27;", "'"));
      const slots = phoneHandSlots(l, names, names.map((x) => WIDE.get(x)!));
      const hand = boxOf(tagsWith(markup, { "data-zone": ZONE.hand })[0]!), within = (r: Rect, o: { readonly x: number; readonly y: number }): Rect => ({ ...r, x: o.x + r.x, y: o.y + r.y });
      tabs.forEach((t, i) => {
        near(within(boxOf(t), hand), within(slots.slots[i]!, l.hand), `${at(s)} tab ${i + 1}`);
        expect(Math.min(slots.slots[i]!.w, slots.slots[i]!.h)).toBeGreaterThanOrEqual(TAP);
      });
      // The piles: one control, where the layout puts it, a finger's size; none of the desk's three.
      const piles = tagsWith(markup, { "data-piles": null });
      expect(piles.length, at(s)).toBe(1);
      near(boxOf(piles[0]!), l.phone.piles, `${at(s)} piles`);
      const own = innerDiv(markup, markup.indexOf(piles[0]!));
      expect(buttonsOf(own), at(s)).toEqual([]);
      // Regression (the way into Act 2 filmed on a phone, 2026-12-24): no pile was a place there, so no card flew from the draw pile.
      for (const zone of [ZONE.draw, ZONE.discard, ZONE.exhausted]) {
        expect(tagsWith(own, { "data-zone": zone }).length, `${at(s)} ${zone}`).toBe(1);
        expect(tagsWith(markup, { "data-zone": zone }).length, `${at(s)} ${zone}`).toBe(1);
      }
      // A column a figure: Wren's and each foe's, a tap's target a finger wide.
      // The rim's column, where the waiting foes are told, stands at the rim (verify-r1: each told foe was its own small target).
      const columns = tagsWith(markup, { "data-column-of": null });
      expect(columns.filter((t) => !t.includes('data-column-of="rim"')).length, at(s)).toBe(l.figures.length);
      for (const c of l.phone.columns) {
        const tag = columns.find((t) => t.includes(`data-column-of="${c.id}"`));
        expect(tag, `${at(s)} ${c.id}'s column`).toBeDefined();
        // The rim's reaches further left where what stands over him who waits does.
        const drawn = boxOf(tag!), more = c.id === "rim" ? Math.max(0, c.r.x - drawn.x) : 0;
        near(drawn, { ...c.r, x: c.r.x - more, w: c.r.w + more }, `${at(s)} ${c.id}'s column`);
        expect(c.r.w).toBeGreaterThanOrEqual(TAP);
      }
      expect(columns.some((t) => t.includes(`data-column-of="${HERO}"`))).toBe(true);
      // The course's blocks a finger's size, Work at its place.
      expect(l.course.block).toBeGreaterThanOrEqual(TAP);
      const block0 = tagsWith(markup, { "data-action-key": null }).find((t) => t.includes('data-drop="block:0"') || t.includes("data-block=\"0\""));
      if (block0 !== undefined) near(boxOf(block0), cellAt(l.course, 0), `${at(s)} block 1`);
      const work = tagsWith(markup, { "data-control": "work" });
      expect(work.length, at(s)).toBe(1);
      expect(l.work.h).toBeGreaterThanOrEqual(TAP);
    }
  });

  /** A hand card's face, as the fight draws it. */
  const faceOfCard = (s: DelveState, uid: number) => {
    const o = engine.observe(s).inner;
    return faceOf(o.run.deck.find((c) => (c.uid as unknown as number) === uid)!, uid, o).face;
  };
  /** The first card of a fight's hand. */
  const firstCard = (s: DelveState): number => Number(/data-hand-card="(\d+)"/.exec(onPhone(s, PHONES[1]!).markup.match(/<[^>]*data-tab=""[^>]*>/)![0])![1]);
  /** Words with nothing between them: where a small card's lines break is its own. */
  const close = (words: string): string => words.replaceAll(/[\s\u00a0]+/g, "");
  /** A small card's words, in the order they stand. */
  const smallSays = (markup: string): readonly string[] => [...markup.matchAll(/<div data-small-card="\d+"[^>]*>/g)].map((m) => close(textOf(innerDiv(markup, m.index))));

  // As asked, 2026-12-23: a tap picks the card up and leaves the stage open.
  it("stands a hand's only card in the hand itself, so the next card dealt moves it from its own place", () => {
    // Regression (the way into Act 2 filmed on a phone, 2026-12-24): a box round all the tabs held that one card alone, which
    // is what the shell takes for a card's place, and as the second was dealt the first came up three times its size.
    for (const s of PHONES) {
      const state = firstFight(), { screen } = state.inner;
      if (screen.screen !== "encounter") throw new Error("no fight");
      screen.enc.piles.unseen.push(...screen.enc.piles.hand.splice(1).map((h) => h.uid));
      const { markup } = onPhone(state, s);
      const hand = innerDiv(markup, markup.indexOf(tagsWith(markup, { "data-zone": ZONE.hand })[0]!));
      expect(tagsWith(hand, { "data-hand-card": null }).length, at(s)).toBe(1);
      expect(/^<[a-z][^>]*>/.exec(hand)![0], at(s)).toContain('data-hand-card="');
    }
  });

  it("shows the card picked up small, with all its words, over a stage that stays open, its blocks lit", () => {
    for (const s of PHONES) {
      const first = firstFight(), uid = firstCard(first);
      const { markup } = onPhone(first, s, "touch", (store) => store.send({ kind: "local", msg: { t: "aim", card: uid } }));
      expect(tagsWith(markup, { "data-region": "sheet" }), at(s)).toEqual([]);
      expect(tagsWith(markup, { "data-under-sheet": null })[0], at(s)).not.toMatch(/ inert/);
      const [tag, ...more] = tagsWith(markup, { "data-picked-card": String(uid) });
      expect(more, at(s)).toEqual([]);
      expect(tag, at(s)).toContain("pointer-events:none");
      const face = faceOfCard(first, uid);
      expect(smallSays(markup), at(s)).toEqual([html(close(`${face.title}${face.first}${face.text}`))]);
      expect(tagsWith(markup, { "data-aimed": "takes" }).length, at(s)).toBeGreaterThan(0);
    }
  });

  // Regression (2026-12-23, by finger): the card over the finger was 80 px tall whatever it said, and the last line of a
  // long one, Cracking Hammer's, was cut in half.
  it("draws the card over a finger with all its words, as tall as they are", () => {
    const first = firstFight(), uid = firstCard(first), face = faceOfCard(first, uid);
    drags.set({ uid, from: "hand", x: 400, y: 280, grab: { x: 70, y: 110 }, w: SMALL.held, h: 80, over: "block:1", on: null });
    try {
      const { markup } = onPhone(first, PHONES[1]!, "touch");
      expect(tagsWith(markup, { "data-drag-ghost": String(uid) }).length).toBe(1);
      expect(smallSays(markup)[0]).toContain(html(close(face.title)));
      expect(smallSays(markup)[0]).toContain(html(close(face.text)));
      expect(tagsWith(markup, { "data-small-card": String(uid) })[0]).not.toMatch(/[;"](?:max-)?height:|overflow:hidden/);
    } finally {
      drags.set(null);
    }
    const hammer = Object.keys(game.content.cards).map(cardFace).find((f) => f?.title === "Cracking Hammer")!;
    expect(smallTall(hammer, SMALL.held)).toBeGreaterThan(80);
  });

  // As asked, 2026-12-23: with a card picked up, a tap anywhere but on another card, a block or its sheet puts it back.
  it("only puts the card back at a tap that lands on nothing of its own, WORK too", () => {
    const back = vi.fn(), { onClickCapture } = putsBack(back), stopped = vi.fn();
    const tap = (inside: string | null) => onClickCapture!({ target: { closest: (s: string) => (inside !== null && s.split(", ").includes(inside) ? {} : null) }, preventDefault: () => {}, stopPropagation: stopped } as never);
    for (const own of ["[data-hand-card]", "[data-aimed]", '[data-region="sheet"]']) tap(own);
    expect([back.mock.calls.length, stopped.mock.calls.length]).toEqual([0, 0]);
    tap(null);
    expect([back.mock.calls.length, stopped.mock.calls.length]).toEqual([1, 1]);
  });

  it("opens the held card's sheet over the stage, the course and the hand left under it", () => {
    for (const s of PHONES) {
      const first = firstFight(), uid = firstCard(first);
      const { markup, model, box } = onPhone(first, s, "mouse", (store) => store.send({ kind: "local", msg: { t: "peek", card: uid } }));
      const l = layoutOfModel(model, box);
      if (!isPhone(l)) throw new Error("no phone layout");
      const sheet = tagsWith(markup, { "data-region": "sheet" });
      expect(sheet.length, at(s)).toBe(1);
      near(boxOf(sheet[0]!), l.phone.sheet, `${at(s)} the sheet`);
      expect(l.phone.sheet.y + l.phone.sheet.h).toBeLessThanOrEqual(l.course.y);
      // Its close mark a finger's size.
      expect(tagsWith(markup, { "data-control": "sheet-close" }).length).toBe(1);
    }
  });
});

describe("the run's pages on a phone", () => {
  it("draws the act's map across: every stop where the layout stands it, a finger's size, the open ones the stops' controls", () => {
    for (const s of PHONES) {
      const { markup, model } = onPhone(frame("run"), s);
      const map = layerOf(model).map as MapFacts;
      const shape = acrossCentres(map, { x: 0, y: 0, w: 100, h: 100 });
      const rows = new Set([...shape.at.values()].map((p) => p.x)).size;
      const widest = Math.max(...[...new Set([...shape.at.values()].map((p) => p.x))].map((x) => [...shape.at.values()].filter((p) => p.x === x).length));
      const tiles = Number(/data-forge-tiles="(\d+)"/.exec(markup)?.[1] ?? 0);
      const l = phoneRunLayout(phoneRoom(s, onMap({ size: s }).past), { tiles, leftover: 0, rows, widest });
      const c = acrossCentres(map, { ...l.map, x: l.map.x + onMap({ size: s }).past });
      expect(c.stop, at(s)).toBeGreaterThanOrEqual(TAP);
      const stops = tagsWith(markup, { "data-stop": null });
      expect(stops.length, at(s)).toBe(map.stops.length);
      for (const t of stops) {
        const id = /data-stop="([^"]*)"/.exec(t)![1]!;
        const p = c.at.get(id)!;
        near(boxOf(t), { x: p.x - c.stop / 2, y: p.y - c.stop / 2, w: c.stop, h: c.stop }, `${at(s)} stop ${id}`);
      }
      // The open stops are the controls the desk's map draws.
      expect(tagsWith(markup, { "data-stop-been": "next" }).every((t) => /data-control="stop-/.test(t))).toBe(true);
      expect(tagsWith(markup, { "data-stop-been": "next" }).length).toBeGreaterThan(0);
      expect(markup).toContain('data-map-across=""');
    }
  });

  // Regression (2026-12-23): over the sign, as he stood, he lay on the place's name above the act's first row.
  it("stands who waits in the next fight under each sign he may be at, clear of the place's name and of the other signs", () => {
    const run = frame("run"), { mech } = run.inner.run;
    const woken = { ...run, inner: { ...run.inner, run: { ...run.inner.run, mech: { ...mech, [NOISE]: { act: run.inner.run.act, count: 3, next: { kind: "delve_wolf", level: 1 } } } } } } as DelveState;
    for (const s of PHONES) {
      const { markup } = onPhone(woken, s), signs = tagsWith(markup, { "data-stop": null }).map(boxOf), waits = tagsWith(markup, { "data-next-wait": "" });
      expect(waits.length, at(s)).toBeGreaterThan(0);
      for (const w of waits) {
        const left = Number(/left:([\d.]+)px/.exec(w)![1]), top = Number(/top:([\d.]+)px/.exec(w)![1]);
        const column = signs.filter((b) => Math.abs(b.x + b.w / 2 - left) < 1), over = column.filter((b) => b.y + b.h <= top + 1);
        expect(over.some((b) => Math.abs(b.y + b.h - top) <= 1), at(s)).toBe(true);
        expect(column.every((b) => over.includes(b) || b.y >= top + 18), at(s)).toBe(true);
      }
    }
  });

  // Regression (2026-12-23): in Act 3 a raise's three prices stood under each other beside its tiers, five lines in a tile
  // of 60 px, and every tile's name and last price were cut.
  it("says a raise's prices in one line that a card of the forge's column has room for beside its picture", () => {
    const run = frame("run");
    const deep = { ...run, inner: { ...run.inner, run: { ...run.inner.run, act: 3, mech: { ...run.inner.run.mech, course: { ore: { "2": 9, "3": 9, "4": 9 } } } } } } as unknown as DelveState;
    for (const s of PHONES) {
      const { markup } = onPhone(deep, s);
      const tiles = markup.split("data-tile-name").slice(1).map((t) => [...t.matchAll(/data-tile-ore="\d+:(\d+)"/g)].map((m) => m[1]!));
      expect(tiles.some((prices) => prices.length === 3), at(s)).toBe(true);
      // A price is its ore's 14 px, 2 px and its number; 4 px lie between two. The picture is 44 px, the frame and the room round the words 16.
      for (const prices of tiles) expect(prices.reduce((w, n) => w + 16 + textW(n.length, 13), 4 * (prices.length - 1)), at(s)).toBeLessThanOrEqual(COL_W - 8 - 44 - 16);
    }
  });

  it("stands the reward's cards at the layout's read face, Skip in the column", () => {
    for (const s of PHONES) {
      const { markup } = onPhone(frame("reward"), s);
      const cards = [...markup.matchAll(/data-card-zone="reward"/g)].length;
      expect(cards, at(s)).toBeGreaterThan(0);
      const widths = [...markup.matchAll(/data-zone="reward"[^>]*>(.*?)data-card-zone="reward"/gs)];
      expect(widths.length).toBeGreaterThan(0);
      // A card dealt onto the row, or taken off it, is cut only where the row scrolls (seen in a film, 2026-12-23).
      const row = tagsWith(markup, { "data-zone": "reward" })[0]!;
      expect(row.includes("overflow-y:hidden"), at(s)).toBe(row.includes("overflow-x:auto"));
      const skip = tagsWith(markup, { "data-move-on": "skip" });
      expect(skip.length, at(s)).toBe(1);
      expect(boxOf(skip[0]!).h).toBeGreaterThanOrEqual(TAP);
      expect(boxOf(skip[0]!).y).toBeGreaterThanOrEqual(0);
      expect(boxOf(skip[0]!).y + boxOf(skip[0]!).h).toBeLessThanOrEqual(s.h);
    }
  });

  it("stands the trader's cards at the layout's place and size, the take-out tile beside them", () => {
    for (const s of PHONES) {
      const { markup } = onPhone(frame("trader"), s);
      const o = engine.observe(frame("trader")), l = phoneTraderLayout(phoneRoom(s), { ...shelvesOf(stallOf(o, o.legal)!), line: "", leftover: 0 });
      // Her cards are drawn at the read face, not the desk's 152 by 212 where the room is short.
      expect(markup).toContain(`width:${l.face.w}px;height:${l.face.h}px`);
      expect(tagsWith(markup, { "data-drop": DROP.takeOut }).length, at(s)).toBe(1);
      // Its deck is not drawn until it is pressed.
      expect(tagsWith(markup, { "data-control": TAKE_OUT.open }).length, at(s)).toBe(1);
      expect(tagsWith(markup, { "data-region": "take-out" })).toEqual([]);
      expect(tagsWith(markup, { "data-move-on": "leave" }).length).toBe(1);
    }
    // The layouts these pages read stand whole on the shortest phone (test/phone-layout.test.tsx holds every size).
    expect(phoneRewardLayout(phoneRoom({ w: 712, h: 300 }), { kind: "fight", cards: 3, relics: 0, gains: 2, next: true, skip: true, tiles: 3, leftover: 0, relicChars: 0, openingChars: 0 }).cardsScroll).toBe(false);
  });
});

// ---- verify-r1: what a finger presses -------------------------------------------------------------------------------

/** The two phones these checks are drawn on: the shell's smallest and the kit's middle one. */
const TWO: readonly Size[] = [{ w: 712, h: 300 }, { w: 844, h: 390 }];
/** A tag that takes no press. */
const quiet = (tag: string): boolean => /pointer-events:none/.test(tag);
/** The titles a target lists (phone/hand.tsx `listsAttrs`). */
const listsOf = (tag: string): readonly string[] => (/data-lists="([^"]*)"/.exec(tag)?.[1] ?? "").replaceAll("&#x27;", "'").split(" | ").filter((x) => x !== "");

describe("what a finger presses on a phone (verify-r1)", () => {
  it("lists each forecast tag in its figure's column, the tag at its plate's foot, taking no press of its own", () => {
    let tagged = 0;
    for (const id of ["fight", "salt-row", "salt-crawlers"])
      for (const s of TWO) {
        const { markup, model, box } = onPhone(frame(id), s);
        const l = layoutOfModel(model, box);
        if (!isPhone(l)) throw new Error("no phone layout");
        const tags = tagsWith(markup, {}).filter((t) => t.includes(`aria-label="${AFTER_TITLE}:`));
        const lines = tagsWith(markup, { "data-marks-of": null }), foes = lines.filter((t) => innerDiv(markup, markup.indexOf(t)).includes(`aria-label="${AFTER_TITLE}:`));
        // Fault 1: a foe's tag lay in its line, which takes no press, and its column's words left it out.
        const listing = tagsWith(markup, { "data-column-of": null }).filter((t) => listsOf(t).includes(AFTER_TITLE));
        expect(listing.length, `${id} ${at(s)}`).toBe(tags.length);
        // Fault 4: a foe's wrapped under its plate, out of its column: it stands in its line, which takes no press. Wren's
        // stands at her plate's foot (2026-12-23: over the plates' tops they lay on the bodies).
        for (const t of foes) expect(t.includes('aria-hidden="true"') && t.includes("pointer-events:none"), `${id} ${at(s)}`).toBe(true);
        const hers = tags.filter(quiet), plate = l.figures[0]!.plate;
        expect(foes.length + hers.length, `${id} ${at(s)}`).toBe(tags.length);
        for (const t of hers) expect(boxOf(t).y, `${id} ${at(s)}`).toBe(plate.y + plate.h - 1);
        tagged += tags.length;
        // No column reaches over the course's top, where the blocks' marks are read.
        for (const t of tagsWith(markup, { "data-column-of": null })) expect(boxOf(t).y + boxOf(t).h, `${id} ${at(s)}`).toBeLessThanOrEqual(l.course.y);
      }
    expect(tagged).toBeGreaterThan(2);
  });

  it("lists on each plate all that its figure's column lists: the plate lies over the column, and its signs take no press", () => {
    let listed = 0;
    for (const id of ["fight", "fell-lit", "salt-row", "hall-menders"])
      for (const s of TWO) {
        const { markup } = onPhone(frame(id), s);
        for (const column of tagsWith(markup, { "data-column-of": null }).filter((t) => !t.includes('data-column-of="rim"'))) {
          const who = /data-column-of="([^"]*)"/.exec(column)![1]!, plate = tagsWith(markup, { "data-plate-of": who })[0]!;
          expect(listsOf(plate), `${id} ${who} ${at(s)}`).toEqual(listsOf(column));
          listed += listsOf(plate).length;
        }
      }
    expect(listed).toBeGreaterThan(20);
  });

  it("makes the rim one column, a finger's size, that lists each foe told there; the told foes take no press", () => {
    for (const s of TWO) {
      const { markup } = onPhone(frame(FRAME.fightWaits), s);
      const waiting = tagsWith(markup, { "data-waiting": null });
      expect(waiting.length, at(s)).toBeGreaterThan(0);
      expect(waiting.every(quiet), at(s)).toBe(true);
      const ids = waiting.map((t) => /data-waiting="([^"]*)"/.exec(t)![1]!);
      for (const id of ids) expect(tagsWith(markup, { "data-figure-tip": id }).every(quiet), `${at(s)} ${id}`).toBe(true);
      const rim = tagsWith(markup, { "data-column-of": "rim" });
      expect(rim.length, at(s)).toBe(1);
      expect(rim[0]!).toContain(`data-tip="${RIM_TITLE}"`);
      expect(listsOf(rim[0]!).filter((x) => x.endsWith(" is coming")).length, at(s)).toBe(ids.length);
      expect(Math.min(boxOf(rim[0]!).w, boxOf(rim[0]!).h), at(s)).toBeGreaterThanOrEqual(TAP);
    }
  });

  it("makes the things beside the course one tap that lists them, the things taking no press", () => {
    for (const s of TWO) {
      const { markup } = onPhone(frame("beside"), s);
      const things = tagsWith(markup, { "data-beside": null });
      expect(things.length, at(s)).toBeGreaterThan(1);
      expect(things.every(quiet), at(s)).toBe(true);
      const reach = tagsWith(markup, { "data-beside-reach": null });
      expect(reach.length, at(s)).toBe(1);
      expect(reach[0]!).toContain(`data-tip="${BESIDE_TITLE}"`);
      expect(listsOf(reach[0]!).length, at(s)).toBe(things.length);
      expect(Math.min(boxOf(reach[0]!).w, boxOf(reach[0]!).h), at(s)).toBeGreaterThanOrEqual(TAP);
    }
  });

  // delve-merge (2026-12-20, the phone checks): a block under a laid card reaches over nothing and lists nothing; the card
  // over it lists its marks, as a finger reaches the card and not the block.
  it("lists a block's marks and chips under the block, which reaches over its marks' row, or under the card laid over it; no mark takes a press", () => {
    let rows = 0;
    let covered = 0;
    let wall = false;
    for (const id of ["fight", "fell-woken", "beside", "salt-row", "hall-8-row", "tor", "fell-row", "two-folds"])
      for (const s of TWO) {
        const { markup } = onPhone(frame(id), s);
        const blockAt = (k: string): Rect => boxOf(tagsWith(markup, { "data-block": k })[0]!);
        const cards = tagsWith(markup, { "data-laid-tile": null }).map((t) => ({ tag: t, x: blockAt(/data-card-zone="block:(\d+)"/.exec(t)![1]!).x, w: boxOf(t).w }));
        for (const t of tagsWith(markup, { "data-marks-at": null })) {
          const k = /data-marks-at="(\d+)"/.exec(t)![1]!;
          expect(quiet(t), `${id} ${at(s)} marks ${k}`).toBe(true);
          const card = cards.find((c) => blockAt(k).x >= c.x && blockAt(k).x < c.x + c.w);
          expect(tagsWith(markup, { "data-block-reach": k }).length, `${id} ${at(s)} reach ${k}`).toBe(card === undefined ? 1 : 0);
          expect(listsOf(card?.tag ?? tagsWith(markup, { "data-block": k })[0]!).length, `${id} ${at(s)} block ${k}`).toBeGreaterThan(0);
          if (card !== undefined) covered++;
          rows++;
        }
        expect(tagsWith(markup, { "data-seam-row": null }).every(quiet), `${id} ${at(s)} seam`).toBe(true);
        wall ||= tagsWith(markup, { "data-block": null }).some((t) => listsOf(t).some((x) => / health$/.test(x)));
      }
    expect(rows).toBeGreaterThan(0);
    expect(covered).toBeGreaterThan(0);
    // A wall's chip lay half under its after tag in the Fell (fault 2): its words are the block's now.
    expect(wall).toBe(true);
  });

  it("lets the next fight's line take the tap, its heal's tag taking none", () => {
    let heals = 0;
    // delve-merge (2026-12-20): the lane's reward-boss frame is gone with its page (ADDENDUM 10 item 7); the act's end holds the tag.
    for (const id of ["reward-act-end"])
      for (const s of TWO) {
        const { markup } = onPhone(frame(id), s);
        const tags = tagsWith(markup, { "data-act-heal": null });
        expect(tags.every(quiet), `${id} ${at(s)}`).toBe(true);
        heals += tags.length;
        if (tags.length > 0) expect(tagsWith(markup, { "data-next-fight": null }).length).toBe(1);
      }
    expect(heals).toBeGreaterThan(0);
  });

  it("draws a mark's name, with Names on, at the phone's least text or more", () => {
    for (const s of TWO) {
      const { markup } = onPhone(frame("names-faces"), s, "mouse", (store) => store.setSettings({ labels: true }));
      const names = tagsWith(markup, { "data-label-of": null });
      expect(names.length, at(s)).toBeGreaterThan(0);
      for (const t of names) expect(Number(/font-size:([\d.]+)px/.exec(t)?.[1] ?? 99), `${at(s)} ${t}`).toBeGreaterThanOrEqual(11);
    }
  });

  it("says which card the crusher took on all of the crusher, a finger's size, the card's picture going down in it", () => {
    for (const s of TWO) {
      const { markup } = onPhone(frame("trader-removed"), s, "mouse", (store) => {
        const k = store.getSnapshot().legal.find((x) => x.action.t === "inner" && (x.action.action as { readonly t: string }).t === "removeCard")!.key;
        expect(store.press(k)).toBeNull();
      });
      const crusher = tagsWith(markup, { "data-removal": "used" });
      expect(crusher.length, at(s)).toBe(1);
      expect(Math.min(boxOf(crusher[0]!).w, boxOf(crusher[0]!).h), at(s)).toBeGreaterThanOrEqual(TAP);
      expect(tagsWith(markup, { "data-removed": null }).length, at(s)).toBe(1);
      const says = /aria-label="([^"]+) is out of your deck"/.exec(markup)?.[1];
      expect(says, at(s)).toBeDefined();
      expect(markup, at(s)).toContain(`The crusher took ${says}. It&#x27;s out of your deck for good.`);
    }
  });

  it("keeps the forge's head as tall as its words in a short panel, so its line never lies over the first raise", () => {
    // Its least height stood in for its words' own as a flex item, and a short panel shrank it to 44 under three lines.
    const rule = PHONE_CSS.split("\n").find((r) => r.includes('[data-region="forge"] > [role="img"] {'));
    expect(rule).toMatch(/flex: none/);
  });

  it("holds a boss's line off a phone's stage while the fight's opening stands", () => {
    // delve-merge (2026-12-20): the boss is gone to from the run page, its one stop (the lane's ADDENDUM 10 item 7), not
    // from a reward whose choice went straight into it.
    const into = (store: Store<Shape>): void => {
      const k = store.getSnapshot().legal.find((x) => x.action.t === "inner" && (x.action.action as { readonly t: string }).t === "travel")!.key;
      expect(store.press(k)).toBeNull();
    };
    for (const s of TWO) {
      const { markup } = onPhone(frame(FRAME.bossWay), s, "mouse", into);
      expect(markup, at(s)).toContain("data-opening=");
      expect(tagsWith(markup, { "data-stage-line": null }), at(s)).toEqual([]);
    }
  });

  // Regression (2026-12-23, seen at 844 by 390): its place was taken while no foe stood there yet, across the whole stage,
  // so the Great Tor rose under "THE GREAT TOR", and a plain fight's foe walked in under its name.
  it("lets a fight's opening down off the foes who have still to come in", () => {
    for (const s of TWO) {
      const clock = new ManualClock(), store = storeOn(frame(FRAME.bossWay), clock);
      store.setSettings({ speed: "normal" });
      const { markup, model, box } = onPhone(frame(FRAME.bossWay), s, "mouse", (on) => {
        on.press(on.getSnapshot().legal.find((x) => x.action.t === "inner" && (x.action.action as { readonly t: string }).t === "travel")!.key);
        for (let i = 0; i < 400 && ((on.getSnapshot().model as unknown as Model).view?.inner.encounter ?? null) === null; i++) clock.advance(10);
      }, store);
      expect(model.view?.inner.encounter?.enemies, `${at(s)}: nobody stands yet`).toEqual([]);
      const card = boxOf(tagsWith(markup, { "data-opening": null })[0]!);
      const l = layoutOfModel(model, box);
      const foes = l.figures.filter((f) => f.id !== HERO).map((f) => figureBox(f, figureAspect(look.figureArt("delve_tor" as never))));
      expect(foes.length, at(s)).toBeGreaterThan(0);
      for (const f of foes) expect(meets(card, f), `${at(s)}: ${JSON.stringify([card, f])}`).toBe(false);
    }
  });
});

describe("the words for the hand that plays", () => {
  it("pairs each mouse sentence with a finger's, and the desk's words still hold the mouse's", () => {
    expect(TOUCH_SAYS.map(([m]) => m)).toEqual(["Drag a card here to lay it."]);
    for (const [, touch] of TOUCH_SAYS) expect(touch).not.toMatch(/click|drag|hover|mouse/i);
  });

  it("says a finger's gesture on touch and a mouse's for a mouse, on the blocks", () => {
    const s = { w: 844, h: 390 };
    const touch = onPhone(firstFight(), s, "touch").markup;
    const mouse = onPhone(firstFight(), s, "mouse").markup;
    expect(touch).toContain(BLOCK_LINE_TOUCH);
    expect(touch).not.toContain("Drag a card here to lay it.");
    expect(mouse).toContain("Drag a card here to lay it.");
  });
});

// delve-merge (2026-12-20): what the lane added while the phone form was built (the event page, the keepers' things on
// her belt and on a reward), each given its phone arrangement: a finger's size, the text floors, nothing on hover alone.
describe("the lane's new parts on a phone (delve-merge)", () => {
  // Regression (the page looked at by hand at 750 by 340, 2026-12-22): it said "Keld raised Mattock to bluesilver." and
  // drew no Mattock.
  it("draws the card a night at the bunk went on, raised or burned, and says what became of it where it is held", () => {
    for (const work of ["sit", "burn"] as const) {
      let pick: NightCard | undefined;
      const { markup, model } = onPhone(frame(FRAME.rest), { w: 750, h: 340 }, "touch", (store) => {
        pick = nightsAt(store.obs())!.cards[work][0]!;
        store.send({ kind: "act", key: pick.key });
      });
      const from = markup.indexOf(`data-night-done="${work}"`);
      expect(from, work).toBeGreaterThan(0);
      const done = innerDiv(markup, from);
      const { card, n } = spentCard(model, model.obs!)!;
      expect(n, work).toBe(work === "burn" ? pick!.alike : undefined);
      expect(card.tier, work).toBe(pick!.card.tier + (work === "sit" ? 1 : 0));
      expect(tagsWith(done, { "data-card-zone": work === "sit" ? "sit" : "removed" }), work).toHaveLength(1);
      expect(done, work).toContain(html(spentWords(work, card, n)));
      expect(textOf(done), work).not.toContain(spentWords(work, card, n));
    }
  });

  it("draws an event's page laid out for a phone: its name and picture, each choice a finger tall with its signs and its sentence", () => {
    const s = frame(FRAME.bench);
    const ev = client.engine.observe(s).event;
    if (ev === undefined || ev.chose !== null) throw new Error("the bench's frame stands at no event waiting on its choice");
    for (const size of PHONES) {
      const { markup } = onPhone(s, size);
      expect(tagsWith(markup, { "data-region": "event", "data-form-page": "phone" }).length, at(size)).toBe(1);
      expect(tagsWith(markup, { "data-event-art": ev.id }).length, at(size)).toBe(1);
      const choices = tagsWith(markup, { "data-choice": null });
      expect(choices.length, at(size)).toBe(ev.choices.length);
      for (const t of choices) expect(Number(/min-height:([\d.]+)px/.exec(t)?.[1] ?? 0), `${at(size)} ${t}`).toBeGreaterThanOrEqual(TAP);
      expect(tagsWith(markup, { "data-signs": null }).length, at(size)).toBe(ev.choices.length);
      for (const c of ev.choices) {
        expect(markup, c.label).toContain(`data-tip="${html(c.label)}"`);
        // One that cannot be taken says why as well: a finger held on it reads the same as a mouse over it.
        expect(markup, c.label).toContain(`data-tip-line="${html(`${choiceLine(c)}${c.short === null ? "" : ` ${c.short}`}`)}"`);
      }
    }
  });

  it("says what came of an event's choice on a phone, and Go on a finger's size", () => {
    const after = frame(FRAME.cache);
    const done = client.engine.observe(after).event;
    if (done === undefined || done.chose === null) throw new Error("the cache's frame took no choice");
    for (const size of TWO) {
      const { markup } = onPhone(after, size);
      if (done.said !== null) expect(textOf(markup), at(size)).toContain(html(done.said));
      expect(tagsWith(markup, { "data-event-said": null }).length, at(size)).toBe(done.said === null ? 0 : 1);
      if (done.said === null) expect(tagsWith(markup, { "data-gave": null }).length, at(size)).toBe(1);
      const go = tagsWith(markup, { "data-move-on": "leave" });
      expect(go.length, at(size)).toBeGreaterThan(0);
      for (const t of go) expect(boxOf(t).h, `${at(size)} ${t}`).toBeGreaterThanOrEqual(TAP);
    }
  });

  it("hangs the keepers' things and her keepsakes on a phone's belt under one press a finger's size, each to be seen", () => {
    const s = frame(FRAME.barKit);
    const held = keepersHeld(client.engine.observe(s));
    expect(held.length).toBeGreaterThan(0);
    for (const size of TWO) {
      const { markup } = onPhone(s, size);
      expect(tagsWith(markup, { "data-kit": null }).length, at(size)).toBe(held.length);
      const row = tagsWith(markup, { "data-keepsakes": null });
      expect(row.length, at(size)).toBe(1);
      expect(row[0], at(size)).toContain("min-width:44px");
    }
  });

  it("shows the keeper's thing a fight gave on the phone's reward, a finger's size, its words on a tap", () => {
    const s = frame("reward");
    const inner = structuredClone(s.inner);
    inner.run.lastEncounter = { case: act3FightId(18), result: "victory", way: null, turns: 3 };
    inner.run.flags = [...inner.run.flags, KIT.dew];
    const won: DelveState = { ...s, inner };
    for (const size of PHONES) {
      const { markup } = onPhone(won, size);
      const tags = tagsWith(markup, { "data-kit-taken": KIT.dew });
      expect(tags.length, at(size)).toBe(1);
      expect(tags[0]).toContain(html("You took the menders' bucket."));
      expect(tags[0]).toContain(html(KIT_DOES.dew[client.engine.observe(won).king!.way]));
      expect(markup).toContain(`data-art="relic/${KIT.dew}"`);
    }
    expect(PHONE_CSS).toMatch(/\[data-kit-taken\][^{]*\{ min-height: 44px; min-width: 44px;/);
  });
});

describe("the row of raises at a won fight's foot on a phone", () => {
  // Regression (a run played by finger at 667 by 331, 2026-12-24): each card stood as wide as its words in one line, so a
  // Chisel's was wider than the row, and the end of its words and its price were in sight at no time.
  it("stands every card at every level no wider than the row shows, its words in two lines there", () => {
    const s = frame("reward"), cards = (Object.keys(KINDS) as KindKey[]).filter((k) => cardData(game, kindId(k)) !== null);
    for (const tier of [1, 2, 3]) {
      const inner = structuredClone(s.inner);
      inner.run.act = 3;
      inner.run.deck = Object.fromEntries(cards.map((k, i) => [String(i + 1), { uid: i + 1, card: kindId(k), tier, lifetime: "run", origin: String(i + 1) }])) as unknown as typeof inner.run.deck;
      inner.run.mech = { ...inner.run.mech, course: { ...(inner.run.mech?.["course"] as object), ore: { 1: 20, 2: 20, 3: 20, 4: 20 } } };
      for (const size of [{ w: 667, h: 331 }, { w: 844, h: 390 }]) {
        const { markup } = onPhone({ ...s, inner }, size), row = boxOf(tagsWith(markup, { "data-phone-forge": null })[0]!);
        const wide = /grid-template-columns:([\d.px ]+)/.exec(markup.slice(markup.indexOf("data-forge-tiles=")))![1]!.trim().split(" ").map(parseFloat);
        const tiles = markup.slice(markup.indexOf("data-forge-tiles=")).split(' data-strip="').slice(1, wide.length + 1);
        expect(tiles.length, at(size)).toBeGreaterThan(100);
        tiles.forEach((tile, i) => {
          const name = `${/^[^"]*/.exec(tile)![0]} at ${tier}, ${at(size)}`, [, tag, words] = /data-words="rules"([^>]*)>(.*)/s.exec(tile.split("</div>")[0]!)!, px = Number(/font-size:([\d.]+)px/.exec(tag!)![1]);
          expect(wide[i], name).toBeLessThanOrEqual(row.w - PHONE_STRIP);
          expect(px, name).toBeGreaterThanOrEqual(12);
          expect(wrap(textOf(words!).replaceAll("&#x27;", "'"), px, wide[i]! - LOW.pic - STRIP.round).lines, `${name}: ${textOf(words!)}`).toBeLessThanOrEqual(2);
        });
      }
    }
  });
});

describe("what the second touch player left open (delve-merge)", () => {
  // Fault (5e): a forge tile's own words, what the raise costs and what the card will read, were its desk tooltip; on a
  // phone the tile's hold opened its card's sheet, and the words opened nowhere. The sheet the hold opens says them.
  it("says a forge tile's words in the sheet its hold opens, for a raise the ore reaches and one it does not", () => {
    let held = 0;
    for (const id of [FRAME.forgePeek, FRAME.forgeAll]) {
      const s = frame(id);
      const raises = forgeRaises(client.engine.observe(s));
      expect(raises.length, id).toBeGreaterThan(0);
      for (const size of TWO)
        for (const r of raises) {
          const { markup } = onPhone(s, size, "touch", (store) => store.send({ kind: "local", msg: { t: "peek", card: r.card.uid as unknown as number } }));
          expect(tagsWith(markup, { "data-sheet-of": String(r.card.uid) }).length, `${id} ${at(size)} ${r.card.name}`).toBe(1);
          const words = offerWords(r);
          const note = /<div data-sheet-note=""[^>]*>(.*?)<\/div><\/div>/s.exec(markup);
          expect(note, `${id} ${at(size)} ${r.card.name}: no note in its sheet`).not.toBeNull();
          expect(textOf(note![1]!), `${id} ${at(size)}`).toContain(html(words.title));
          expect(textOf(note![1]!), `${id} ${at(size)}`).toContain(html(words.line));
          held++;
        }
    }
    expect(held).toBeGreaterThan(3);
  });

  // The forge offers every card (2026-12-22): a card that lifts the next one says in the same sheet how much more.
  it("shows a Cairn and a Once More as a raise makes them in the sheet its hold opens, and says there what it costs", () => {
    const s = frame(FRAME.forgeAll);
    const deck = Object.fromEntries(Object.entries(s.inner.run.deck).map(([uid, c], i) => [uid, i < 2 ? { ...c, card: kindId(i === 0 ? "cairn" : "swing"), tier: 1 } : c]));
    const with2: DelveState = { ...s, inner: { ...s.inner, run: { ...s.inner.run, deck } } };
    const raises = forgeRaises(client.engine.observe(with2)).filter((r) => r.card.name === "Cairn" || r.card.name === "Once More");
    expect(raises.map((r) => r.card.name).sort()).toEqual(["Cairn", "Once More"]);
    for (const size of TWO)
      for (const r of raises) {
        const { markup } = onPhone(with2, size, "touch", (store) => store.send({ kind: "local", msg: { t: "peek", card: r.card.uid as unknown as number } }));
        expect(textOf(/<div data-sheet-note=""[^>]*>(.*?)<\/div><\/div>/s.exec(markup)![1]!), at(size)).toBe(`${offerWords(r).title}${offerWords(r).line}`);
        const made = markup.slice(markup.indexOf(`data-peek-of="${r.card.uid}"`)), said = textOf(made.slice(made.indexOf(">") + 1));
        expect(/data-peek-tier="(\d+)"/.exec(made)![1], at(size)).toBe(String(r.to));
        expect(said.slice(0, 200), at(size)).toMatch(r.card.name === "Cairn" ? /the next one 1 more/ : /gains a ?level/);
      }
  });

  // Fault (the first act by finger, 2026-12-23): a tap on a marked word under a pair took the pair, and the first fight began.
  it("keeps the marked words under the first morning's pairs out of the buttons that take them", () => {
    const { markup } = onPhone(frame(FRAME.opening), PHONE_SIZES[0]!);
    const buttons = markup.match(/<button\b[\s\S]*?<\/button>/g) ?? [];
    expect(tagsWith(markup, { "data-pair-says": null }).length).toBe(3);
    expect(buttons.filter((b) => b.includes("data-pair-says")).length).toBe(0);
  });

  // Fault (the first act by finger, 2026-12-23): at the stonecutter's a tap on "Cairn", to read what one is, paid 45 gold for it.
  // Regression (a run played by finger, 2026-12-24): a finger's reach round a marked word went 6 px past the end of a card's
  // line, which counted as words wider than the face, so Set Aside and Drive Home were offered with no picture.
  it("keeps a finger's reach round a marked word of a card inside the card's lines", () => {
    const wide = PHONE_CSS.indexOf(`[data-form="phone"] .kw:not(.kw-in, .kw-link)::after { content: ""; position: absolute; inset: -14px -6px; }`), card = PHONE_CSS.indexOf(`[data-form="phone"] .card-text .kw::after { right: 0; }`);
    expect(wide).toBeGreaterThan(-1);
    // The two weigh the same, so the later one holds.
    expect(card).toBeGreaterThan(wide);
  });

  it("reads a marked word of an event's choice to a finger, and leaves the mouse's click and a tap beside the word to the choice", () => {
    const button = {};
    const chooses = (pointerType: string | undefined, onWord: boolean): boolean => {
      let goes = true;
      const e = { currentTarget: { closest: () => button }, target: { closest: () => (onWord ? {} : null) }, nativeEvent: { pointerType }, preventDefault: () => {}, stopPropagation: () => void (goes = false) };
      readsFirst({ title: "Buy a Cairn", line: "Pay 45 gold, get a Cairn." }).onClickCapture(e as unknown as Parameters<ReturnType<typeof readsFirst>["onClickCapture"]>[0]);
      return goes;
    };
    expect([chooses("touch", true), chooses("touch", false), chooses("mouse", true)]).toEqual([false, true, true]);
    expect(tips.get()?.words.title).toBe("Buy a Cairn");
    tips.clear();
    // Regression (2026-12-24): a click the page makes for a tap says nothing of what pressed it, and bought.
    const was = inputKind();
    try {
      setInputKind("touch");
      expect([chooses(undefined, true), chooses(undefined, false), chooses("mouse", true)], "by finger last").toEqual([false, true, true]);
      expect(tips.get()?.words.title).toBe("Buy a Cairn");
      setInputKind("mouse");
      expect(chooses(undefined, true), "by mouse last").toBe(true);
    } finally {
      setInputKind(was);
      tips.clear();
    }
  });

  it("has no marked word on any event's page that presses its choice, in every act it comes in, with gold and without", () => {
    const signs = new Map<string, number>();
    for (const ev of EVENTS)
      for (const act of ev.acts)
        for (const gold of [0, 200]) {
          const buttons = buttonsOf(onPhone(eventAt(ev.id, { act, gold }), PHONE_SIZES[0]!, "touch").markup);
          expect(buttons.map(pressing).filter((b) => b.includes("data-names-card") || b.includes("data-keyword")), `${ev.id}, act ${act}, ${gold} gold`).toEqual([]);
          signs.set(ev.id, (signs.get(ev.id) ?? 0) + buttons.join("").split("data-signs=").length - 1);
        }
    // Each event with choices has their signs in them, so the page was drawn and looked at.
    expect(EVENTS.filter((e) => e.choices.length > 0 && signs.get(e.id) === 0).map((e) => e.id)).toEqual([]);
  });

  // Regression (the stall by finger, 2026-12-23): a tap on a marked word of a keepsake for sale bought it.
  it("has no marked word on any page of the game that presses the action whose button it stands in", () => {
    frame("fight");
    const pressed = staged!.flatMap((f) => (f.save === null ? [] : buttonsOf(onPhone(frame(f.id), PHONE_SIZES[0]!, "touch").markup).filter((b) => / data-action-key="/.test(b) && / data-(?:keyword|names-card)=/.test(pressing(b))).map((b) => `${f.id}: ${/ data-action-key="([^"]*)"/.exec(b)![1]}`)));
    expect(pressed).toEqual([]);
    expect(buttonsOf(onPhone(frame("trader"), PHONE_SIZES[0]!, "touch").markup).filter((b) => b.includes("data-keepsake-ware") && b.includes("data-reads-first")).length).toBeGreaterThan(0);
  });

  // Fault (5d): at 800 and 750 the opening's two lines took the whole column, the forge drew nothing, and its line of
  // what a raise takes here was missing. A save of before the pairs (2026-12-22) offers each card alone; the pairs'
  // opening leaves out a forge that can raise nothing, as the desk's opening does; since 2026-12-23 both do.
  it("draws the forge under the opening's lines on every phone where the opening's cards come alone and the ore pays for a raise, and none where it pays for none", () => {
    const paired = frame(FRAME.opening);
    const s = structuredClone(paired);
    const choice = s.inner.screen.screen === "reward" ? s.inner.screen.queue[0] : undefined;
    if (choice?.choice !== "card") throw new Error("the opening offers no cards");
    for (const offer of choice.options) delete (offer as { partner?: unknown }).partner;
    const held: DelveState = { ...s, inner: { ...s.inner, run: { ...s.inner.run, mech: { ...s.inner.run.mech, course: { ore: { 2: 9 } } } } } };
    const open = client.engine.observe(held);
    expect(forgeOffers(open, open.legal).length).toBeGreaterThan(0);
    for (const size of PHONES) {
      for (const [what, none] of [["pairs", paired], ["cards alone", s]] as const) expect(tagsWith(onPhone(none, size).markup, { "data-phone-forge": null }).length, `${at(size)}, ${what}`).toBe(0);
      const { markup } = onPhone(held, size);
      expect(tagsWith(markup, { "data-phone-forge": null }).length, at(size)).toBe(1);
      const lines = boxOf(tagsWith(markup, { "data-opening-lines": null })[0]!);
      const forge = boxOf(tagsWith(markup, { "data-phone-forge": null })[0]!);
      expect(forge.y, at(size)).toBeGreaterThanOrEqual(lines.y + lines.h);
      expect(forge.y + forge.h, at(size)).toBeLessThanOrEqual(size.h);
      // Fault: at 800 and 750 the forge kept only its head's room, a 44 px window whose tiles a finger scrolled through
      // a strip no taller than its own head; it keeps a tile's room under the head (delve-merge, 2026-12-20).
      expect(forge.h, at(size)).toBeGreaterThanOrEqual(FORGE_LEAST + TILE.h + 4);
    }
  });

  // Fault (5a, 5b): the marks over the blocks and the seam's chip take no press on a phone, but kept the shell's press room
  // round each chip, a tap's size: hall-8-row's last row of marks stood wider than the block it was scaled for, its seam
  // chip past the course's end and out of the block's reach (WebKit's tap at its centre opened nothing, 844), and with
  // Names on the seam's chip stood a tap tall over the first foe's plate (names-faces, 750 and 844).
  it("gives the course's quiet chips back their press room on a phone, and stands the last block's marks from its right edge", () => {
    expect(PHONE_MARKS_CSS).toMatch(/\[data-marks-at\] \[role="img"\], \[data-seam-row\] \[role="img"\] \{ min-width: auto !important; min-height: auto !important; margin-top: 0 !important; margin-bottom: 0 !important; \}/);
    for (const id of ["hall-8-row", "names-faces"])
      for (const s of TWO) {
        const { markup } = onPhone(frame(id), s);
        expect(markup.includes(PHONE_MARKS_CSS) || markup.includes(html(PHONE_MARKS_CSS)), `${id} ${at(s)}`).toBe(true);
      }
    const { markup } = onPhone(frame("hall-8-row"), { w: 844, h: 390 });
    const last = tagsWith(markup, { "data-marks-at": "7" });
    expect(last.length).toBe(1);
    expect(last[0]).toContain("justify-content:flex-end");
    if (last[0]!.includes("transform:scale")) expect(last[0]).toContain("transform-origin:right center");
    // The seam's chip on its block stands in the marks' row, its top the row's, not 30 px over the face.
    for (const s of PHONES) {
      const { markup: m, model, box } = onPhone(frame("names-faces"), s);
      const l = layoutOfModel(model, box);
      const seam = tagsWith(m, { "data-seam-row": null });
      expect(seam.length, at(s)).toBe(1);
      expect(boxOf(seam[0]!).y, at(s)).toBe(-l.course.marks);
    }
  });

  // Regression (2026-12-23, four foes at 844 by 390): a foe's Guard was written 11 px high in a shield 14 px wide, and could
  // hardly be read. As asked: "at least 15.5 px in their plates".
  it("writes every figure's Guard at 15.5 px, in a shield as wide as its number with the health beside it", () => {
    const guards = [8, 14, 120, 45];
    const f = foeFight(["bearer", "crawler", "hound", "thief"].map((key) => ({ key })), ["pick", null, null, null, null], { hard: true, before: (es) => {
      es.enc.enemies.forEach((e, i) => (e.block = guards[i]!));
      es.enc.player.block = 24;
    } });
    for (const s of PHONES) {
      const { markup } = onPhone({ inner: f.s, row: [] } as unknown as DelveState, s);
      const shields = tagsWith(markup, { "data-plate-of": null }).map((tag) => ({ room: Number(/padding-left:([\d.]+)px/.exec(tag)?.[1]), said: /data-value-of="[^"]*\.block"[^>]*font-size:([\d.]+)px[^>]*>(\d+)</.exec(innerDiv(markup, markup.indexOf(tag))) }));
      expect(shields.map((x) => Number(x.said?.[2])).sort((a, b) => a - b), at(s)).toEqual([24, ...guards].sort((a, b) => a - b));
      for (const { room, said } of shields) {
        expect(Number(said![1]), at(s)).toBeGreaterThanOrEqual(15.5);
        expect(room, `${at(s)}: ${said![2]}`).toBeGreaterThan(said![2]!.length * 0.56 * 15.5 + 6);
      }
    }
  });

  // Regression (2026-12-23, four wolves at 844 by 390): two rows of signs over each plate covered the wolves' bodies. As
  // asked: "BODIES FIRST ... No box over a head or over a body", "nothing hides behind dots: a small number says how many
  // more there are", with four of the widest foes of Act 2 and Act 3 side by side.
  it("stands nothing over a body: a foe's blow over its head, its signs in its plate under its health, and a count of the rest", () => {
    const four = (keys: readonly string[], lit: boolean): DelveState => {
      const f = foeFight(keys.map((key) => ({ key })), ["pick", "mattock", null, "pick", null], { hard: true, lit, before: (es) => {
        for (const e of es.enc.enemies) e.statuses = { ...e.statuses, rise: 4, cracks: 12, exposed: 2 } as never;
      } });
      return { inner: f.s, row: [[0, 0], [1, 1], [3, 4]].map(([i, at]) => ({ uid: f.uids[i!] as unknown as number, at: at! })) } as unknown as DelveState;
    };
    const stood: [string, DelveState][] = [
      ...["fight", "salt-crawlers", "salt-shore", "names-faces", "hall-menders", "fell-broken", "encounter-delve_a2_ravine"].map((id): [string, DelveState] => [id, frame(id)]),
      ...[true, false].flatMap((lit): [string, DelveState][] => [["the widest of Act 2", four(["crawler", "shell", "climber", "eel"], lit)], ["the widest of Act 3", four(["hound", "thief", "hungry", "bearer"], lit)]]),
    ];
    let more = 0;
    for (const [name, state] of stood)
      for (const s of PHONES) {
        const { markup, model, box } = onPhone(state, s);
        const l = layoutOfModel(model, box);
        if (!isPhone(l)) throw new Error("no phone layout");
        // Her lights stand under her health, at the left of what her next turn finds of her: beside her bar they lay on the red "→ 0".
        const hers = tagsWith(markup, { "data-line-of": "hero" })[0]!;
        expect(boxOf(hers).y, `${name} ${at(s)}`).toBeGreaterThanOrEqual(l.figures[0]!.plate.y + 20);
        expect(innerDiv(markup, markup.indexOf(hers)), `${name} ${at(s)}`).toContain('data-status="lamp"');
        expect(innerDiv(markup, markup.indexOf(tagsWith(markup, { "data-plate-of": "hero" })[0]!)), `${name} ${at(s)}`).not.toContain("data-status-of");
        for (const f of l.figures.slice(1)) {
          const what = `${name} ${at(s)} ${f.id}`, top = f.feet.y - f.height;
          const line = tagsWith(markup, { "data-marks-of": f.id })[0]!, r = boxOf(line);
          expect(r.x >= f.plate.x && r.x + r.w <= f.plate.x + f.plate.w && r.y >= f.plate.y + 20 && r.y + r.h <= f.plate.y + f.plate.h, `${what}: line ${JSON.stringify(r)} plate ${JSON.stringify(f.plate)}`).toBe(true);
          expect(line, what).toContain("flex-wrap:nowrap");
          expect(f.plate.y, what).toBeGreaterThanOrEqual(f.feet.y);
          // Over its head its blow or one sign, clear of it and under the run bar.
          const head = tagsWith(markup, { "data-head-of": f.id });
          if (head.length > 0) {
            const chips = [...innerDiv(markup, markup.indexOf(head[0]!)).matchAll(/data-chip-glyph="([^"]*)"/g)].map((m) => m[1]!);
            expect(chips.length === 1 || chips.every((g) => ["hit", "reach", "behind", "unread"].includes(g)), `${what}: ${chips.join(" ")}`).toBe(true);
            expect(headFoot(markup, f.id).foot, what).toBeLessThanOrEqual(top);
          }
          // It says nothing of what it leaves out (2026-12-24, as asked: "4 more" was read as four more foes), and its column lists that.
          const under = innerDiv(markup, markup.indexOf(line));
          expect(under.replace(/<[^>]*>/g, " "), what).not.toMatch(/more|\+\d/);
          expect(under, what).not.toMatch(/data-mark="(front|lit|dark|night)"/);
          const lists = listsOf(tagsWith(markup, { "data-column-of": f.id })[0]!);
          expect(lists.some((x) => x === "Lit" || x.startsWith("In the d")), `${what}: ${lists.join(" | ")}`).toBe(true);
          more++;
        }
        expect(markup, name).not.toContain("…");
      }
    expect(more).toBeGreaterThan(20);
  });

  it("stands those words whole under the sheet's face on every phone, the line at the rules' size or more", () => {
    for (const id of [FRAME.forgePeek, FRAME.forgeAll, FRAME.forgeRoots]) {
      const o = client.engine.observe(frame(id));
      for (const size of PHONES) {
        const note = phoneCardSheet({ x: 0, y: 0, w: size.w, h: size.h }).note;
        expect(note, `${id} ${at(size)}`).not.toBeNull();
        for (const r of forgeRaises(o)) {
          const have = r.ore === null ? 0 : (o.ore[String(r.ore.metal)] ?? 0);
          const words = offerWords(r);
          const line = `${r.ore === null || have >= r.ore.n ? "" : `You need ${r.ore.n - have} more ${metalName(r.ore.metal)} ore for it. `}${words.line}`;
          expect(noteHolds(note!, words.title, line), `${id} ${at(size)} ${words.title}: ${line}`).not.toBeNull();
        }
      }
    }
  });
});

// ---- delve-merge, ADDENDUM-5: the lane's Trader (b5251c643) on a phone ----------------------------------------------

describe("the lane's Trader on a phone (delve-merge, ADDENDUM-5; LN538, LN539, LN541)", () => {
  const rich = (s: DelveState, gold: number): DelveState => ({ ...s, inner: { ...s.inner, run: { ...s.inner.run, gold } } });
  const removeKeys = (s: DelveState) => engine.observe(s).legal.filter((l) => l.action.t === "inner" && l.action.action.t === "removeCard");

  it("stands her four cards to trade for, her own two under their caption and her three keepsakes, and the pack beside them", () => {
    for (const s of PHONES) {
      const st = rich(frame(FRAME.trader), 999);
      const fence = fenceOf(st);
      const { markup } = onPhone(st, s);
      const l = phoneTraderLayout(phoneRoom(s), { first: 4, own: 2, keepsakes: fence.relics.length, line: "", leftover: 0 });
      // Each card stands on its shelf's zone, at the read face (its rules at 12 px), every ware where the layout puts it.
      expect(tagsWith(markup, { "data-zone": "shop" }).length, at(s)).toBe(4);
      expect(tagsWith(markup, { "data-zone": "own" }).length, at(s)).toBe(2);
      expect(tagsWith(markup, { "data-caption": "own" }).length, at(s)).toBe(1);
      expect(fence.relics.length).toBe(3);
      const wares = tagsWith(markup, { "data-keepsake-ware": null });
      expect(wares.length, at(s)).toBe(3);
      for (const w of wares) expect(Math.min(boxOf(w).w, boxOf(w).h), `${at(s)} ${w}`).toBeGreaterThanOrEqual(TAP);
      expect(l.wares.length).toBe(9);
      for (const w of l.wares) expect(Math.min(w.r.w, w.r.h), at(s)).toBeGreaterThanOrEqual(TAP);
      // Every price is drawn, a keepsake's whether or not the gold reaches it.
      for (const r of fence.relics) expect(markup, `${at(s)} ${r.name}`).toContain(`<span>${r.price}</span>`);
      // Every kind of card in the pack stands in the column at least a finger tall, dragged across onto a ware.
      const pack = tagsWith(markup, { "data-pack-card": null });
      expect(pack.flatMap((t) => /data-pack-card="([\d ]+)"/.exec(t)![1]!.split(" ")).length, at(s)).toBe(Object.keys(st.inner.run.deck).length);
      for (const t of pack) expect(t, at(s)).toContain("touch-action:pan-y");
      expect(STRIP.least).toBeGreaterThanOrEqual(TAP);
      // Where her shelf is wider than the room it scrolls across, inside the room.
      const shelf = tagsWith(markup, { "data-shelves": null });
      expect(shelf.length).toBe(1);
      expect(shelf[0]!.includes("overflow-x:auto"), at(s)).toBe(l.shelfScrolls);
    }
  });

  it("says what each keepsake does at rest, in its ware, whole at every phone", () => {
    const st = rich(frame(FRAME.trader), 10);
    const fence = fenceOf(st);
    const { markup } = onPhone(st, { w: 844, h: 390 });
    for (const r of fence.relics) expect(markup, r.name).toContain(html(r.text));
    // The longest keepsake's name and words of the game's whole pool stand in a ware at every phone.
    const relics = Object.values(gameForRun(game, {}).content.relics ?? {});
    for (const s of PHONES) {
      const l = phoneTraderLayout(phoneRoom(s), { first: 4, own: 2, keepsakes: 3, line: "", leftover: 0 });
      for (const r of relics) {
        const w = wrap(`${r.name} ${r.says ?? ""}`, 12, l.keepsake.w - 12);
        expect(w.fits && 6 + KEEPSAKE_PIC + 4 + w.lines * lineH(12) + 6 <= l.keepsake.h, `${at(s)} ${r.name}`).toBe(true);
      }
    }
  });

  it("opens the deck only on a press of the crusher, and Back, a finger's size, shuts it with nothing taken", () => {
    const st = rich(frame(FRAME.trader), 999);
    for (const s of PHONES) {
      const shut = onPhone(st, s).markup;
      const offer = tagsWith(shut, { "data-control": TAKE_OUT.open });
      expect(offer.length, at(s)).toBe(1);
      // The press is the whole of its picture, a finger's size.
      const crusher = boxOf(tagsWith(shut, { "data-removal": "open" })[0]!);
      expect(offer[0], at(s)).toContain(`width:${crusher.w}px;height:${crusher.h}px`);
      expect(Math.min(crusher.w, crusher.h), at(s)).toBeGreaterThanOrEqual(TAP);
      expect(shut).not.toContain('data-region="take-out"');
      // The harness reaches a card of her deck through the tile, the first control of its gesture (gestures.tsx `via`).
      for (const l of removeKeys(st)) expect(client.gestures(l, engine.observe(st))).toMatchObject({ via: [`[data-control="${TAKE_OUT.open}"]`, expect.stringContaining("pick-out:")] });
      let was = { gold: 0, deck: 0 };
      const open = onPhone(st, s, "touch", (store) => {
        const run = store.getSnapshot().obs!.inner.run;
        was = { gold: run.gold, deck: run.deck.length };
        store.send({ kind: "local", msg: OPEN_REMOVAL });
      }).markup;
      expect(open).toContain('data-region="take-out"');
      const back = tagsWith(open, { "data-control": WAY_BACK });
      expect(back.length, at(s)).toBe(1);
      expect(back[0], at(s)).toContain(`min-height:${TAP}px`);
      // Cards just alike stand once.
      const kinds = new Set(removeKeys(st).map((l) => { const g = client.gestures(l, engine.observe(st)); return g.kind === "click" ? g.via?.at(-1) : undefined; }));
      expect(open.split('data-control="pick-out:').length - 1, at(s)).toBe(kinds.size);
      // Regression (every sign held by a finger, 2026-12-23): held, a card of the opened deck said nothing.
      for (const row of open.split('data-control="pick-out:').slice(1)) expect(row.split("</button>")[0], at(s)).toMatch(/data-tip="[^"]+"/);
      // Regression (his phone, 2026-12-22; gfx/input/phone-play.touch.spec.ts): a second quick tap where the tile had been
      // landed on a card of the deck it opened, and took it out. No removal is on the page before a card is picked.
      expect(open, at(s)).not.toContain('data-action-key="inner:removeCard');
      // Her page stands under it, out of a finger's reach.
      expect(open).toMatch(/<div inert="" aria-hidden="true"/);
      let after = { gold: -1, deck: -1 };
      const again = onPhone(st, s, "touch", (store) => {
        store.send({ kind: "local", msg: OPEN_REMOVAL });
        store.send({ kind: "local", msg: SHUT_REMOVAL });
        const run = store.getSnapshot().obs!.inner.run;
        after = { gold: run.gold, deck: run.deck.length };
      }).markup;
      expect(again).not.toContain('data-region="take-out"');
      expect(after).toEqual(was);
    }
  });

  // 2026-12-22: under the pack, a finger on its way to the tile scrolled the pack, and the card was never lifted.
  it("stands the crusher across from the pack, a finger's size, with its price and why no card may go", () => {
    for (const [gold, stock] of [[999, "open"], [40, "short"]] as const)
      for (const s of PHONES) {
        const st = rich(frame(FRAME.trader), gold);
        const { markup } = onPhone(st, s, "touch");
        const tile = tagsWith(markup, { "data-removal": stock });
        expect(tile.length, at(s)).toBe(1);
        const pack = tagsWith(markup, { "data-list": "pack" })[0]!;
        expect(boxOf(tile[0]!).x + boxOf(tile[0]!).w, at(s)).toBeLessThan(boxOf(pack).x);
        expect(Math.min(boxOf(tile[0]!).w, boxOf(tile[0]!).h), at(s)).toBeGreaterThanOrEqual(TAP);
        expect(markup).toContain(html(removalLine(stock, fenceOf(st).removalPrice, gold)));
        expect(markup).toContain(`<span>${fenceOf(st).removalPrice}</span>`);
      }
  });
});

// ---- delve-merge, ADDENDUM-5: the lane's gold range (0b1f1e910) on a phone -----------------------------------------

describe("a fight's gold as a range on a phone (delve-merge, ADDENDUM-5; LN540)", () => {
  it("names the range on every stop of the phone's map that pays gold, never one number, each a finger's tap", () => {
    for (const act of [1, 2] as const) {
      const base = frame(FRAME.runElite);
      const inner = structuredClone(base.inner);
      inner.run.act = act;
      inner.run.map = makeMap(game, inner.run, act);
      for (const s of PHONES) {
        const { markup } = onPhone({ ...base, inner }, s);
        // A stop that pays gold says how much (a fight's); the Trader's says what gold does there.
        const stops = tagsWith(markup, { "data-stop": null }).filter((t) => /data-tip-line="[^"]*\d+ (to \d+ )?gold/.test(t));
        expect(stops.length, `act ${act} ${at(s)}`).toBeGreaterThan(0);
        for (const t of stops) {
          const tip = /data-tip-line="([^"]*)"/.exec(t)![1]!;
          expect(tip, `act ${act} ${at(s)}`).toMatch(/\b\d+ to \d+ gold/);
          expect(tip.replaceAll(/\d+ to \d+ gold/g, ""), `act ${act} ${at(s)}`).not.toMatch(/\d+ gold/);
          expect(Math.min(boxOf(t).w, boxOf(t).h), `act ${act} ${at(s)} ${t}`).toBeGreaterThanOrEqual(TAP);
        }
      }
    }
  });
});

// ---- delve-merge: the title's style by form --------------------------------------------------------------------------

describe("the title's style by form (delve-merge)", () => {
  // Regression: on a phone a hover lit a button a finger had tapped, and left it lit.
  it("lights a button under a pointer on a desk alone", () => {
    const title = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    const at = (box: ReturnType<typeof phoneBox>) => renderToStaticMarkup(createElement(StoreContext.Provider, { value: title as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }))));
    const d = boxFor({ w: 1440, h: 900 });
    if (!d.ok) throw new Error("no desk box");
    expect(at(d.box)).toMatch(/\.mine-title [^{}]*:hover/);
    const phone = at(phoneBox({ w: 844, h: 390 }));
    expect(phone).toContain('data-control="new-regular"');
    expect(phone).not.toMatch(/\.mine-title [^{}]*:hover/);
  });
});

describe("a foe's intent as a finger presses it (delve-merge, the phone checks)", () => {
  // Regression (2026-12-20, screen.phone-press-size): in the ravine's fight two foes' rows of two chips stood over each
  // other's ends, the row's gap past each chip's tap: e1's "Passes walls" gave a finger 38.5 of its 44 px at 800 and 750.
  // On a phone each chip is a tap wide already, so the row draws none, and neighbouring rows stand a row apart.
  it("draws a foe's intent's chips with no gap between them, and neighbouring foes' rows clear of each other", () => {
    let rows = 0;
    for (const s of PHONES) {
      const { markup } = onPhone(frame("encounter-delve_a2_ravine"), s);
      const heads = tagsWith(markup, { "data-head-of": null }).map((t) => figOf(t, "data-head-of")).map((id) => ({ id, x: headFoot(markup, id).x }));
      expect(heads.length, at(s)).toBeGreaterThan(1);
      const chips = (id: string): number => (markup.split(`data-intent-of="${id}"`)[1]!.split("</div>")[0]!.match(/data-chip-glyph=/g) ?? []).length;
      for (const row of tagsWith(markup, { "data-intent-of": null })) {
        // A row too wide for its place is one plate and one press, its marks a gap apart on it (test/head-rows.test.tsx).
        if (row.includes("data-intent-joined")) continue;
        expect(row, at(s)).toContain("gap:0");
        rows++;
      }
      for (let k = 1; k < heads.length; k++) expect(heads[k]!.x - heads[k - 1]!.x, `${at(s)} ${heads[k - 1]!.id} to ${heads[k]!.id}`).toBeGreaterThanOrEqual(((chips(heads[k - 1]!.id) + chips(heads[k]!.id)) / 2) * TAP);
    }
    expect(rows).toBeGreaterThan(0);
  });
});

describe("the marks over the course at the phone's floor (delve-merge, the phone checks)", () => {
  // The shell's chip draws its number at 18 u, a row's chips at u 0.7: a row's smallest words.
  const SMALLEST = 18 * 0.7;
  // Regression (2026-12-20, screen.phone-fits): a row of marks too wide for its block shrank to the desk's least, 0.65, and
  // on a phone drew its numbers under the phone's 11 px (hall-8-row's "8" at 9.87, example-1's "1" at 10.11).
  it("shrinks a row of marks on a phone no further than keeps a chip's number at 11 px where it has the room", () => {
    let shrunk = 0;
    // example-1's second row has the room on the kit's four phones; at 712 by 300 it gives way to the row beside it.
    // Regression (2026-12-20, screen.phone-fits): example-2's last row had no room before it and drew its "1" at 8.65 px;
    // it stands on into the room after the course's end.
    for (const [id, sizes] of [["hall-8-row", PHONES], ["example-1", PHONE_SIZES], ["example-2", PHONES]] as const)
      for (const s of sizes) {
        const { markup } = onPhone(frame(id), s);
        for (const t of tagsWith(markup, { "data-marks-at": null })) {
          const k = Number(/data-marks-scale="([\d.]+)"/.exec(t)![1]);
          expect(k * SMALLEST, `${id} ${at(s)} ${t.slice(0, 60)}`).toBeGreaterThanOrEqual(11);
          if (k < 1) shrunk++;
        }
      }
    expect(shrunk).toBeGreaterThan(0);
  });

  // At the phone's floor alone, example-2's last row (a fire twice, the face's take and its noise) stood over the row of
  // the block before it at 750: a row the floor would stand over its neighbour's shrinks as far as clears it.
  it("stands no row over its neighbour's: one that would shrinks as far as clears it, never under the desk's least", () => {
    const c = { block: 50, gap: 4 };
    const room = c.block + c.gap;
    const ends = (at: number, w: number, r: MarksRow): { readonly l: number; readonly r: number } => {
      const x = at * room;
      const a = anchorOf(r.side).justifyContent;
      const k = r.scale;
      return a === "flex-end" ? { l: x + c.block - w * k, r: x + c.block } : a === "flex-start" ? { l: x, r: x + w * k } : { l: x + c.block / 2 - (w * k) / 2, r: x + c.block / 2 + (w * k) / 2 };
    };
    // Alone, a wide row keeps the floor.
    expect(phoneMarksScales([{ at: 2, w: 2 * room }], c, 5, PHONE_MARKS_LEAST, MARKS_LEAST, 4).get(2)!.scale).toBe(PHONE_MARKS_LEAST);
    expect(marksAnchor(3, 4)).toEqual(anchorOf("right"));
    // Beside a row, it clears it.
    for (const w of [70, 90, 120, 160]) {
      const rows = [{ at: 2, w: 34 }, { at: 3, w }];
      const k = phoneMarksScales(rows, c, 4, PHONE_MARKS_LEAST, MARKS_LEAST, 4);
      expect(k.get(3)!.scale, `w ${w}`).toBeGreaterThanOrEqual(MARKS_LEAST);
      expect(k.get(3)!.side).toBe("right");
      if (k.get(3)!.scale > MARKS_LEAST) expect(ends(3, w, k.get(3)!).l - ends(2, 34, k.get(2)!).r, `w ${w}`).toBeGreaterThanOrEqual(4);
    }
  });

  // Regression (2026-12-22, the last fight at 750 by 340): over the first block "1", the sign of a second fire and "×2"
  // stood wider than the block at the least scale, and the next block's 17 lay over the 2.
  it("ends the mark of a card that fires twice before the next block's, whatever the course's length", () => {
    const next = rowMarksWidth(undefined, null, null, null, null, [{ glyph: "hit", n: 17, title: "", line: "" }], [], true);
    for (const s of PHONES)
      for (let len = 3; len <= 12; len++) {
        const c = phoneFightLayout({ size: s }, [1, 2], 0, len, 0).course;
        const w = rowMarksWidth({ times: 2 }, null, null, null, null, [], [], true);
        const k = phoneMarksScales([{ at: 0, w }, { at: 1, w: next }], c, len, PHONE_MARKS_LEAST, MARKS_LEAST, 0);
        const from = c.block + c.gap + c.block / 2 - (next * k.get(1)!.scale) / 2;
        expect(w * k.get(0)!.scale, `${at(s)}, ${len} blocks`).toBeLessThanOrEqual(from);
      }
  });

  // Regression (2026-12-20, screen.phone-fits at the kit's four phones): example-2's last row, a fire twice and the face's
  // take, had no room before it and shrank under the phone's floor, while the course's window had room after its end.
  it("stands the last block's row on into the room after the course, at the floor or whole, clear of the row before", () => {
    const c = { block: 50, gap: 4 };
    const room = c.block + c.gap;
    for (const w of [70, 90, 120, 160]) {
      const rows = [{ at: 2, w: 34 }, { at: 3, w }];
      const k = phoneMarksScales(rows, c, 4, PHONE_MARKS_LEAST, MARKS_LEAST, 4, 300);
      expect(k.get(3), `w ${w}`).toEqual({ scale: 1, side: "left" });
      // It starts at its own block's left edge: the row before ends short of it.
      expect(3 * room - (2 * room + c.block / 2 + 34 / 2), `w ${w}`).toBeGreaterThanOrEqual(4);
      // With a short tail, only a row that ends inside it at the floor stands on into it: none stands past the window.
      const short = phoneMarksScales(rows, c, 4, PHONE_MARKS_LEAST, MARKS_LEAST, 4, 10).get(3)!;
      if (short.side === "left") expect(w * short.scale, `w ${w}`).toBeLessThanOrEqual(c.block + 10);
      if (short.side === "left") expect(short.scale, `w ${w}`).toBeGreaterThanOrEqual(PHONE_MARKS_LEAST);
      expect(short.side, `w ${w}`).toBe(w <= (c.block + 10) / PHONE_MARKS_LEAST ? "left" : "right");
    }
    // A row inside its block, or a course with no room after it, stands as before.
    expect(phoneMarksScales([{ at: 3, w: 40 }], c, 4, PHONE_MARKS_LEAST, MARKS_LEAST, 4, 300).get(3)).toEqual({ scale: 1, side: "right" });
    expect(phoneMarksScales([{ at: 3, w: 160 }], c, 4, PHONE_MARKS_LEAST, MARKS_LEAST, 4, 0).get(3)!.side).toBe("right");
  });
});

// ---- delve-merge mend r1: what the verifier's touch player met (verify-r1) ------------------------------------------

describe("what the verifier met on a phone (delve-merge mend r1)", () => {
  // Regression (delve-wiki, 2026-12-21; chromium at 932 by 430 with Names on, the deck opened in the first fight: React's
  // error 185 and a blank page): the drawer's cards scrolled in a box of their own inside the drawer's, so the drawer's
  // box never overflowed while a card's words crossed its foot, and the shell's ScrollMore gave room at that foot and
  // took it back on every render. They scroll in the drawer's own box; on the desk too since the owner's fresh player
  // saw a card cut across its middle there over an empty band, with nothing to say the list went on (2026-12-22).
  it("scrolls a drawer's cards in the drawer's own box, on a phone and on the desk", () => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.loadFixture(frame("fight"));
    store.setSettings({ labels: true });
    const drawn = (box: ReturnType<typeof phoneBox> | null) => {
      const view = createElement(client.views.drawers[DRAWER.deck]!, { box: box ?? phoneBox(PHONES[1]!), model: store.getSnapshot().model, send: () => {} });
      const inStore = createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, box === null ? view : createElement(BoxContext.Provider, { value: box }, view));
      return tagsWith(renderToStaticMarkup(inStore), { "data-zone": "deck" })[0]!;
    };
    for (const s of PHONES) {
      const list = drawn(phoneBox(s));
      expect(list, at(s)).not.toMatch(/overflow-y:|max-height:/);
    }
    expect(drawn(null)).not.toMatch(/overflow-y:|max-height:/);
  });

  // Regression (delve-wiki, 2026-12-21; the delve-merge verdict, not blocking): the unread stamp is drawn 28 px high, 2
  // more than a chip, so its tap-high press reached 1 px over the room kept for a chip's,
  // into the foot of what stood over the stage.
  it("stands every press of a foe's intent, the unread stamp's too, on the page, at its highest", () => {
    let stamps = 0;
    for (const f of (staged ??= script(null).frames)) {
      // A foe stands on a fight's page alone.
      const save = f.save as DelveState | null;
      if (save?.inner.screen.screen !== "encounter") continue;
      const store = storeOn(save);
      for (const s of PHONES) {
        const { markup } = onPhone(save, s, "mouse", undefined, store);
        for (const t of tagsWith(markup, { "data-head-of": null })) {
          const fig = figOf(t, "data-head-of");
          const { foot } = headFoot(markup, fig);
          const head = innerDiv(markup, markup.indexOf(t));
          // Each chip's press (the shell's `chipRoom`): a tap high, given back above its ink by its negative top margin.
          for (const m of head.matchAll(/min-height:([\d.]+)px;justify-content:center;margin-top:(-?[\d.]+)px/g)) {
            const reach = Number(m[1]) + Number(m[2]);
            expect(foot - reach, `${f.id} ${at(s)} ${fig}: a press ${reach} px over its foot at ${foot}`).toBeGreaterThanOrEqual(-0.01);
          }
          if (head.includes("data-intent-unread")) stamps++;
        }
      }
    }
    expect(stamps).toBeGreaterThan(0);
  });

  // Regression (verify-r1, blocking): her line, drawn in the display face's capitals, was measured in the body face: it
  // took a line more than its room in WebKit.
  it("gives why a card trades for nothing the room it takes in the face it is drawn in, over the cards", () => {
    for (const s of PHONES)
      for (const line of STALL_WHYS) {
        const l = phoneTraderLayout(phoneRoom(s), { first: 4, own: 2, keepsakes: 3, line, leftover: 0 });
        const r = l.parts.find((p) => p.name === "line")!.r;
        expect(wrap(line, 12, r.w, "display").lines, `${at(s)} "${line}"`).toBe(1);
        expect(r.y + r.h, `${at(s)} "${line}"`).toBeLessThanOrEqual(l.wares[0]!.r.y);
      }
  });

  // Regression (verify-r1, blocking): with a wall standing on the seam's face, a phone's block (a finger wide) wrapped the
  // wall's after chip under its health, and the seam's chip at the face's foot stood over its number ("6"), at 750, 800
  // and 844 in both browsers.
  it("stands the seam's chip in the row of marks over a face a thing stands on, the block's own chips alone in it", () => {
    for (const s of PHONES) {
      const { markup } = onPhone(frame("fell-face-wall"), s);
      const blockAt = markup.indexOf('data-block="3"');
      expect(blockAt, at(s)).toBeGreaterThan(0);
      const cell = innerDiv(markup, markup.lastIndexOf("<div", blockAt));
      expect(cell, at(s)).toContain('data-value-of="wall-after:3"');
      expect(cell, at(s)).not.toContain("data-seam-row");
      expect(cell, at(s)).not.toContain('data-value-of="seam"');
      const rowAt = markup.indexOf('data-marks-at="3"');
      expect(rowAt, `${at(s)}: no row of marks over the face`).toBeGreaterThan(0);
      const row = innerDiv(markup, markup.lastIndexOf("<div", rowAt));
      expect(row, at(s)).toContain('data-value-of="seam"');
      // One seam chip on the page.
      expect(markup.split('data-value-of="seam"').length - 1, at(s)).toBe(1);
    }
  });
});

// Regression (as asked, 2026-12-24): on the page after a fight the pack stood 6 px higher than in it, over the last digit of
// the "26 → 28" that Dig on makes of him who waits, and it jumped as the page changed.
describe("her pack at the belt's end on a phone", () => {
  it("is as high on every page as in a fight, and Dig on with his health stands over it", () => {
    for (const s of PHONES) {
      const page = (id: string) => onPhone(frame(id), s).markup, packIn = (markup: string) => boxOf(tagsWith(markup, { "data-control": CONTROL.pack })[0]!).h;
      const won = page(FRAME.rewardWaits), high = packIn(page("fight"));
      expect([packIn(won), packIn(page(FRAME.bossWay)), packIn(page(FRAME.trader))], at(s)).toEqual([high, high, high]);
      const press = won.indexOf("data-dig-on="), dig = boxOf(won.slice(won.lastIndexOf("<span", press), press));
      expect(dig.y + dig.h, at(s)).toBeLessThanOrEqual(s.h - high);
    }
  });
});

// Regression (a phone's pages looked through, 2026-12-24): the lamp on Work stood on the last digit of what the turn leaves
// the last of three foes.
it("stands the lamp on Work clear of every foe's plate", () => {
  for (const s of PHONES) for (const id of ["hall-menders", "fell-woken"]) {
    const { model, box } = onPhone(frame(id), s), l = layoutOfModel(model, box)!, lamp = lampAt(l.work.y - l.course.y, true);
    expect(lamp.side).toBe("right");
    for (const f of l.figures) expect(f.plate.x + f.plate.w, `${at(s)} ${id} ${f.id}`).toBeLessThanOrEqual(l.work.x + l.work.w - lamp.in - lamp.w);
  }
});

// Regression (a phone's pages looked through, 2026-12-24): at 667 by 331 her plate lay on the first wager's rule.
it("keeps her plate off the wagers a win on Hard lays out, where no room is left beside them", () => {
  const { markup } = onPhone(frame("ending-won-deals"), { w: 667, h: 331 }, "mouse", (store) => store.openDeals(true));
  expect(markup).toContain('data-control="deal-');
  expect(/data-ending="won" data-low=""/.test(markup)).toBe(true);
  expect(markup).not.toContain('data-region="herself"');
});

// Regression (a phone's pages looked through, 2026-12-24): at 844 by 390 the third wager ended 10 px under the settings' stone.
it("ends the wagers a win on Hard lays out before the corner's stones", () => {
  let laid = 0;
  for (const s of PHONES) {
    const { markup } = onPhone(frame("ending-won-deals"), s, "mouse", (store) => store.openDeals(true));
    if (/data-ending="won" data-low=""/.test(markup)) continue;
    laid++;
    expect(Number(/data-region="deals" style="[^"]*right:([\d.]+)px/.exec(markup)?.[1]), at(s)).toBeGreaterThanOrEqual(STONE.phone.w);
  }
  expect(laid).toBeGreaterThan(0);
});

// Regression (a phone's pages looked through, 2026-12-24): a wager's name in the sky of a won run left "Your house is still
// standing." 6 px at 667 by 331. Its mark stands there alone.
it("says that her house is still standing in letters he can read, beside a wager too", () => {
  for (const s of PHONES) {
    const { markup } = onPhone(frame("ending-won-deals"), s, "mouse");
    const large = Number(/<h1[^>]*font-size:(\d+)px[^>]*>Your house is still standing\./.exec(markup)?.[1]);
    expect(large, at(s)).toBeGreaterThanOrEqual(14);
    expect(markup).toContain("data-run-deal=");
    expect(markup).not.toContain('data-region="run-deal"');
  }
});
