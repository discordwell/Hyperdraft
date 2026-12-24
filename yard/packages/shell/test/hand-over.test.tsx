// A game's own mark over a card of the hand (`HandCard.over`): laid on that card alone, told how much of it is in sight
// beside its neighbour, in place of the slash over the cost, and no press of its own.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import type { ActionKey, CardFace } from "../src/game.ts";
import { StoreContext } from "../src/app/context.tsx";
import { drags } from "../src/ui/drag.ts";
import { layHand } from "../src/ui/hand/lay.ts";
import { offCost } from "../src/ui/hand/NarrowFace.tsx";
import type { HandProps } from "../src/ui/hand/Hand.tsx";
import { Hand } from "../src/ui/hand/Hand.tsx";
import type { HandCard } from "../src/ui/hand/plays.ts";
import { TABLE } from "../src/ui/hand/plays.ts";
import { tips } from "../src/ui/Tip.tsx";

/** The least of a store a hand asks for. */
const snap = { shell: { settings: { labels: false }, replayKind: "none" }, legal: [], offered: [] };
const store = {
  fx: { subscribe: () => () => {}, flying: () => false },
  skin: { card: { band: () => "tall" }, fonts: { faces: {} } },
  game: { words: { keywords: {} }, glyphs: {}, art: {} },
  subscribe: () => () => {},
  getSnapshot: () => snap,
};
const face = (uid: number) => ({ uid, title: `Card ${uid}`, text: "", kind: "a kind", rarity: "common", art: null, glyph: "star", cost: 1, upgraded: false }) as unknown as CardFace;
const row = { x: 0, y: 600, w: 700, h: 190 };
const lay = (n: number) => layHand(n, row.w, { h: 186, w: 156, whole: 140 });
const TABLE_RECT = { x: 0, y: 0, w: 700, h: 560 };
const markup = (props: Pick<HandProps, "cards"> & Partial<HandProps>, of: object = store): string =>
  renderToStaticMarkup(createElement(StoreContext.Provider, { value: of as never }, createElement(Hand, { up: null, onUp: () => {}, row, spots: lay(props.cards.length), table: { rect: TABLE_RECT, says: "the table" }, ...props })));
const drawn = (n: number, over?: HandCard["over"]): string => {
  const cards: HandCard[] = Array.from({ length: n }, (_, i) => ({ uid: i + 1, face: face(i + 1), ways: [], ...(i === 0 && over !== undefined ? { over } : {}) }));
  return markup({ cards });
};

it("lays a game's mark over the card it is for, in what is in sight of it, and nothing on a card without one", () => {
  const told: number[] = [], over = (inSight: number) => (told.push(inSight), createElement("i", { className: "mark" }));
  const html = drawn(12, over);
  expect(html.match(/class="mark"/g)).toHaveLength(1);
  const first = html.slice(html.indexOf('data-hand-card="1"'), html.indexOf('data-hand-card="2"'));
  expect(first).toContain('class="mark"');
  // The mark says why it can't be played: the slash is left to the others, and its cost can be read.
  expect([first.includes("data-cant-play"), html.match(/data-cant-play/g)!.length]).toEqual([false, 11]);
  expect(html).toMatch(/data-over=""[^>]*pointer-events:none/);
  expect(told[0]).toBe(lay(12)[0]!.inSight);
  expect(told[0]).toBeLessThan(lay(12)[0]!.w);
  drawn(1, over);
  expect(told.at(-1)).toBe(156);
  expect(drawn(12)).not.toContain("data-over");
});

// Regression (Pelagic, 2026-12-23): a card pressed on a fish that was full was played on the water around it.
it("lays what refuses a press on a shut place over the open table, which would play the card", () => {
  const card: HandCard = { uid: 1, face: face(1), ways: [{ key: "play:1" as ActionKey, at: TABLE }] };
  const html = markup({ cards: [card], up: 1, places: [{ name: "fish", rect: { x: 200, y: 200, w: 80, h: 60 }, says: "the fish", shut: "FULL" }] });
  const layer = (from: string): number => Number(/z-index:(\d+)/.exec(html.slice(html.indexOf(from)))![1]);
  const [table, shut] = ['data-spot="stage"', 'data-refuses="fish"'];
  expect(html.indexOf(shut)).toBeGreaterThan(html.indexOf(table));
  expect(layer(shut)).toBe(layer(table));
});

// Regression (Pelagic, 2026-12-23): let go where nothing took it, a card was seen twice while it flew home.
it("leaves a card's place faint until the card is home", () => {
  const flying = vi.spyOn(drags, "getBack").mockReturnValue({ uid: 2, from: "hand", x: 0, y: 0, w: 156, h: 186, id: 1, refused: true, home: row } as unknown as ReturnType<typeof drags.getBack>);
  const html = drawn(3);
  flying.mockRestore();
  const at = (uid: number): string => /style="([^"]*)"/.exec(html.slice(html.indexOf(`data-hand-card="${uid}"`)))![1]!;
  expect([at(1), at(2), at(3)].map((s) => s.includes("opacity:0.35"))).toEqual([false, true, false]);
  expect(drawn(3)).not.toContain("opacity:0.35");
});

