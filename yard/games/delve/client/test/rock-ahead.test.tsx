// The act's map comes with its rock (2026-12-23, as asked: "No longer wait for the player, nothing flat in between"): it is
// painted while the page before it still stands (offered.tsx `DrawnAhead`), and a map come to before that has that page
// stay for it (index.tsx `needs`, the shell's app/turn.ts), once what the press set off there is over.

import type { ReactElement } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { installTurns } from "../../../../packages/shell/src/app/turn.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { HillPicture, paintRockAhead } from "../hillmap.tsx";
import client from "../index.tsx";
import { aheadOf, standsBy } from "../offered.tsx";
import type { DelveState, Shape } from "../shape.tsx";
import { FRAME } from "../shape.tsx";
import { route } from "../views.tsx";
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
        // The next map's own page, and the map that opens over this one (map-over.tsx); the night's save alone opens on the map itself.
        const [[rock, ...more], over] = [rocksOf(from, b).filter((r) => r.over === undefined), rocksOf(from, b).filter((r) => r.over)];
        expect([rock === undefined, more.length, over.length], at).toEqual([false, 0, route(from.getSnapshot().model).view === "run" ? 0 : 1]);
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
  it("holds the page before it until its rock is drawn, and no other page", async () => {
    for (const b of BOXES) {
      const obs = opened(save(FRAME.bossWay)).obs();
      standsBy(opened(save(FRAME.rewardPaid)).getSnapshot().model, b);
      const comes = client.needs!("run", obs);
      expect(comes, b.form).toBeInstanceOf(Promise);
      while (idle.length > 0) idle.shift()!();
      await comes;
      expect(client.needs!("run", obs), b.form).toBeNull();
      for (const [page, id] of [["reward:card", FRAME.rewardPaid], ["service:fence", FRAME.trader], ["service:event", FRAME.bench]] as const) expect(client.needs!(page, opened(save(id)).obs()), id).toBeNull();
    }
  });

  it("waits no longer for a rock that gave way to another's", async () => {
    const [b] = BOXES;
    standsBy(opened(save(FRAME.rewardPaid)).getSnapshot().model, b!);
    const comes = client.needs!("run", opened(save(FRAME.bossWay)).obs());
    expect(client.needs!("run", opened(save(FRAME.runElite)).obs())).toBeInstanceOf(Promise);
    await comes;
    expect(idle.length).toBeGreaterThan(0);
  });

  // 2026-12-23, as asked: "a press must be answered at once"; "only the picture's change waits".
  it("lets a card taken fly at once, and only then keeps the page it was taken on", async () => {
    const clock = new ManualClock(), store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: createReplayer });
    store.setSettings({ speed: "normal", motion: "full" });
    store.loadFixture(save(FRAME.rewardPaid));
    store.settleNow();
    store.box = BOXES[0]!;
    standsBy(store.getSnapshot().model, BOXES[0]!);
    let begun = 0;
    const never = new Promise<void>(() => {});
    installTurns(store, { frozen: () => false, stand: () => () => {} }, { begin: () => (begun++, { changed: never, drawn: never, gone: never, end: () => {} }), hidden: () => false, draw: (change) => change(), after: () => () => {}, dress: () => {} });
    store.page.subscribe(() => {});
    expect(store.press(store.obs()!.legal.find((l) => l.key.startsWith("takeCard"))!.key)).toBeNull();
    // The page has it at once: the card on its way, the fight's room still the page's.
    expect([store.page.getSnapshot().model.took?.cards.length, store.turning, begun]).toEqual([1, null, 0]);
    for (let ms = 0; ms < 2000 && store.turning === null; ms += 20) clock.advance(20);
    expect([store.turning, begun, store.page.getSnapshot().model.shown?.inner.screen.view]).toEqual(["goes", 0, "reward"]);
    while (idle.length > 0) idle.shift()!();
    await new Promise((on) => setTimeout(on));
    expect(begun).toBe(1);
  });

  it("comes as it is where its rock is not whole in time, and then has it", () => {
    let now = 0, each = 0;
    vi.stubGlobal("performance", { now: () => (now += each) });
    vi.stubGlobal("document", {});
    for (const b of BOXES)
      for (const slow of [true, false]) {
        const store = opened(save(slow ? FRAME.runElite : FRAME.bossWay)), [rock] = rocksOf(store, b), drawn = () => drawnIn(store, b, createElement(HillPicture, rock!));
        each = slow ? 1000 : 0;
        const first = drawn();
        expect([first.includes(MAP), first.includes(WITH_ROCK)], `${b.form}, slow ${slow}`).toEqual([true, !slow]);
        each = 0;
        while (idle.length > 0) idle.shift()!();
        expect(drawn(), b.form).toContain(WITH_ROCK);
      }
  });
});
