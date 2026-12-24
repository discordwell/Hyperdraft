// Ruth's page, the cards she makes better (study.tsx; phone/views.tsx `PhoneStudy`): every card of the list read without
// pointing, equal ones once, and the one pointed at large beside the list with the card it becomes (as asked, 2026-12-23).
// Regression (a fresh player on Hard, 2026-12-22, shots 0084 and 0178): thirteen better faces stood 151 px wide, their words
// at 12 px, and nothing said what a card is now, so they took Surprise! twice, as they could not read the rest.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/study.test.tsx

import type { ReactElement } from "react";
import { createElement, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { CardId, GameState } from "../../../../packages/core/src/index.ts";
import { newRun, seed } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { standing, turnOf } from "../../../../packages/shell/src/app/turn.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { TIP_PRESS_MS, tips } from "../../../../packages/shell/src/ui/Tip.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { game } from "../../content/index.ts";
import { STARTER, kindId } from "../../mechanics/cage/cards.ts";
import { engine } from "../engine.tsx";
import { gestures } from "../gestures.tsx";
import client from "../index.tsx";
import type { BeastObs, BeastState, Shape } from "../shape.tsx";
import { READ, readsAt } from "../skin.tsx";
import { LIST } from "../list.tsx";
import type { Stack } from "../study.tsx";
import { LargeCard, facesOf, nowOf, stacked, studyLay } from "../study.tsx";
import type { BeastFace } from "../table.tsx";
import type { StudyPlace } from "../views.tsx";
import { Heading, finishWords, studyHead, studyPlaces, useStudyAll } from "../views.tsx";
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
const widths = (markup: string, zone = "study"): readonly number[] => [...markup.matchAll(new RegExp(`data-card-zone="${zone}"[^>]*style="[^"]*width:(\\d+)px`, "g"))].map((m) => Number(m[1]));
/** The page's places as it opens, and its list. */
function listOf(state: BeastState): { readonly o: BeastObs; readonly places: readonly StudyPlace[]; readonly list: readonly Stack[] } {
  const o = engine.observe(state) as BeastObs;
  if (o.screen.view !== "study") throw new Error("no study page");
  const places = studyPlaces([], o.screen.upgrades.map((c) => ({ card: c, uid: c.uid, k: `upgrade:${c.uid}` as never })), o);
  return { o, places, list: stacked(places) };
}
const LAY = studyLay({ w: 1600, h: 680 }, true);
/** The two large cards beside the list, for one of its stacks. */
const largeOf = (state: BeastState, o: BeastObs, s: Stack): string => inStore(storeOf(state), createElement(LargeCard, { s, o, lay: LAY, pair: true }));

afterEach(() => vi.useRealTimers());

describe("the list on Ruth's page", () => {
  it("stands its cards as large however many there are, their words read there, and scrolls past the room it has", () => {
    for (const [w, h, perRow] of [[1728, 934, 6], [1440, 900, 5], [1024, 768, 3]] as const) {
      const [few, many] = [5, 25].map((n) => pageOf(studyOf(PLAYERS.slice(0, n)), boxAt(w, h))) as [string, string];
      const [card] = widths(few), scrolls = /data-study-list=""[^>]*overflow-y:auto/;
      expect(new Set([...widths(few), ...widths(many)]), `${w}`).toEqual(new Set([card]));
      expect(card, `${w}`).toBeGreaterThanOrEqual(LIST.listed.least);
      for (const c of Object.values(game.content.cards)) expect(readsAt({ title: c.name, text: "Words." } as never, card!, Math.round((card! * 17) / 12))?.words).toBeGreaterThanOrEqual(READ);
      expect([scrolls.test(few), scrolls.test(many)], `${w}`).toEqual([false, true]);
      const [large] = widths(few, "then");
      expect(large, `${w}`).toBeGreaterThanOrEqual(LIST.large.least);
      expect(large, `${w}`).toBeGreaterThan(card! * 1.1 - 20);
      expect(perRow * card! + 2 * large!, `${w}`).toBeLessThanOrEqual(w);
    }
  });

  it("shows equal cards once with their count, each as it is in his deck, and one large with what it becomes", () => {
    const state = studyOf(STARTER.map(kindId));
    const { o, places, list } = listOf(state);
    expect(list.reduce((n, s) => n + s.n, 0)).toBe(places.length);
    expect(list.length).toBe(new Set(places.map((p) => p.card.card)).size);
    expect(list.length).toBeLessThan(places.length);
    const markup = pageOf(state);
    expect(widths(markup)).toHaveLength(list.length);
    for (const s of list) {
      expect(markup).toContain(`data-action-key="upgrade:${s.uid}"`);
      if (s.n > 1) expect(markup).toContain(`data-copies-chip="${s.n}"`);
    }
    const [row, large] = markup.split("data-study-large=") as [string, string];
    expect(marked(row)).toEqual([]);
    expect(marked(large).length).toBeGreaterThan(0);
    expect(large).toContain(`data-card="${nowOf(o, list[0]!.uid)!.title}"`);
  });

  // Regression (2026-12-23): equal cards stand once, and what is done to any but the first of them had no control on the page.
  it("has a control for whatever may be done to any card of the deck: the first of its equals stands for it", () => {
    const state = studyOf(STARTER.map(kindId)), markup = pageOf(state), o = engine.observe(state) as BeastObs;
    const all = engine.legal(o).filter((l) => l.action.t === "upgrade");
    expect(all.length).toBeGreaterThan(listOf(state).list.length);
    for (const l of all) {
      const key = /data-action-key="([^"]+)"/.exec((gestures(l as never, o) as { steps: readonly { at: string }[] }).steps[0]!.at)![1]!;
      expect(markup, l.key as string).toContain(`data-action-key="${key}"`);
      const [to, of] = [key.split(":")[1], (l.action as { card: number }).card].map((uid) => o.run.deck.find((c) => c.uid === Number(uid))!);
      expect([to!.card, to!.tier]).toEqual([of!.card, of!.tier]);
    }
  });

  // Regression (a first-time player, 2026-12-22, shots 0143 and 0144): a card made better left the row, those after it slid
  // into its place, and a second press at the same spot made another card better than the one meant.
  it("keeps every stack's place as its cards are made better, one after another, and marks it", () => {
    const { places, list } = listOf(studyOf(STARTER.map(kindId)));
    const many = list.find((s) => s.n > 1)!, one = list.find((s) => s.n === 1)!;
    const made = (uids: readonly number[]) => stacked(places.map((p) => (uids.includes(p.uid) ? { ...p, k: null, made: true } : p)));
    const after = made([many.uid, one.uid]);
    expect(after.map((s) => s.key)).toEqual(list.map((s) => s.key));
    const of = (key: string) => after.find((s) => s.key === key)!;
    expect(of(many.key)).toMatchObject({ n: many.n - 1, done: 1, made: false });
    expect(of(many.key).uid).not.toBe(many.uid);
    expect(of(one.key)).toMatchObject({ n: 1, done: 1, made: true, uid: one.uid });
  });
});

