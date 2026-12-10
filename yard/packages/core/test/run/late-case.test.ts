// An act's late case (rule 107; story v2 BUILD R2; Her Mark stage 4, wave b): a fixed case on day 11, Act 2's Last
// Rally. Every last day a lead can be followed moves a day earlier in that act (lastFreeDay): the midpoint's deadline
// (rule 120), Hard's first elite's (rule 132), a lead's last open day, the hot tip's day and the days off still usable.
// An act with none keeps day 11 free. Unit: run layer.

import { beforeEach, describe, expect, it, vi } from "vitest";
import type { OpenLead } from "../../src/index.ts";
import { rngKeys } from "../../src/rng-keys.ts";
import { boardActions, endDay, mustFollow, offDutyUsable, startDay } from "../../src/run/days.ts";
import { addFollowUps, firstEliteBy, lastFreeDay, leadInfo, newLeadArrives, tipLead } from "../../src/run/leads.ts";
import { resetFakes, script, started } from "./fakes.ts";
import { C, F, L, mkAct, mkCase, mkLead, sim, skipRewards, win, world } from "./world.ts";
import type { TestSim } from "./world.ts";

vi.mock("../../src/rng.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).rngFakes }));
vi.mock("../../src/engine/encounter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).encounterFakes }));
vi.mock("../../src/engine/damage.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).damageFakes }));
vi.mock("../../src/engine/log.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).logFakes }));
vi.mock("../../src/engine/interpreter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).interpreterFakes }));

beforeEach(() => {
  resetFakes();
  // Elites arrive on days 2 and 9 (and 10 on Hard), and each draw takes the first lead left.
  script.set(`${rngKeys.eliteDays(1)}#0`, 0);
  script.set(`${rngKeys.eliteDays(1)}#1`, 3);
  script.set(`${rngKeys.eliteDays(1)}#2`, 5);
  for (let n = 0; n < 3; n++) script.set(`${rngKeys.openingLeads(1)}#${n}`, 0);
  for (let d = 3; d <= 10; d++) script.set(`${rngKeys.lead(1, d)}#0`, 0);
});

const pool = ["p1", "p2", "p3", "p4"];

/** The default world with a pool of 6-day leads, its act holding the late case `late` (which reads `missed`) or none. */
function lateWorld(late: boolean) {
  return world({
    cases: [mkCase("late", { reads: ["missed"] }), ...pool.map((p) => mkCase(p, { reads: ["missed"] }))],
    leads: pool.map((p, i) => mkLead(p, { lifespan: 6, cold: i === 0 ? { cold: "sour" } : i === 1 ? { cold: "consequence", flag: F("missed"), says: "later" } : { cold: "vanish" } })),
    acts: [mkAct({ pool, ...(late ? { lateCase: "late" } : {}) })],
  });
}

const board = (s: TestSim) => s.state.run.leads.map((l) => `${l.lead}${l.soured ? "!" : ""}:${l.lastDay}`);
const open = (lead: string, lastDay: number): OpenLead => ({ lead: L(lead), lastDay, soured: false });

function onDay(s: TestSim, day: number, leads: OpenLead[]): void {
  s.state.run.day = day;
  s.state.run.leads = leads;
}

describe("an act's late case (rule 107)", () => {
  it("plays on day 11, with no lead arriving and no board, and the boss still plays on day 12", () => {
    const s = sim(lateWorld(true));
    onDay(s, 10, []);
    endDay(s);
    expect(s.state.run.day).toBe(11);
    expect(started.map((x) => x.caseId)).toEqual([C("late")]);
    expect(s.state.screen.screen).toBe("encounter");
    expect(s.log.events.filter((e) => e.e === "leadArrived")).toEqual([]);
    win(s);
    skipRewards(s);
    expect(s.state.run.day).toBe(12);
    expect(started.map((x) => x.caseId)).toEqual([C("late"), C("boss")]);
  });

  it("an act with none keeps day 11 a free day on the board, and the old deadlines", () => {
    const game = lateWorld(false);
    const s = sim(game);
    onDay(s, 11, [open("p3", 11)]);
    startDay(s);
    expect(started).toEqual([]);
    expect(s.state.screen.screen).toBe("board");
    expect(lastFreeDay(game, s.state.run)).toBe(11);
    expect(firstEliteBy(game, sim(game, { difficulty: "hard" }).state.run)).toBe(10);
  });

  it("each act reads its own: an Act 1 with none and an Act 2 with one", () => {
    const game = world({ cases: [mkCase("late", { act: 2 })], acts: [mkAct(), mkAct({ act: 2, coldOpens: ["cold"], lateCase: "late" })] });
    const s = sim(game);
    expect(lastFreeDay(game, s.state.run)).toBe(11);
    s.state.run.act = 2;
    expect(lastFreeDay(game, s.state.run)).toBe(10);
  });
});

describe("the deadlines a day earlier in an act with a late case (rules 120, 132)", () => {
  it("rule 120: the midpoint arrives open until day 10, and an open midpoint must be followed on day 10", () => {
    const game = lateWorld(true);
    const s = sim(game);
    onDay(s, 4, []);
    newLeadArrives(s);
    expect(board(s)).toEqual(["mid:10"]);
    onDay(s, 9, [open("mid", 10), open("p3", 10)]);
    expect(mustFollow(game, s.state)).toBeNull();
    expect(boardActions(game, s.state).filter((a) => a.t === "follow")).toHaveLength(2);
    s.state.run.day = 10;
    expect(mustFollow(game, s.state)).toEqual({ lead: L("mid"), rule: 120 });
    expect(boardActions(game, s.state)).toEqual([{ t: "follow", lead: L("mid"), route: null }]);
  });

  it("rule 132: on Hard the first elite is due by day 9, so it and the midpoint are never due on one day", () => {
    const game = lateWorld(true);
    const s = sim(game, { difficulty: "hard" });
    expect(firstEliteBy(game, s.state.run)).toBe(9);
    // The first elite arrives on day 3, open until day 9 (its deadline), never cold.
    script.set(`${rngKeys.eliteDays(1)}#0`, 1);
    script.set(`${rngKeys.eliteDays(1)}#2`, 4);
    onDay(s, 3, []);
    newLeadArrives(s);
    expect(board(s)).toEqual(["e1:9"]);
    onDay(s, 9, [open("mid", 10), open("e1", 9)]);
    expect(mustFollow(game, s.state)).toEqual({ lead: L("e1"), rule: 132 });
    onDay(s, 10, [open("mid", 10)]);
    expect(mustFollow(game, s.state)).toEqual({ lead: L("mid"), rule: 120 });
  });

  it("the board says the midpoint must be followed on day 10", () => {
    const game = lateWorld(true);
    const s = sim(game);
    onDay(s, 5, []);
    s.state.run.day = 4;
    newLeadArrives(s);
    s.state.run.day = 5;
    const mid = s.state.run.leads.find((l) => l.lead === L("mid"))!;
    expect(leadInfo(game, s.state.run, mid)).toMatchObject({ lastDay: 10, goesCold: { cold: "never" } });
  });
});

describe("every last day a lead can be followed stops at day 10 (lastFreeDay)", () => {
  it("a lead's last open day: a lifespan that runs past day 10 ends there, a follow-up's too", () => {
    const s = sim(lateWorld(true));
    onDay(s, 8, []);
    newLeadArrives(s);
    expect(board(s)).toEqual(["p1:10"]);
    addFollowUps(s, [L("p2")]);
    expect(board(s)).toEqual(["p1:10", "p2:10"]);
    // The same arrivals in an act with no late case run to day 11.
    const t = sim(lateWorld(false));
    onDay(t, 8, []);
    newLeadArrives(t);
    addFollowUps(t, [L("p2")]);
    expect(board(t)).toEqual(["p1:11", "p2:11"]);
  });

  it("as the late case's day starts, the leads still open go cold: one that would sour vanishes, a consequence the late case reads is set", () => {
    const s = sim(lateWorld(true));
    s.state.run.offered.push(L("p1"), L("p2"), L("p3"));
    onDay(s, 10, [open("p1", 10), open("p2", 10), open("p3", 10)]);
    endDay(s);
    expect(s.state.run.leads).toEqual([]);
    const gone = s.log.events.flatMap((e) => (e.e === "leadGone" ? [`${e.lead}:${e.why}`] : []));
    expect(gone).toEqual(["p1:vanish", "p2:consequence", "p3:vanish"]);
    expect(s.state.run.flags).toContain(F("missed"));
    expect(started.map((x) => x.caseId)).toEqual([C("late")]);
  });

  it("a lead that sours on day 10 still sours in an act with a late case, open its two days to day 10 at most", () => {
    const s = sim(lateWorld(true));
    s.state.run.offered.push(L("p1"));
    onDay(s, 9, [open("p1", 9)]);
    endDay(s);
    // Day 10's new lead joins beside it.
    expect(board(s)).toEqual(["p1!:10", "p2:10"]);
  });

  it("the hot tip: no elite when tomorrow is the late case's day, so it pays its gold", () => {
    const late = lateWorld(true);
    const free = lateWorld(false);
    for (const [game, day, want] of [
      [late, 9, L("e2")],
      [late, 10, null],
      [free, 10, L("e2")],
      [free, 11, null],
    ] as const) {
      const s = sim(game);
      s.state.run.day = day;
      s.state.run.offered = [L("e1")];
      expect(tipLead(game, s.state.run), `day ${day}, ${game === late ? "late" : "free"}`).toBe(want);
    }
  });

  it("the days off still usable count the free days to day 10", () => {
    for (const [late, want] of [
      [true, 2],
      [false, 3],
    ] as const) {
      const game = lateWorld(late);
      const s = sim(game);
      s.state.run.day = 9;
      s.state.run.offDutyLeft = 4;
      expect(offDutyUsable(game, s.state.run), late ? "late" : "free").toBe(want);
    }
  });
});
