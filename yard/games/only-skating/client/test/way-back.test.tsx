// The way back on Regular, as far as the last act's boss (packages/shell/src/session/way.ts), in this game: a run played
// to Act 3 on the page's own store, gone back to any of its pages, from the ending and after a reload too. Each page says
// what it said (what a fight paid, what the run counts, where its story was told), and the same presses lead to the same run.
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/way-back.test.tsx

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { gameForRun, legalActions } from "../../../../packages/core/src/index.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { KeyValueStore } from "../../../../packages/shell/src/session/save.ts";
import { memoryStore, writeSlot } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { greedyPolicy, rand } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";

const { engine } = client;
const profile = { ...engine.profiles.fresh, runsPlayed: 3 };

/** A run of Regular as the title offers it, with so much health. */
function saved(seed: number, hp: number): KeyValueStore {
  const store = memoryStore(), fresh = engine.newRun({ seed, difficulty: "regular", variant: null }, profile);
  const state = { ...fresh, run: { ...fresh.run, hp, maxHp: hp } };
  writeSlot(store, { v: 2, game: client.ns, schema: engine.schema, contentHash: engine.contentHash(null), variant: null, state, profile, kept: null, rec: null, undo: null, begins: "run", run: { difficulty: "regular", fought: false } } as never);
  return store;
}
function opened(storage: KeyValueStore): Store<Shape> {
  const page = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage, replayer: fakeReplayer });
  page.setSettings({ speed: "instant" });
  expect(page.send({ kind: "continue" })).toBeNull();
  page.settleNow();
  return page;
}
const stateOf = (page: Store<Shape>): GameState => (page as unknown as { readonly session: { readonly now: { readonly state: GameState } } }).session.now.state;
/** What a page says that is no part of the rules: what the slice and the run's own diary have for it. */
function says(page: Store<Shape>): object {
  const { won, beaten, place, best, left, came, hindsight, ending, scene, seam, aim, rest } = page.getSnapshot().model;
  return { won, beaten, place, best, left, came, hindsight, ending, scene, seam: seam ?? null, aim, rest };
}
/** Every picture that lies over the page is gone on from. */
function goesOn(page: Store<Shape>): void {
  for (let n = 0; n < 40 && client.views.over(page.getSnapshot().model) !== null; n++) page.send({ kind: "local", msg: page.getSnapshot().model.rest === null ? { t: "scene" } : { t: "restSeen" } });
}
/** To the moment `at` of the way back, by its list. */
function goTo(page: Store<Shape>, at: number): void {
  expect(page.openWay(null)).toBe(true);
  page.goTo(at);
  page.closeWay();
}

type Moment = { readonly state: GameState; readonly says: object };
const here = (page: Store<Shape>): Moment => ({ state: stateOf(page), says: says(page) });

/** Plays on by greedy hands in a fight and by the dice between two, until `stop` says so. `way`: every moment that can be gone back to and the presses between them. */
function plays(page: Store<Shape>, seed: number, stop: (s: GameState, way: Way) => boolean, way: Way = { moments: [here(page)], keys: [] }): Way {
  const r = rand(seed);
  for (let n = 0; n < 3000; n++) {
    const state = stateOf(page), legal = page.getSnapshot().legal;
    if (legal.length === 0 || stop(state, way)) return way;
    const g = gameForRun(game, state.run);
    const key = state.screen.screen === "encounter" ? greedyPolicy(r, legalActions(g, state), state, g).key : legal[r.below(legal.length)]!.key;
    press(page, key);
    way.keys.push(key as string);
    way.moments.push(here(page));
    // An act's boss is down: the way back begins here.
    if (page.getSnapshot().shell.undoDepth === 0) [way.moments, way.keys] = [way.moments.slice(-1), []];
  }
  throw new Error("the run goes on for ever");
}
type Way = { moments: Moment[]; keys: string[] };
function press(page: Store<Shape>, key: string): void {
  expect(page.press(key), key).toBeNull();
  page.settleNow();
  goesOn(page);
}

