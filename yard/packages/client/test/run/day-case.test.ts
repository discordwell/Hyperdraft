// A day with a case of its own (an act's boss on day 12, Act 2's Last Rally on day 11) has its morning as any other day
// has: what he did the day before is told, he comes home, and the case waits behind the office's door. Regression (a
// player's log, 2026-12-22): "without a press of mine, the next thing on the page was the last boss: no office, no
// morning, no look at my deck"; the close before it was a picture that ran out by itself after six seconds.

import { beforeAll, expect, it } from "vitest";
import type { ActNo, CaseId, GameState, RunState } from "@yard/core";
import { createLog, legalActions, startEncounter, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { fxOf } from "../../src/encounter/fx/fx.ts";
import type { Store } from "../../src/shared/app/store.ts";
import { oneBlowLeft } from "../../src/shared/hooks/fixtures.ts";
import { assets, render, tagsWith } from "../encounter/helpers.ts";
import { morning, shown, won } from "../shared/stands.ts";

beforeAll(assets);

/** The day before that one, won and its reward answered as a player sees it: every page he then saw until it waits for him. */
function ownCase(act: ActNo, day: number, caseId: string): { readonly store: Store; readonly seen: readonly string[]; readonly run: (ms: number) => void } {
  const closed = (act === 2 ? ["section_four", "down_number_nine"] : []) as CaseId[];
  const { store, clock } = shown(won(morning({ act, day: day - 1, closed }), caseId), { speed: "normal" }), seen: string[] = [];
  const run = (ms: number): void => {
    for (let t = 0; t < ms; t += 50) {
      clock.advance(50);
      const { screen, hub } = store.getSnapshot(), at = screen === "board" ? hub.at : screen;
      if (seen.at(-1) !== at) seen.push(at);
    }
  };
  for (let press = 0; press < 6 && store.getSnapshot().obs!.screen.view === "reward"; press++) {
    run(1000);
    const { legal } = store.getSnapshot().obs!;
    expect(store.press((legal.find((l) => l.action.t === "takeRelic") ?? legal.find((l) => l.action.t === "skipCard") ?? legal[0]!).key)).toBeNull();
    run(20_000);
  }
  run(60_000);
  expect(store.getSnapshot().dayCase, `act ${act}, day ${day}`).not.toBeNull();
  return { store, seen, run };
}

it("waits for him: the close, the office, then the case by its door or on the map, and never the reward again", () => {
  const { store, seen, run } = ownCase(2, 11, "glass_plates"), s = store.getSnapshot();
  expect([s.hub.at, s.busy, s.dayCase === null, s.shown!.run.day, s.shown!.screen]).toEqual(["close", false, false, 11, expect.objectContaining({ view: "board", leads: [] })]);
  for (const at of ["map", "office"] as const) {
    store.goHub({ at });
    run(100);
    const page = render(store);
    expect(tagsWith(page, { "data-control": "day-case" }), at).toHaveLength(1);
    if (at === "map") expect(page, "nothing that today cannot be done").not.toContain("data-ask-off=");
  }
  store.toDayCase();
  run(20_000);
  const after = store.getSnapshot();
  expect([after.obs!.screen.view, after.dayCase, after.busy, seen]).toEqual(["encounter", null, false, ["reward", "close", "map", "office", "encounter"]]);
});

// Regression (2026-12-24, an act played on the page): the night before had closed with nothing to choose, so one replay told of both
// cases, and the boss's room opened with CASE CLOSED across it and the hand under the window until the page was loaded again.
it("begins clear of the case before it, one with nothing to choose from too", () => {
  const state = morning({ act: 1, day: 11 });
  startEncounter({ game: noir, state, log: createLog(false) }, { caseId: "somebodys_been_in_her_room" as CaseId, soured: true, street: null });
  const last = oneBlowLeft(state), blow = legalActions(noir, last).find((l) => { const r = step(noir, structuredClone(last), l.action); return r.ok && r.state.run.day === 12; })!;
  const { store, clock } = shown(last, { speed: "normal" }), fx = fxOf(store), go = (ms: number) => { for (let t = 0; t < ms; t += 50) clock.advance(50); };
  expect(store.press(blow.key)).toBeNull();
  go(60_000);
  store.goHub({ at: "office" });
  store.toDayCase();
  go(20_000);
  expect([store.getSnapshot().screen, store.getSnapshot().busy, fx.getEnding(), fx.closed()]).toEqual(["encounter", false, null, null]);
});

// Regression (a player's report, 2026-12-23): on a day with a case of its own the padlocked books and the shop opened a flat blue
// page with nothing on it, no list and no way back, and only Escape got out. (The owner, 2026-12-06, BRIEF 5.9: "I should be able to
// back out if I want to check the study to see what I can upgrade before forcing a spend.") The forced days have theirs in forced-day.test.ts.
it("the Study and the shop can be looked at on every kind of day: what is there, and the way back", () => {
  const day = (act: ActNo, at: number, more: Partial<RunState> = {}): GameState => morning((run) => {
    const leads = noir.content.acts[act - 1]!.pool.slice(0, 2);
    Object.assign(run, { act, day: at, leads: leads.map((lead) => ({ lead, lastDay: at + 2, soured: false })), offered: leads, actLog: { ...run.actLog, followed: 1, lastOffDuty: 0 } }, more);
  });
  const days: Readonly<Record<string, () => Store>> = {
    "an open day": () => shown(day(1, 5)).store,
    "before any lead": () => shown(morning({ day: 2 })).store,
    "no days off left": () => shown(day(3, 6, { offDutyLeft: 0 })).store,
    "nothing but the beat to walk": () => shown(day(1, 6, { leads: [], offDutyLeft: 0 })).store,
    "the Last Rally": () => ownCase(2, 11, "glass_plates").store,
    "a boss's day": () => ownCase(1, 12, "somebodys_been_in_her_room").store,
  };
  for (const [name, at] of Object.entries(days)) {
    const store = at();
    store.goHub({ at: "office" });
    const { obs } = store.getSnapshot();
    for (const off of ["study", "fence"] as const) {
      store.askDayOff(off);
      const page = render(store), look = page.slice(page.indexOf('data-region="dayoff-look"'));
      expect(tagsWith(look, { "data-control": "look-back" }), `${name}, ${off}`).toHaveLength(1);
      // Study's cards are the deck's not yet upgraded, equal ones once; the shop sells cards.
      const there = off === "study" ? new Set(obs!.run.deck.filter((c) => c.upgrade !== null).map((c) => c.name)).size : 1;
      expect((look.match(off === "study" ? /data-card-uid="/g : /data-offer="/g) ?? []).length, `${name}, ${off}`).toBeGreaterThanOrEqual(there);
      // On a day it is shut it says so, and nothing in it is pressed.
      const shut = !obs!.legal.some((l) => l.action.t === "offDuty" && l.action.what === off);
      expect([look.includes('data-day-mark="closed"'), shut && /data-(look|action)-key=/.test(look)], `${name}, ${off}`).toEqual([shut, false]);
      store.askDayOff(null);
      expect(render(store), off).not.toContain('data-region="dayoff-look"');
    }
    expect(store.getSnapshot().obs).toEqual(obs);
  }
});
