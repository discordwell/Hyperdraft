// The way back as a list (session/lines.ts; the owner, 2026-12-24: "a list from now to the act's start"): what its lines
// say, where each leads, and which one stands on. And the list a run opens (app/store.ts): pointing shows a moment and moves
// nothing, a press goes there and the list stays, back and forward again.

import { describe, expect, it } from "vitest";
import type { GameClient } from "../src/game.ts";
import { linesOf, stepLines } from "../src/session/lines.ts";
import { wayStands } from "../src/ui/WayBack.tsx";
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

describe("where the list stands", () => {
  const phone = { size: { w: 844, h: 390 }, form: "phone" } as Parameters<typeof wayStands>[0], desk = { size: { w: 1728, h: 934 }, form: "desk" } as Parameters<typeof wayStands>[0];
  const line = { phone: { wide: 264, tall: 44 }, desk: { wide: 320, tall: 30 } } as const;
  const by = (left: number, top: number, w: number, h: number) => ({ left, top, right: left + w, bottom: top + h });

  it("is over a button low on the page and under one high on it, with a line cut through at its end where it is too long", () => {
    expect(wayStands(desk, by(1390, 562, 60, 46), line.desk)).toMatchObject({ left: 1130, bottom: 378 });
    expect(wayStands(phone, by(480, 5, 44, 38), line.phone)).toMatchObject({ left: 260, top: 49 });
  });

  // Regression (seen on a phone, 2026-12-24): over a button at half the page's height it showed two lines and a half of nine.
  it("is beside a button at half the height of a low page, with the page's height for its lines, on either side", () => {
    const right = wayStands(phone, by(800, 177, 44, 44), line.phone), left = wayStands(phone, by(12, 205, 48, 77), line.phone);
    expect([right.left, left.left]).toEqual([530, 66]);
    for (const [s, mid] of [[right, 199], [left, 243.5]] as const) {
      expect(Number(s.maxHeight)).toBeGreaterThan(5 * 44);
      // Level with the button, and on the page whole.
      const [top, bottom] = [Number(s.top), 390 - Number(s.bottom)];
      expect([(top + bottom) / 2, bottom - top >= Number(s.maxHeight), top >= 8, bottom <= 382, Number(s.left) + Number(s.width) <= 836]).toEqual([mid, true, true, true, true]);
    }
  });

  it("is as wide as the game has it, and leaves free what the game keeps of the page's top", () => {
    const low = by(1390, 562, 60, 46), own = wayStands(desk, low, { wide: 400, tall: 40, top: 200 });
    expect(own).toMatchObject({ width: 400, left: 1050, bottom: 378 });
    expect(562 - 6 - Number(own.maxHeight)).toBeGreaterThanOrEqual(200);
  });
});

describe("the way back's lines", () => {
  const way = [map, steer(1), steer(1), steer(2), { stop: "the reward" }, map, shop, shop, map, twins(1), twins(1), twins(2), twins(3)];

  it("are the turns of this fight and, before it, a line a fight and a stop; the map between two has none", () => {
    expect(said(way, 12)).toEqual(["12 here Turn 3", "11 behind Turn 2", "9 behind Turn 1", "6 behind The shop: before you bought anything", "4 behind The reward: before you chose", "1 behind The Bum Steer: from its start", "0 behind The map: before you chose"]);
    expect(linesOf(way, 12).map((l) => l.sign)).toEqual([null, null, null, "shop", null, "fight", null]);
  });

  it("have a line for now where the newest moment is no line's own, and leave it as the way forward", () => {
    const later = [...way, twins(3)];
    expect(said(later, 13).slice(0, 2)).toEqual(["13 here Now", "12 behind Turn 3"]);
    // Gone back into the first fight: its turns are the lines now, and the later fight is one line ahead.
    expect(said(later, 2)).toEqual(["13 ahead Where you were", "9 ahead Twins: from its start", "6 ahead The shop: before you bought anything", "4 ahead The reward: before you chose", "3 ahead Turn 2", "1 here Turn 1", "0 behind The map: before you chose"]);
  });

  it("tell two fights of one name apart by their turns, and put a run just lost with the fight it was lost in", () => {
    expect(said([steer(1), steer(2), steer(1), steer(2), null], 4)).toEqual(["4 here Now", "3 behind Turn 2", "2 behind Turn 1", "0 behind The Bum Steer: from its start"]);
  });

  it("are the game's own words where it has better ones for a fight or a stop", () => {
    const own: readonly Stood[] = [{ stop: "the yard", line: "The yard: before the hull was laid" }, { ...steer(1), line: "The Bum Steer: from the first shot" }, shop];
    expect(said(own, 2)).toEqual(["2 here The shop: before you bought anything", "1 behind The Bum Steer: from the first shot", "0 behind The yard: before the hull was laid"]);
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

  it("does not open where nothing goes back or forward", () => {
    const { store } = testStore({ game });
    store.newRun("regular", { seed: 2 });
    expect(store.openWay(null)).toBe(false);
  });
});
