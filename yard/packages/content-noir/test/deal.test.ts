// The deal (run/deal.ts): who stands in an act's places this run, what the player met going to the bottom of its pile, and
// a seed that replays it.

import { describe, expect, it } from "vitest";
import type { ActNo, CaseId, EndingSlot, Game, GameState, LeadId, Profile, RunState } from "@yard/core";
import { NEW_PROFILE, actDef, casesOfLead, createLog, dealFor, endDay, followLead, lastFreeDay, legalActions, newRun, nobodyCalls, observe, openingLeads, panelsOf, profileAfterRun, seed, withOpened } from "@yard/core";
import { noir } from "@yard/content-noir";

const act1 = noir.content.acts[0];
const [other, third] = Object.values(noir.content.cases).filter((c) => c.act === 1 && c.tier === "elite").map((c) => c.id) as [CaseId, CaseId];
/** The game with three bosses to deal in Act 1, where a run starts. */
const three: Game = { ...noir, content: { ...noir.content, acts: [{ ...act1, others: { bosses: [{ variants: [], fallback: other }, { variants: [], fallback: third }] } }, ...noir.content.acts.slice(1)] } };
const boss = (g: Game, setup: Parameters<typeof newRun>[1]): CaseId => {
  const { run } = newRun(g, setup);
  return actDef(g, run).boss.fallback;
};

