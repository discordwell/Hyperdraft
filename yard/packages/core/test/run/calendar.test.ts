// The calendar and leads (rules 105-122, 132, 145, 147, 149, 150) on a small
// inline game. Unit: run layer (U5).

import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Action, Game, OpenLead } from "../../src/index.ts";
import { cardId, seed } from "../../src/ids.ts";
import { rngKeys } from "../../src/rng-keys.ts";
import { boardAction, boardActions, endDay, offDutyBar, offDutyUsable, startDay } from "../../src/run/days.ts";
import { addFollowUps, eliteDays, followLead, leadHints, leadInfo, leadsGoCold, newLeadArrives } from "../../src/run/leads.ts";
import { rolls, resetFakes, script, started } from "./fakes.ts";
import { C, F, L, mkAct, mkCase, mkLead, poolWorld, sim, skipRewards, sym, win, world } from "./world.ts";
import type { TestSim } from "./world.ts";

vi.mock("../../src/rng.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).rngFakes }));
vi.mock("../../src/engine/encounter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).encounterFakes }));
vi.mock("../../src/engine/damage.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).damageFakes }));
vi.mock("../../src/engine/log.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).logFakes }));
vi.mock("../../src/engine/interpreter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).interpreterFakes }));

beforeEach(() => {
  resetFakes();
  // Unless a test says otherwise: elites arrive on days 2 and 9 (and 10 on Hard), and each draw takes the first lead left.
  script.set(`${rngKeys.eliteDays(1)}#0`, 0);
  script.set(`${rngKeys.eliteDays(1)}#1`, 3);
  script.set(`${rngKeys.eliteDays(1)}#2`, 5);
  for (let n = 0; n < 3; n++) script.set(`${rngKeys.openingLeads(1)}#${n}`, 0);
  for (let d = 3; d <= 10; d++) script.set(`${rngKeys.lead(1, d)}#0`, 0);
});

/** The board as `id:lastDay`, a soured lead marked `!`. */
const board = (s: TestSim) => s.state.run.leads.map((l) => `${l.lead}${l.soured ? "!" : ""}:${l.lastDay}`);
const open = (lead: string, lastDay: number, soured = false): OpenLead => ({ lead: L(lead), lastDay, soured });
const follows = (actions: Action[]) => actions.filter((a) => a.t === "follow").map((a) => (a.t === "follow" ? `${a.lead}${a.route === null ? "" : `/${a.route}`}` : ""));
/** Arrivals of new (not soured) leads in the log since `from`. */
const arrivals = (s: TestSim, from: number) => s.log.events.slice(from).filter((e) => e.e === "leadArrived" && !e.soured).length;

function onDay(s: TestSim, day: number, leads: OpenLead[]): void {
  s.state.run.day = day;
  s.state.run.leads = leads;
}

/** Plays the encounter started by a board action to victory and skips its rewards. */
function act(s: TestSim, action: Action): void {
  boardAction(s, action);
  if (s.state.screen.screen === "encounter") {
    win(s);
    skipRewards(s);
  }
}

describe("a scripted act (rules 106-109, 114-118, 120, 121)", () => {
  it("runs 12 days: the cold open, 3 leads on day 2, one a day on days 3 to 10, cold leads, eviction, souring, the midpoint and the boss", () => {
    const game = poolWorld([2, 4, 6, 2, 4, 6, 2, 4], (i) =>
      i === 1 ? { cold: "sour" } : i === 2 ? { cold: "consequence", flag: F("p3_cold"), says: "the trail burns" } : { cold: "vanish" },
    );
    // Elite 1 on day 5 (index 2 of 2, 3, 5), elite 2 on day 6; every draw takes the first lead left.
    script.set(`${rngKeys.eliteDays(1)}#0`, 2);
    script.set(`${rngKeys.eliteDays(1)}#1`, 0);
    const s = sim(game);
    const perDay: Record<number, { arrivals: number; board: string[] }> = {};
    const plan: Record<number, Action> = {
      2: { t: "offDuty", what: "rest" },
      3: { t: "offDuty", what: "rest" },
      4: { t: "follow", lead: L("p4"), route: null },
      5: { t: "offDuty", what: "rest" },
      6: { t: "follow", lead: L("p2"), route: null },
      7: { t: "follow", lead: L("e1"), route: null },
      8: { t: "offDuty", what: "rest" },
      9: { t: "follow", lead: L("p5"), route: null },
      10: { t: "follow", lead: L("p7"), route: null },
      11: { t: "follow", lead: L("mid"), route: null },
    };

    startDay(s);
    expect(started.map((x) => x.caseId)).toEqual(["cold"]);
    let mark = s.log.events.length;
    win(s);
    skipRewards(s);
    for (let day = 2; day <= 11; day++) {
      expect(s.state.run.day).toBe(day);
      expect(s.state.screen.screen).toBe("board");
      perDay[day] = { arrivals: arrivals(s, mark), board: board(s) };
      if (day === 9) expect(boardActions(game, s.state).some((a) => a.t === "offDuty")).toBe(false);
      if (day === 11) expect(boardActions(game, s.state)).toEqual([{ t: "follow", lead: L("mid"), route: null }]);
      mark = s.log.events.length;
      act(s, plan[day]!);
    }
    win(s);
    skipRewards(s);

    expect(perDay).toEqual({
      2: { arrivals: 3, board: ["p1:3", "p2:5", "p3:7"] },
      3: { arrivals: 1, board: ["p1:3", "p2:5", "p3:7", "p4:4"] },
      // p1 went cold before the midpoint arrived, so nothing was evicted.
      4: { arrivals: 1, board: ["p2:5", "p3:7", "p4:4", "mid:11"] },
      5: { arrivals: 1, board: ["p2:5", "p3:7", "mid:11", "e1:8"] },
      // p2 soured for 2 days; then e2 arrived on a full board and pushed out p3 (last day 7, older than soured p2), which vanished.
      6: { arrivals: 1, board: ["mid:11", "e1:8", "p2!:7", "e2:9"] },
      7: { arrivals: 1, board: ["mid:11", "e1:8", "e2:9", "p5:10"] },
      // p6 and p8's lifespans run past day 11, the last day a lead can be followed, so their last day is 11 (rules 108, 112).
      8: { arrivals: 1, board: ["mid:11", "e2:9", "p5:10", "p6:11"] },
      9: { arrivals: 1, board: ["mid:11", "p5:10", "p6:11", "p7:10"] },
      10: { arrivals: 1, board: ["mid:11", "p6:11", "p7:10", "p8:11"] },
      11: { arrivals: 0, board: ["mid:11", "p6:11", "p8:11"] },
    });
    // p3 was pushed out at the cap, so it vanished without setting its consequence flag (rule 116).
    expect(s.state.run.flags).toEqual([]);
    expect(started.map((x) => `${x.caseId}${x.soured ? "!" : ""}`)).toEqual(["cold", "p4", "p2!", "e1", "p5", "p7", "mid", "boss"]);
    expect(s.state.run.offered).not.toContain(L("e3"));
    expect(s.state.run.offDutyLeft).toBe(0);
    // The boss of the only act wins the run once its rewards are chosen (rule 102).
    expect(s.state.screen).toEqual({ screen: "over", result: "won" });
  });
});

describe("going cold and arrivals (rules 115-118)", () => {
  it("rule 115 (order): leads past their last day go cold before the day's new lead arrives", () => {
    const s = sim(poolWorld([2, 4, 6, 2], (i) => (i === 0 ? { cold: "sour" } : { cold: "vanish" })));
    onDay(s, 4, [open("p1", 3), open("p2", 5), open("p3", 7), open("p4", 4)]);
    startDay(s);
    // Cold first: p1 sours (open days 4 and 5); the midpoint then finds 4 open and evicts p4.
    // New lead first would have evicted p1 and kept p4.
    expect(board(s)).toEqual(["p2:5", "p3:7", "p1!:5", "mid:11"]);
    const kinds = s.log.events.filter((e) => e.e === "leadGone" || e.e === "leadArrived").map((e) => `${e.e}:${e.lead}`);
    expect(kinds).toEqual(["leadGone:p1", "leadArrived:p1", "leadGone:p4", "leadArrived:mid"]);
  });

  // Rule 185 (tune-attrition, 2026-12-05): word gets around.
  it("rule 185: the act's calendar sets each flag as its day starts, before leads go cold, and from then on", () => {
    const g = poolWorld([2, 4]);
    const act = { ...g.content.acts[0], calendar: [{ from: 5, flag: F("word_out") }, { from: 9, flag: F("ragman_paying") }] };
    const game = { ...g, content: { ...g.content, acts: [act] as typeof g.content.acts } };
    const s = sim(game);
    onDay(s, 4, [open("p1", 3)]);
    startDay(s);
    expect(s.state.run.flags).toEqual([]);
    onDay(s, 5, [open("p2", 4)]);
    const at = s.log.events.length;
    startDay(s);
    expect(s.state.run.flags).toEqual(["word_out"]);
    const order = s.log.events.slice(at).filter((e) => e.e === "flag" || e.e === "leadGone").map((e) => e.e);
    expect(order).toEqual(["flag", "leadGone"]);
    // A day reached past both, as a run that skipped ahead would: each flag set once, in the calendar's order.
    const t = sim(game);
    onDay(t, 10, []);
    startDay(t);
    startDay(t);
    expect(t.state.run.flags).toEqual(["word_out", "ragman_paying"]);
    expect(t.log.events.filter((e) => e.e === "flag")).toHaveLength(2);
  });

  it("rule 116: a new lead on a board of 4 evicts the earliest last day, the older lead on a tie", () => {
    const s = sim(poolWorld([4, 4, 4, 4, 4]));
    s.state.run.offered = ["p1", "p2", "p3", "p4"].map(L);
    script.set(`${rngKeys.lead(1, 3)}#0`, 0);
    onDay(s, 3, [open("p1", 6), open("p2", 5), open("p3", 5), open("p4", 7)]);
    newLeadArrives(s);
    expect(board(s)).toEqual(["p1:6", "p3:5", "p4:7", "p5:6"]);
  });

  it("rule 116: the midpoint is never evicted, even with the earliest last day", () => {
    const s = sim(poolWorld([4, 4, 4, 4, 4]));
    s.state.run.offered = ["p1", "p2", "p3"].map(L);
    onDay(s, 5, [open("mid", 1), open("p1", 6), open("p2", 7), open("p3", 8)]);
    newLeadArrives(s);
    expect(board(s)).toEqual(["mid:1", "p2:7", "p3:8", "p4:8"]);
  });

  it("rule 116: a lead pushed out at the cap vanishes: it never sours and sets no consequence flag", () => {
    const s = sim(poolWorld([4, 4, 4, 4, 4, 4], (i) => (i === 0 ? { cold: "sour" } : i === 1 ? { cold: "consequence", flag: F("p2_cold"), says: "the trail burns" } : { cold: "vanish" })));
    s.state.run.offered = ["p1", "p2", "p3", "p4"].map(L);
    onDay(s, 5, [open("p1", 6), open("p2", 7), open("p3", 8), open("p4", 8)]);
    newLeadArrives(s);
    expect(board(s)).toEqual(["p2:7", "p3:8", "p4:8", "p5:8"]);
    s.state.run.day = 6;
    newLeadArrives(s);
    expect(board(s)).toEqual(["p3:8", "p4:8", "p5:8", "p6:9"]);
    expect(s.state.run.flags).toEqual([]);
    const gone = s.log.events.filter((e) => e.e === "leadGone").map((e) => (e.e === "leadGone" ? `${e.lead}:${e.why}` : ""));
    expect(gone).toEqual(["p1:pushedOut", "p2:pushedOut"]);
  });

  it("rule 116: follow-ups do not count toward the cap, so 3 leads and a follow-up take a fourth without pushing one out", () => {
    const game = world({ cases: ["f1", "p1", "p2", "p3", "p4"].map((id) => mkCase(id)), leads: [mkLead("f1", { kind: "followUp" }), ...["p1", "p2", "p3", "p4"].map((id) => mkLead(id))], pool: ["p4"] });
    const s = sim(game);
    onDay(s, 5, [open("p1", 6), open("p2", 7), open("f1", 6), open("p3", 8)]);
    newLeadArrives(s);
    expect(board(s)).toEqual(["p1:6", "p2:7", "f1:6", "p3:8", "p4:8"]);
  });

  it("rule 116: a board of the midpoint and 3 follow-ups pushes nothing out", () => {
    const game = world({ cases: ["f1", "f2", "f3", "p1"].map((id) => mkCase(id)), leads: [...["f1", "f2", "f3"].map((id) => mkLead(id, { kind: "followUp" })), mkLead("p1")], pool: ["p1"] });
    const s = sim(game);
    onDay(s, 5, [open("mid", 11), open("f1", 6), open("f2", 6), open("f3", 6)]);
    newLeadArrives(s);
    expect(board(s)).toEqual(["mid:11", "f1:6", "f2:6", "f3:6", "p1:8"]);
  });

  it("rule 117: follow-ups join past 4 leads, open for their full lifespan from the next day, and are never evicted", () => {
    const game = world({
      cases: ["f1", "p1", "p2", "p3", "p4"].map((id) => mkCase(id)),
      leads: [mkLead("f1", { kind: "followUp", lifespan: 2 }), ...["p1", "p2", "p3", "p4"].map((id) => mkLead(id))],
      pool: ["p4"],
    });
    const s = sim(game);
    onDay(s, 5, [open("p1", 7), open("p2", 7), open("p3", 8), open("mid", 11)]);
    addFollowUps(s, [L("f1")]);
    expect(board(s)).toEqual(["p1:7", "p2:7", "p3:8", "mid:11", "f1:7"]);
    s.state.run.day = 6;
    newLeadArrives(s);
    // f1 shares the earliest last day but is a follow-up, so p1 goes.
    expect(board(s)).toEqual(["p2:7", "p3:8", "mid:11", "f1:7", "p4:9"]);
  });

  it("rule 118: a cold lead vanishes, sours into a 2-day harder version, or sets its consequence flag", () => {
    const game = world({
      cases: [...["v", "s", "c"].map((id) => mkCase(id)), mkCase("mid", { reads: ["fire_unanswered"] })],
      leads: [mkLead("v"), mkLead("s", { cold: { cold: "sour" } }), mkLead("c", { cold: { cold: "consequence", flag: F("fire_unanswered"), says: "the midpoint gains a Goon" } })],
    });
    const s = sim(game);
    onDay(s, 6, [open("v", 5), open("s", 5), open("c", 5), open("mid", 11)]);
    leadsGoCold(s);
    expect(board(s)).toEqual(["mid:11", "s!:7"]);
    expect(s.state.run.flags).toEqual([F("fire_unanswered")]);
    const gone = s.log.events.filter((e) => e.e === "leadGone").map((e) => (e.e === "leadGone" ? `${e.lead}:${e.why}` : ""));
    expect(gone).toEqual(["v:vanish", "s:sour", "c:consequence"]);
    // The soured version has no harder version left: it vanishes.
    s.state.run.day = 8;
    leadsGoCold(s);
    expect(board(s)).toEqual(["mid:11"]);
  });

  it("rules 118 and 122: once a consequence is set, its case cannot be played, and every other lead to that case leaves the board", () => {
    const game = world({
      cases: [mkCase("fire"), mkCase("mid", { reads: ["fire_unanswered"] })],
      leads: [mkLead("smoke", { case: "fire", cold: { cold: "consequence", flag: F("fire_unanswered"), says: "the midpoint gains a Goon" } }), mkLead("bell", { case: "fire" })],
    });
    const s = sim(game);
    onDay(s, 6, [open("smoke", 5), open("bell", 7), open("mid", 11)]);
    leadsGoCold(s);
    expect(board(s)).toEqual(["mid:11"]);
    const gone = s.log.events.filter((e) => e.e === "leadGone").map((e) => (e.e === "leadGone" ? `${e.lead}:${e.why}` : ""));
    expect(gone).toEqual(["smoke:consequence", "bell:closedRoute"]);
  });

  it("rule 118: a consequence whose flag no case still to come reads changes nothing, so it shows and does 'vanishes'", () => {
    const consequence = { cold: "consequence", flag: F("fire_unanswered"), says: "the midpoint gains a Goon" } as const;
    const game = world({ cases: [mkCase("c"), mkCase("mid", { reads: ["fire_unanswered"] })], leads: [mkLead("c", { cold: consequence })] });
    const s = sim(game);
    onDay(s, 6, [open("c", 5)]);
    expect(leadInfo(game, s.state.run, open("c", 5)).cold).toBe("the midpoint gains a Goon");
    s.state.run.closed.push(C("mid"));
    expect(leadInfo(game, s.state.run, open("c", 5)).cold).toBe("vanishes");
    leadsGoCold(s);
    expect(s.state.run.flags).toEqual([]);
    expect(s.log.events.filter((e) => e.e === "leadGone").map((e) => (e.e === "leadGone" ? e.why : ""))).toEqual(["vanish"]);
  });

  it("rules 118 and 158: a lead that would sour on the boss's day vanishes instead, and the board says so", () => {
    const game = world({ cases: [mkCase("s")], leads: [mkLead("s", { cold: { cold: "sour" } })] });
    const s = sim(game);
    onDay(s, 12, [open("s", 11)]);
    expect(leadInfo(game, s.state.run, open("s", 10)).cold).toBe("sours");
    expect(leadInfo(game, s.state.run, open("s", 11)).cold).toBe("vanishes");
    leadsGoCold(s);
    expect(board(s)).toEqual([]);
  });

  it("rule 149: new leads come from the act's pool not yet offered, then from street leads", () => {
    const s = sim(poolWorld([4, 4]));
    for (const d of [3, 5]) newLeadOn(s, d);
    expect(board(s)).toEqual(["p1:6", "p2:8"]);
    newLeadOn(s, 7);
    expect(board(s)).toEqual(["p1:6", "p2:8", "st:8"]);
    // The only street lead is already on the board, so no copy of it arrives.
    newLeadOn(s, 8);
    expect(board(s)).toEqual(["p1:6", "p2:8", "st:8"]);
  });

  it("rule 122: a pool lead whose case is closed is never offered, and a closed route cannot be followed", () => {
    const game = world({
      cases: ["x", "y"].map((id) => mkCase(id)),
      leads: [mkLead("p1", { case: "x" }), mkLead("p2", { case: "y" }), mkLead("split", { routes: ["x", "y"] })],
      pool: ["p1", "p2"],
    });
    const s = sim(game);
    s.state.run.closed = [C("x")];
    newLeadOn(s, 3);
    expect(board(s)).toEqual(["p2:6"]);
    s.state.run.leads.push(open("split", 6));
    s.state.run.offDutyLeft = 0;
    expect(follows(boardActions(game, s.state))).toEqual(["p2", "split/1"]);
  });
});

function newLeadOn(s: TestSim, day: number): void {
  s.state.run.day = day;
  newLeadArrives(s);
}

describe("the midpoint and elites (rules 120, 121, 132)", () => {
  it("rule 120: the midpoint is day 4's new lead, open until day 11, and never goes cold", () => {
    const s = sim(world());
    onDay(s, 4, []);
    newLeadArrives(s);
    expect(board(s)).toEqual(["mid:11"]);
    s.state.run.leads[0]!.lastDay = 3;
    s.state.run.day = 9;
    leadsGoCold(s);
    expect(board(s)).toEqual(["mid:3"]);
  });

  it("rule 120: on day 11 an open midpoint must be followed", () => {
    const game = poolWorld([6]);
    const s = sim(game);
    onDay(s, 10, [open("mid", 11), open("p1", 12)]);
    expect(boardActions(game, s.state)).toHaveLength(5);
    s.state.run.day = 11;
    expect(boardActions(game, s.state)).toEqual([{ t: "follow", lead: L("mid"), route: null }]);
  });

  it("rule 121: two elites a Regular act, the first by day 5 (never the midpoint's day 4), the second on days 6 to 9", () => {
    const game = world();
    script.clear();
    for (let n = 0; n < 60; n++) {
      const days = eliteDays(game, sim(game, { seed: seed(n) }).state.run);
      expect(days).toHaveLength(2);
      expect([2, 3, 5]).toContain(days[0]);
      expect([6, 7, 8, 9]).toContain(days[1]);
    }
  });

  it("rule 121: an elite whose day is 2 is one of day 2's three leads", () => {
    const s = sim(poolWorld([4, 4, 4]));
    script.set(`${rngKeys.eliteDays(1)}#0`, 0);
    onDay(s, 2, []);
    startDay(s);
    expect(board(s)).toEqual(["e1:5", "p1:5", "p2:5"]);
  });

  it("rule 132: on Hard an act offers 3 elites, on 3 different days that are not the midpoint's", () => {
    const game = world();
    script.clear();
    for (let n = 0; n < 60; n++) {
      const days = eliteDays(game, sim(game, { seed: seed(n), difficulty: "hard" }).state.run);
      expect(days).toHaveLength(3);
      expect(new Set(days).size).toBe(3);
      expect(days).not.toContain(4);
      expect(days.every((d) => d >= 2 && d <= 10)).toBe(true);
    }
  });

  it("rule 132: on Hard the first elite never goes cold, is never evicted, and must be followed on day 10", () => {
    const game = poolWorld([4, 4, 4, 4]);
    const s = sim(game, { difficulty: "hard" });
    // Elites on days 3, 9 and 10.
    script.set(`${rngKeys.eliteDays(1)}#0`, 1);
    script.set(`${rngKeys.eliteDays(1)}#2`, 4);
    onDay(s, 3, []);
    newLeadArrives(s);
    expect(board(s)).toEqual(["e1:10"]);
    s.state.run.offered.push(L("p1"), L("p2"), L("p3"));
    s.state.run.leads = [open("e1", 3), open("p1", 9), open("p2", 9), open("p3", 9)];
    s.state.run.day = 7;
    leadsGoCold(s);
    newLeadArrives(s);
    expect(board(s)).toEqual(["e1:3", "p2:9", "p3:9", "p4:9"]);
    s.state.run.day = 9;
    expect(follows(boardActions(game, s.state))).toEqual(["e1", "p2", "p3", "p4"]);
    s.state.run.day = 10;
    expect(boardActions(game, s.state)).toEqual([{ t: "follow", lead: L("e1"), route: null }]);
  });

  it("rule 132: on Regular the first elite goes cold like any lead", () => {
    const s = sim(world());
    onDay(s, 9, [open("e1", 8)]);
    leadsGoCold(s);
    expect(board(s)).toEqual(["e1!:10"]);
  });
});

describe("the board (rules 108-111, 119, 147)", () => {
  it("rule 111: walking the beat is offered only with no lead open and no off-duty action left, and plays a street case", () => {
    const game = world();
    const s = sim(game);
    onDay(s, 5, []);
    expect(boardActions(game, s.state).map((a) => a.t)).toEqual(["offDuty", "offDuty", "offDuty"]);
    s.state.run.offDutyLeft = 0;
    expect(boardActions(game, s.state)).toEqual([{ t: "walkBeat" }]);
    boardAction(s, { t: "walkBeat" });
    expect(started).toEqual([{ caseId: C("st"), soured: false, street: { act: 1, day: 5 } }]);
    expect(rolls.map((r) => r.key)).toEqual([rngKeys.street(1, 5)]);
  });

  // The maintainer's ruling 22, 2026-12-04: "Days off are earned, not taken up front. The owner's cap stays (at most 4
  // off-duty actions an act). What changes is when: a player may not take the act's growth before its first fights."
  describe("rule 109 (ruling 22): days off are earned", () => {
    const ruled = (when: Game["content"]["economy"]["offDutyWhen"]): Game => {
      const g = poolWorld([4]);
      return { ...g, content: { ...g.content, economy: { ...g.content.economy, offDutyWhen: when } } };
    };
    const offDuty = (game: Game, s: TestSim) => boardActions(game, s.state).filter((a) => a.t === "offDuty").length;

    it("afterLead: none before a lead is followed this act, and never on the day after another", () => {
      const game = ruled("afterLead");
      const s = sim(game);
      s.state.run.offered.push(L("p1"));
      onDay(s, 2, [open("p1", 20)]);
      expect(offDutyBar(game, s.state.run)).toBe("noLeadYet");
      expect(offDuty(game, s)).toBe(0);
      s.state.run.actLog.followed = 1;
      expect(offDuty(game, s)).toBe(3);
      boardAction(s, { t: "offDuty", what: "rest" });
      expect(s.state.run.day).toBe(3);
      expect(offDutyBar(game, s.state.run)).toBe("yesterday");
      expect(boardActions(game, s.state).every((a) => a.t === "follow")).toBe(true);
      s.state.run.day = 4;
      expect(offDuty(game, s)).toBe(3);
    });

    it("afterLead: with no lead open on a day it bars, you walk the beat (rule 111)", () => {
      const game = ruled("afterLead");
      const s = sim(game);
      onDay(s, 5, []);
      s.state.run.actLog = { followed: 1, lastOffDuty: 4 };
      expect(boardActions(game, s.state)).toEqual([{ t: "walkBeat" }]);
    });

    it("afterLead: from a board day, the off-duty actions the act still leaves room for, every other day", () => {
      const game = ruled("afterLead");
      const s = sim(game);
      onDay(s, 2, []);
      // Days 2 to 11, nothing followed yet: day 2 follows, then 3, 5, 7 and 9 off.
      expect(offDutyUsable(game, s.state.run)).toBe(4);
      s.state.run.day = 7;
      s.state.run.actLog = { followed: 2, lastOffDuty: 6 };
      // Days 7 to 11, yesterday off: 8 and 10.
      expect(offDutyUsable(game, s.state.run)).toBe(2);
    });

    it("following a lead counts in the act's record", () => {
      const game = ruled("afterLead");
      const s = sim(game);
      s.state.run.offered.push(L("p1"));
      onDay(s, 3, [open("p1", 20)]);
      followLead(s, L("p1"), null);
      expect(s.state.run.actLog.followed).toBe(1);
    });
  });

  it("rule 109: at most 4 off-duty actions an act", () => {
    const game = poolWorld([4]);
    const s = sim(game);
    s.state.run.offered.push(L("p1"));
    onDay(s, 5, [open("p1", 20)]);
    for (let i = 0; i < 4; i++) {
      expect(boardActions(game, s.state).filter((a) => a.t === "offDuty")).toHaveLength(3);
      boardAction(s, { t: "offDuty", what: "rest" });
    }
    expect(s.state.run.offDutyLeft).toBe(0);
    expect(s.state.run.day).toBe(9);
    const actions = boardActions(game, s.state);
    expect(actions.every((a) => a.t === "follow")).toBe(true);
    expect(follows(actions)).toContain("p1");
  });

  it("rules 119 and 147: a split lead offers each route with its own hint; following one plays its case and closes the other", () => {
    const game = world({
      cases: [mkCase("docks", { steps: [[sym(2, "boot")], [sym(2, "boot")]] }), mkCase("house", { steps: [[sym(2, "key")]] })],
      leads: [mkLead("letter", { routes: ["docks", "house"], kind: "followUp" })],
    });
    const s = sim(game);
    onDay(s, 3, [open("letter", 4)]);
    s.state.run.offDutyLeft = 0;
    expect(follows(boardActions(game, s.state))).toEqual(["letter/0", "letter/1"]);
    expect(leadHints(game, game.content.leads[L("letter")]!)).toEqual(["boot", "key"]);
    followLead(s, L("letter"), 1);
    expect(started).toEqual([{ caseId: C("house"), soured: false, street: null }]);
    expect(board(s)).toEqual([]);
  });

  it("rule 112 and 105: a lead shows its hint, last day, reward, cold outcome, red pencil and the flags it reads that are set", () => {
    const game = world({
      cases: [mkCase("sal", { tier: "elite", steps: [[sym(2, "key", "lips")]] })],
      leads: [mkLead("sal", { kind: "elite", cold: { cold: "sour" }, reads: ["cufflink", "letter_found"] })],
    });
    const s = sim(game, { flags: [F("cufflink")] });
    expect(leadInfo(game, s.state.run, open("sal", 6))).toEqual({
      hints: ["lips"],
      lastDay: 6,
      reward: "30 gold, a relic and a card",
      pays: [{ gold: 30, relic: true, card: true, takes: [] }],
      cold: "sours",
      goesCold: { cold: "sours", days: 2 },
      redPencil: true,
      flagsShown: ["cufflink"],
      sameCase: [],
      behind: [],
      pushedOutNext: false,
    });
    expect(leadInfo(game, s.state.run, open("sal", 7, true))).toMatchObject({ reward: "30 gold and a relic", pays: [{ gold: 30, relic: true, card: false, takes: [] }], cold: "vanishes", goesCold: { cold: "vanishes" } });
    expect(leadInfo(game, s.state.run, open("mid", 11))).toMatchObject({ reward: "15 gold and a card", pays: [{ gold: 15, relic: false, card: true }], cold: "never goes cold", goesCold: { cold: "never" }, redPencil: false });
  });
});

describe("cold opens, bosses and acts (rules 107, 109, 145, 150)", () => {
  it("rule 150: day 1 plays the run's chosen Act 1 cold open", () => {
    const game = world({ cases: [mkCase("cold_b")], acts: [mkAct({ coldOpens: ["cold", "cold_b"] })] });
    const s = sim(game, { coldOpen: C("cold_b") });
    startDay(s);
    expect(started).toEqual([{ caseId: C("cold_b"), soured: false, street: null }]);
  });

  it("rule 107: day 12 plays the first boss variant whose flags hold, else the fallback", () => {
    const variants = [
      { when: [{ cond: "flag" as const, flag: F("letter_found"), set: true }, { cond: "flag" as const, flag: F("cufflink"), set: true }], case: C("boss_a") },
      { when: [{ cond: "flag" as const, flag: F("letter_burned"), set: true }], case: C("boss_b") },
    ];
    const game = world({ cases: [mkCase("boss_a", { tier: "boss" }), mkCase("boss_b", { tier: "boss" })], acts: [mkAct({ bossVariants: variants })] });
    for (const [flags, boss] of [[["letter_found"], "boss"], [["letter_found", "cufflink"], "boss_a"], [["letter_burned"], "boss_b"]] as const) {
      resetFakes();
      const s = sim(game, { flags: flags.map(F) });
      onDay(s, 12, []);
      startDay(s);
      expect(started.map((x) => x.caseId)).toEqual([boss]);
    }
  });

  it("rules 109 and 145: after the boss the next act starts with 4 off-duty actions, act-long Junk gone and old leads gone cold", () => {
    const game = world({
      cases: [mkCase("boss1", { tier: "boss" }), mkCase("cold2", { act: 2, reads: ["missed"] }), mkCase("c")],
      leads: [mkLead("c", { cold: { cold: "consequence", flag: F("missed"), says: "later" } })],
      acts: [mkAct({ boss: "boss1" }), mkAct({ act: 2, coldOpens: ["cold2"] })],
    });
    const s = sim(game, { deck: [{ card: cardId("jab"), upgraded: false }, { card: cardId("chalked_palm"), upgraded: false }] });
    onDay(s, 12, [open("c", 14)]);
    s.state.run.offDutyLeft = 1;
    startDay(s);
    expect(Object.keys(s.state.run.deck)).toHaveLength(2);
    win(s);
    // Rule 145: the act-long card stays until the boss case closes, through the reward choices.
    expect(Object.keys(s.state.run.deck)).toHaveLength(2);
    skipRewards(s);
    expect(s.state.run).toMatchObject({ act: 2, day: 1, offDutyLeft: 4, leads: [], flags: [F("missed")] });
    expect(Object.values(s.state.run.deck).map((c) => c.card)).toEqual(["jab"]);
    expect(started.map((x) => x.caseId)).toEqual(["boss1", "cold2"]);
  });

  it("endDay moves to the next day and runs its start", () => {
    const s = sim(poolWorld([4]));
    onDay(s, 2, []);
    endDay(s);
    expect(s.state.run.day).toBe(3);
    expect(board(s)).toEqual(["p1:6"]);
  });
});

describe("rule 129: every roll names its stream", () => {
  it("a whole scripted act rolls only rngKeys streams", () => {
    const game = poolWorld([2, 4, 6, 2, 4, 6, 2, 4]);
    const s = sim(game);
    startDay(s);
    win(s);
    skipRewards(s);
    while (s.state.screen.screen === "board") {
      const actions = boardActions(game, s.state);
      act(s, actions.find((a) => a.t === "follow") ?? actions[0]!);
    }
    win(s);
    skipRewards(s);
    const streams = new Set(rolls.map((r) => r.key.split("/")[0]));
    expect([...streams].every((k) => ["eliteDays", "openingLeads", "lead", "offer", "relic", "street", "bossRelics"].includes(k!))).toBe(true);
    expect(s.state.screen).toEqual({ screen: "over", result: "won" });
  });
});
