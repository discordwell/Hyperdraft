// Tier 2, pilot 1 (yard/notes/tier2-pilot-1.md, defect D1). Seven newcomers
// saw a lead announced "open until day 12" or "13" while the board printed
// under it said "Open until day 11" (haiku-2 lines 107 and 117, opus-4 106,
// codex-1 71, codex-2 96, opus-2 116, sonnet-3 126, sonnet-4 123). Two saw
// such a lead leave the board on day 12 with no line saying so, while the
// leads beside it each got "goes cold and is gone" (opus-4 118, opus-2 128).
//
// The lead kept its raw last day (its arrival day plus its lifespan, less 1).
// The arrival event, which the narration prints, carried that day. The board
// (leadInfo) capped it at 11, because day 12 is the boss's (rule 106). Day 12
// then sent cold only the leads whose raw day had passed (rule 115), so a
// lead the board showed open until day 11 was neither followed nor gone cold:
// it disappeared into the boss case. Fixed in core/run/leads.ts: a lead's last
// day is capped as it joins the board (lastOpenDay), so the arrival, the board
// and going cold read one number.

import { describe, expect, it } from "vitest";
import type { BoardView, GameEvent, GameState } from "@yard/core";
import { newRun, observe, seed, step } from "@yard/core";
import { flatEvents } from "../verify/helpers.ts";
import { A1_3B, noir } from "../../src/index.ts";

// These rest through days 9, 10 and 11 in a row to pass them, which ruling 22 (2026-12-04) bars (rule 109: no day off
// on the day after another); a lead's last day does not depend on how the days pass, so they play under the rule as it
// stood before, which economy.offDutyWhen keeps to measure against.
const G = { ...noir, content: { ...noir.content, economy: { ...noir.content.economy, offDutyWhen: "any" as const } } };

/**
 * Day 9's board, empty, with every Act 1 pool lead but The Brakeman's Tab
 * already offered, so day 10's new lead is the Tab (rule 149). It has a
 * lifespan of 4, as in haiku-2's run, where it arrived on day 10.
 */
function day9(): GameState {
  const s = newRun(G, { seed: seed(11), difficulty: "regular", forced: {} });
  s.screen = { screen: "board" };
  s.run.day = 9;
  s.run.leads = [];
  s.run.offered = G.content.acts[0].pool.filter((id) => id !== A1_3B);
  return s;
}

/** Rests through the day (an off-duty action): the next day starts, with its events. */
function rest(s: GameState): { state: GameState; events: GameEvent[] } {
  const r = step(G, s, { t: "offDuty", what: "rest" });
  if (!r.ok) throw new Error(`rest rejected: ${JSON.stringify(r.rejected)}`);
  return { state: r.state, events: flatEvents(r.events) as GameEvent[] };
}

const shownLastDay = (s: GameState): number | undefined => (observe(G, s).screen as BoardView).leads.find((l) => l.lead === A1_3B)?.lastDay;

describe("D1: a lead's last day, as announced, as shown and as kept (rules 112, 115, 158)", () => {
  // Pins the setup the two tests below share, so they can only pass for the defect itself.
  it("setup: day 10's new lead is The Brakeman's Tab, and the board shows it open until day 11 on days 10 and 11", () => {
    const d10 = rest(day9());
    expect(d10.state.run.day).toBe(10);
    expect(d10.events.some((e) => e.e === "leadArrived" && e.lead === A1_3B)).toBe(true);
    expect(shownLastDay(d10.state)).toBe(11);
    const d11 = rest(d10.state);
    expect(d11.state.run.day).toBe(11);
    expect(shownLastDay(d11.state)).toBe(11);
    const d12 = rest(d11.state);
    expect(d12.state.run.day).toBe(12);
    expect(d12.state.screen.screen).toBe("encounter");
  });

  it("the line that announces the lead gives the last day the board shows (pilot 1: 'open until day 13' over 'Open until day 11')", () => {
    const { state, events } = rest(day9());
    const arrived = events.find((e) => e.e === "leadArrived" && e.lead === A1_3B);
    expect(arrived?.e === "leadArrived" ? arrived.lastDay : null).toBe(shownLastDay(state));
  });

  it("a lead the board showed open until day 11 goes cold, with its line, as day 12 starts (rule 115)", () => {
    const d11 = rest(rest(day9()).state).state;
    const d12 = rest(d11);
    expect(d12.events.filter((e) => e.e === "leadGone").map((e) => (e.e === "leadGone" ? e.lead : null))).toContain(A1_3B);
  });
});
