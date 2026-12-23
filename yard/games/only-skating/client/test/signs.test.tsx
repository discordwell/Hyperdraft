// What kind of trick a card is, by its sign (signs.tsx): every card of the game wears on its picture the kinds the engine
// puts on the line for it, as many as it lays; a card drawn by its spine says them beside its number and not twice; and
// every word of a card's rule that names a kind is that kind's term, before which its sign is drawn. Run from yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/signs.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { CardFaceView } from "../../../../packages/core/src/index.ts";
import { cardTextAt, tierMark } from "../../../../packages/core/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { glanceOf } from "../../mechanics/line/glance.ts";
import { HandFace, cardTop, stampTop } from "../hand-face.tsx";
import { SlimFace } from "../hand-slim.tsx";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { KINDS, TERM } from "../shape.tsx";
import { cutName } from "../stickers.ts";
import { HAND_WORDS, faceOf, pictureLeast } from "../table.tsx";

const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
const draw = (c: CardFaceView, spine: boolean): string =>
  renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(HandFace, { face: faceOf(c), w: 166, h: 190, zone: "hand", kindWord: false, ...(spine ? { spine: true, inSight: 60, marksIn: 60 } : {}) })));

/** Every card as it is first met, with what it lays on the line. */
const cards = Object.entries(game.content.cards).flatMap(([k, def]) =>
  def.type === "junk" ? [] : [{ k, symbols: glanceOf(game, def, 0).line?.symbols ?? [], view: { card: k, tier: 0, type: def.type, name: def.name, cost: 1, rarity: def.rarity, text: cardTextAt({ game, combat: null }, def, 0), upgraded: false, tierMark: tierMark(game, def, 0), upgrade: null } as unknown as CardFaceView }],
);
/** The same card where its words have no room: in a phone's hand, and on a page's smaller face. */
const small = (c: CardFaceView): readonly string[] => [
  renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(SlimFace, { face: faceOf(c), w: 90, h: 130, zone: "hand", inSight: 60 }))),
  draw(c, true),
];
const pinned = (html: string): string | undefined => /data-card-signs="([^"]*)"/.exec(html)?.[1];
/** A card that says no kind at all pins nothing, and is cut plain by the sheet itself. */
const cut = (html: string): string => /data-cut="([^"]*)"/.exec(html)?.[1] ?? cutName([]);
const WORD = { spin: /\bspins?\b/gi, grind: /\bgrinds?\b/gi, hands: /\bhand tricks?\b/gi, flip: /\bflips?\b/gi } as const;

describe("a stamp on a card in hand", () => {
  // Regression (2026-12-23): the worm's sign lay on the wheel of four cards of five, and nobody could read what they cost.
  it("lies on the picture whatever the card costs and however many words it has, clear of the wheel under it", () => {
    const STAMP = 24;
    for (const h of [170, 190, 200])
      for (const cost of [0, 1, 2, 3, 4, null]) {
        expect(stampTop(h, cost) - cardTop(h, cost) + STAMP, `cost ${cost} in ${h}`).toBeLessThanOrEqual(Math.min(...HAND_WORDS.map((w) => pictureLeast(w, h))));
      }
  });
});

describe("a card in its place in the hand", () => {
  // Regression (2026-12-23): its button lays its face out in a column no taller than the place, and squeezed each card of
  // cost 2 or more to that: drawn from its own top, it hung a finger's width over the others' foot.
  it("stands on the hand's foot whatever it costs, no taller than the others only while it is looked at", () => {
    const view = cards[0]!.view, h = 200;
    for (const cost of [0, 1, 2, 3])
      for (const up of [false, true]) {
        const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(HandFace, { face: faceOf({ ...view, cost } as CardFaceView), w: 166, h, zone: "hand", kindWord: false, upright: up })));
        const style = /class="card"[^>]*style="([^"]*)"/.exec(html)?.[1] ?? "", px = (name: string): number => Number(new RegExp(`(?:^|;)${name}:(-?[\\d.]+)`).exec(style)?.[1] ?? 0);
        expect(px("top") + px("height"), `cost ${cost}`).toBe(h);
        expect(style, `cost ${cost}`).toMatch(/(?:^|;)flex:none/);
        if (up) expect(px("height"), `cost ${cost}`).toBeLessThanOrEqual(h);
      }
  });
});

describe("a card's kinds by their signs", () => {
  it("cut every card out by what it lays on the line, and stand on its picture where that is more than one", () => {
    for (const { k, symbols, view } of cards) {
      const html = draw(view, false);
      expect(cut(html), k).toBe(cutName(symbols));
      expect(pinned(html), k).toBe(symbols.length < 2 ? undefined : symbols.join(" "));
      const plate = html.slice(html.indexOf("data-card-signs"));
      // Each drawn, or past three each kind once with how often; one of each kind is its signs alone, or the row is wider than the card.
      const each = new Set(symbols);
      if (symbols.length > 3 && symbols.length > each.size) for (const s of each) expect(plate, k).toContain(`×${symbols.filter((x) => x === s).length}`);
      else if (symbols.length > 1) {
        expect(plate.match(/<svg/g)?.length, k).toBe(symbols.length);
        expect(plate, k).not.toContain("×");
      }
    }
    expect(cards.filter((c) => c.symbols.length > 0).length).toBeGreaterThan(80);
  });

  it("cut a card drawn by its spine as they cut the whole one", () => {
    for (const { k, symbols, view } of cards) expect(cut(draw(view, true)), k).toBe(cutName(symbols));
  });

  it("stand before each word of a rule that names a kind", () => {
    let said = 0;
    for (const { k, view } of cards) {
      const html = draw(view, false);
      for (const kind of KINDS) {
        const words = view.text.match(WORD[kind])?.length ?? 0;
        if (words === 0) continue;
        said += words;
        expect(html.split(`data-term="${TERM.kind[kind]}"`).length - 1, `${k}: ${view.text}`).toBeGreaterThanOrEqual(words);
        expect(html, k).toContain(`.card-text [data-term="${TERM.kind[kind]}"]::before`);
      }
    }
    expect(said).toBeGreaterThan(100);
  });
});

describe("a card's price where its words have no room", () => {
  // Regression (a stranger, 2026-12-22): Overrotate's health and Energy Drink's coin were to be read only once the card was up.
  it("shows what it takes in health, coin or a debt, and what else it takes from her", () => {
    let marked = 0;
    for (const [k, def] of Object.entries(game.content.cards)) {
      if (def.type === "junk") continue;
      for (const tier of [0, 1]) {
        const view = { card: k, tier, type: def.type, name: def.name, cost: 0, rarity: def.rarity, text: cardTextAt({ game, combat: null }, def, tier), tierMark: tierMark(game, def, tier) } as unknown as CardFaceView;
        const { takes } = glanceOf(game, def, tier);
        for (const html of small(view)) {
          expect([...html.matchAll(/data-takes="([^"]*)"/g)].map((m) => m[1]), `${k} at ${tier}`).toEqual(takes.map((t) => `${t.of}:${t.n ?? "all"}`));
          for (const t of takes) if (t.n !== null && t.of !== "debt" && t.of !== "junk") expect(html.replace(/<svg[\s\S]*?<\/svg>/g, "#").replace(/<[^>]+>/g, ""), `${k} at ${tier}`).toContain(`\u2212${t.n}#`);
        }
        marked += takes.length;
      }
    }
    expect(marked).toBeGreaterThan(50);
  });
});