describe("the deal", () => {
  it("deals every boss an act lists, by the seed alone where no profile is known", () => {
    const seen = new Set(Array.from({ length: 40 }, (_, i) => boss(three, { seed: seed(i), difficulty: "hard" })));
    expect(seen).toEqual(new Set([act1.boss.fallback, other, third]));
  });

  it("deals Act 3 every one of its openings to somebody, and draws none of them on another day", () => {
    const act3 = noir.content.acts[2]!;
    const opens = Array.from({ length: 60 }, (_, i) => actDef(noir, { ...newRun(noir, { seed: seed(i), difficulty: "hard" }).run, act: 3 }).opensOn!);
    expect(new Set(opens.map((l) => l.length))).toEqual(new Set([2]));
    expect(new Set(opens.flat())).toEqual(new Set(act3.opensOn));
    expect(act3.opensOn!.filter((l) => act3.pool.includes(l))).toEqual([]);
  });

  it("deals the one met longest ago, whatever the seed", () => {
    const met = { [act1.boss.fallback]: 3, [other]: 1, [third]: 2 } as Record<CaseId, number>;
    for (let i = 0; i < 20; i++) expect(boss(three, { seed: seed(i), difficulty: "hard", profile: { runsPlayed: 3, coldOpensSeen: [], met } })).toBe(other);
  });

  it("writes the deal in the run, so a replay that names it is the same run without the profile", () => {
    const profile = { runsPlayed: 3, coldOpensSeen: [], met: { [act1.boss.fallback]: 3, [other]: 1 } as Record<CaseId, number> };
    const first = newRun(three, { seed: seed(5), difficulty: "hard", profile });
    const again = newRun(three, { seed: seed(5), difficulty: "hard", coldOpen: first.run.coldOpen, deal: first.run.deal! });
    expect(again).toEqual(first);
  });

  it("a run saved before the deal plays the act as it is listed", () => {
    const { run } = newRun(three, { seed: seed(5), difficulty: "hard" });
    const { deal: _, ...before } = run;
    expect(actDef(three, before)).toBe(three.content.acts[0]);
  });

  it("on a map deals another boss than the last run showed at the end of its act, won, lost or given up in the first act", () => {
    const mapped = (s: GameState): GameState => ({ ...s, run: { ...s.run, map: { act: 1, stops: [], at: null } as unknown as NonNullable<GameState["run"]["map"]> } });
    let profile: Profile = NEW_PROFILE;
    let last: CaseId | null = null;
    for (let i = 0; i < 30; i++) {
      const state = mapped(newRun(three, { seed: seed(i), difficulty: "hard", profile }));
      const now = actDef(three, state.run).boss.fallback;
      expect(now).not.toBe(last);
      last = now;
      profile = i % 3 === 0 ? profileAfterRun(profile, state) : withOpened(profile, state);
    }
  });

  it("tells a scene by the boss a run was dealt, and by the act's own in a run with no deal", () => {
    const { run } = newRun(three, { seed: seed(5), difficulty: "hard", profile: { ...NEW_PROFILE, met: { [act1.boss.fallback]: 2, [third]: 1 } } });
    const says = (text: string) => ({ who: { by: "augie" as const }, says: text });
    const slot = [{ when: [{ cond: "boss" as const, case: other, is: true }], panel: "theirs", says: says("theirs") }, { when: [], panel: "own", says: says("own") }] as unknown as EndingSlot;
    const { deal: _, ...before } = run;
    expect([run, before].map((r) => panelsOf(three, r as RunState, [slot]).map((p) => p.panel))).toEqual([["theirs"], ["own"]]);
  });

  it("remembers the cases a run met, the one it was lost in too, and keeps them for the next run's leads", () => {
    const state = newRun(noir, { seed: seed(5), difficulty: "hard" });
    const profile = profileAfterRun({ runsPlayed: 0, coldOpensSeen: [] }, { ...state, run: { ...state.run, closed: [other] } });
    expect(profile.met).toEqual({ [other]: 1, [state.run.coldOpen]: 1 });
    expect(dealFor(noir, { seed: seed(6), difficulty: "hard", runsPlayed: 1, met: profile.met! })?.last).toEqual([other, state.run.coldOpen].sort());
  });

  it("draws a lead to a case the last run met only when no other is left", () => {
    const start = newRun(noir, { seed: seed(5), difficulty: "hard" });
    const cases = noir.content.acts[0].pool.map((l) => { const t = noir.content.leads[l]!.target; return t.kind === "case" ? t.case : t.routes[0].case; });
    const fresh = cases[0]!;
    const last = [...new Set(cases)].filter((c) => c !== fresh);
    for (let i = 0; i < 10; i++) {
      const state = structuredClone(start);
      state.run = { ...state.run, seed: seed(i), day: 2, leads: [], offered: [], deal: { places: {}, last } };
      openingLeads({ game: noir, state, log: createLog(false) });
      const pool = state.run.leads.map((l) => noir.content.leads[l.lead]!).filter((l) => l.kind === "pool").map((l) => (l.target.kind === "case" ? l.target.case : l.target.routes[0].case));
      expect(pool[0]).toBe(fresh);
    }
  });

  it("an act that opens on its board has two of its openings on it, joined: following one leaves the other", () => {
    const act2 = noir.content.acts[1]!;
    const all = [...act2.opensOn!, act2.pool.find((l) => !act2.opensOn!.includes(l))!] as unknown as NonNullable<typeof act2.opensOn>;
    const game: Game = { ...noir, content: { ...noir.content, acts: noir.content.acts.map((a) => (a === act2 ? { ...a, opensOn: all } : a)) as unknown as typeof noir.content.acts } };
    const seen = new Set<string>();
    for (let i = 0; i < 20; i++) {
      const state = structuredClone(newRun(game, { seed: seed(i), difficulty: "hard" }));
      Object.assign(state.run, { act: 2, day: 1, leads: [], offered: [] });
      const sim = { game, state, log: createLog(false) };
      openingLeads(sim);
      const [a, b] = state.run.leads.filter((l) => l.joined !== undefined);
      expect([a!.joined, b!.joined]).toEqual([b!.lead, a!.lead]);
      expect(state.run.leads).toHaveLength(3);
      for (const l of [a!, b!]) seen.add(l.lead);
      state.screen = { screen: "board" };
      const o = observe(game, state).screen;
      expect(o.view === "board" && o.leads.find((l) => l.lead === a!.lead)?.joined).toBe(noir.content.leads[b!.lead]!.title);
      followLead(sim, a!.lead, noir.content.leads[a!.lead]!.target.kind === "split" ? 0 : null);
      expect(state.run.leads.map((l) => l.lead)).not.toContain(b!.lead);
      expect(state.run.leads).toHaveLength(1);
    }
    expect(seen).toEqual(new Set(all));
  });

  // Regression (a player's run, 2026-12-22): The Other Mr. Sloane, beaten on day 3 by a caller's "Go over there", stood on
  // the desk again on day 10 as the act's elite, with no FOLLOW, in the place of a lead that could be followed.
  it("deals no lead to a case already fought, whatever place it had, and another lead comes in its stead", () => {
    const days = (act: ActNo, i: number, closed: readonly CaseId[]) => {
      const state = structuredClone(newRun(noir, { seed: seed(i), difficulty: "hard" }));
      const opens = noir.content.acts[act - 1]!.opensOn === undefined ? 1 : 0;
      Object.assign(state.run, { act, day: opens, leads: [], offered: [], closed: [...closed] });
      state.screen = { screen: "board" };
      const sim = { game: noir, state, log: createLog(false) };
      nobodyCalls(noir, state.run);
      while (state.run.day < lastFreeDay(noir, state.run)) {
        endDay(sim);
        const may = new Set(legalActions(noir, state).flatMap((l) => (l.action.t === "follow" ? [l.action.lead] : [])));
        const board = observe(noir, state).screen;
        const must = board.view === "board" ? board.mustFollow : null;
        for (const l of state.run.leads) expect(must !== null || may.has(l.lead), `act ${act}, seed ${i}, day ${state.run.day}: ${l.lead} cannot be followed`).toBe(true);
      }
      return new Set(state.run.offered);
    };
    for (const act of [1, 2, 3] as const)
      for (let i = 0; i < 6; i++) {
        const def = actDef(noir, { ...newRun(noir, { seed: seed(i), difficulty: "hard" }).run, act });
        const fixed: readonly LeadId[] = [...def.elites, def.midpoint, ...(def.opensOn ?? [])];
        const all = days(act, i, []);
        for (const lead of fixed) {
          const without = days(act, i, casesOfLead(noir, lead));
          expect(without.has(lead), `act ${act}, seed ${i}: ${lead}`).toBe(false);
          expect(without.size).toBeGreaterThanOrEqual(all.size - 1);
        }
      }
  });
});
