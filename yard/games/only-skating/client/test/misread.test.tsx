// What somebody who had not built the pages read as something else (2026-12-24), each asked of the page as it is drawn: whose
// line it is, what a card costs, why somebody does nothing, which card is chosen, and what a won fight's page keeps in its
// place whatever else is on it. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/misread.test.tsx

import type { ComponentType, ReactNode } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { gameForRun, legalActions } from "../../../../packages/core/src/index.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { DesignBox, GameShape, ViewProps } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { STARTER, fight } from "../../content/keys.ts";
import { blessingDef } from "../../mechanics/debt/blessings.ts";
import { act, edit, fightOf, read } from "../../test/helpers/fight.ts";
import { Fight } from "../fight.tsx";
import client from "../index.tsx";
import type { Model, Shape } from "../shape.tsx";
import { PhoneFight } from "../phone/fight.tsx";
import { lay, plantHand } from "./pack.tsx";

const desk = (w: number, h: number): DesignBox => {
  const b = boxFor({ w, h });
  if (!b.ok) throw new Error("no desk box");
  return b.box;
};
/** A store of the shell with a state in it. */
function storeOf(s: GameState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s as Shape["state"]);
  store.settleNow();
  return store;
}
const within = (store: Store<Shape>, box: DesignBox, node: ReactNode): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, node)));
/** A page of the desk drawn for a state, with what the shell keeps beside it (`more`). */
function drawn(s: GameState, Page: ComponentType<ViewProps<Shape>>, box: DesignBox, more: Partial<Model> = {}): { readonly html: string; readonly model: Model } {
  const store = storeOf(s), model = { ...store.getSnapshot().model, ...more } as Model;
  return { model, html: within(store, box, createElement(Page, { box, model, send: () => undefined } as ViewProps<Shape>)) };
}

describe("the coin on a card", () => {
  const phone = boxFor({ w: 844, h: 390 }, "phone"), HAND = ["ollie", "handrail", "kickflip", "five_o"] as const;
  if (!phone.ok) throw new Error("no phone box");
  const PAGES = [["desk", Fight, desk(1728, 934)], ["phone", PhoneFight, phone.box]] as const;
  const fresh = (sleeve: boolean): GameState => fightOf(game, fight("a1-first-boots"), STARTER, sleeve ? { debt: (r) => ({ ...r, blessings: [{ id: "upTheSleeve", god: blessingDef("upTheSleeve").god, act: 1 as const, debt: 1 }], owed: [] }) } : {});
  /** Wax in play, and a turn on which she has played nothing yet. */
  const waxed = (s: GameState): GameState => edit(game, lay(s, ["wax"], ["wax"]), (es) => { es.enc.turnState.played = 0; });
  const energy = (s: GameState): number => read(game, s).enc.player.energy;
  const played = (s: GameState, uid: number): GameState => { const at = legalActions(gameForRun(game, s.run), s).map((x) => x.key as string).find((k) => k === `play:${uid}` || k.startsWith(`play:${uid}:`)); return act(game, s, at!).state; };
  /** What a card takes of her energy, by the rules, once those before it are played. */
  const takes = (s: GameState, uid: number, before: readonly number[]): number => { const then = before.reduce(played, s); return energy(then) - energy(played(then, uid)); };
  const coins = (s: GameState, [, Page, box]: (typeof PAGES)[number], aim: number | null): number[] => [...drawn(s, Page as ComponentType<ViewProps<Shape>>, box, { aim }).html.matchAll(/class="card-cost display"[^>]*aria-label="costs (\d+)/g)].map((m) => Number(m[1])).slice(0, HAND.length);
  // Regression (two cold readers, 2026-12-25): with only the first card of the turn 1 cheaper, each of three said 0, and all three were
  // read as free. The day before each had said 1, the first of them played too, and somebody new wondered that it cost nothing.
  it("is what it costs as the last of them, and on the one that is up what it takes now", () => {
    for (const [name, from] of [["Up the Sleeve", fresh(true)], ["Wax", waxed(fresh(false))], ["both", waxed(fresh(true))], ["neither", fresh(false)]] as const) {
      const s = plantHand(from, HAND), hand = read(game, s).enc.piles.hand.map((h) => h.uid as number);
      const last = hand.map((uid) => takes(s, uid, hand.filter((x) => x !== uid))), now = hand.map((uid) => takes(s, uid, []));
      for (const page of PAGES) {
        expect(coins(s, page, null), `${name}, ${page[0]}, at rest`).toEqual(last);
        hand.forEach((uid, i) => expect(coins(s, page, uid), `${name}, ${page[0]}, ${HAND[i]} up`).toEqual(last.map((n, j) => (j === i ? now[i] : n))));
      }
      expect(last.some((n, i) => n > now[i]!), `${name}: something is cheaper only as the first`).toBe(name !== "neither");
    }
  });
});
