// The way back on Regular (packages/shell/src/session/way.ts), in this game: a run gone back to any of its pages since its
// fight or its stop began, from its ending and after a reload too. Each page says what it said (what a fight paid, what the
// run counts, where its story was told), and the same presses lead to the same run.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { gameForRun, legalActions } from "../../../../packages/core/src/index.ts";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import type { KeyValueStore } from "../../../../packages/shell/src/session/save.ts";
import { greedyPolicy, rand } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { goesOn, resumed, savedIn, stateOf } from "./page.tsx";

/** A browser with a run of Regular in it, as the title begins one, with so much health. */
function begun(seed: number, hp: number): KeyValueStore {
  const profile = { ...client.engine.profiles.fresh, runsPlayed: 3 }, fresh = client.engine.newRun({ seed, difficulty: "regular", variant: null }, profile);
  return savedIn({ ...fresh, run: { ...fresh.run, hp, maxHp: hp } }, { profile, begins: "run", run: { difficulty: "regular", fought: false } });
}
/** To the moment `at` of the way back, by its list. */
function goTo(page: Store<Shape>, at: number): void {
  expect(page.openWay(null)).toBe(true);
  page.goTo(at);
  page.closeWay();
}
/** A page: its run, and what it says that is no part of the rules. */
function here(page: Store<Shape>) {
  const { won, beaten, place, best, left, came, hindsight, ending, scene, seam, aim, rest } = page.getSnapshot().model;
  return { state: stateOf(page), says: { won, beaten, place, best, left, came, hindsight, ending, scene, seam: seam ?? null, aim, rest } };
}
/** Every moment that can be gone back to, and the presses between them. */
type Way = { moments: ReturnType<typeof here>[]; keys: string[] };
function press(page: Store<Shape>, key: string): void {
  expect(page.press(key), key).toBeNull();
  goesOn(page);
}
/** Plays on by greedy hands in a fight and by the dice between two, until `stop` says so or the run is over. */
function plays(page: Store<Shape>, seed: number, stop: (s: GameState, way: Way) => boolean, way: Way = { moments: [here(page)], keys: [] }): Way {
  const r = rand(seed);
  for (let n = 0; n < 3000; n++) {
    const state = stateOf(page), legal = page.getSnapshot().legal, g = gameForRun(game, state.run);
    if (legal.length === 0 || stop(state, way)) return way;
    const key = state.screen.screen === "encounter" ? greedyPolicy(r, legalActions(g, state), state, g).key : legal[r.below(legal.length)]!.key;
    press(page, key);
    way.keys.push(key as string);
    way.moments.push(here(page));
    // A fight or a stop begins, and the way back with it.
    if (page.getSnapshot().shell.undoDepth === 0) [way.moments, way.keys] = [way.moments.slice(-1), []];
  }
  throw new Error("the run goes on for ever");
}

describe("a run of Regular gone back into", () => {
  it("is on every page what it was there, over an act's end and a reload, and the same presses lead to the same run", () => {
    const r = rand(3), storage = begun(14, 40_000), page = resumed(storage);
    goesOn(page);
    let way: Way | undefined;
    // From a fight to the map after it, and from a boss over his act's end.
    for (const act of [1, 2]) {
      way = plays(page, act * 7, (s, w) => s.run.act === act && w.moments.length > 12 && s.screen.screen !== "encounter", way);
      const { moments, keys } = way, last = moments.length - 1, again = resumed(storage);
      expect([stateOf(page).screen.screen === "over", page.getSnapshot().shell.undoDepth]).toEqual([false, last]);
      expect(moments[0]!.state.screen.screen).toBe("encounter");
      const pays = moments.flatMap((m, i) => (["reward", "study"].includes(m.state.screen.screen) || i === 0 ? [i] : []));
      for (const at of [...pays, ...Array.from({ length: 4 }, () => r.below(last))])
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
      if (act === 1) way = plays(page, 8, (s) => s.run.act > act, way);
    }
  }, 120_000);

  it("that is lost, gone back into and lost again has ended once", () => {
    const storage = begun(5, 40), page = resumed(storage);
    goesOn(page);
    const { moments, keys } = plays(page, 5, () => false), over = here(page), { runs } = page.past.streaks.regular;
    expect(over.state.screen).toMatchObject({ screen: "over", result: "lost" });
    expect(page.past.last).toHaveLength(1);
    // Three turns back, as he would.
    const from = keys.flatMap((key, i) => (key.startsWith("endTurn") && moments[i + 1]!.state.screen.screen === "encounter" ? [i + 1] : [])).at(-3) ?? 0;
    goTo(page, from);
    expect([page.past.last, here(page)]).toEqual([[], moments[from]]);
    const later = resumed(storage);
    expect(stateOf(later)).toEqual(moments[from]!.state);
    for (const key of keys.slice(from)) press(later, key);
    expect(here(later)).toEqual(over);
    expect([later.past.last.length, later.past.streaks.regular.runs]).toEqual([1, runs]);
  }, 60_000);

  // Regression (2026-12-24): gone back to before its first blow and given up there, a lost run had never been.
  it.each([["on the page", false], ["after a reload", true]])("that is lost in its first fight, and given up from that fight's start, is a run lost, %s", (_, reloads) => {
    const storage = begun(5, 5), page = resumed(storage);
    goesOn(page);
    plays(page, 5, () => false);
    goTo(page, 0);
    expect([stateOf(page).screen.screen, page.past.last]).toEqual(["encounter", []]);
    const there = reloads ? resumed(storage) : page;
    there.newRun("regular", { seed: 6, intro: false });
    expect(there.past.last).toMatchObject([{ won: false, left: true }]);
  }, 60_000);
});
