// A day with a case of its own (an act's boss on day 12, Act 2's Last Rally on day 11) has its morning as any other day
// has: what he did the day before is told, he comes home, and the case waits behind the office's door. Regression (a
// player's log, 2026-12-22): "without a press of mine, the next thing on the page was the last boss: no office, no
// morning, no look at my deck"; the close before it was a picture that ran out by itself after six seconds.

import { describe, expect, it } from "vitest";
import type { CaseId, GameState } from "@yard/core";
import { contentHash, createLog, finishEndedEncounters, initialRun, legalActions, newRun, SCHEMA, seed, startEncounter, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { Store } from "../../src/shared/app/store.ts";
import { oneBlowLeft, saveSession } from "../../src/shared/hooks/fixtures.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";
import { assets, render, tagsWith } from "../encounter/helpers.ts";

/** Act 2's day 10, Glass Plates won (a case with a close), at its reward; the midpoint closed, so day 11 is the Last Rally. */
function glassPlatesWon(): GameState {
  const run = initialRun(noir, { seed: seed(1), difficulty: "regular", forced: {}, hp: 50, gold: 99, relics: [], flags: [] });
  run.act = 2;
  run.day = 10;
  run.closed = ["section_four" as CaseId, "down_number_nine" as CaseId];
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } };
  const sim = { game: noir, state, log: createLog(false) };
  startEncounter(sim, { caseId: "glass_plates" as CaseId, soured: false, street: null });
  if (state.screen.screen !== "encounter") throw new Error("Glass Plates did not start");
  state.screen.enc.outcome = "victory";
  finishEndedEncounters(sim);
  if ((state.screen.screen as string) !== "reward") throw new Error(`not at the reward: ${state.screen.screen}`);
  return state;
}

/** Glass Plates' reward answered at the speed a player sees it, and every screen shown until the page waits for him. */
function toTheMorning(): { readonly store: Store; readonly clock: ManualClock; readonly seen: readonly string[]; readonly run: (ms: number) => void } {
  const clock = new ManualClock();
  const store = new Store({ game: noir, clock, storage: null, strict: true, randomSeed: () => 1 });
  store.setSettings({ speed: "normal" });
  store.load(saveSession(noir, glassPlatesWon()));
  const seen: string[] = [];
  const run = (ms: number): void => {
    for (let t = 0; t < ms; t += 50) {
      clock.advance(50);
      const s = store.getSnapshot();
      const at = s.screen === "board" ? s.hub.at : s.screen;
      if (seen.at(-1) !== at) seen.push(at);
    }
  };
  for (let press = 0; press < 6 && store.getSnapshot().obs!.screen.view === "reward"; press++) {
    run(1000);
    const o = store.getSnapshot().obs!;
    const answer = o.legal.find((l) => l.action.t === "takeRelic") ?? o.legal.find((l) => l.action.t === "skipCard") ?? o.legal[0]!;
    expect(store.press(answer.key)).toBeNull();
    run(20_000);
  }
  return { store, clock, seen, run };
}

describe("a day with a case of its own", () => {
  it("waits for him: the close, the office, then the case by its door, and never the reward again", async () => {
    await assets();
    const { store, seen, run } = toTheMorning();
    run(60_000);
    const s = store.getSnapshot();
    expect([s.screen, s.hub.at, s.busy, s.dayCase]).toEqual(["board", "close", false, "The Last Rally"]);
    expect(s.shown!.run).toMatchObject({ act: 2, day: 11 });
    expect(s.shown!.screen).toMatchObject({ view: "board", leads: [] });
    store.goHub({ at: "office" });
    run(1000);
    const door = tagsWith(render(store), { "data-control": "day-case" });
    expect(door).toHaveLength(1);
    // The map has it at its own place, with the same press, and nothing on it that today cannot be done.
    store.goHub({ at: "map" });
    const map = render(store);
    expect(tagsWith(map, { "data-control": "day-case" })).toHaveLength(1);
    expect(map).not.toContain("data-ask-off=");
    store.goHub({ at: "office" });
    // Regression (2026-12-23): the padlocked books and the shop opened an empty page with no way back on it.
    for (const off of ["study", "fence"] as const) {
      store.askDayOff(off);
      const look = render(store);
      expect(look, off).toContain('data-day-mark="closed"');
      expect(tagsWith(look, { "data-control": "look-back" }), off).toHaveLength(1);
      store.askDayOff(null);
    }
    // The deck is there to look at first.
    store.openDrawer("deck");
    expect(store.getSnapshot().screen).toBe("board");
    store.openDrawer(null);
    store.toDayCase();
    run(20_000);
    const after = store.getSnapshot();
    expect([after.screen, after.obs!.screen.view, after.dayCase, after.busy]).toEqual(["encounter", "encounter", null, false]);
    expect(seen).toEqual(["reward", "close", "office", "encounter"]);
  });

  it("is not a day on which he follows a lead: that goes to its fight and stays there", () => {
    const first = oneBlowLeft(newRun(noir, { seed: seed(1), difficulty: "regular" }));
    const blow = legalActions(noir, first).find((l) => {
      const r = step(noir, structuredClone(first), l.action);
      return r.ok && r.state.screen.screen !== "encounter";
    })!;
    const clock = new ManualClock();
    const store = new Store({ game: noir, clock, storage: null, strict: true, randomSeed: () => 1 });
    store.setSettings({ speed: "normal" });
    store.load(saveSession(noir, first));
    const press = (key: string): void => {
      expect(store.press(key)).toBeNull();
      for (let t = 0; t < 20_000; t += 50) clock.advance(50);
    };
    press(blow.key);
    for (let n = 0; n < 6 && store.getSnapshot().obs!.screen.view === "reward"; n++) press(store.getSnapshot().obs!.legal[0]!.key);
    press(store.getSnapshot().obs!.legal.find((l) => l.action.t === "follow")!.key);
    const s = store.getSnapshot();
    expect([s.screen, s.dayCase, s.busy]).toEqual(["encounter", null, false]);
  });

  it("goes to the case at once for an action of the case's own (the page's scripts)", () => {
    const { store, run } = toTheMorning();
    const end = store.currentSession()!.obs().legal.find((l) => l.action.t === "endTurn")!;
    expect(store.press(end.key)).toBeNull();
    run(30_000);
    expect(store.getSnapshot().screen).toBe("encounter");
    expect(store.getSnapshot().dayCase).toBeNull();
  });
});
