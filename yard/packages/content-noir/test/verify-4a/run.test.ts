// Run-level text: the Fence-only relics that change the run (V32), rule 101
// after the Act 1 boss, and what the board shows.

import { describe, expect, it } from "vitest";
import type { Action, Game, GameState } from "@yard/core";
import { contentHash, createLog, finishEndedEncounters, giveRelic, initialRun, legalActions, newRun, relicId, SCHEMA, seed, spendAction, startDay, startEncounter, step } from "@yard/core";
import { A1_1B, A1_3B, A1_8B, A1_MIDPOINT, THE_LEDGER_CAGE } from "../../src/index.ts";
import { flatEvents, start, noir } from "../verify/helpers.ts";

const G = noir;
function board(day: number, leads: { lead: string; lastDay: number }[]): GameState {
  const s = newRun(G, { seed: seed(11), difficulty: "regular", forced: {} });
  s.screen = { screen: "board" };
  s.run.day = day;
  s.run.leads = leads.map((l) => ({ lead: l.lead as never, lastDay: l.lastDay, soured: false }));
  s.run.offered = leads.map((l) => l.lead as never);
  // A mid-act board: a lead already followed this act, so a day off may be taken (rule 109, ruling 22).
  s.run.actLog = { followed: 1, lastOffDuty: 0 };
  return s;
}

