// The Doorman's look into the bag on the pages (bag.tsx, 2026-12-22): the deck's count alone says it, in figures, on the desk
// and a phone, what it comes to with a card pointed at as well, and his rule is under the pointer on it.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE, legalAction, newRun, observe, seed, step } from "../../../../packages/core/src/index.ts";
import { publicModel } from "../../../../packages/sim/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import client from "../index.tsx";
import type { BeastState, Shape } from "../shape.tsx";
import { walker } from "./walker.ts";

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

describe.each(["desk", "phone"] as const)("the bag on a %s", (size) => {
  // Regression (2026-12-23): it stood written out on the run's first card and its first map, beside the deck's own count
  // (the owner: "an icon with numbers is all you need", with its words under the pointer).
  it("is in no sentence on the run's first card, its first map or later, and under the pointer on the deck's count on each", () => {
    const past = (store: Store<Shape>): void => void Array.from({ length: 12 }, () => store.send({ kind: "local", msg: { t: "scene" } } as never));
    for (const { markup, text } of [pageOf(at.first!, size), pageOf(at.map!, size, past), pageOf(at.later!, size)]) {
      expect(text).not.toContain("Doorman, your last fight");
      expect(markup.replaceAll("&#x27;", "'")).toContain(`data-tip-line="${SAID}"`);
    }
  });
});
