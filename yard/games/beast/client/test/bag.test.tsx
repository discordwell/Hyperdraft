// The Doorman's look into the bag on the pages (bag.tsx, 2026-12-22): the deck's count and every place a card is taken or
// lost say it in figures, on the desk and a phone, and his rule is under the pointer on them alone.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it } from "vitest";
import type { CardId, GameState } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE, cloneState, createCard, gainPlace, legalAction, newRun, observe, seed, step } from "../../../../packages/core/src/index.ts";
import { publicModel } from "../../../../packages/sim/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { FREE_CARDS } from "../../mechanics/cage/bag-words.ts";
import { game } from "../../content/index.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import { bagCount, bagOf, bagStep } from "../bag.tsx";
import client from "../index.tsx";
import type { BeastState, Shape } from "../shape.tsx";
import { VALUE } from "../shape.tsx";
import { OPEN_TAKE_OUT } from "../views.tsx";
import { walker } from "./walker.ts";

const bag = (cards: number) => ({ cards, free: 25, over: Math.max(0, cards - 25) });

/** The state's page as markup, on a desk or a phone, its text alone in `text`. */
function pageOf(s: GameState, size: "desk" | "phone", then?: (store: Store<Shape>) => void): { readonly markup: string; readonly text: string } {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s as BeastState);
  store.settleNow();
  then?.(store);
  const b = size === "desk" ? boxFor({ w: 1440, h: 900 }) : boxFor({ w: 844, h: 390 }, "phone");
  if (!b.ok) throw new Error("no box");
  const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }))));
  return { markup, text: markup.replace(/<[^>]*>/g, " ").replaceAll("&#x27;", "'").replaceAll("&quot;", '"').replaceAll("\u2060", "").replace(/\s+/g, " ") };
}

/** The deck brought to `n` cards, with quiet ones. */
function deckOf(s: GameState, n: number): GameState {
  const c = cloneState(s);
  while (Object.keys(c.run.deck).length < n) createCard(c.run, kindId("duck") as CardId, 0, "run", gainPlace(c));
  return c;
}

/** The first state of a run each of these finds, the quick player playing (walker.ts: only the pages are read, not how well he plays) and taking a shop where one is open. */
const at: { first?: GameState; map?: GameState; later?: GameState; shop?: GameState } = {};
beforeAll(() => {
  for (let n = 1; n <= 12 && at.shop === undefined; n++) {
    const bot = walker();
    let s = newRun(game, { seed: seed(n), difficulty: "regular", profile: NEW_PROFILE });
    for (let i = 0; i < 600 && s.screen.screen !== "over"; i++) {
      const o = observe(game, s);
      const card = o.screen.view === "reward" && o.screen.choice.choice === "card";
      const row = o.run.map?.stops.find((x) => x.id === o.run.map?.at)?.row ?? 0;
      if (o.run.act === 1 && row === 0 && card) at.first ??= s;
      if (o.run.act === 1 && row === 0 && o.screen.view === "board") at.map ??= s;
      if (row > 1 && card) at.later ??= s;
      if (o.screen.view === "fence" && s.run.gold >= o.screen.removalPrice) {
        at.shop = s;
        break;
      }
      const shop = o.legal.find((l) => l.action.t === "travel" && o.run.map?.stops.find((x) => x.id === (l.action as { stop: string }).stop)?.kind === "shop");
      const r = step(game, s, legalAction(game, s, shop?.key ?? bot.decide(o, publicModel(game, s)).key)!.action);
      if (!r.ok) throw new Error("refused");
      s = r.state;
    }
  }
}, 300_000);

const SAID = "The Doorman, your last fight, lets 25 cards in free. Each one over makes every hit of his 1 harder.";

describe("the bag's figures", () => {
  it("counts the free cards while they last, then what the rest put on his hits", () => {
    expect([10, 25, 28].map((n) => bagCount(bag(n)))).toEqual(["10/25", "25/25", "28 +3"]);
    expect([10, 24, 25, 28].map((n) => bagStep(bag(n), 1))).toEqual(["10/25 → 11/25", "24/25 → 25/25", "25/25 → 26 +1", "28 +3 → 29 +4"]);
    expect([22, 25, 26, 28].map((n) => bagStep(bag(n), -1))).toEqual(["22/25 → 21/25", "25/25 → 24/25", "26 +1 → 25/25", "28 +3 → 27 +2"]);
    expect([[24, 2], [28, 2]].map(([n, by]) => bagStep(bag(n!), by!))).toEqual(["24/25 → 26 +1", "28 +3 → 30 +5"]);
  });

  it("reads the one number the rule has", () => {
    expect(bagOf(observe(game, at.first!))).toEqual({ cards: Object.keys(at.first!.run.deck).length, free: FREE_CARDS, over: 0 });
  });
});

describe.each(["desk", "phone"] as const)("the bag on a %s", (size) => {
  // Regression (2026-12-23): it stood written out on the run's first card and its first map, beside the deck's own count
  // (the owner: "an icon with numbers is all you need", with its words under the pointer).
  it("is in no sentence on the run's first card, its first map or later, and under the pointer on the deck's count on each", () => {
    // The desk's plan drops its key while a scene plays over it, so the scene is gone through first.
    const past = (store: Store<Shape>): void => void Array.from({ length: 12 }, () => store.send({ kind: "local", msg: { t: "scene" } } as never));
    for (const { markup, text } of [pageOf(at.first!, size), pageOf(at.map!, size, past), pageOf(at.later!, size)]) {
      expect(text).not.toContain("Doorman, your last fight");
      expect(markup.replaceAll("&#x27;", "'")).toContain(`data-tip-line="${SAID}"`);
    }
  });

  // Regression (the audit of the signs, 2026-12-23): the shop said "14 of 25 free" beside its name under the bar's own
  // "14/25", and past the free ones a card's step was a sentence.
  it("stands once, in the deck's count, and beside the cards won and picked as the same count before and after", () => {
    const seen = (p: { readonly markup: string }) => [...p.markup.matchAll(/data-bag-line="" style="([^"]*)"[^>]*>(.*?)<\/span><\/span>/g)].filter((x) => !x[1]!.includes("visibility:hidden")).map((x) => x[2]!.replace(/<[^>]*>/g, ""));
    for (const [n, count, won] of [[22, "22/25", []], [28, "28 +3", ["28 +3 → 29 +4"]]] as const) {
      const reward = pageOf(deckOf(at.later!, n), size), shop = pageOf(deckOf(at.shop!, n), size);
      for (const p of [reward, shop]) expect(p.markup).toContain(`data-value-of="${VALUE.deck}">${count}<`);
      expect(seen(reward)).toEqual(won);
      expect(seen(shop)).toEqual([]);
    }
  });

  it("goes down with the card picked at the shop's take-out", () => {
    const out = (n: number) => pageOf(deckOf(at.shop!, n), size, (store) => store.send({ kind: "local", msg: OPEN_TAKE_OUT } as never)).text;
    expect(out(22)).toContain("22/25 → 21/25");
    expect(out(28)).toContain("28 +3 → 27 +2");
  });
});
