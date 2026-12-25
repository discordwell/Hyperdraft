// Wins in a row on the client (session/past.ts; app/store.ts): a run's end is counted once and said on its page, a run
// given up for a new one is a loss and the title can say so first, REGULAR and HARD keep their own, a browser's
// earlier runs count, and a test's page counts nothing.

import { describe, expect, it } from "vitest";
import type { Difficulty, EnemyId } from "@yard/core";
import { parseSpendPayload } from "@yard/core";
import { noir } from "@yard/content-noir";
import { legalOf } from "../../src/shared/app/legal.ts";
import { Store } from "../../src/shared/app/store.ts";
import type { Past } from "../../src/shared/session/past.ts";
import { endWords, storedPast, streakWords, whereOf } from "../../src/shared/session/past.ts";
import { RunLogBox } from "../../src/shared/session/runlog.ts";
import type { KeyValueStore } from "../../src/shared/session/save.ts";
import { memoryStore } from "../../src/shared/session/save.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";
import { undoThere } from "../../src/shared/ui/Undo.tsx";

const clocks = new WeakMap<Store, ManualClock>();
function open(storage: KeyValueStore | null, more: { readonly uncounted?: boolean; readonly runlog?: RunLogBox } = {}): Store {
  const clock = new ManualClock();
  const store = new Store({ game: noir, clock, storage, strict: true, randomSeed: () => 1, ...more });
  store.setSettings({ speed: "instant" });
  clocks.set(store, clock);
  return store;
}

/** Loses the run on the page: every turn ends with nothing spent. */
function lose(store: Store): void {
  const clock = clocks.get(store)!;
  clock.advance(1000);
  for (let i = 0; i < 2000 && store.getSnapshot().screen !== "room9"; i++) {
    const o = store.getSnapshot().obs!;
    const key = legalOf(o, "endTurn").find((l) => parseSpendPayload(l.action.payload)!.spend.length === 0)?.key ?? legalOf(o, "follow")[0]?.key ?? legalOf(o, "takeCard")[0]?.key ?? o.legal[0]!.key;
    expect(store.press(key)).toBeNull();
    clock.advance(400);
  }
  expect(store.getSnapshot().screen).toBe("room9");
}

const row = (n: number, best = n): Past["streaks"]["hard"] => ({ now: n, best, wins: best, runs: best });
const withRow = (storage: KeyValueStore, regular: number, hard: number): void => storage.setItem("yard.noir.past", JSON.stringify({ streaks: { regular: row(regular), hard: row(hard) }, last: [] }));

