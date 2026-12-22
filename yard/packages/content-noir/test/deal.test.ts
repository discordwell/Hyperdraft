// The deal (run/deal.ts): who stands in an act's places this run, what the player met going to the bottom of its pile, and
// a seed that replays it.

import { describe, expect, it } from "vitest";
import type { CaseId, Game } from "@yard/core";
import { actDef, createLog, dealFor, newRun, openingLeads, opensOf, profileAfterRun, seed } from "@yard/core";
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
    const opens = Array.from({ length: 60 }, (_, i) => {
      const { run } = newRun(noir, { seed: seed(i), difficulty: "hard" });
      return actDef(noir, { ...run, act: 3 }).opensOn;
    });
    expect(new Set(opens)).toEqual(new Set(opensOf(act3)));
    expect(opensOf(act3).filter((l) => act3.pool.includes(l))).toEqual([]);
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
});
