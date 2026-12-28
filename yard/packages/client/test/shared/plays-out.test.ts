// What the page plays of a step ends where the rules came to, at every speed and skipped, and a page left stays drawn until the
// next one comes. Over whole runs, every case and every witness: `node packages/client/e2e/folds.ts`.

import { beforeAll, expect, it } from "vitest";
import type { CardUid, EventBlock, Game, GameState } from "@yard/core";
import { foldEvents, gameForRun, legalActions, newRun, observe, playerEvents, playerView, seed, statusTableOf, step } from "@yard/core";
import { WITNESSES, noir } from "@yard/content-noir";
import { greedyPolicy, rand } from "@yard/sim";
import { damage } from "../../../content-noir/src/dsl.ts";
import { act, attackCard, edit, enc, gameWith, setHand, start } from "../../../content-noir/test/verify/helpers.ts";
import { legalOf } from "../../src/shared/app/legal.ts";
import { exampleSession } from "../../src/shared/hooks/fixtures.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";
import { sameShown, sameView } from "../../src/shared/timeline/display.ts";
import { Timeline } from "../../src/shared/timeline/timeline.ts";
import { assets, render, tagsWith } from "../encounter/helpers.ts";
import { playRun } from "./runs.ts";
import { testStore } from "./store-runs.ts";

beforeAll(assets);

/** Where what the page has counted up by the end of a step parts from the state after it, or null. */
const parts = (game: Game, before: GameState, events: readonly EventBlock[], after: GameState): string | null =>
  sameView(foldEvents(playerView(before), playerEvents(events, observe(game, before), observe(game, after)), statusTableOf(game)), playerView(after));

it("shows after every step of a run what the rules came to, told at its speed, at once, and skipped", () => {
  const wrong: string[] = [];
  let steps = 0;
  for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) {
    const told = ([["normal", null], ["instant", null], ["fast", 3]] as const).map(([speed, skipAt]) => ({ speed, skipAt, clock: new ManualClock(), timeline: null as Timeline | null }));
    playRun(n, "random", ({ session, committed, index }) => {
      steps++;
      for (const way of told) {
        const { speed, skipAt, clock } = way, timeline = (way.timeline ??= new Timeline(clock, committed.from, { strict: true }));
        timeline.speed = speed;
        timeline.play(committed.replay);
        for (let i = 0; timeline.busy(); i++) {
          if (skipAt !== null && (i === skipAt || i === skipAt + 2)) timeline.skip();
          clock.advance(48);
          if (i > 1000) throw new Error("it never settles");
        }
        const d = sameShown(timeline.view(), session.obs());
        if (d !== null) wrong.push(`run ${n}, step ${index} (${committed.action.t}), ${speed}: ${d}`);
      }
    });
  }
  expect(wrong).toEqual([]);
  expect(steps).toBeGreaterThan(150);
});

// Found by e2e/folds.ts (2026-12-24): who comes in drunk was sober on the page, and what pays for cards was not there.
it("does so whoever tells the run, from the first fight on", () => {
  for (const id of Object.keys(WITNESSES)) {
    let state = newRun(noir, { seed: seed(8), difficulty: "hard", tuning: `deal-${id}` });
    const game = gameForRun(noir, state.run), r = rand(8);
    for (let n = 0, fights = 0; n < 200 && fights < 2 && state.screen.screen !== "over"; n++) {
      // Kept alive, so that each comes to a fight that begins as an action's own doing.
      state = { ...state, run: { ...state.run, hp: state.run.maxHp } };
      const { action, key } = greedyPolicy(r, legalActions(game, state), state, game), done = step(game, state, action);
      if (!done.ok) throw new Error(`${key} was refused`);
      expect(parts(game, state, done.events, done.state), `${id}: ${key}`).toBeNull();
      if (state.screen.screen !== "encounter" && done.state.screen.screen === "encounter") fights++;
      ({ state } = done);
    }
  }
});

// Found the same day: Matron Pruce with nobody asleep, on Hard, has a beaten one up sooner than he would be by himself.
it("does so where somebody is got up again by another", () => {
  const game = gameWith({ cards: [attackCard("one_blow", ["lens"], [damage(5)])] });
  const room = edit(start(game, { case: "the_quiet_house", deck: Array<string>(20).fill("one_blow"), difficulty: "hard" }), (x) => {
    enc(x).enemies = enc(x).enemies.filter((e) => e.enemy === "matron_pruce");
    enc(x).enemies[0]!.hp = 1;
  });
  const card = enc(room).piles.hand[0]!.uid as CardUid, ward = setHand(room, [card]);
  const blow = act(game, ward, { t: "play", card, target: enc(ward).enemies[0]!.uid });
  expect([playerView(blow.state).encounter?.down?.length, parts(game, ward, blow.events, blow.state)]).toEqual([1, null]);
});

// Regressions (2026-12-03): following a lead was 200 ms of black, for the board was drawn from the state after it; a won run's
// relic went black the same way; and Rest's beat, and the cot it is taken at, stood over the next day with the health it gives.
it.each([
  ["a lead followed", "day-two", "start", "follow", "office", ["board", "encounter"]],
  ["a card taken", "wine-cellar", "end", "takeCard", "reward", ["reward", "board"]],
  ["a rest", "rest-and-walk-the-beat", "start", "offDuty", null, ["board"]],
] as const)("the page he leaves stays drawn as it was until the next one comes: %s", (_, id, at, t, region, screens) => {
  const { store, clock } = testStore();
  store.load(exampleSession(noir, id, at));
  store.timeline.finish();
  clock.advance(400);
  store.setSettings({ speed: "normal" });
  const { obs } = store.getSnapshot(), { day, hp } = obs!.run, seen = new Set<string>();
  const press = legalOf(obs!, t).find((l) => l.action.t !== "offDuty" || l.action.what === "rest")!;
  expect(store.press(press.key)).toBeNull();
  for (let ms = 0; ms < 15_000 && store.getSnapshot().busy; ms += 50) {
    const { screen, shown, resting, caseName } = store.getSnapshot(), markup = render(store);
    seen.add(screen);
    if (region !== null && screen === screens[0]) expect(tagsWith(markup, { "data-region": region }), `${ms} ms`).toHaveLength(1);
    if (resting && ms === 50) expect([shown!.run.day, shown!.run.hp]).toEqual([day, hp]);
    if (resting) expect(shown!.run.day).toBe(day);
    // FOLLOW goes straight to the fight, its lead card having named the case: no name stands over it, nor the last fight's end.
    if (t === "follow") expect([caseName, markup.includes("TURN 0")]).toEqual([null, false]);
    clock.advance(50);
  }
  expect([...seen, store.getSnapshot().screen].filter((x, i, all) => all.indexOf(x) === i)).toEqual(screens);
  if (t !== "follow") expect(store.getSnapshot().shown!.run.day).toBeGreaterThanOrEqual(day);
});