describe("wins in a row", () => {
  it("ends the row of the lost run's difficulty alone, once, and says it again after a reload", () => {
    const storage = memoryStore();
    withRow(storage, 3, 4);
    const store = open(storage);
    store.newRun("hard");
    lose(store);
    expect(store.getSnapshot().runEnd).toMatchObject({ won: false, difficulty: "hard", row: 4, best: 4 });
    expect(storedPast(storage)!.streaks).toMatchObject({ regular: { now: 3 }, hard: { now: 0, best: 4, runs: 5 } });
    const again = open(storage);
    again.continueRun();
    expect(again.getSnapshot().runEnd).toMatchObject({ won: false, row: 4 });
    expect(storedPast(storage)!.streaks.hard.runs).toBe(5);
    // A finished run gives nothing up.
    again.toTitle();
    expect(again.givesUp()).toBeNull();
    again.newRun("hard");
    expect(storedPast(storage)!.streaks.hard.runs).toBe(5);
  });

  it("takes the count of a run lost on REGULAR back with the loss, and counts it once when it is lost again", () => {
    const storage = memoryStore();
    withRow(storage, 3, 4);
    const store = open(storage);
    store.newRun("regular");
    while (store.getSnapshot().prologue !== null) store.advancePrologue(true);
    lose(store);
    const counted = storedPast(storage);
    expect(counted!.streaks.regular).toMatchObject({ now: 0, best: 3, runs: 4 });
    const deaths = store.currentSession()!.profile;
    expect(undoThere(store.getSnapshot())).toBe(true);
    expect(store.undo()).toBe(true);
    expect(store.getSnapshot()).toMatchObject({ screen: "encounter", runEnd: null });
    expect(storedPast(storage)).toEqual({ streaks: { regular: row(3), hard: row(4) }, last: [] });
    // The page closed there finds the run still going on.
    expect(open(storage).givesUp()).toEqual({ difficulty: "regular", ends: 3 });
    lose(store);
    expect(storedPast(storage)).toEqual({ ...counted, last: [{ ...counted!.last[0], at: expect.any(String) }] });
    expect(store.currentSession()!.profile).toEqual(deaths);
    // And from the page opened again on the lost run.
    const again = open(storage);
    again.continueRun();
    expect(again.undo()).toBe(true);
    expect(again.getSnapshot()).toMatchObject({ screen: "encounter", runEnd: null });
    expect(storedPast(storage)!.streaks.regular).toMatchObject({ now: 3, runs: 3 });
    lose(again);
    expect(storedPast(storage)!.streaks.regular).toMatchObject({ now: 0, best: 3, runs: 4 });
    expect(again.currentSession()!.profile).toEqual(deaths);
  });

  it("counts a run given up for a new one as lost, saying so first, from the page or from the slot", () => {
    const storage = memoryStore();
    withRow(storage, 3, 1);
    const store = open(storage);
    expect(store.givesUp()).toBeNull();
    store.newRun("regular");
    store.toTitle();
    expect(store.givesUp()).toEqual({ difficulty: "regular", ends: 3 });
    const later = open(storage);
    expect(later.givesUp()).toEqual({ difficulty: "regular", ends: 3 });
    later.newRun("hard");
    expect(later.getSnapshot().past.streaks).toMatchObject({ regular: { now: 0, best: 3 }, hard: { now: 1 } });
    expect(storedPast(storage)!.last[0]).toMatchObject({ won: false, left: true, difficulty: "regular" });
  });

  it("leaves a mark that names the run, how far it got and who beat him", () => {
    const storage = memoryStore();
    const store = open(storage, { runlog: new RunLogBox({ storage, url: null, transport: null, commit: null, now: () => 0, randomId: () => "0000-past-0001", enabled: true }) });
    store.newRun("regular");
    lose(store);
    const { run } = store.getSnapshot().obs!, by = store.getSnapshot().profile.beatenBy!;
    const mark = storedPast(storage)!.last[0]!;
    expect(mark).toMatchObject({ won: false, run: store.endedRun()!.run.runId, by: by.cast ?? noir.content.enemies[by.enemy as EnemyId]!.name, foe: expect.any(String) });
    expect(whereOf(mark.where)).toEqual({ act: run.act, day: run.day });
  });

  it("counts the runs this browser kept from before", () => {
    const storage = memoryStore();
    const kept = (result: string, difficulty: Difficulty) => ({ runId: result + difficulty, result, difficulty, endedAt: "2026-12-10T00:00:00.000Z" });
    storage.setItem("yard.noir.runs", JSON.stringify([kept("lost", "regular"), kept("won", "regular"), kept("abandoned", "regular"), kept("won", "regular"), kept("won", "hard")]));
    expect(open(storage).getSnapshot().past.streaks).toMatchObject({ regular: { now: 2, best: 2, runs: 3 }, hard: { now: 1 } });
  });

  it("counts nothing on a test's page", () => {
    const storage = memoryStore();
    withRow(storage, 0, 4);
    const store = open(storage, { uncounted: true });
    store.newRun("hard");
    expect(store.givesUp()).toBeNull();
    lose(store);
    expect(store.getSnapshot().runEnd).toBeNull();
    expect(storedPast(storage)!.streaks.hard.now).toBe(4);
  });

  it("says it in plain words, and never calls one win a row", () => {
    expect(streakWords(row(0), "hard")).toBeNull();
    expect(streakWords(row(1), "hard")).toBe("You won your last run on Hard.");
    expect(streakWords(row(4), "hard")).toBe("4 straight on Hard. That's your best.");
    expect(streakWords(row(4, 6), "regular")).toBe("4 straight on Regular. Your best is 6.");
    expect(streakWords(row(0, 4), "regular")).toBe("Your best on Regular is 4 straight.");
    const end = { won: true, difficulty: "hard" as const, row: 1, best: 1, wins: 1, record: true };
    expect(endWords(end)).toBe("Your first win on Hard.");
    expect(endWords({ ...end, row: 4, best: 4, wins: 7 })).toBe("4 straight on Hard. That's your best.");
    expect(endWords({ ...end, won: false, row: 4, best: 4, record: false })).toBe("That ends 4 straight on Hard. It was your best.");
    expect(endWords({ ...end, won: false, row: 0, best: 0, record: false })).toBeNull();
  });
});
