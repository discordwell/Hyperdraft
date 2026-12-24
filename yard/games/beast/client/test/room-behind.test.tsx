// What stands behind a page between fights (room-behind.tsx): "They are one flat dark-green sheet, while the fight is a
// room with a cage in it. Give them a place behind them" (the coordinator, 2026-12-23). A won fight's own room stays under
// what it pays, a stop stands in its place, and no word is on anything lighter than the bare page was.
//
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/room-behind.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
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
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { look } from "../art.tsx";
import { wholePicture } from "../corners.ts";
import { DRESS } from "../dress.tsx";
import client from "../index.tsx";
import type { Shape } from "../engine.tsx";
import { cageNow } from "../fight.tsx";
import { BESIDE, FADES, LEFT, placeOfStop, shadeOver, stageScene, wonModel } from "../room-behind.tsx";
import { ART, HERO } from "../shape.tsx";
import { PALETTE } from "../skin.tsx";
import { carriedOff, fightLayout } from "../table.tsx";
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
/** How many stood in the fight of a frame. */
const edited = (id: string): number => (saved(id) as unknown as { screen: { enc: { enemies: readonly unknown[] } } }).screen.enc.enemies.length;
const win = (store: Store<Shape>): void => send(store, (k) => k === "endTurn:press");
const pageOf = (store: Store<Shape>, box = DESK): string =>
  renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }))));

const modelOf = (store: Store<Shape>) => store.getSnapshot().model;
const last = <T,>(xs: readonly T[]): T => xs[xs.length - 1]!;
/** The part of a page's markup that is behind it, to the end of its layer. */
function behindOf(markup: string): string {
  const from = markup.indexOf('<div data-region="behind"');
  let deep = 0;
  for (const tag of markup.slice(from).matchAll(/<(\/?)div\b[^>]*>/g)) {
    deep += tag[1] === "" ? 1 : -1;
    if (deep === 0) return markup.slice(from, from + tag.index + tag[0].length);
  }
  return "";
}

