// The hot tip (story v2 BUILD R7; story v3 10.3; Her Mark stage 4, wave a, 2026-12-09): an optional step's pay. When it
// fills, the act's next elite lead that has not arrived, other than Hard's first, is noted; as the case's follow-ups
// join, it joins the board as a follow-up open the next day only, and its own rolled day passes it by. With no such
// elite left it pays 15 gold at once.

import { describe, expect, it } from "vitest";
import type { EffectCtx, EncSim, GameEvent, LeadId } from "../../src/index.ts";
import { tip } from "../../src/ops/tip.ts";
import { TIP_GOLD, addFollowUps, actElites, capped, eliteDays, leadsGoCold, newLeadArrives, tipLead } from "../../src/run/leads.ts";
import { partsOf } from "../../src/parts.ts";
import { L, mkCase, mkLead, sim, world } from "./world.ts";
import type { TestSim } from "./world.ts";

const fill = (s: TestSim): void => tip.execute({ op: "tip" }, {} as EffectCtx, { ...s, run: s.state.run } as unknown as EncSim);

/** The run on `day`, with every elite whose rolled day is past arrived (offered), and the board as given. */
function onDay(s: TestSim, day: number): void {
  const run = s.state.run;
  run.day = day;
  const days = eliteDays(s.game, run);
  run.offered = actElites(s.game, run).filter((_, i) => days[i]! <= day);
}

/** Starts the next day as rule 115 does: leads past their last day go cold, then the day's new lead arrives. */
function nextDay(s: TestSim): void {
  s.state.run.day += 1;
  leadsGoCold(s);
  newLeadArrives(s);
}

const arrived = (events: readonly GameEvent[], lead: LeadId) => events.filter((e) => e.e === "leadArrived" && e.lead === lead);
const gone = (events: readonly GameEvent[], lead: LeadId) => events.flatMap((e) => (e.e === "leadGone" && e.lead === lead ? [e.why] : []));

