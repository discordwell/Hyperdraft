// The shop is a trading boat (road/trader.tsx, phone/aboard.tsx): what is too dear hangs in the dark with its price told,
// the lights she has bought hang on her rail, and on every phone a card on her line is as large as one of the hand's.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { observe } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameClient, GameShape } from "../../../../packages/shell/src/game.ts";
import { boxOf } from "../../../../packages/shell/src/layout/screens.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { game } from "../../content/index.ts";
import { roadOf } from "../../mechanics/road.ts";
import client from "../index.tsx";
import { aboard } from "../phone/aboard.tsx";
import { berthOf } from "../berth.ts";
import { topOf } from "../table.tsx";
import { CLOTHS, HOLDS, PEGS, RAIL } from "../road/lighter.ts";
import { buttons } from "../../content/economy.ts";

/** A shop of the scripted frames, with a purse and the lights sold on the run. */
function shop(gold: number, sold = 0): GameState {
  const state = structuredClone(client.frames.scripted().find(({ save }) => save !== null && observe(game, save as GameState).screen.view === "fence")!.save) as GameState;
  state.run.gold = gold;
  if (sold > 0) state.run.mech = { ...state.run.mech, wick: { ...(state.run.mech?.["wick"] as object), road: { ...roadOf(state.run), sold } } } as never;
  return state;
}
/** The page as it is first drawn. */
function draw(state: GameState, [w, h]: readonly [number, number]): string {
  const r = boxOf({ w, h }, client.forms ?? [], { top: 0, right: 0, bottom: 0, left: 0 }, w < 1000, client.bleeds);
  if (!r.ok) throw new Error(`no box at ${w} by ${h}`);
  const store = new Store<GameShape>({ randomSeed: () => 1, strict: false, game: client as unknown as GameClient<GameShape>, clock: { now: () => 0, loop: () => undefined, frozen: () => true }, storage: null, replayer: createReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state as never);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(Page, { box: r.box })));
}
/** A price as it stands on a page: a button, and how many (the owner's rule, 2026-12-23: a picture and its number). */
const price = (n: number): string => `<span class="money" role="img" aria-label="${buttons(n)}"`;
const count = (html: string, what: RegExp): number => [...html.matchAll(what)].length;
const SIZES = { desk: [1728, 934], phone: [844, 390] } as const;

describe.each(Object.entries(SIZES))("on a %s", (_, size) => {
  it("puts out the lamp of all that is too dear, and still tells its price", () => {
    const { screen } = observe(game, shop(0));
    if (screen.view !== "fence") throw new Error("not a shop");
    const all = [...screen.cards, ...screen.relics];
    expect(count(draw(shop(9999), size), /data-out=""/g)).toBe(0);
    const dark = draw(shop(0), size);
    expect(count(dark, /data-out=""/g)).toBe(all.filter((x) => !x.sold).length);
    for (const x of all) expect(dark, `${x.price}`).toContain(price(x.price));
    // A stranger, 2026-12-23: "'Remove a card' shows no price."
    expect(dark).toMatch(new RegExp(`Remove a card( |<span>)${price(screen.removalPrice)}`));
  });

  it("hangs each light she has bought on her rail, as many as there is room for", () => {
    for (const [sold, seen] of [[0, 0], [1, 1], [4, 4], [RAIL.most + 5, RAIL.most]] as const) expect(count(draw(shop(100, sold), size), /class="trader-light"/g), `${sold} sold`).toBe(seen);
  });
});

describe("the boat in a phone's window", () => {
  const { card, hem, foot } = CLOTHS.phone;
  for (const [w, h, inset] of [[712, 304, 0], [740, 360, 0], [844, 390, 0], [844, 340, 47], [932, 430, 0], [932, 430, 59]] as const) it(`${w} by ${h}${inset > 0 ? " under a notch" : ""}: a card is as large as the hand's, clear of the strip, and all five can be brought into sight`, () => {
    const r = boxOf({ w, h }, client.forms ?? [], { top: 0, right: inset, bottom: inset === 0 ? 0 : 21, left: inset }, true, client.bleeds);
    if (!r.ok || r.box.form !== "phone") throw new Error("no phone's box");
    const { box } = r, at = aboard(box);
    expect(card.w * at.scale).toBeGreaterThanOrEqual(149.99);
    expect(card.h * at.scale).toBeGreaterThanOrEqual(210);
    for (const { x, y } of PEGS) {
      const left = at.x + (x - card.w / 2) * at.scale, top = at.y + (y - 4 + hem) * at.scale;
      expect(top).toBeGreaterThanOrEqual(topOf(box));
      expect(left).toBeGreaterThanOrEqual(inset);
      // Regression (2026-12-23): on a window too narrow for all five, Pip's boat lay over the first card's words.
      if (at.w > w) expect(left).toBeGreaterThanOrEqual(berthOf(box, false).w);
      expect(left + card.w * at.scale).toBeLessThanOrEqual(at.w - inset);
      // From 390 high on, its price stands over the page's buttons as the page opens.
      if (h >= 390) expect(at.y + (y - 4 + hem + card.h + foot * 0.8) * at.scale).toBeLessThanOrEqual(h - (inset === 0 ? 0 : 21) - 50);
    }
    // Her hold, scrolled to, has its pictures and four lines of words between the strip and the buttons.
    const scrolled = at.h - h;
    for (const { y } of HOLDS) {
      expect(at.y + (y - 128) * at.scale - scrolled).toBeGreaterThanOrEqual(h < 340 ? 0 : topOf(box));
      expect(at.y + (y + 24) * at.scale + 100 - scrolled).toBeLessThanOrEqual(h - 50);
    }
  });
});
