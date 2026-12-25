// What stands behind a page between fights (room-behind.tsx): "They are one flat dark-green sheet, while the fight is a
// room with a cage in it. Give them a place behind them" (the coordinator, 2026-12-23). A won fight's own room stays under
// what it pays, a stop stands in its place, and no word is on anything lighter than the bare page was.
//
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/room-behind.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { edit, putIn } from "../../test/helpers/cage-fixture.ts";
import client from "../index.tsx";
import type { Shape } from "../engine.tsx";
import { stageScene, wonModel } from "../room-behind.tsx";
import { script } from "./scripted.ts";

const frames = script(null).frames;
const saved = (id: string): GameState => {
  const f = frames.find((x) => x.id === id);
  if (f?.save == null) throw new Error(`no frame ${id}`);
  return structuredClone(f.save) as GameState;
};
/** A fight of the pack's with everybody but the first in the cage and bars that hold: the door that is pressed next wins it. */
const nearlyWon = (id: string): GameState =>
  edit(saved(id), (es, c) => {
    c.bars = 90;
    for (const e of es.enc.enemies) putIn(es, c, e.uid);
  }, game);

const DESK = boxOf(1728, 934), PHONE = boxOf(712, 300, "phone");
function boxOf(w: number, h: number, form: "desk" | "phone" = "desk"): DesignBox {
  const b = boxFor({ w, h }, form, true);
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return b.box;
}

function storeOf(state: GameState, speed: "normal" | "fast" | "instant" = "instant"): { readonly store: Store<Shape>; readonly clock: ManualClock } {
  const clock = new ManualClock();
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: fakeReplayer });
  store.setSettings({ speed });
  store.loadFixture(state as Shape["state"]);
  store.settleNow();
  return { store, clock };
}
const send = (store: Store<Shape>, pick: (key: string) => boolean): void => {
  const l = store.obs()!.legal.find((x) => pick(x.key));
  if (l === undefined) throw new Error(`not offered: ${store.obs()!.legal.map((x) => x.key).join(" ")}`);
  expect(store.send({ kind: "act", key: l.key as never })).toBeNull();
  store.settleNow();
};
const win = (store: Store<Shape>): void => send(store, (k) => k === "endTurn:press");
const pageOf = (store: Store<Shape>, box = DESK): string =>
  renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }))));

const modelOf = (store: Store<Shape>) => store.getSnapshot().model;

describe("the page of what a won fight pays", () => {
  // Regression (Act 2 by eye, 2026-12-23): the Snack Bag's heal was heard over the lockers, where no health is drawn.
  for (const speed of ["normal", "instant"] as const)
    it(`says what a trophy healed him as the fight was won, with his health, once it is told: ${speed}`, () => {
      const hurt = (trophies: string[]): GameState => {
        const s = nearlyWon("encounter-beast_a3_dogs");
        s.run.relics = trophies as typeof s.run.relics;
        s.run.hp = 40;
        return s;
      };
      const { store, clock } = storeOf(hurt(["beast_snack_bag"]), speed);
      const heals = (): string | undefined => /data-won-heal="(\d+)"/.exec(pageOf(store))?.[1];
      const key = store.obs()!.legal.find((l) => l.key === "endTurn:press")!.key;
      expect(store.send({ kind: "act", key: key as never })).toBeNull();
      if (speed === "normal") {
        for (let t = 0; t < 400 && modelOf(store).shown?.screen.view === "encounter"; t++) clock.advance(50);
        // The page is there before the heal is told, and says nothing of it yet.
        expect(heals()).toBeUndefined();
      }
      store.settleNow();
      const o = modelOf(store).obs!;
      expect(heals()).toBe("4");
      expect(pageOf(store)).toContain(`Healed 4. Health ${o.run.hp} of ${o.run.maxHp}`);
      const none = storeOf(hurt([]), speed).store;
      win(none);
      expect(pageOf(none)).not.toContain("data-won-heal");
    });

  // Regression (seen on film, 2026-12-24): at the press that took the card the room behind the offer went black and the
  // cards sprang from beside him to the page's middle, while the one taken had not left yet.
  it("keeps the room behind the last of what it pays till the page goes, and gives it to no page after", () => {
    const { store, clock } = storeOf(nearlyWon("encounter-beast_moths"), "normal");
    win(store);
    send(store, (k) => k.startsWith("skipCard"));
    const stood = stageScene(modelOf(store), DESK, "reward")!;
    expect(store.send({ kind: "act", key: store.obs()!.legal.find((x) => x.key.startsWith("leaveRelic") || x.key.startsWith("takeRelic"))!.key as never })).toBeNull();
    const seen: string[] = [];
    for (let t = 0; t < 400 && modelOf(store).shown !== null; t++) {
      const m = modelOf(store), page = m.shown!.screen.view;
      if (seen[seen.length - 1] !== page) seen.push(page);
      expect(stageScene(m, DESK, page === "reward" ? "reward" : "service"), page).toEqual(page === "reward" ? stood : null);
      clock.advance(10);
    }
    expect(seen[0]).toBe("reward");
    store.settleNow();
    expect([modelOf(store).won, wonModel(modelOf(store))]).toEqual([null, null]);
  });

  it.each([0, 100, 5000])("has the room behind it again where the last of it is taken back, %i ms after the press", (ms) => {
    const { store, clock } = storeOf(nearlyWon("encounter-beast_moths"), "normal");
    win(store);
    send(store, (k) => k.startsWith("skipCard"));
    const stood = stageScene(modelOf(store), DESK, "reward")!;
    expect(store.send({ kind: "act", key: store.obs()!.legal.find((x) => x.key.startsWith("leaveRelic"))!.key as never })).toBeNull();
    clock.advance(ms);
    expect(store.send({ kind: "undo" })).toBeNull();
    store.settleNow();
    expect(modelOf(store).obs?.screen.view).toBe("reward");
    expect(stageScene(modelOf(store), DESK, "reward")).toEqual(stood);
  });
});

