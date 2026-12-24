// A day with a case of its own (an act's boss on day 12, Act 2's Last Rally on day 11) has its morning as any other day
// has: what he did the day before is told, he comes home, and the case waits behind the office's door. Regression (a
// player's log, 2026-12-22): "without a press of mine, the next thing on the page was the last boss: no office, no
// morning, no look at my deck"; the close before it was a picture that ran out by itself after six seconds.

import { describe, expect, it } from "vitest";
import type { ActNo, CaseId, GameState, LeadId, RunState } from "@yard/core";
import { contentHash, createLog, dealtAct, finishEndedEncounters, firstEliteBy, initialRun, lastFreeDay, legalActions, newRun, nobodyCalls, SCHEMA, seed, startEncounter, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { fxOf } from "../../src/encounter/fx/fx.ts";
import { Store } from "../../src/shared/app/store.ts";
import { oneBlowLeft, saveSession } from "../../src/shared/hooks/fixtures.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";
import { assets, render, tagsWith } from "../encounter/helpers.ts";

/** A case won on `day` of `act`, at its reward. */
function won(act: ActNo, day: number, caseId: string, closed: readonly string[] = []): GameState {
  const run = initialRun(noir, { seed: seed(1), difficulty: "regular", forced: {}, hp: 50, gold: 99, relics: [], flags: [] });
  run.act = act;
  run.day = day;
  run.closed = closed.map((c) => c as CaseId);
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } };
  const sim = { game: noir, state, log: createLog(false) };
  startEncounter(sim, { caseId: caseId as CaseId, soured: false, street: null });
  if (state.screen.screen !== "encounter") throw new Error(`${caseId} did not start`);
  state.screen.enc.outcome = "victory";
  finishEndedEncounters(sim);
  if ((state.screen.screen as string) !== "reward") throw new Error(`not at the reward: ${state.screen.screen}`);
  return state;
}

/** Act 2's day 10, Glass Plates won (a case with a close); the midpoint closed, so day 11 is the Last Rally. */
const glassPlatesWon = (): GameState => won(2, 10, "glass_plates", ["section_four", "down_number_nine"]);

