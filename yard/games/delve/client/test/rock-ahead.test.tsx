// The act's map comes with its rock (2026-12-23, as asked: "No longer wait for the player, nothing flat in between"): it is
// painted while the page before it still stands (offered.tsx `useDrawnAhead`), and a map come to before that holds the page
// before it until its rock is drawn (painted.tsx).

import type { ReactElement } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { HillPicture, paintRockAhead } from "../hillmap.tsx";
import client from "../index.tsx";
import { aheadOf } from "../offered.tsx";
import type { DelveState, Shape } from "../shape.tsx";
import { FRAME } from "../shape.tsx";
import { script } from "./scripted.ts";

const frames = script(null).frames;
const save = (id: string): DelveState => structuredClone(frames.find((f) => f.id === id)!.save as DelveState);
const box = (w: number, h: number, form: "desk" | "phone"): DesignBox => {
  const b = boxFor({ w, h }, form, true);
  if (!b.ok) throw new Error(b.reason);
  return b.box;
};
const BOXES = [box(1728, 934, "desk"), box(844, 390, "phone")];

function opened(s: DelveState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  store.settleNow();
  return store;
}
const drawnIn = (store: Store<Shape>, b: DesignBox, what: ReactElement): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b }, what)));
const pageOf = (store: Store<Shape>, b: DesignBox): string => drawnIn(store, b, createElement(Page, { box: b }));
const MAP = 'data-region="section"', WITH_ROCK = `${MAP} data-drawn=""`;

/** The browser's idle moments, had when a test says so. */
const idle: (() => void)[] = [];
beforeEach(() => {
  idle.length = 0;
  vi.stubGlobal("requestIdleCallback", (w: () => void) => idle.push(w));
  vi.stubGlobal("cancelIdleCallback", () => {});
});
afterEach(() => vi.unstubAllGlobals());

const rocksOf = (store: Store<Shape>, b: DesignBox) => [...aheadOf(store.getSnapshot().model, b)].flatMap((x) => (x !== null && "rock" in x ? [x.rock] : []));

describe("the act's map", () => {
  it("is painted from a won fight's reward, a stall, an event and a night, and is the very one any way on from there leads to", () => {
    for (const id of [FRAME.rewardPaid, FRAME.trader, FRAME.bench, FRAME.restSlept])
      for (const b of BOXES) {
        const at = `${id}, ${b.form}`, from = opened(save(id));
        const [rock, ...more] = rocksOf(from, b);
        expect([rock === undefined, more.length], at).toEqual([false, 0]);
        paintRockAhead(rock!, b.scale);
        while (idle.length > 0) idle.shift()!();
        // A night's page stands over its map, and gives way to it with no step.
        const ways = id === FRAME.restSlept ? [null] : from.obs()!.legal.map((l) => l.key);
        let maps = 0;
        for (const way of ways) {
          const to = opened(save(id));
          if (way !== null) {
            expect(to.press(way), at).toBeNull();
            to.settleNow();
          }
          const page = pageOf(to, b);
          if (!page.includes(MAP)) continue;
          maps++;
          expect(page, `${at}, ${way}`).toContain(WITH_ROCK);
        }
        expect(maps, at).toBeGreaterThan(0);
      }
  });

  it("has nothing looked for behind a way on while a step is still played", () => {
    const { model } = opened(save(FRAME.rewardPaid)).getSnapshot(), before = opened(save(FRAME.trader)).obs();
    expect([...aheadOf({ ...model, shown: before }, BOXES[0]!)].filter((x) => x === null || "rock" in x)).toEqual([]);
  });

  // Regression (a card taken after a fight, filmed 2026-12-23): it came as flat green under a flat sky, its signs already on it.
  it("comes with its rock where no moment was free to paint it before", () => {
    for (const b of BOXES) {
      const store = opened(save(FRAME.bossWay)), [rock] = rocksOf(store, b), drawn = () => drawnIn(store, b, createElement(HillPicture, rock!));
      expect(drawn(), b.form).not.toContain(WITH_ROCK);
      vi.stubGlobal("document", {});
      expect(drawn(), b.form).toContain(WITH_ROCK);
      vi.unstubAllGlobals();
    }
  });
});
