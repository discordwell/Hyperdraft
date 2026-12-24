// Ruth's page, the cards she makes better (study.tsx; phone/views.tsx `PhoneStudy`). Regression (a fresh player on Hard,
// 2026-12-22, shots 0084 and 0178): thirteen better faces stood 151 px wide, their words at 12 px, over a page two thirds
// empty, and nothing on it said what a card is now, so they took Surprise! twice, as they could not read the rest.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/study.test.tsx

import type { ReactElement } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { CardId, GameState } from "../../../../packages/core/src/index.ts";
import { newRun, seed } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { TIP_PRESS_MS, tips } from "../../../../packages/shell/src/ui/Tip.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { STARTER, kindId } from "../../mechanics/cage/cards.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { BeastObs, BeastState, Shape } from "../shape.tsx";
import { STUDY_LEAST, STUDY_MOST, nowOf, nowTip, studyFit } from "../study.tsx";
import { loudFace } from "../table.tsx";
import { PhoneSheet } from "../phone/parts.tsx";
import { holdOpens } from "../phone/press.ts";

/** Ruth's page with these cards in his deck, three of them to be made better. */
function studyOf(cards: readonly CardId[]): BeastState {
  const s = structuredClone(newRun(game, { seed: seed(7), difficulty: "regular", deck: cards.map((card) => ({ card, upgraded: false })) }));
  (s as { screen: unknown }).screen = { screen: "study", left: 3, back: true };
  if (s.run.map !== undefined) delete (s.run.map as { scenes?: unknown }).scenes;
  return s as GameState as BeastState;
}
/** Every card of the pack that can be made better. */
const PACK: readonly CardId[] = Object.values(game.content.cards).flatMap((c) => (c.type === "junk" ? [] : [c.id]));
const PLAYERS: readonly CardId[] = [...STARTER.map(kindId), ...PACK].filter((id, i, all) => all.indexOf(id) === i || i < STARTER.length);

function storeOf(state: BeastState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state);
  return store;
}
function boxAt(w: number, h: number, form: "desk" | "phone" = "desk") {
  const b = boxFor({ w, h }, form, true);
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return b.box;
}
const inStore = (store: Store<Shape>, node: ReactElement, box = boxAt(1280, 720)): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, node)));
const pageOf = (state: BeastState, box = boxAt(1728, 934)): string => inStore(storeOf(state), createElement(Page, { box }), box);

const text = (x: string): string => x.replace(/<[^>]*>/g, "").replaceAll("\u00a0", " ").replaceAll("&#x27;", "'").replaceAll("&amp;", "&");
const marked = (x: string): readonly string[] => [...x.matchAll(/<mark class="card-new">(.*?)<\/mark>/g)].map((m) => text(m[1]!));
/** Each card's part of the page's markup, from its button on, by its place. */
const cardsOf = (markup: string): readonly string[] => markup.split("data-was=").slice(1);
const widths = (markup: string): readonly number[] => [...markup.matchAll(/data-card-zone="study"[^>]*style="[^"]*width:(\d+)px/g)].map((m) => Number(m[1]));

afterEach(() => vi.useRealTimers());

describe("the size of the cards on Ruth's page", () => {
  it("is as large as the page allows for their number, in even rows", () => {
    const thirteen = widths(pageOf(studyOf(PLAYERS.slice(0, 13))));
    expect(thirteen).toHaveLength(13);
    expect(thirteen[0]).toBeGreaterThanOrEqual(205);
    const room = { w: 1676, h: 700 };
    for (let n = 1; n <= 40; n++) {
      const at = studyFit(n, room);
      expect(at.w, `${n}`).toBeGreaterThanOrEqual(STUDY_LEAST);
      expect(at.w, `${n}`).toBeLessThanOrEqual(STUDY_MOST);
      expect(at.w, `${n}`).toBeLessThanOrEqual(studyFit(Math.max(1, n - 1), room).w);
      expect(at.perRow * at.w, `${n}`).toBeLessThanOrEqual(room.w);
      // A px wider and they would not stand whole.
      if (!at.scrolls && at.w < STUDY_MOST) expect(Math.ceil(n / Math.floor((room.w + 10) / (at.w + 11))) * (((at.w + 1) * 17) / 12 + 20), `${n}`).toBeGreaterThan(room.h - 1);
    }
  });

  it("goes no lower than the words are read at, and scrolls there", () => {
    const small = boxAt(1024, 768);
    const markup = pageOf(studyOf(PLAYERS.slice(0, 25)), small);
    expect(new Set(widths(markup))).toEqual(new Set([STUDY_LEAST]));
    expect(markup).toMatch(/overflow-y:auto[^>]*><div[^>]*data-zone="study"/);
    expect(pageOf(studyOf(PLAYERS.slice(0, 5)), small)).not.toMatch(/overflow-y:auto[^>]*><div[^>]*data-zone="study"/);
  });
});

