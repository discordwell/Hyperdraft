// The way back as a list (session/lines.ts; the owner, 2026-12-24: "the way back: a list"; since 2026-12-26 to where the fight
// or the stop began): what its lines say, where each leads, and which one stands on. And the list a run opens (app/store.ts): pointing shows a moment and moves
// nothing, a press goes there and the list stays, back and forward again.

import { describe, expect, it } from "vitest";
import type { GameClient } from "../src/game.ts";
import { linesOf, stepLines } from "../src/session/lines.ts";
import type { Stood } from "../src/session/stood.ts";
import { memoryStore } from "../src/session/save.ts";
import { storageKey } from "../src/game.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { testStore } from "./helpers.ts";

const map: Stood = { stop: "the map", chart: true };
const steer = (turn: number): Stood => ({ turn, fight: "The Bum Steer", sign: "fight" });
const twins = (turn: number): Stood => ({ turn, fight: "Twins", sign: "elite" });
const shop: Stood = { stop: "the shop", before: "you bought anything", sign: "shop" };
const said = (stood: readonly (Stood | null)[], at: number) => linesOf(stood, at).map((l) => `${l.at} ${l.where} ${l.says}`);

describe("the way back's lines", () => {
  const way = [map, steer(1), steer(1), steer(2), { stop: "the reward" }, map, shop, shop, map, twins(1), twins(1), twins(2), twins(3)];

  it("are a line a turn of a fight and one for its start, and a line a stop; the map between two has none", () => {
    expect(said(way, 12)).toEqual(["12 here Turn 3", "11 behind Turn 2", "9 behind Twins: from its start", "6 behind The shop: before you bought anything", "4 behind The reward: before you chose", "3 behind Turn 2", "1 behind The Bum Steer: from its start", "0 behind The map: before you chose"]);
    expect(linesOf(way, 12).map((l) => l.sign)).toEqual([null, null, "elite", "shop", null, null, "fight", null]);
  });

  it("are a step each on Hard, each to before it was taken", () => {
    expect(stepLines(["you played Brace", "you played Headbutt"], 1).map((l) => `${l.at} ${l.where} ${l.says}`)).toEqual(["2 ahead Where you were", "1 here Before you played Headbutt", "0 behind Before you played Brace"]);
  });
});

describe("the list a run opens", () => {
  /** The fixture, its fights named and its turns counted by the foe's hits taken. */
  const game: GameClient<TinyShape> = { ...tiny, stood: (o) => (o.page === "fight" ? { turn: 31 - o.hp, fight: `Fight ${o.fights + 1}` } : o.page === "reward" ? { stop: "the reward" } : null) };
  const run = () => {
    const storage = memoryStore(), { store } = testStore({ game, storage });
    store.newRun("regular", { seed: 2 });
    for (const key of ["end", "draw", "end"]) {
      expect(store.press(key)).toBeNull();
      store.settleNow();
    }
    return { store, save: () => storage.getItem(storageKey(game.ns, "save")) };
  };

  it("shows a moment one points at and moves nothing: the run, its save and its legal actions stay", () => {
    const { store, save } = run(), now = store.getSnapshot(), kept = save();
    expect(store.openWay(null)).toBe(true);
    expect(store.getSnapshot().shell.way).toBe(true);
    store.peek(0);
    expect(store.getSnapshot().obs).not.toEqual(now.obs);
    expect(store.press("end"), "a page only shown takes no action").not.toBeNull();
    store.peek(null);
    expect(store.getSnapshot().obs).toEqual(now.obs);
    // Regression (2026-12-24): the page looked away from opened once more, as one come to for the first time.
    expect([now.shell.back, store.getSnapshot().shell.back]).toEqual([false, true]);
    store.peek(0);
    store.closeWay();
    expect(store.getSnapshot().obs).toEqual(now.obs);
    expect(store.getSnapshot().shell.way).toBeFalsy();
    expect(save()).toBe(kept);
  });

  it("goes where a line leads and stays open, and goes forward again until something else is done", () => {
    const { store } = run(), last = store.getSnapshot().obs;
    store.openWay(null);
    expect(store.goTo(0)).toBe(true);
    expect([store.getSnapshot().shell.way, store.getSnapshot().shell.undoDepth, store.getSnapshot().shell.aheadDepth]).toEqual([true, 0, 3]);
    expect(store.wayList()!.list.lines.find((l) => l.where === "here")!.at).toBe(0);
    expect(store.goTo(3)).toBe(true);
    expect(store.getSnapshot().obs).toEqual(last);
    store.goTo(1);
    store.closeWay();
    // The step gone back over, done again, leaves the rest; another ends the way forward.
    expect(store.press("draw")).toBeNull();
    store.settleNow();
    expect(store.getSnapshot().shell.aheadDepth).toBe(1);
    store.undo();
    expect(store.press("end")).toBeNull();
    store.settleNow();
    expect(store.getSnapshot().shell.aheadDepth).toBe(0);
  });
});