describe("the hot tip", () => {
  it("brings the act's next elite that has not arrived the next day, as a follow-up open that day only, gone cold at its end", () => {
    const s = sim(world());
    onDay(s, 5);
    const run = s.state.run;
    const next = tipLead(s.game, run)!;
    // Regular's second elite arrives on a rolled day from 6 to 9 (rule 121); the first has come by day 5.
    expect(next).toBe(L("e2"));
    fill(s);
    expect(run.leads).toEqual([]);
    addFollowUps(s, []);
    expect(run.leads).toEqual([{ lead: L("e2"), lastDay: 6, soured: false, tip: true }]);
    expect(arrived(s.log.events, L("e2"))).toEqual([{ e: "leadArrived", lead: L("e2"), lastDay: 6, soured: false }]);
    expect(run.tip).toBeUndefined();
    nextDay(s);
    expect(run.leads.some((l) => l.lead === L("e2"))).toBe(true);
    nextDay(s);
    expect(run.leads.some((l) => l.lead === L("e2"))).toBe(false);
    // Not soured though its lead sours: its one day was the tip.
    expect(gone(s.log.events, L("e2"))).toEqual(["vanish"]);
  });

  it("does not come again on its own rolled day: that day draws its lead from the pool as any other day (rule 149)", () => {
    const pool = ["p1", "p2", "p3", "p4", "p5", "p6"];
    const game = world({ cases: pool.map((p) => mkCase(p)), leads: pool.map((p) => mkLead(p, { lifespan: 2 })), pool });
    const days = (tipped: boolean): TestSim => {
      const s = sim(game);
      onDay(s, 5);
      if (tipped) {
        fill(s);
        addFollowUps(s, []);
      }
      while (s.state.run.day < 10) nextDay(s);
      return s;
    };
    const own = eliteDays(game, sim(game).state.run)[1]!;
    expect(own).toBeGreaterThan(5);
    // Without the tip it arrives on its own day.
    expect(arrived(days(false).log.events, L("e2"))).toEqual([{ e: "leadArrived", lead: L("e2"), lastDay: Math.min(own + 3, 11), soured: false }]);
    const s = days(true);
    expect(arrived(s.log.events, L("e2"))).toHaveLength(1);
    // Every day from 6 to 10 still brings one new lead: the pool's in its place.
    expect(s.log.events.filter((e) => e.e === "leadArrived").length).toBe(1 + 5);
  });

  it("never brings Hard's first elite, which must be followed by day 10 (rule 132)", () => {
    const s = sim(world(), { difficulty: "hard" });
    onDay(s, 1);
    const run = s.state.run;
    expect(actElites(s.game, run)).toEqual([L("e1"), L("e2"), L("e3")]);
    expect(run.offered).toEqual([]);
    const next = tipLead(s.game, run);
    expect(next).not.toBe(L("e1"));
    expect([L("e2"), L("e3")]).toContain(next);
    // With the other two arrived, nothing is left for it but the first.
    run.offered = [L("e2"), L("e3")];
    expect(tipLead(s.game, run)).toBe(null);
  });

  it("with no such elite left pays 15 gold at once, and joins nothing", () => {
    const s = sim(world());
    onDay(s, 10);
    const run = s.state.run;
    expect(run.offered).toEqual([L("e1"), L("e2")]);
    const gold = run.gold;
    fill(s);
    expect(TIP_GOLD).toBe(15);
    expect(run.gold).toBe(gold + 15);
    expect(s.log.events).toContainEqual({ e: "gold", delta: 15, after: gold + 15 });
    addFollowUps(s, []);
    expect(run.leads).toEqual([]);
  });

  it("pays its gold on day 11 too, when the next day is the boss's and no lead can be followed (rule 108)", () => {
    const s = sim(world());
    onDay(s, 5);
    s.state.run.day = 11;
    expect(tipLead(s.game, s.state.run)).toBe(null);
  });

  it("a full board does not push it out, nor does it count toward the 4 (rules 116, 117)", () => {
    const pool = ["p1", "p2", "p3", "p4", "p5"];
    const s = sim(world({ cases: pool.map((p) => mkCase(p)), leads: pool.map((p) => mkLead(p, { lifespan: 6 })), pool }));
    onDay(s, 5);
    const run = s.state.run;
    run.leads = ["p1", "p2", "p3", "p4"].map((p) => ({ lead: L(p), lastDay: 9, soured: false }));
    run.offered = [...run.offered, ...["p1", "p2", "p3", "p4"].map(L)];
    fill(s);
    addFollowUps(s, []);
    expect(run.leads.length).toBe(5);
    expect(capped(s.game, run).length).toBe(4);
    nextDay(s);
    expect(run.leads.some((l) => l.lead === L("e2") && l.tip === true)).toBe(true);
    expect(gone(s.log.events, L("e2"))).toEqual([]);
    expect(s.log.events.filter((e) => e.e === "leadGone" && e.why === "pushedOut").length).toBeLessThanOrEqual(1);
  });

  it("shows on the step as the tip, or as its gold when no elite is left (PartView)", () => {
    const s = sim(world());
    onDay(s, 5);
    const at = { es: { ...s, run: s.state.run } as unknown as EncSim, ctx: {} as EffectCtx, how: null, now: null };
    expect(partsOf(at, [{ op: "tip" }])).toEqual([{ part: "tip", gold: null }]);
    onDay(s, 10);
    expect(partsOf(at, [{ op: "tip" }])).toEqual([{ part: "tip", gold: 15 }]);
  });

  // Regression (Her Mark 4a's look, finding 5; expert regular 1063031, Stop Press on Act 3 day 8): a fill that took the
  // act's last elite turned the step's mark to the coin and its words to "15 gold." while the elite came the next day.
  it("keeps showing the tip after its fill took the act's last elite, until the case closes", () => {
    const s = sim(world());
    onDay(s, 5);
    const run = s.state.run;
    const es = { ...s, run } as unknown as EncSim;
    const at = { es, ctx: {} as EffectCtx, how: null, now: null };
    expect(tipLead(s.game, run)).toBe(L("e2"));
    const gold = run.gold;
    fill(s);
    expect(run.tip).toBe(L("e2"));
    expect(tipLead(s.game, run)).toBe(null);
    expect(run.gold).toBe(gold);
    expect(partsOf(at, [{ op: "tip" }])).toEqual([{ part: "tip", gold: null }]);
    expect(tip.text({ op: "tip" }, { game: s.game, voice: "it", combat: { es } } as never)).toBe("gives a hot tip: an elite lead tomorrow, for one day");
    addFollowUps(s, []);
    expect(run.leads).toEqual([{ lead: L("e2"), lastDay: 6, soured: false, tip: true }]);
    // Once its elite is on the board, nothing is left for another tip: a new one pays its gold.
    expect(partsOf(at, [{ op: "tip" }])).toEqual([{ part: "tip", gold: 15 }]);
  });
});