describe("what is new on a card Ruth would make better", () => {
  it("is marked on every one, its words and its Loud number, and on nothing that stays as it was", () => {
    const state = studyOf(PACK);
    const { o, list } = listOf(state);
    expect(list).toHaveLength(PACK.length);
    for (const s of list) {
      const { now, then } = facesOf(s, o);
      const [was, is] = largeOf(state, o, s).split('data-her-table=') as [string, string];
      const news = marked(is);
      expect(news.length > 0, `${s.card.name}: ${now!.text} -> ${then.text}`).toBe(now!.text !== then.text);
      expect(news.length > 0 || /data-loud="[^"]*"[^>]*data-new=""/.test(is), `${s.card.name} says nothing new`).toBe(true);
      expect(marked(was), s.card.name).toEqual([]);
      // The noise is said by the mark over the picture, once (2026-12-23).
      const said = (f: BeastFace): string => readsAt(f, LIST.large.least, 261)!.text!;
      expect(text(was), s.card.name).toContain(said(now!));
      expect(text(is), s.card.name).toContain(said(then));
      if (now!.loud !== null && now!.loud > 0) expect(was, s.card.name).toContain(`data-loud="${now!.loud}"`);
    }
  });

  it("is marked on the better card of a phone's sheet, and not on the card as it is, whose words stand there once", () => {
    const state = studyOf([kindId("surprise"), kindId("duck")]);
    const o = engine.observe(state) as BeastObs;
    const card = o.run.deck[0]!;
    const markup = inStore(storeOf(state), createElement(PhoneSheet, { size: { w: 844, h: 390 }, card, uid: card.uid, o, close: () => {} }), boxAt(844, 390, "phone"));
    const [asItIs, better] = markup.split('data-region="peek"') as [string, string];
    expect(marked(asItIs)).toEqual([]);
    expect(marked(better).length).toBeGreaterThan(0);
    // Its 5 with its own noise in it, as on the card in the hand (mechanics/cage/words.ts).
    expect(text(asItIs).split("a thing 6").length - 1, "between the two cards it stood once more").toBe(1);
    expect([asItIs.includes('data-loud="1"'), text(asItIs).includes("Loud 1")], "and its noise").toEqual([true, false]);
  });
});