describe("the page of what a won fight pays", () => {
  for (const [id, page] of [["encounter-beast_moths", "reward"], ["encounter-beast_a3_dogs", "reward"], ["encounter-beast_a3_kept", "study"]] as const)
    for (const speed of ["normal", "instant"] as const)
      it(`lies over the room it was won in, with everybody in the cage: ${id}, ${speed}`, () => {
        const { store, clock } = storeOf(nearlyWon(id), speed);
        const before = stageScene(modelOf(store), DESK)!;
        const scenes = [before];
        const key = store.obs()!.legal.find((l) => l.key === "endTurn:press")!.key;
        expect(store.send({ kind: "act", key: key as never })).toBeNull();
        for (let t = 0; t < 400 && modelOf(store).shown?.screen.view === "encounter"; t++) {
          scenes.push(stageScene(modelOf(store), DESK)!);
          clock.advance(50);
        }
        store.settleNow();
        expect(modelOf(store).obs?.screen.view).toBe(page);
        const after = stageScene(modelOf(store), DESK, page === "reward" ? "reward" : "service")!;
        // The picture stays where it is: the same place, the same window, everybody where the fight's last picture had them.
        const { quiet, ...stood } = after;
        // What a fight pays lies over its last picture as it stood (end-screen.tsx); on the other pages those caught breathe.
        expect(quiet?.alive.length).toBe(page === "reward" ? 0 : edited(id));
        expect({ backdrop: stood.backdrop, rect: stood.rect }).toEqual({ backdrop: before.backdrop, rect: before.rect });
        expect(stood.figures.map((f) => f.id)).toEqual(last(scenes).figures.map((f) => f.id));
        const markup = pageOf(store);
        expect(markup).toContain('data-behind="won"');
        expect(markup).toMatch(/data-cage-behind="(shut|open)"/);
        // The phone's too.
        expect(pageOf(store, PHONE)).toContain('data-behind="won"');
      });

  // Regression (2026-12-23): on the page he had another key than in the fight, so the 3D stage built him anew, of another size
  // and place, and kept that one in every fight after it. What he does for having won is the scene's to say.
  it("is the fight's own picture on the 3D stage, the same Beast in it, and its floor goes on to the window's foot", () => {
    vi.stubGlobal("location", { search: "" });
    vi.stubGlobal("WebGL2RenderingContext", class {});
    try {
      const { store } = storeOf(nearlyWon("encounter-beast_moths"));
      const fight = stageScene(modelOf(store), DESK)!;
      win(store);
      const page = stageScene(modelOf(store), DESK, "reward")!;
      const his = (scene: typeof page): string | undefined => scene.figures.find((f) => f.id === HERO)?.art;
      expect([his(fight), fight.won, fight.below]).toEqual([HERO, undefined, undefined]);
      expect([his(page), page.won]).toEqual([HERO, "won_there"]);
      const window = wholePicture(DESK);
      expect(page.rect.y + page.rect.h + page.below!).toBe(window.y + window.h);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // Regression (filmed frame by frame, 2026-12-23): his act for having won ended a frame before the page came, so the browser's picture of the
  // fight had his arm down, and it rose again as that picture went.
  it("has him still at what he does for having won in the fight's last frame, the very same as on the page", () => {
    for (const speed of ["normal", "fast"] as const) {
      const { store, clock } = storeOf(nearlyWon("encounter-beast_moths"), speed);
      expect(store.send({ kind: "act", key: "endTurn:press" as never })).toBeNull();
      const does: (string | undefined)[] = [];
      for (let t = 0; t < 2000 && modelOf(store).shown?.screen.view === "encounter"; t++) {
        does.push(stageScene(modelOf(store), DESK)!.won);
        clock.advance(10);
      }
      expect([does[0], last(does)], speed).toEqual([undefined, stageScene(modelOf(store), DESK, "reward")!.won]);
      // Once begun he does nothing else.
      expect(new Set(does.slice(does.findIndex((x) => x !== undefined))).size, speed).toBe(1);
    }
  });

  // Regression (2026-12-23): a boss's cell is carried off and leaves the cage empty, and the page put back every bar its door had taken.
  it("leaves the cage as empty behind it as a boss's cell left it", () => {
    const { store, clock } = storeOf(foeFight([{ key: "grey", in: true }], [], { bars: 60 }).s, "normal");
    expect(store.send({ kind: "act", key: "endTurn:press" as never })).toBeNull();
    for (let t = 0; t < 400 && modelOf(store).shown?.screen.view === "encounter"; t++) clock.advance(50);
    store.settleNow();
    const won = wonModel(modelOf(store))!;
    expect([won.told?.won, carriedOff(won), cageNow(won)?.bars]).toEqual([true, true, 0]);
    const l = fightLayout(DRESS, won, DESK)!;
    expect(behindOf(pageOf(store))).toContain(look.cage({ w: l.cage.w, h: l.cage.h }, undefined, { up: 0 }));
  });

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

  it("leaves the room as the run goes on, and stands in the corridor where the page was opened from a save", () => {
    const { store } = storeOf(nearlyWon("encounter-beast_moths"));
    win(store);
    // Past the card there is a trophy, still in that room; then the run goes on.
    for (const way of ["skipCard", "leaveRelic"]) {
      expect(modelOf(store).won, way).not.toBeNull();
      send(store, (k) => k.startsWith(way));
    }
    expect(store.obs()?.screen.view).not.toBe("reward");
    expect(modelOf(store).won).toBeNull();
    const again = storeOf(saved("reward")).store;
    expect(again.obs()?.screen.view).toBe("reward");
    expect(stageScene(modelOf(again), DESK, "reward")).toBeNull();
    expect(pageOf(again)).toContain('data-behind="place"');
    expect(placeOfStop(modelOf(again))).toBe(ART.hall);
  });
});

describe("a stop between fights", () => {
  it("stands in the corridor of its floor, the Shop's too", () => {
    const placeAt = (id: string): string => placeOfStop(modelOf(storeOf(saved(id)).store));
    expect(["shop", "shop-act2"].map(placeAt)).toEqual([ART.hall, "bg/offices/filing"]);
    expect(["study", "study-held"].map(placeAt)).toEqual([ART.hall, "bg/offices/filing"]);
    const third = storeOf(nearlyWon("encounter-beast_a3_dogs")).store;
    win(third);
    expect(placeOfStop({ ...modelOf(third), won: null })).toBe("bg/yard/gate");
  });

  it("has nothing behind it that can be read, pressed or pointed at", () => {
    const { store } = storeOf(nearlyWon("encounter-beast_moths"));
    win(store);
    for (const markup of [pageOf(store), pageOf(storeOf(saved("shop")).store), pageOf(storeOf(saved("study")).store, PHONE)]) {
      const behind = behindOf(markup);
      expect(behind).toMatch(/^<div data-region="behind"[^>]*aria-hidden="true"[^>]*pointer-events:none/);
      expect(behind).not.toMatch(/<button|tabindex|data-control|data-value-of|data-action/);
    }
  });
});

describe("the shade over what is behind a page", () => {
  const lin = (v: number): number => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  const luminance = (hex: string): number => [1, 3, 5].reduce((n, i, k) => n + [0.2126, 0.7152, 0.0722][k]! * lin(Number.parseInt(hex.slice(i, i + 2), 16) / 255), 0);

  it("leaves nothing under a word lighter than the bare page's ground, white in the picture too", () => {
    expect(lin(LEFT)).toBeLessThanOrEqual(luminance(PALETTE.deep));
    const dark = `rgb(0 0 0 / ${1 - LEFT})`, light = `rgb(0 0 0 / ${1 - BESIDE})`;
    // Not known where the page is written: the whole of it.
    expect(shadeOver(null)).toBe(`linear-gradient(90deg, ${dark}, ${dark})`);
    expect(shadeOver([400, 1300])).toBe(`linear-gradient(90deg, ${light} ${400 - FADES}px, ${dark} 400px, ${dark} 1300px, ${light} ${1300 + FADES}px)`);
  });
});