// Regression (Mothlight, 2026-12-23): a tap on a card that could not be paid for said why, and the card itself was read nowhere.
it("reads a card large over the row while a finger has its words open, and raises it beside the others for the mouse's", () => {
  const cards: HandCard[] = Array.from({ length: 12 }, (_, i) => ({ uid: i + 1, face: face(i + 1), ways: [], why: "It costs 1, and you have none." }));
  const on = { isConnected: true, closest: () => ({ dataset: { handCard: "5" } }) } as unknown as HTMLElement;
  const read = (by: "touch" | "mouse", up: number | null = null) => {
    tips.show(tips.id(), { title: "Card 5", line: "It costs 1, and you have none." }, on, true, on, { by });
    const html = markup({ cards, up });
    tips.clear();
    return { peek: /data-peek-of="(\d+)"/.exec(html)?.[1], raised: /data-raised="(\d+)"/.exec(html)?.[1] };
  };
  expect(read("touch")).toEqual({ peek: "5", raised: undefined });
  expect(read("mouse")).toEqual({ peek: "5", raised: "5" });
  // One that is up stays where the finger holds it.
  expect(read("touch", 5)).toEqual({ peek: "5", raised: "5" });
  expect(markup({ cards })).not.toContain("data-peek");
});

// Regression (Moult, 2026-12-23): a card a second press plays is an answer while it is up, and an answer said nowhere that it
// was up, so it was lifted without its sound, and nothing that looks for the lifted card found it.
it("says of the card that is up that it is, though a second press on it plays it", () => {
  const card = (uid: number, answer?: ActionKey): HandCard => ({ uid, face: face(uid), ways: [{ key: `play:${uid}` as ActionKey, at: TABLE }], ...(answer === undefined ? {} : { answer }) });
  const up = (html: string): readonly (string | undefined)[] => html.split("data-hand-card=").slice(1).map((c) => /<button[^>]*data-selected="(\w+)"/.exec(c)?.[1]);
  expect(up(markup({ cards: [card(1), card(2, "play:2" as ActionKey)], up: 2 }))).toEqual([undefined, "true"]);
  expect(up(markup({ cards: [card(1), card(2)], up: 1 }))).toEqual(["true", undefined]);
  // A question's answers are not up.
  expect(up(markup({ cards: [card(1, "discard:1" as ActionKey), card(2, "discard:2" as ActionKey)] }))).toEqual([undefined, undefined]);
});

it("leans the cards a game gives a lean, but for the one that is up, and lays nothing round the others", () => {
  const cards: HandCard[] = [1, 2, 3].map((uid) => ({ uid, face: face(uid), ways: [] }));
  const html = markup({ cards, up: 2, spots: lay(3).map((s, i) => (i === 2 ? s : { ...s, lean: 3 })) });
  expect(html.match(/data-lean="\d"/g)).toEqual(['data-lean="3"', 'data-lean="0"']);
});

// The owner, 2026-12-23, of every game's hand: "the raised card covers half of both its neighbours", some cards lay whole
// and some half, and what was not raised said "+1 ..." or only "...".
it("raises a card whole beside the others, which go aside for it, and marks it as its place is marked", () => {
  const cards: HandCard[] = Array.from({ length: 9 }, (_, i) => ({ uid: i + 1, face: { ...face(i + 1), text: "Deal 6 damage, and again for each card you've laid this turn." }, ways: i === 3 ? [] : [{ key: `play:${i + 1}` as ActionKey, at: TABLE }] }));
  const html = markup({ cards, up: 4 });
  const raised = /<div[^>]*data-raised="4"[^>]*>/.exec(html)![0];
  expect(raised).toContain('data-peek-of="4"');
  // It can't be played and goes nowhere: a press on it is refused as one on its place is.
  expect([raised.includes('data-cant="true"'), raised.includes('aria-disabled="true"')]).toEqual([true, true]);
  expect(/<div[^>]*data-raised="5"[^>]*>/.exec(markup({ cards, up: 5 }))![0]).not.toMatch(/data-cant|aria-disabled/);
  const at = /left:(-?[\d.]+)px;top:(-?[\d.]+)px;width:([\d.]+)px;height:([\d.]+)px/.exec(raised)!.slice(1).map(Number) as [number, number, number, number];
  // Each of the others is seen where it went, and shows as much of itself as at rest.
  const spots = lay(9), own = spots[3]!;
  expect([at[2] > own.w, at[3] > own.h, at[1] + at[3]]).toEqual([true, true, row.y + own.h - 12]);
  const aside = html.split('data-hand-card="').slice(1).map((c) => Number(/data-aside=""[^>]*translate:(-?[\d.]+)px/.exec(c)?.[1] ?? 0));
  spots.forEach((s, i) => {
    if (i < 3) expect(s.x + aside[i]! + s.inSight).toBeLessThanOrEqual(at[0] + 0.5);
    if (i > 3) expect(s.x + aside[i]!).toBeGreaterThanOrEqual(at[0] + at[2] - 0.5);
  });
  // Those in the row say no words at all, not a part of them.
  const rest = html.slice(0, html.indexOf("data-raised")) + html.slice(html.indexOf('data-hand-card="5"'));
  expect(rest).toContain("data-card-spine");
  expect(rest).not.toMatch(/\u2026|\.\.\.|damage/);
});