describe("Fence-only run relics", () => {
  // "Leads stay open 1 day longer."
  it("Wanted Poster: every open lead's last day moves 1 later (the midpoint, which never goes cold, keeps its deadline)", () => {
    const s = board(5, [{ lead: A1_1B, lastDay: 7 }, { lead: A1_3B, lastDay: 8 }, { lead: A1_MIDPOINT, lastDay: 11 }]);
    giveRelic({ game: G, state: s, log: createLog(false) }, relicId("wanted_poster"));
    expect(s.run.leads.map((l) => l.lastDay)).toEqual([8, 9, 11]);
  });
  it("Wanted Poster: a lead arriving later is open 1 day longer than without it", () => {
    const arrives = (relics: readonly string[]) => {
      const s = board(5, [{ lead: A1_1B, lastDay: 7 }]);
      s.run.relics.push(...relics.map(relicId));
      s.run.day = 6;
      startDay({ game: G, state: s, log: createLog(false) });
      return s.run.leads.find((l) => l.lead !== A1_1B && l.lead !== A1_MIDPOINT)!;
    };
    const plain = arrives([]);
    expect(arrives(["wanted_poster"])).toEqual({ ...plain, lastDay: plain.lastDay + 1 });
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
    let s = start(G, { case: "sorkins_vault", deck: Array<string>(6).fill("sweet_talk"), hp: 30 });
    s = JSON.parse(JSON.stringify(s));
    s.run.day = G.content.economy.daysPerAct; // the boss's day, so the act ends once its rewards are done
    const enc = (s.screen as { enc: { progress: { beats: { steps: { key: string; filled: boolean; placed: number }[] }[] }; enemies: unknown[] } }).enc;
    enc.enemies = [];
    // Everything is done but the last of the debts, read out with the first card.
    for (const st of enc.progress.beats.flatMap((b) => b.steps)) if (st.key === "read_the_debts") st.placed = 3; else st.filled = true;
    const r = step(G, s, spendAction([1 as never]));
    if (!r.ok) throw new Error(JSON.stringify(r.rejected));
    return r.state;
  }
  // "After the Act 1 and Act 2 bosses you also choose 1 of 3 boss relics and choose your card from 3 rares, and then you heal between the acts (rule 186)."
  // D3, fixed: rule 101 is read by act number, not "not the last act". The heal is full since 2026-12-06 (BRIEF 5.14), and
  // since rule 186 it comes between the acts, after the rewards.
  it("DEFECT (fixed): closing the Act 1 boss offers 1 of 3 boss relics, rule 96's 5 healed as it closes", () => {
    const s = closeBoss();
    expect(s.run.hp).toBe(35);
    expect(legalActions(G, s).some((l) => l.action.t === "takeRelic")).toBe(true);
  });
  it("after the Act 1 boss's relic and rare card, rule 186 in one step: Act 1's closing, the heal between acts, Act 2's card and opening, then day 1's board", () => {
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
    if (!r.ok) throw new Error("skipCard");
    expect(r.state.run.act).toBe(2);
    expect(r.state.run.day).toBe(1);
    expect(r.state.screen.screen).toBe("board");
    expect(r.state.run.hp).toBe(r.state.run.maxHp);
    const events = flatEvents(r.events);
    // Passing the card pays nothing; the heal is the one between the acts.
    const order = events.filter((e) => ["leadGone", "actEnded", "hp", "actStarted", "day", "encounterStarted"].includes(e.e)).map((e) => e.e);
    expect(order.filter((e) => e !== "leadGone")).toEqual(["actEnded", "hp", "actStarted", "day"]);
    expect(order.indexOf("actEnded")).toBe(order.filter((e) => e === "leadGone").length);
    const ended = events.find((e) => e.e === "actEnded");
    expect(ended).toEqual({
      e: "actEnded",
      act: 1,
      // The words table's seams (2026-12-09): Augie's one line on panel 3; the other panels are pictures.
      panels: [
        { panel: "panel.a1.book", lines: [] },
        { panel: "panel.a1.pages", lines: [] },
        { panel: "panel.a1.lighter", lines: [{ name: "Augie", says: "I signed the Ragman's papers for two years and never read one.", narrated: true }] },
        { panel: "panel.a1.hill", lines: [] },
      ],
    });
    const started = events.find((e) => e.e === "actStarted");
    expect(started).toEqual({
      e: "actStarted",
      act: 2,
      name: "Black Water",
      panels: [
        // Ida's line as Augie holds out the paper (W2), Dot's, and the pithead a picture.
        { panel: "panel.a2.home", lines: [{ name: "Ida Pruitt", says: "Keep it, Mr. Sloane. I won't have it in the house." }] },
        { panel: "panel.a2.office", lines: [{ name: "Dot Pruitt", says: "Half the miners at Number Nine signed one of these, mister. They're still paying on them." }] },
        { panel: "panel.a2.pithead", lines: [] },
      ],
    });
  });
});

describe("rule 101's boss choices, each rolled as it comes up", () => {
  /** The Ledger Cage closed on day 12 through finishEndedEncounters, as the engine closes a won fight. */
  function closeCage(game: Game, runSeed: number): GameState {
    const run = initialRun(game, { seed: seed(runSeed), difficulty: "regular", forced: {} });
    run.day = 12;
    const state: GameState = { schema: SCHEMA, contentHash: contentHash(game.content), run, screen: { screen: "board" } };
    const sim = { game, state, log: createLog(false) };
    startEncounter(sim, { caseId: THE_LEDGER_CAGE, soured: false, street: null });
    if (state.screen.screen !== "encounter") throw new Error("no encounter");
    state.screen.enc.outcome = "victory";
    finishEndedEncounters(sim);
    return state;
  }
  const take = (game: Game, s: GameState, a: Action): GameState => {
    const r = step(game, s, a);
    if (!r.ok) throw new Error(JSON.stringify(r.rejected));
    return r.state;
  };

  // Retainer: "Card rewards offer 2 cards, not 3." V32: "every card reward, the boss's rares included".
  it("Retainer taken at the boss's relic choice shrinks the rare card choice that follows to 2", () => {
    let offered = 0;
    for (let n = 1; n <= 40; n++) {
      const s = closeCage(G, n);
      const retainer = legalActions(G, s).find((l) => l.action.t === "takeRelic" && l.action.relic === "retainer");
      if (retainer === undefined) continue;
      offered += 1;
      const after = take(G, s, retainer.action);
      expect(legalActions(G, after).filter((l) => l.action.t === "takeCard"), `seed ${n}`).toHaveLength(2);
    }
    expect(offered).toBeGreaterThan(0);
  });

  it("a boss that also grants a boss relic never offers the relic taken at the first choice, so none is owned twice", () => {
    const cage = G.content.cases[THE_LEDGER_CAGE]!;
    const granting: Game = { ...G, content: { ...G.content, cases: { ...G.content.cases, [THE_LEDGER_CAGE]: { ...cage, onClose: [{ op: "reward", grant: { grant: "relic", tier: "boss" } }] } } } };
    for (let n = 1; n <= 40; n++) {
      let s = closeCage(granting, n);
      const taken: string[] = [];
      while (s.screen.screen === "reward") {
        const legal = legalActions(granting, s).map((l) => l.action);
        const relics = legal.filter((a): a is Extract<Action, { t: "takeRelic" }> => a.t === "takeRelic");
        for (const a of relics) expect(taken, `seed ${n}`).not.toContain(a.relic);
        const pick = relics[0] ?? legal.find((a) => a.t === "skipCard")!;
        if (pick.t === "takeRelic") taken.push(pick.relic);
        s = take(granting, s, pick);
      }
      expect(taken, `seed ${n}`).toHaveLength(2);
      expect(new Set(s.run.relics).size, `seed ${n}`).toBe(s.run.relics.length);
    }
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
    const enc = (s.screen as { enc: { progress: { beats: { steps: { filled: boolean; placed: number }[] }[] }; enemies: unknown[] } }).enc;
    enc.enemies = [];
    enc.progress.beats.flatMap((b) => b.steps).forEach((st, i, all) => { if (i < all.length - 1) st.filled = true; else st.placed = 99; });
    const r = step(G, s, spendAction([1 as never]));
    if (!r.ok) throw new Error(JSON.stringify(r.rejected));
    const after = step(G, r.state, { t: "skipCard" });
    if (!after.ok) throw new Error("skipCard");
    expect(after.state.run.leads.map((l) => l.lead)).not.toContain(A1_8B);
    const events = JSON.stringify(after.events);
    expect(events).toContain(`"e":"leadGone","lead":"${A1_8B}","title":"A Wedding Band","why":"closedRoute"`);
  });
});
