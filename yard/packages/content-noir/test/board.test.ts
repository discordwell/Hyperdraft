// The map and what stands on it: a lead does what it says, a day always has somewhere to go, and what a run is dealt is
// written in the run (docs/yard/four-dollars/tests.md, B17, B42, B45, P3).

import { describe, expect, it } from "vitest";
import type { Action, ActNo, CaseId, Game, GameEvent, GameState, LeadId, LeadView, Profile } from "@yard/core";
import { NEW_PROFILE, actDef, cardUid, caseDef, casesOfLead, contentHash, createLog, endDay, finishEndedEncounters, initialRun, lastFreeDay, leadId, legalActions, newRun, nobodyCalls, observe, profileAfterRun, relicId, SCHEMA, seed, spendAction, startEncounter, step, withOpened } from "@yard/core";
import { A1_1B, A1_8B, THE_LEDGER_CAGE, noir } from "../src/index.ts";
import { edit, enc, flatEvents, start } from "./verify/helpers.ts";

const { content } = noir;
const ACTS: readonly ActNo[] = [1, 2, 3];
const onMap = (act: ActNo, day: number, leads: readonly { readonly lead: LeadId; readonly lastDay: number; readonly soured?: boolean }[], n = 1): GameState => {
  const s = structuredClone(newRun(noir, { seed: seed(n), difficulty: "hard" }));
  Object.assign(s.run, { act, day, leads: leads.map((l) => ({ soured: false, ...l })), offered: leads.map((l) => l.lead), relics: [] });
  s.screen = { screen: "board" };
  nobodyCalls(noir, s.run);
  return s;
};
/** The day goes by: what happened as the next one began. */
const pass = (s: GameState): GameEvent[] => {
  const log = createLog(true);
  endDay({ game: noir, state: s, log });
  return flatEvents(log.take()) as GameEvent[];
};
const views = (s: GameState): readonly LeadView[] => { const v = observe(noir, s).screen; return v.view === "board" ? v.leads : []; };
const did = (g: Game, s: GameState, a: Action): GameState => { const r = step(g, s, a); if (!r.ok) throw new Error(JSON.stringify(r.rejected)); return r.state; };

describe("a lead", () => {
  // The first players (4 December 2026): "open until day 13" stood over "Open until day 11", and such a lead left with no line saying so.
  it("is open for as long as was said when it came and as the map says, and its going is told", () => {
    const bad: string[] = [];
    let seen = 0;
    for (const act of ACTS) for (let n = 0; n < 4; n++) {
      const s = onMap(act, 1, [], n), told = new Map<string, number>();
      while (s.run.day < lastFreeDay(noir, s.run)) {
        const events = pass(s), here = new Map(views(s).map((l) => [l.lead as string, l.lastDay]));
        const left = new Set(events.flatMap((e) => (e.e === "leadGone" ? [e.lead as string] : [])));
        for (const e of events) if (e.e === "leadArrived") { told.set(e.lead, e.lastDay); seen++; }
        for (const [lead, day] of told) {
          if (here.has(lead) ? here.get(lead) !== day && !left.has(lead) : !left.has(lead)) bad.push(`act ${act}, seed ${n}, day ${s.run.day}: ${lead}, open until ${day}`);
          if (!here.has(lead)) told.delete(lead);
        }
      }
    }
    expect(bad).toEqual([]);
    expect(seen).toBeGreaterThan(50);
  });

  it("goes cold as the map says it will: it is gone, or comes back worse for as many days, or something is set and its case is shut", () => {
    const bad: string[] = [], met = new Set<string>();
    for (const def of Object.values(content.leads)) for (const poster of [false, true]) for (const day of [5, 10]) {
      const s = onMap(def.act, day, [{ lead: def.id, lastDay: day }]);
      if (poster) s.run.relics = [relicId("wanted_poster")];
      const v = views(s).find((l) => l.lead === def.id);
      if (v === undefined || v.goesCold.cold === "never") continue;
      met.add(v.goesCold.cold);
      const flags = s.run.flags.length;
      pass(s);
      const now = s.run.leads.find((l) => l.lead === def.id), shut = Math.min(day + (v.goesCold.cold === "sours" ? v.goesCold.days : 0), lastFreeDay(noir, s.run));
      const as = v.goesCold.cold === "sours" ? now?.soured === true && now.lastDay === shut : now === undefined && (v.goesCold.cold !== "consequence" || s.run.flags.length > flags);
      if (!as) bad.push(`${def.id} on day ${day}${poster ? " with the poster" : ""}: ${JSON.stringify(v.goesCold)}, and then ${JSON.stringify(now ?? null)}`);
    }
    expect(bad).toEqual([]);
    expect([...met].sort()).toEqual(["consequence", "sours", "vanishes"]);
  });

  it("that forks shows on each way what the case behind it pays", () => {
    const AIR = leadId("a2_47_air"), s = onMap(2, 3, [{ lead: AIR, lastDay: 6 }]);
    const shows = views(s)[0]!.routePays!.map((ways) => ways.map((p) => [p.says, p.goldRange!.max, p.relic]));
    expect(shows[0]).not.toEqual(shows[1]);
    for (const route of [0, 1] as const) {
      const pays = caseDef(content, enc(did(noir, s, { t: "follow", lead: AIR, route })).caseId).pays!;
      expect(shows[route]).toEqual(pays.map((p) => [p.says, typeof p.gold === "number" ? p.gold : p.gold.max, p.relic === true]));
    }
  });

  // Regression (a player's run, 2026-12-22): The Other Mr. Sloane, beaten on day 3 by a caller's "Go over there", stood on
  // the desk again on day 10 as the act's elite, with no FOLLOW, in the place of a lead that could be followed.
  it("to a case already fought is never dealt, whatever place it had, and another comes in its stead", () => {
    const days = (act: ActNo, n: number, closed: readonly CaseId[]) => {
      const s = onMap(act, 0, [], n);
      s.run.closed = [...closed];
      while (s.run.day < lastFreeDay(noir, s.run)) {
        pass(s);
        const may = new Set(legalActions(noir, s).flatMap((l) => (l.action.t === "follow" ? [l.action.lead] : [])));
        const v = observe(noir, s).screen;
        if (v.view === "board" && v.mustFollow === null) expect(s.run.leads.filter((l) => !may.has(l.lead)).map((l) => `act ${act}, seed ${n}, day ${s.run.day}: ${l.lead} cannot be followed`)).toEqual([]);
      }
      return new Set(s.run.offered);
    };
    for (const act of ACTS) for (let n = 0; n < 2; n++) {
      const def = actDef(noir, { ...newRun(noir, { seed: seed(n), difficulty: "hard" }).run, act }), all = days(act, n, []);
      for (const lead of [...def.elites, def.midpoint, ...(def.opensOn ?? [])]) {
        const without = days(act, n, casesOfLead(noir, lead));
        expect([without.has(lead), without.size >= all.size - 1], `act ${act}, seed ${n}: ${lead}`).toEqual([false, true]);
      }
    }
  });

  it("to a case that was closed by another way leaves the map, and is said to", () => {
    const s = edit(start(noir, { case: "sorkin_writes_everything_down", deck: Array<string>(6).fill("jab") }), (x) => {
      x.run.leads = [{ lead: A1_8B, lastDay: 9, soured: false }];
      enc(x).enemies = [];
      const steps = enc(x).progress.beats.flatMap((b) => b.steps);
      for (const [i, st] of steps.entries()) if (i < steps.length - 1) st.filled = true; else st.placed = 99;
    });
    const r = step(noir, did(noir, s, spendAction([cardUid(1)])), { t: "skipCard" });
    expect(r).toMatchObject({ ok: true });
    if (r.ok) expect([r.state.run.leads.filter((l) => l.lead === A1_8B), flatEvents(r.events).filter((e) => e.e === "leadGone")]).toMatchObject([[], [{ lead: A1_8B, why: "closedRoute" }]]);
  });

  // Defect D2 (7 December 2026): what a relic fills as you walk in closed the case, and nothing went on from there.
  it("to a case that closes as you walk in goes straight to its pay", () => {
    const own = structuredClone(content), target = own.leads[A1_1B]!.target;
    const c = (own.cases as unknown as Record<string, { beats: { steps: unknown[] }[] }>)[target.kind === "case" ? target.case : target.routes[0].case]!;
    c.beats = [{ steps: [c.beats[0]!.steps[0]] }];
    const s = onMap(1, 3, [{ lead: A1_1B, lastDay: 9 }]);
    s.run.relics = [relicId("press_card")];
    const after = did({ ...noir, content: own }, s, { t: "follow", lead: A1_1B, route: null });
    expect([after.screen.screen, legalActions(noir, after).length > 0]).toEqual(["reward", true]);
  });
});