// Regression (the kit's look at a train game, 2026-12-23): held by a right click on the raised card itself, a card's words
// closed as the mouse left it, for the card they stood beside went.
it("keeps a card raised while its explanation is held, whether it was held in the row or on the raised card", () => {
  const cards: HandCard[] = [1, 2, 3].map((uid) => ({ uid, face: face(uid), ways: [] }));
  const heldOn = (dataset: Record<string, string>): string | undefined => {
    const el = { closest: () => ({ dataset }) } as unknown as HTMLElement;
    const held = vi.spyOn(tips, "get").mockReturnValue({ id: 1, words: { title: "Card 2", line: "" }, el, from: el, pinned: true } as unknown as ReturnType<typeof tips.get>);
    const html = markup({ cards });
    held.mockRestore();
    return /data-raised="(\d)"/.exec(html)?.[1];
  };
  expect([heldOn({ handCard: "2" }), heldOn({ raised: "2", peekOf: "2" })]).toEqual(["2", "2"]);
  expect(markup({ cards })).not.toContain("data-raised");
});

// Regression (phone pictures of twelve cards, 2026-12-23): in a row that scrolls, what stood out of it was cut at the top.
it("leaves the card that is up its whole top, and room for its ring, in a row that scrolls", () => {
  const cards: HandCard[] = Array.from({ length: 12 }, (_, i) => ({ uid: i + 1, face: face(i + 1), ways: [] }));
  const html = markup({ cards, up: 5, spots: cards.map((_, i) => ({ x: i * 100, y: 0, w: 92, h: 42, narrow: true, inSight: 92 })) });
  const of = (mark: string): readonly number[] => /top:(-?[\d.]+)px;width:[\d.]+px;height:([\d.]+)px/.exec(html.slice(html.indexOf(mark)))!.slice(1).map(Number);
  expect(html).toMatch(/data-zone="hand"[^>]*overflow-x:auto/);
  // What it leaves over its cards is still the table's: a press there goes through.
  expect(/<div[^>]*data-zone="hand"[^>]*>/.exec(html)![0]).not.toContain("pointer-events:auto");
  expect(of('data-hand-card="5"')[0]).toBeGreaterThanOrEqual(4);
  // And the row has gone up by as much: each card stands where its place is on the page.
  expect(of('data-zone="hand"')[0]! + of('data-hand-card="4"')[0]!).toBe(row.y);
  // And it goes on for 4 under its cards, for what is drawn over their lower edge (Last Train's wheels).
  expect(of('data-zone="hand"')[1]).toBe(row.h + of('data-hand-card="4"')[0]! + 4);
});

// Regression (a lead's film, 2026-12-23): in a full hand the picture lay over a creature's numbers, which its game draws in
// the card's top corner, and in a hand of twelve they lay on its cost.
it("draws a game's marks of the top corner over the picture of a covered card, in what is in sight of it, clear of its cost", () => {
  const cards: HandCard[] = Array.from({ length: 12 }, (_, i) => ({ uid: i + 1, face: face(i + 1), ways: [] }));
  const html = markup({ cards }, { ...store, skin: { ...store.skin, card: { ...store.skin.card, rarity: () => createElement("i", { className: "numbers" }) } } });
  const first = html.slice(html.indexOf('data-hand-card="1"'), html.indexOf('data-hand-card="2"'));
  expect(first.indexOf('class="numbers"')).toBeGreaterThan(first.indexOf("card-window"));
  expect(/data-corner-marks=""[^>]*width:([\d.]+)px/.exec(first)?.[1]).toBe(String(lay(12)[0]!.inSight));

  const cost = { x: 5, y: 5, w: 30, h: 24 };
  expect(offCost({ x: 60, y: 5, w: 34, h: 22 }, cost), "beside it").toEqual({ x: 0, y: 0 });
  expect(offCost({ x: 20, y: 5, w: 34, h: 22 }, cost), "on it").toEqual({ x: 0, y: 26 });
  expect(offCost({ x: -8, y: 5, w: 55, h: 22 }, cost), "wider than the card").toEqual({ x: 10, y: 26 });
  expect(offCost({ x: 20, y: 40, w: 34, h: 22 }, cost), "under it already").toEqual({ x: 0, y: 0 });
});

it("keeps the note of a raised card clear of the corners of the cards that lean beside it", () => {
  const cards: HandCard[] = [1, 2, 3].map((uid) => ({ uid, face: face(uid), ways: [] }));
  const clear = (lean: number): number => Number(/<div data-tip-clear="" aria-hidden="true" style="[^"]*top:(-?[\d.]+)px/.exec(markup({ cards, up: 1, spots: lay(3).map((s) => ({ ...s, lean })) }))![1]);
  expect(clear(0)).toBe(row.y);
  expect(clear(5)).toBeLessThan(row.y - 5);
});