/** The reward answered at the speed a player sees it, and every screen shown until the page waits for him. */
function toTheMorning(from: GameState = glassPlatesWon()): { readonly store: Store; readonly clock: ManualClock; readonly seen: readonly string[]; readonly run: (ms: number) => void } {
  const clock = new ManualClock();
  const store = new Store({ game: noir, clock, storage: null, strict: true, randomSeed: () => 1 });
  store.setSettings({ speed: "normal" });
  store.load(saveSession(noir, from));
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

  // Regression (2026-12-24, an act played on the page): the night before had closed with nothing to choose, so one replay told of both
  // cases, and the boss's room opened with CASE CLOSED across it and the hand under the window until the page was loaded again.
  it("begins clear of the case before it, one with nothing to choose from too", () => {
    const run = initialRun(noir, { seed: seed(1), difficulty: "regular", forced: {}, hp: 50, gold: 99, relics: [], flags: [] });
    Object.assign(run, { act: 1, day: 11 });
    const state: GameState = { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } };
    startEncounter({ game: noir, state, log: createLog(false) }, { caseId: "somebodys_been_in_her_room" as CaseId, soured: true, street: null });
    const last = oneBlowLeft(state);
    const blow = legalActions(noir, last).find((l) => {
      const r = step(noir, structuredClone(last), l.action);
      return r.ok && r.state.run.day === 12;
    })!;
    const clock = new ManualClock();
    const store = new Store({ game: noir, clock, storage: null, strict: true, randomSeed: () => 1 });
    store.setSettings({ speed: "normal" });
    store.load(saveSession(noir, last));
    const fx = fxOf(store);
    const go = (ms: number): void => {
      for (let t = 0; t < ms; t += 50) clock.advance(50);
    };
    expect(store.press(blow.key)).toBeNull();
    go(60_000);
    expect(store.getSnapshot().dayCase).not.toBeNull();
    store.goHub({ at: "office" });
    store.toDayCase();
    go(20_000);
    expect([store.getSnapshot().screen, store.getSnapshot().busy]).toEqual(["encounter", false]);
    expect([fx.getEnding(), fx.closed()]).toEqual([null, null]);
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

/** A morning of `act` with two leads open, one followed before it, as `more` has it. */
function morning(act: ActNo, day: number, more: (run: RunState) => void = () => undefined, difficulty: "regular" | "hard" = "regular"): Store {
  const run = initialRun(noir, { seed: seed(7), difficulty, forced: {}, hp: 50, gold: 99, relics: [], flags: [] });
  run.act = act;
  run.day = day;
  run.leads = noir.content.acts[act - 1]!.pool.slice(0, 2).map((lead) => ({ lead, lastDay: day + 2, soured: false }));
  run.actLog = { ...run.actLog, followed: 1, lastOffDuty: 0 };
  more(run);
  run.offered = run.leads.map((l) => l.lead);
  nobodyCalls(noir, run);
  const store = new Store({ game: noir, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1 });
  store.setSettings({ speed: "instant" });
  store.load(saveSession(noir, { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } }));
  return store;
}

/** The morning of the day `rule` forces a lead on, and it alone. */
function forced(act: ActNo, rule: 120 | 132): Store {
  const difficulty = rule === 132 ? "hard" : "regular";
  const like = initialRun(noir, { seed: seed(7), difficulty, forced: {}, hp: 50, gold: 99, relics: [], flags: [] });
  like.act = act;
  const dealt = dealtAct(noir.content.acts[act - 1]!, like);
  const lead: LeadId = rule === 120 ? dealt.midpoint : dealt.elites[0]!;
  const day = rule === 120 ? lastFreeDay(noir, like) : firstEliteBy(noir, like);
  return morning(act, day, (run) => run.leads.unshift({ lead, lastDay: day, soured: false }), difficulty);
}

/** The morning of a day with a case of its own, come to by winning the day before it. */
function ownCase(act: ActNo, day: number, caseId: string, closed: readonly string[] = []): Store {
  const { store, run } = toTheMorning(won(act, day - 1, caseId, closed));
  run(60_000);
  expect(store.getSnapshot().dayCase, `act ${act}, day ${day}`).not.toBeNull();
  return store;
}

// Regression (a player's report, 2026-12-23): on a day with a case of its own the padlocked books and the shop opened a
// flat blue page with nothing on it, no list and no way back, and only Escape got out. So: every kind of day there is.
describe("the Study and the shop looked at", () => {
  const days: Readonly<Record<string, () => Store>> = {
    "an open day": () => morning(1, 5),
    "before any lead": () => morning(1, 2, (r) => void (r.actLog = { ...r.actLog, followed: 0 })),
    "the day after a day off": () => morning(2, 5, (r) => void (r.actLog = { ...r.actLog, lastOffDuty: 4 })),
    "no days off left": () => morning(3, 6, (r) => void (r.offDutyLeft = 0)),
    "nothing but the beat to walk": () => morning(1, 6, (r) => void ((r.leads = []), (r.offDutyLeft = 0))),
    "act 1, the midpoint's last day": () => forced(1, 120),
    "act 2, the midpoint's last day": () => forced(2, 120),
    "act 3, the midpoint's last day": () => forced(3, 120),
    "act 1, Hard's elite due": () => forced(1, 132),
    "act 2, Hard's elite due": () => forced(2, 132),
    "act 2, the Last Rally": () => ownCase(2, 11, "glass_plates", ["section_four", "down_number_nine"]),
    "act 1, the boss's day": () => ownCase(1, 12, "somebodys_been_in_her_room"),
    "act 2, the boss's day": () => ownCase(2, 12, "glass_plates", ["section_four", "down_number_nine"]),
    "act 3, the boss's day": () => ownCase(3, 12, "the_wake_for_augie_sloane"),
  };
  for (const [day, at] of Object.entries(days))
    it(`${day}: what is there, and the way back`, async () => {
      await assets();
      const store = at();
      store.goHub({ at: "office" });
      const { obs } = store.getSnapshot();
      for (const off of ["study", "fence"] as const) {
        store.askDayOff(off);
        const markup = render(store);
        const look = markup.slice(markup.indexOf('data-region="dayoff-look"'));
        expect(tagsWith(look, { "data-control": "look-back" }), off).toHaveLength(1);
        // Study's cards are the deck's not yet upgraded, equal ones once; the shop sells cards.
        if (off === "study") expect(look.match(/data-card-uid="/g) ?? []).toHaveLength(new Set(obs!.run.deck.filter((c) => c.upgrade !== null).map((c) => c.name)).size);
        else expect((look.match(/data-offer="/g) ?? []).length).toBeGreaterThan(0);
        store.askDayOff(null);
        expect(render(store), off).not.toContain('data-region="dayoff-look"');
      }
      expect(store.getSnapshot().obs).toEqual(obs);
    });
});