describe("what a run is dealt", () => {
  it("is written in it: a replay that names it is the same run without the profile, and a boss is not met twice running", () => {
    let profile: Profile = NEW_PROFILE, last: CaseId | null = null;
    for (let n = 0; n < 12; n++) {
      const setup = { seed: seed(n), difficulty: "hard" as const }, s = newRun(noir, { ...setup, profile });
      expect(newRun(noir, { ...setup, coldOpen: s.run.coldOpen, deal: s.run.deal! })).toEqual(s);
      const mapped = { ...s, run: { ...s.run, map: { act: 1, stops: [], at: null } as unknown as NonNullable<GameState["run"]["map"]> } };
      const now = actDef(noir, mapped.run).boss.fallback;
      if ((actDef(noir, mapped.run).others?.bosses ?? []).length > 0) expect(now).not.toBe(last);
      last = now;
      profile = n % 3 === 0 ? profileAfterRun(profile, mapped) : withOpened(profile, mapped);
    }
  });

  // Defect D3 (7 December 2026).
  it("holds no relic twice where a boss gives two of them to choose", () => {
    const own: Game = { ...noir, content: { ...content, cases: { ...content.cases, [THE_LEDGER_CAGE]: { ...content.cases[THE_LEDGER_CAGE]!, onClose: [{ op: "reward", grant: { grant: "relic", tier: "boss" } }] } } } };
    for (let n = 1; n <= 12; n++) {
      const run = { ...initialRun(own, { seed: seed(n), difficulty: "regular", forced: {} }), day: 12 };
      let s: GameState = { schema: SCHEMA, contentHash: contentHash(own.content), run, screen: { screen: "board" } };
      const sim = { game: own, state: s, log: createLog(false) };
      startEncounter(sim, { caseId: THE_LEDGER_CAGE, soured: false, street: null });
      enc(s).outcome = "victory";
      finishEndedEncounters(sim);
      const had = s.run.relics.length;
      while (s.screen.screen === "reward") {
        const all = legalActions(own, s).map((l) => l.action);
        s = did(own, s, all.find((a) => a.t === "takeRelic") ?? all.find((a) => a.t === "skipCard")!);
      }
      expect([s.run.relics.length - had, new Set(s.run.relics).size], `seed ${n}`).toEqual([2, s.run.relics.length]);
    }
  });
});