describe("what is new on a card Ruth would make better", () => {
  it("is marked on every one, its words and its Loud number, and on nothing that stays as it was", () => {
    const state = studyOf(PACK);
    const o = engine.observe(state) as BeastObs;
    const cards = cardsOf(pageOf(state));
    if (o.screen.view !== "study") throw new Error("no study page");
    expect(cards).toHaveLength(o.screen.upgrades.length);
    o.screen.upgrades.forEach((c, i) => {
      const now = nowOf(o, c.uid)!;
      const news = marked(cards[i]!);
      const loud = /data-loud="[^"]*"[^>]*data-new=""/.test(cards[i]!);
      expect(news.length > 0, `${c.name}: ${now.text} -> ${c.text}`).toBe(now.text !== c.text);
      expect(news.length > 0 || loud, `${c.name} says nothing new`).toBe(true);
      // What is marked is on the better card, and with it gone the rest was there before.
      for (const n of news) expect(text(cards[i]!), c.name).toContain(n);
    });
    const surprise = cards[o.screen.upgrades.findIndex((c) => c.card === kindId("surprise"))]!;
    expect(marked(surprise).join(" ")).toMatch(/\d/);
  });

  it("is marked on the better card of a phone's sheet, and not on the card as it is", () => {
    const state = studyOf([kindId("surprise"), kindId("duck")]);
    const o = engine.observe(state) as BeastObs;
    const card = o.run.deck[0]!;
    const markup = inStore(storeOf(state), createElement(PhoneSheet, { room: { x: 0, y: 44, w: 844, h: 346 }, card, uid: card.uid, o, close: () => {} }), boxAt(844, 390, "phone"));
    const [asItIs, better] = markup.split('data-region="peek"') as [string, string];
    expect(marked(asItIs)).toEqual([]);
    expect(marked(better).length).toBeGreaterThan(0);
  });
});

describe("the card as it is now, on Ruth's page", () => {
  it("stands beside the better one it is pointed at, whole and as large, each with its own Loud number", () => {
    const state = studyOf(PLAYERS.slice(0, 13));
    const o = engine.observe(state) as BeastObs;
    if (o.screen.view !== "study") throw new Error("no study page");
    const store = storeOf(state);
    const [w] = widths(pageOf(state));
    for (const c of o.screen.upgrades) {
      const now = nowOf(o, c.uid)!;
      const words = nowTip(now, { ...now, text: c.text }, w!, 290);
      expect(words.title).toBe(`Now: ${now.title}`);
      expect(words.line).toBe(`${now.text} Made better: ${c.text}`);
      const drawn = inStore(store, words.beside!.node as ReactElement);
      expect(drawn, c.name).toContain(`data-card="${now.title.replaceAll("'", "&#x27;")}"`);
      expect(drawn, c.name).toMatch(new RegExp(`width:${w}px;height:290px`));
      expect(text(drawn.split('data-words="rules"')[1]!.replace(/^[^>]*>/, "")).trim(), c.name).toBe(now.text);
      expect(marked(drawn), c.name).toEqual([]);
      const loud = loudFace(now).cost;
      if (loud !== null && loud > 0) expect(drawn, c.name).toContain(`data-loud="${loud}"`);
    }
  });

  it("leaves the press to the button that takes the card, and what is made better to say so", () => {
    const state = studyOf(PLAYERS.slice(0, 5));
    const markup = pageOf(state);
    const o = engine.observe(state) as BeastObs;
    expect([...markup.matchAll(/<button[^>]*data-was="[^"]*"/g)]).toHaveLength(5);
    for (const l of engine.legal(o).filter((x) => x.action.t === "upgrade")) expect(markup).toContain(`data-action-key="${l.key}"`);
  });

  it("opens on a phone by a hold on its tab, in place of the tab's tooltip, and by nothing of a mouse's", () => {
    vi.useFakeTimers();
    const page = new EventTarget();
    const open = vi.fn();
    const hold = holdOpens(() => page, open);
    const press = (pointerType: string) => ({ pointerType, nativeEvent: { pointerId: 1, clientX: 5, clientY: 5, timeStamp: performance.now() } });
    hold.down(press("mouse"));
    vi.advanceTimersByTime(TIP_PRESS_MS + 50);
    expect(open).not.toHaveBeenCalled();
    hold.down(press("touch"));
    hold.stop();
    vi.advanceTimersByTime(TIP_PRESS_MS + 50);
    expect(open, "a tab that has gone").not.toHaveBeenCalled();
    hold.down(press("touch"));
    const words = { title: "Duck", line: "Gain 5 Block." };
    tips.show(tips.id(), words, { isConnected: true } as HTMLElement, true);
    vi.advanceTimersByTime(TIP_PRESS_MS + 50);
    expect(open).toHaveBeenCalledTimes(1);
    expect(tips.get()).toBeNull();
  });
});
