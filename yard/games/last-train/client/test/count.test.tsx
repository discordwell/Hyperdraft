// How many carriages her train has, on the pages between fights: the train says it wherever it is drawn, and a Pick-up says on
// each rider's ticket what she brings, a carriage or, to a full train, money.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { fitting } from "../../content/keys.ts";
import { asks, between, standing } from "../../test/helpers/road-stops.ts";
import { waysOf } from "../stopnow.ts";
import { attr, boxOf, drawnAt, tagsWith } from "./page-at.tsx";

const SIZES = [["desk", { w: 1728, h: 934 }], ["phone", { w: 844, h: 390 }]] as const;
const at = (state: GameState, [form, size]: (typeof SIZES)[number]) =>
  drawnAt("run-pickup", size, form, form === "phone" ? "touch" : "mouse", (s) => {
    s.loadFixture({ inner: state, seam: [] });
    s.settleNow();
  });

describe("the train between fights", () => {
  const train = { flatcars: 8 };
  const fittings = ["flying_switch"] as const;
  it.each([
    ["the map", between({ train, fittings })],
    ["a Pick-up", standing("pickup", { train, fittings })],
    ["the shop", standing("shop", { train, fittings })],
    ["a station", standing("water", { train, fittings })],
  ])("says its count where it is drawn: %s", (name, state) => {
    for (const form of SIZES) {
      const said = tagsWith(at(state, form).markup, { "data-train-said": null });
      expect(said.map((t) => attr(t, "data-tip-line")), `${name}, ${form[0]}`).toEqual(["7 of 7 carriages. Flying Switch takes one."]);
      if (name === "the map" && form[0] === "phone") continue;
      const { x, y, w, h } = boxOf(said[0]!);
      expect(w, `${name}, ${form[0]}`).toBeGreaterThan(form[1].w / 4);
      expect([x + w > 0, x < form[1].w, y >= 0, y + h <= form[1].h], `${name}, ${form[0]}: ${JSON.stringify({ x, y, w, h })}`).toEqual([true, true, true, true]);
    }
  });
});

// Regression (a player's look, 2026-12-24): on a phone the shop's cards cover the train, and nothing there said how many
// carriages she had while Flying Switch asked 220 to take one.
describe("a fitting that is offered", () => {
  const FITTINGS = ["flying_switch", "old_flatcar", "turnstile"] as const;
  const shop = (money: number): GameState => {
    const s = standing("shop", { money, train: { flatcars: 6 }, fittings: ["gravity_yard"] });
    if (s.screen.screen !== "fence") throw new Error("no shop");
    s.screen.stock.relics = FITTINGS.map((k) => ({ relic: fitting(k), price: 220, sold: false }));
    return s;
  };

  it.each([["she can pay", 400], ["she can't pay", 100]])("says what it makes of the count, where it moves it: one %s", (_name, money) => {
    for (const form of SIZES) {
      const { markup } = at(shop(money), form);
      const says = FITTINGS.map((k) => attr(tagsWith(markup, { "data-offer": `relic/${k}` })[0]!, "data-tip-line")!.split("\n").slice(1));
      expect(says, form[0]).toEqual([["5 of 7 carriages now, 4 of 6 with it."], ["5 of 7 carriages now, 6 of 8 with it."], []]);
    }
  });
});

describe("a rider's ticket", () => {
  const ticket = (flatcars: number, form: (typeof SIZES)[number]) => {
    const s = standing("pickup", { train: { flatcars } });
    const { markup } = at(s, form);
    const { choices } = waysOf(asks(s));
    const signs = markup.replace(/<svg.*?<\/svg>/gs, "").replace(/<[^>]*>/g, " ");
    return { signs, tips: choices.map((w) => attr(tagsWith(markup, { "data-action-key": `mech:train:${w.payload}` })[0]!, "data-tip-line")) };
  };

  it("has the sign of one more carriage while there is room, and says so when pointed at", () => {
    for (const form of SIZES) {
      const { signs, tips } = ticket(7, form);
      expect(signs.match(/\+1\b/g), form[0]).toHaveLength(2);
      for (const t of tips) expect(t).toMatch(/One more carriage\.$/);
    }
  });

  it("has the signs of a full train and of the money it brings instead, and says why when pointed at", () => {
    for (const form of SIZES) {
      const { signs, tips } = ticket(8, form);
      expect(signs.match(/8\/8/g), form[0]).toHaveLength(2);
      expect(signs.match(/\+15\b/g), form[0]).toHaveLength(2);
      for (const t of tips) expect(t).toMatch(/Your train is full, 8 of 8: you get 15 money instead\.$/);
    }
  });
});