describe("a run of Regular gone back into", () => {
  it("is on every page what it was there, over two acts' ends and a reload, and the same presses lead to the same run", () => {
    const r = rand(3);
    /** The run of this seed, asked in each act as far as Act 3; false for one that is lost before. */
    const holds = (seed: number): boolean => {
      const storage = saved(seed, 40_000), page = opened(storage);
      goesOn(page);
      let way: Way | undefined;
      for (const act of [1, 2, 3]) {
        // Each act but the first from its boss's fall on, over its end, some fights into the next.
        way = plays(page, act * 7, (s, w) => s.run.act === act && w.moments.length > (act === 1 ? 60 : 90) && s.screen.screen !== "encounter", way);
        const { moments, keys } = way, last = moments.length - 1;
        if (stateOf(page).screen.screen === "over") return false;
        expect(page.getSnapshot().shell.undoDepth).toBe(last);
        const again = opened(storage);
        const pays = moments.flatMap((m, i) => (m.state.screen.screen === "reward" || m.state.screen.screen === "study" || i === 0 ? [i] : []));
        for (const at of [...pays, ...Array.from({ length: 8 }, () => r.below(last))])
          for (const [who, p] of [["the page", page], ["the page after a reload", again]] as const) {
            goTo(p, at);
            expect(here(p), `${who}, act ${act}, moment ${at} of ${last}`).toEqual(moments[at]);
          }
        const from = r.below(last);
        goTo(page, from);
        keys.slice(from).forEach((key, i) => {
          press(page, key);
          expect(here(page), `act ${act}, from ${from}, ${key}`).toEqual(moments[from + i + 1]);
        });
        if (act < 3) way = plays(page, act * 7 + 1, (s) => s.run.act > act, way);
        if (stateOf(page).screen.screen === "over") return false;
      }
      return true;
    };
    expect([14, 15, 16, 17, 18].some(holds)).toBe(true);
  }, 240_000);

  it("that is lost, gone back into and lost again has ended once", () => {
    const storage = saved(5, 40), page = opened(storage);
    goesOn(page);
    const way = plays(page, 5, () => false);
    expect(stateOf(page).screen).toMatchObject({ screen: "over", result: "lost" });
    expect(page.past.last).toHaveLength(1);
    const [over, runs] = [here(page), page.past.streaks.regular.runs];
    // Three turns back, as he would.
    const turns = way.moments.flatMap((m, i) => (i > 0 && m.state.screen.screen === "encounter" && /^endTurn/.test(way.keys[i - 1]!) ? [i] : []));
    const from = turns.at(-3) ?? 0;
    goTo(page, from);
    expect(page.past.last).toHaveLength(0);
    expect(says(page)).toEqual(way.moments[from]!.says);
    const later = opened(storage);
    expect(stateOf(later)).toEqual(way.moments[from]!.state);
    for (const key of way.keys.slice(from)) press(later, key);
    expect(here(later)).toEqual(over);
    expect(later.past.last).toHaveLength(1);
    expect(later.past.streaks.regular.runs).toBe(runs);
  }, 60_000);

  // Regression (2026-12-24): gone back to the map before its first fight and given up there, a lost run had never been.
  it("that is lost, and given up from before its first fight, is a run lost", () => {
    for (const reloads of [false, true]) {
      const storage = saved(5, 40), page = opened(storage);
      goesOn(page);
      plays(page, 5, () => false);
      goTo(page, 0);
      expect(stateOf(page).screen.screen).toBe("board");
      expect(page.past.last).toHaveLength(0);
      const there = reloads ? opened(storage) : page;
      there.newRun("regular", { seed: 6, intro: false });
      expect(there.past.last, reloads ? "after a reload" : "on the page").toMatchObject([{ won: false, left: true }]);
    }
  }, 60_000);
});