describe("a press on Ruth's page", () => {
  it("is the button's that takes the card, which says what it is and what it becomes", () => {
    const state = studyOf(PLAYERS.slice(0, 5));
    const markup = pageOf(state);
    const { o, list } = listOf(state);
    for (const s of list) {
      const { now, then } = facesOf(s, o), button = markup.split("<button").find((b) => b.includes(`data-action-key="upgrade:${s.uid}"`))!;
      expect(text(`<${button}`.replace(/^[^>]*aria-label="([^"]*)".*$/s, "$1"))).toBe(`${now!.title}. ${now!.text} Made better: ${then.text}`);
    }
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

/** Ruth's page a room paid: `left` more cards to do `does` to. */
function paidOf(does: "upgrade" | "remove" | "copy", left: number): BeastState {
  const s = studyOf(STARTER.map(kindId));
  (s as { screen: unknown }).screen = { screen: "study", left, does, then: { screen: "reward", queue: [], later: [], followUps: [], bossClosed: false } };
  return s;
}

describe("one piece of work after another", () => {
  // Regression (filmed, 2026-12-23): the list of cards to make better became the list of cards to take out in one frame.
  it("is a page of its own, which the first one's page turns into", () => {
    const at = (s: BeastState) => standing(client.views, storeOf(s).getSnapshot() as never);
    const [better, out, second] = [at(paidOf("upgrade", 1)), at(paidOf("remove", 1)), at(paidOf("copy", 1))];
    for (const [a, b] of [[better, out], [out, second], [better, second]] as const) expect(turnOf(client as never, a, b, "normal")?.ms, `${a.page} to ${b.page}`).toBeGreaterThan(0);
    expect(turnOf(client as never, better, at(paidOf("upgrade", 2)), "normal"), "the same work goes on").toBeNull();
  });

  it("says how far he is with one a room paid, whose page knows only what is left", async () => {
    const seen = (left: number): BeastObs => engine.observe(paidOf("remove", left)) as BeastObs;
    let go = (_: BeastObs): void => {};
    const Head = () => {
      const [o, set] = useState(seen(3));
      go = set;
      return createElement(Heading, studyHead(o, useStudyAll(o)));
    };
    const at = await mounted(createElement(StoreContext.Provider, { value: storeOf(paidOf("remove", 3)) as unknown as Store<GameShape> }, createElement(Head))), head = () => [at.of("h2")[0]!["data-tip"], at.of("span").find((x) => x["data-gone"] !== undefined)?.["data-gone"]];
    expect(head()).toEqual(["Take 3 out", undefined]);
    await at.after(() => go(seen(2)));
    expect(head()).toEqual(["Take 3 out", "1 of 3"]);
    expect([finishWords(3, 3, "remove")!.label, finishWords(2, 3, "remove")!.label]).toEqual(["KEEP THEM ALL", "KEEP THE REST"]);
  });
});
