// Run-level text: the Fence-only relics that change the run (V32), rule 101
// after the Act 1 boss, and what the board shows.

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { createLog, giveRelic, legalActions, newRun, relicId, seed, startDay, step } from "@yard/core";
import { A1_1B, A1_3B, A1_8B, A1_MIDPOINT, noir } from "../../src/index.ts";
import { start } from "../verify/helpers.ts";

const G = noir;
function board(day: number, leads: { lead: string; lastDay: number }[]): GameState {
  const s = newRun(G, { seed: seed(11), difficulty: "regular", forced: {} });
  s.screen = { screen: "board" };
  s.run.day = day;
  s.run.leads = leads.map((l) => ({ lead: l.lead as never, lastDay: l.lastDay, soured: false }));
  s.run.offered = leads.map((l) => l.lead as never);
  return s;
}

describe("Fence-only run relics", () => {
  // "Leads stay open 1 day longer."
  it("Wanted Poster: every open lead's last day moves 1 later (the midpoint, which never goes cold, keeps its deadline)", () => {
    const s = board(5, [{ lead: A1_1B, lastDay: 7 }, { lead: A1_3B, lastDay: 8 }, { lead: A1_MIDPOINT, lastDay: 11 }]);
    giveRelic({ game: G, state: s, log: createLog(false) }, relicId("wanted_poster"));
    expect(s.run.leads.map((l) => l.lastDay)).toEqual([8, 9, 11]);
  });
  it("Wanted Poster: a lead arriving later is open 1 day longer than its lifespan", () => {
    const s = board(5, [{ lead: A1_1B, lastDay: 7 }]);
    s.run.relics.push(relicId("wanted_poster"));
    s.run.day = 6;
    startDay({ game: G, state: s, log: createLog(false) });
    const arrived = s.run.leads.find((l) => l.lead !== A1_1B)!;
    const def = G.content.leads[arrived.lead]!;
    expect(arrived.lastDay).toBe(6 + def.lifespan + 1 - 1);
  });
  // "Study upgrades 3 cards, not 2."
  it("Forged Library Card: Study opens with 3 upgrades", () => {
    const s = board(5, []);
    s.run.relics.push(relicId("forged_library_card"));
    const r = step(G, s, { t: "offDuty", what: "study" });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.state.screen).toEqual({ screen: "study", left: 3 });
  });
});

describe("rule 101 after the Act 1 boss", () => {
  function closeBoss(): GameState {
    let s = start(G, { case: "sorkins_vault", deck: ["jab", "jab", "jab", "jab", "jab", "jab"], hp: 30 });
    s = JSON.parse(JSON.stringify(s));
    const enc = (s.screen as { enc: { progress: { steps: { filled: boolean; placed: number }[] }; enemies: unknown[] } }).enc;
    enc.enemies = [];
    enc.progress.steps.forEach((st, i, all) => { if (i < all.length - 1) st.filled = true; else st.placed = 3; });
    const r = step(G, s, { t: "endTurn", spend: [1 as never], optionalFirst: false });
    if (!r.ok) throw new Error(JSON.stringify(r.rejected));
    return r.state;
  }
  // "After the Act 1 and Act 2 bosses you also heal 75% of your missing HP, rounded down, choose 1 of 3 boss relics, and choose your card from 3 rares."
  // D3, fixed: rule 101 is read by act number, not "not the last act".
  it("DEFECT (fixed): closing the Act 1 boss heals 75% of missing HP and offers 1 of 3 boss relics", () => {
    const s = closeBoss();
    expect(s.run.hp).toBe(35 + Math.floor((70 - 35) * 0.75));
    expect(legalActions(G, s).some((l) => l.action.t === "takeRelic")).toBe(true);
  });
  it("Act 1 is still the last act: after the boss relic and the rare card, the run is won", () => {
    let s = closeBoss();
    const relics = legalActions(G, s).filter((l) => l.action.t === "takeRelic");
    expect(relics.length).toBe(3);
    const taken = relics[0]!.action;
    let r = step(G, s, taken);
    if (!r.ok) throw new Error("takeRelic");
    s = r.state;
    expect(s.run.relics).toContain((taken as { relic: string }).relic);
    expect(new Set(legalActions(G, s).map((l) => l.action.t))).toEqual(new Set(["takeCard", "skipCard"]));
    r = step(G, s, { t: "skipCard" });
    expect(r.ok && r.state.screen).toEqual({ screen: "over", result: "won" });
  });
});

describe("the board", () => {
  it("a lead whose case was already closed is never offered as a follow", () => {
    // A Wedding Band (a1_8b) points at Sorkin's case; closing Sorkin Writes Everything Down first leaves it dead.
    const s = board(7, [{ lead: A1_8B, lastDay: 9 }]);
    s.run.closed.push("sorkin_writes_everything_down" as never);
    const follow = legalActions(G, s).filter((l) => l.action.t === "follow");
    expect(follow).toEqual([]);
  });
  it("closing a case through another lead takes the dead lead off the board, and the event says why (rule 122)", () => {
    let s = start(G, { case: "sorkin_writes_everything_down", deck: ["jab", "jab", "jab", "jab", "jab", "jab"], hp: 60 });
    s = JSON.parse(JSON.stringify(s));
    s.run.leads = [{ lead: A1_8B as never, lastDay: 9, soured: false }];
    const enc = (s.screen as { enc: { progress: { steps: { filled: boolean; placed: number }[] }; enemies: unknown[] } }).enc;
    enc.enemies = [];
    enc.progress.steps.forEach((st, i, all) => { if (i < all.length - 1) st.filled = true; else st.placed = 99; });
    const r = step(G, s, { t: "endTurn", spend: [1 as never], optionalFirst: false });
    if (!r.ok) throw new Error(JSON.stringify(r.rejected));
    const after = step(G, r.state, { t: "skipCard" });
    if (!after.ok) throw new Error("skipCard");
    expect(after.state.run.leads.map((l) => l.lead)).not.toContain(A1_8B);
    const events = JSON.stringify(after.events);
    expect(events).toContain(`"e":"leadGone","lead":"${A1_8B}","title":"A Wedding Band","why":"closedRoute"`);
  });
});
