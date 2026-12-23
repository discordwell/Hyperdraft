// A thing bought at the shop is put back where it hung (shelf.ts; 2026-12-23, a stranger bought a card while still comparing).
// What would break in silence: catch that does not come back, another thing bought since that is lost with it, one who
// stayed home for it and never comes along again, and a practice that is taken back.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import type { ActionKey, Clock } from "../../../../packages/shell/src/game.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { game } from "../../content/index.ts";
import { fresh, id, offered, shopping } from "../../test/helpers/run.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { PgObs, PgState, Shape } from "../shape.tsx";
import { moveKey } from "../shape.tsx";
import { putBack } from "../shelf.ts";

const still: Clock = { now: () => 0, loop: () => undefined, frozen: () => true };
function at(state: GameState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: false, game: client, clock: still, storage: null, replayer: createReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(engine.pack!.enter!(state) as PgState);
  return store;
}
/** At a shop, with catch for all of it. */
const shop = (): Store<Shape> => at(shopping(game, fresh(game), 900));
const seen = (store: Store<Shape>): PgObs => store.obs()!;
const act = (store: Store<Shape>, key: string): ActionKey => {
  expect(store.send({ kind: "act", key: key as ActionKey }), key).toBeNull();
  return key as ActionKey;
};
const buy = (store: Store<Shape>, what: "buyCard" | "buyRelic"): ActionKey => act(store, store.getSnapshot().model.legal.find((l) => l.key.startsWith(`${what}:`))!.key);
const sendHome = (store: Store<Shape>): number => {
  const { uid } = seen(store).deck!.asks[0]!;
  act(store, moveKey(uid, "home"));
  return uid;
};
const home = (store: Store<Shape>): number[] => seen(store).deck!.cards.filter((c) => c.home).map((c) => c.uid);

describe("a thing bought", () => {
  it.each(["buyCard", "buyRelic"] as const)("is on its shelf again and its catch in the pouch, and all else as it was (%s)", (what) => {
    const store = shop();
    const before = seen(store);
    putBack(store, buy(store, what));
    expect(seen(store)).toEqual(before);
  });

  it("is as a card taken after a hunt, which is offered again", () => {
    const store = at(offered(fresh(game), ["lanternfish"]));
    const before = seen(store);
    putBack(store, act(store, `takeCard:${id("lanternfish")}`));
    expect(seen(store)).toEqual(before);
  });

  it("goes back alone, though more was bought after it", () => {
    const [store, only] = [shop(), shop()];
    const first = buy(store, "buyCard");
    const relic = buy(store, "buyRelic");
    act(only, relic);
    putBack(store, first);
    expect(seen(store)).toEqual(seen(only));
  });

  it("brings along again who stayed home for it, and nobody else", () => {
    const store = shop();
    const first = buy(store, "buyCard");
    const forFirst = sendHome(store);
    buy(store, "buyCard");
    putBack(store, first);
    expect(home(store)).toEqual([]);
    expect(seen(store).deck!.asks.map((a) => a.uid)).toContain(forFirst);
    const other = sendHome(store);
    putBack(store, buy(store, "buyRelic"));
    expect(home(store)).toEqual([other]);
  });

  it("stays bought once a card has been practised, and once she has left", () => {
    for (const last of ["mech:fall:practice:", "leaveFence"]) {
      const store = shop();
      const key = buy(store, "buyCard");
      act(store, store.getSnapshot().model.legal.find((l) => l.key.startsWith(last))!.key);
      const after = seen(store);
      expect(after.undoable).toEqual([]);
      putBack(store, key);
      expect(seen(store)).toBe(after);
    }
  });
});
