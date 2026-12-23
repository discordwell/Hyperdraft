// The days off a board shows as left (rule 109, with rules 120 and 132): every one of them can be taken, on any day of
// any act, whatever has to be followed.

import { beforeEach, expect, it, vi } from "vitest";
import type { Game } from "../../src/index.ts";
import { seed } from "../../src/ids.ts";
import { boardAction, boardActions, mustFollow, offDutyLosers, offDutyUsable, startDay } from "../../src/run/days.ts";
import { leadInfo, newLeadArrives } from "../../src/run/leads.ts";
import { resetFakes, script } from "./fakes.ts";
import { L, mkAct, mkCase, mkLead, sim, skipRewards, win, world } from "./world.ts";
import type { TestSim } from "./world.ts";

vi.mock("../../src/rng.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).rngFakes }));
vi.mock("../../src/engine/encounter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).encounterFakes }));
vi.mock("../../src/engine/damage.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).damageFakes }));
vi.mock("../../src/engine/log.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).logFakes }));
vi.mock("../../src/engine/interpreter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).interpreterFakes }));

beforeEach(() => {
  resetFakes();
  script.clear();
});

const pool = ["p1", "p2", "p3", "p4", "p5", "p6", "p7", "p8", "p9"];
/** An act as Harrow's are: 4 days off, none before a lead nor on the day after another, Hard's first elite due by day 9. */
function act(late: boolean): Game {
  const g = world({
    cases: [mkCase("late"), ...pool.map((p) => mkCase(p))],
    leads: pool.map((p) => mkLead(p, { lifespan: 4, cold: { cold: "sour" } })),
    acts: [mkAct({ pool, ...(late ? { lateCase: "late" } : {}) })],
  });
  const eco = g.content.economy;
  return { ...g, content: { ...g.content, economy: { ...eco, offDutyPerAct: 4, offDutyWhen: "afterLead", hard: { ...eco.hard, firstEliteBy: 9 } } } };
}

const DAY_OFF = { t: "offDuty", what: "rest" } as const;
const canRest = (game: Game, s: TestSim) => boardActions(game, s.state).some((a) => a.t === "offDuty");

it.each([["regular", false], ["regular", true], ["hard", false], ["hard", true]] as const)("%s, a late case %s: on every board day, those shown are the most that can still be taken, and the leads said to lose one do", (difficulty, late) => {
  const game = act(late);
  for (let n = 0; n < 60; n++) {
    const s = sim(game, { difficulty, seed: seed(n) });
    // The walk's own choices, one of the legal ones a day, by a small generator of the test's.
    let roll = n * 7919 + 1;
    const pick = (of: number) => (roll = (roll * 48271) % 2147483647) % of;
    s.state.run.day = 2;
    startDay(s);
    while (s.state.screen.screen === "board") {
      const run = s.state.run;
      const shown = offDutyUsable(game, run);
      const leads = boardActions(game, s.state).flatMap((a) => (a.t === "follow" ? [a.lead] : []));
      const after = leads.map((lead) => offDutyUsable(game, run, lead));
      if (mustFollow(game, s.state) === null) expect(offDutyLosers(game, s.state)).toEqual(leads.filter((_, i) => after[i]! < shown));
      // Whatever he follows today, the board shows tomorrow what it said it would; a day off taken is one fewer.
      const i = pick(leads.length + 1);
      const rests = canRest(game, s) && i === leads.length;
      if (canRest(game, s)) expect(Math.max(...after, 0), `seed ${n}, day ${run.day}`).toBeLessThanOrEqual(shown);
      else if (leads.length > 0) expect(Math.max(...after), `seed ${n}, day ${run.day}`).toBe(shown);
      if (rests) boardAction(s, DAY_OFF);
      else {
        boardAction(s, leads.length === 0 ? { t: "walkBeat" } : { t: "follow", lead: leads[i % leads.length]!, route: null });
        win(s);
        skipRewards(s);
      }
      if (s.state.screen.screen !== "board") break;
      expect(offDutyUsable(game, s.state.run), `seed ${n}, day ${s.state.run.day}`).toBe(rests ? shown - 1 : leads.length === 0 ? shown : after[i % leads.length]);
    }
    expect(s.state.run.day).toBe(late ? 11 : 12);
  }
});

// Regression (harrow-cards-play, 2026-12-22): on Hard days 10, 11 and 12 were the hard case's, the midpoint's and the
// boss's, with a day off still shown as left and never to be taken.
it("on Hard, with both the hard case and the midpoint left to the last, the day between them is his", () => {
  for (const [late, elite] of [[false, 9], [true, 8]] as const) {
    const game = act(late);
    const s = sim(game, { difficulty: "hard" });
    const run = s.state.run;
    const last = late ? 10 : 11;
    run.offered = [L("e1"), L("mid")];
    run.leads = [{ lead: L("e1"), lastDay: elite, soured: false }, { lead: L("mid"), lastDay: last, soured: false }, { lead: L("p1"), lastDay: last, soured: false }];
    run.actLog = { followed: 3, lastOffDuty: 0 };
    run.offDutyLeft = 2;
    run.day = elite;
    expect(mustFollow(game, s.state)).toEqual({ lead: L("e1"), rule: 132 });
    expect(offDutyUsable(game, run)).toBe(1);
    // A lead beside them is open to the last, and says whose day that is if it is left so long.
    expect(leadInfo(game, run, run.leads[2]!)).toMatchObject({ lastDay: last, behind: [{ day: last, title: "mid" }], goesCold: { cold: "vanishes" } });
    run.leads = run.leads.slice(1);
    run.day = elite + 1;
    expect(canRest(game, s)).toBe(true);
    // The day off is all he may take now: going out on a lead loses it, and following the midpoint today keeps it.
    expect(offDutyLosers(game, s.state)).toEqual([L("p1")]);
    // The midpoint's own day brings no lead that could never be followed.
    run.day = last;
    const before = run.leads.length;
    newLeadArrives(s);
    expect(run.leads).toHaveLength(before);
  }
});
