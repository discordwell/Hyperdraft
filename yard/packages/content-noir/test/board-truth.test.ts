// What the board says a lead does when it goes cold is what it does (rules
// 112, 118, 158, V32), played through the real `step` on the noir leads.

import { describe, expect, it } from "vitest";
import type { BoardView, GameEvent, GameState, LeadId } from "@yard/core";
import { caseIsPlayable, createLog, giveRelic, legalActions, newRun, observe, relicId, seed, step } from "@yard/core";
import { flatEvents } from "./verify/helpers.ts";
import { A1_7, A1_7B, A1_9, A1_MIDPOINT, FIRE_UNANSWERED, TAR_STREET, THE_JUNGLE_UNDER_THE_VIADUCT, noir } from "../src/index.ts";

const G = noir;
const POSTER = relicId("wanted_poster");

type Open = { readonly lead: LeadId; readonly lastDay: number; readonly soured?: boolean };

function board(day: number, leads: readonly Open[], opts: { closed?: readonly string[]; relics?: readonly string[] } = {}): GameState {
  const s = newRun(G, { seed: seed(11), difficulty: "regular", forced: {} });
  s.screen = { screen: "board" };
  s.run.day = day;
  s.run.leads = leads.map((l) => ({ lead: l.lead, lastDay: l.lastDay, soured: l.soured ?? false }));
  s.run.offered = leads.map((l) => l.lead);
  s.run.closed = (opts.closed ?? []).map((c) => c as never);
  s.run.relics = (opts.relics ?? []).map(relicId);
  // Whoever was in the office this morning has had his answer.
  s.run.called = [{ id: "", way: "", act: s.run.act, day }];
  // A mid-act board: a lead already followed this act, so a day off may be taken (rule 109, ruling 22).
  s.run.actLog = { followed: 1, lastOffDuty: 0 };
  return s;
}

/** Rests through the day: the next day starts (rule 115), with its events. */
function rest(s: GameState): { state: GameState; events: GameEvent[] } {
  const r = step(G, s, { t: "offDuty", what: "rest" });
  if (!r.ok) throw new Error(`rejected: ${JSON.stringify(r.rejected)}`);
  return { state: r.state, events: flatEvents(r.events) as GameEvent[] };
}

const coldShown = (s: GameState, lead: LeadId): string => {
  const view = observe(G, s).screen as BoardView;
  const shown = view.leads.find((l) => l.lead === lead && !l.soured);
  if (shown === undefined) throw new Error(`${lead} is not on the board`);
  return shown.cold;
};
const gone = (events: readonly GameEvent[]) => events.flatMap((e) => (e.e === "leadGone" ? [`${e.lead}:${e.why}`] : []));

describe("rule 118: a consequence lead (Smoke Over Tar Street, A1-7)", () => {
  it("goes cold and the fire is unanswered: The Fire Bell leaves the board, and Tar Street can no longer be followed", () => {
    const s = board(3, [{ lead: A1_7, lastDay: 3 }, { lead: A1_7B, lastDay: 4 }]);
    expect(coldShown(s, A1_7)).toBe("One of the men who set it turns up at a big case later.");
    const { state, events } = rest(s);
    expect(state.run.flags).toContain(FIRE_UNANSWERED);
    expect(gone(events)).toEqual([`${A1_7}:consequence`, `${A1_7B}:closedRoute`]);
    expect(state.run.leads.map((l) => l.lead)).toEqual([A1_MIDPOINT]);
    expect(caseIsPlayable(G, state.run, TAR_STREET)).toBe(false);
    expect(legalActions(G, state).map((l) => l.action).filter((a) => a.t === "follow" && a.lead === A1_7B)).toEqual([]);
  });

  // Act 3's Stop Press reads fire_unanswered (run-whole.md 2.1, 2026-12-06), so it never vanishes in Act 1; once the
  // midpoint can no longer read it, the board says the flag's own meaning (rule 105).
  it("on day 11, with the midpoint still open, it names the flag: it goes cold on the boss's day, when only Act 3 reads it", () => {
    const s = board(11, [{ lead: A1_7, lastDay: 11 }, { lead: A1_MIDPOINT, lastDay: 11 }]);
    expect(coldShown(s, A1_7)).toBe("Nobody answered the fire on Tar Street.");
    expect(coldShown(board(10, [{ lead: A1_7, lastDay: 10 }, { lead: A1_MIDPOINT, lastDay: 11 }]), A1_7)).toBe("One of the men who set it turns up at a big case later.");
  });

  it("arriving after the midpoint has closed, it names the flag, and it is set: Act 3's Stop the Presses reads it", () => {
    const s = board(6, [{ lead: A1_7, lastDay: 6 }], { closed: [THE_JUNGLE_UNDER_THE_VIADUCT] });
    expect(coldShown(s, A1_7)).toBe("Nobody answered the fire on Tar Street.");
    const { state, events } = rest(s);
    expect(gone(events)).toEqual([`${A1_7}:consequence`]);
    expect(state.run.flags).toContain(FIRE_UNANSWERED);
    expect(caseIsPlayable(G, state.run, TAR_STREET)).toBe(false);
  });
});

describe("rules 118 and 158: a souring lead (Big Sal's Back Office, A1-9)", () => {
  it("whose last day is 11 would sour on the boss's day, so the board says it vanishes, and it does", () => {
    const s = board(11, [{ lead: A1_9, lastDay: 11 }]);
    expect(coldShown(s, A1_9)).toBe("vanishes");
    const { state, events } = rest(s);
    expect(state.run.day).toBe(12);
    expect(state.screen.screen).toBe("encounter");
    expect(gone(events)).toEqual([`${A1_9}:vanish`]);
    expect(events.some((e) => e.e === "leadArrived" && e.lead === A1_9)).toBe(false);
    expect(state.run.leads).toEqual([]);
  });

  it("whose last day is 10 sours on day 11, where the harder version can still be followed", () => {
    const s = board(10, [{ lead: A1_9, lastDay: 10 }]);
    expect(coldShown(s, A1_9)).toBe("sours");
    const { state } = rest(s);
    expect(state.run.day).toBe(11);
    // Open 2 days from day 11, but day 12 is the boss's, so its last day is 11 (rules 108, 112; tier 2 pilot 1, D1).
    expect(state.run.leads).toEqual([{ lead: A1_9, lastDay: 11, soured: true }]);
    expect(legalActions(G, state).some((l) => l.action.t === "follow" && l.action.lead === A1_9)).toBe(true);
  });
});

describe("Wanted Poster, 'Leads stay open 1 day longer.' (V32), on soured leads", () => {
  it("a lead that sours while it is held stays open 3 days, not 2", () => {
    const without = rest(board(5, [{ lead: A1_9, lastDay: 5 }])).state;
    const withPoster = rest(board(5, [{ lead: A1_9, lastDay: 5 }], { relics: ["wanted_poster"] })).state;
    expect(without.run.leads.find((l) => l.lead === A1_9)).toEqual({ lead: A1_9, lastDay: 7, soured: true });
    expect(withPoster.run.leads.find((l) => l.lead === A1_9)).toEqual({ lead: A1_9, lastDay: 8, soured: true });
  });

  it("taking it while a soured lead is open gives that lead the day too", () => {
    const s = board(6, [{ lead: A1_9, lastDay: 7, soured: true }]);
    giveRelic({ game: G, state: s, log: createLog(false) }, POSTER);
    expect(s.run.leads).toEqual([{ lead: A1_9, lastDay: 8, soured: true }]);
  });
});
