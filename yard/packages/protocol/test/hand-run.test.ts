// What the text game says of a run between and in its fights: the text defects the verifier's hand-played run found (T1 to
// T4) and the screen's additions for its surprises. Each is met in a state built for it by the engine's own start of a
// fight or a day, so it holds whatever the seeds deal (it was one recorded run, which every change to a fight or a card
// made unplayable). The way from a boss's reward into the next act is seams.test.ts's and the client's seam.test.ts.

import { describe, expect, it } from "vitest";
import type { Action, GameState, LeadId } from "@yard/core";
import { cardId, caseId, contentHash, createLog, initialRun, legalActions, observe, SCHEMA, seed, spendAction, startEncounter, step } from "@yard/core";
import { finishEndedEncounters, caseSteps } from "@yard/core";
import { narrate, renderObservation } from "../src/index.ts";
import { noir, start } from "./truth/helpers.ts";

const content = noir.content;

/** A day at the lead board of Act 1 with these leads open, each until `last`. */
function board(day: number, leads: readonly LeadId[], last = day + 1): GameState {
  const run = initialRun(noir, { seed: seed(7), difficulty: "regular", forced: {}, hp: content.economy.maxHp, gold: 50, relics: [], flags: [] });
  run.act = 1;
  run.day = day;
  run.leads = leads.map((lead) => ({ lead, lastDay: last, soured: false }));
  run.offered = [...leads];
  run.actLog = { ...run.actLog, followed: 3, lastOffDuty: 0 };
  return { schema: SCHEMA, contentHash: contentHash(content), run, screen: { screen: "board" } };
}

/** One action, with what the log says of it and the screen after it. */
function does(state: GameState, action: Action): { readonly state: GameState; readonly says: readonly string[]; readonly screen: string } {
  const r = step(noir, state, action);
  if (!r.ok) throw new Error(`${action.t}: ${r.rejected.reason}`);
  const after = observe(noir, r.state);
  return { state: r.state, says: narrate(r.events, observe(noir, state), after), screen: renderObservation(after) };
}
const legal = (s: GameState, t: Action["t"]): Action[] => legalActions(noir, s).map((l) => l.action).filter((a) => a.t === t);

/** This case won, its rewards not yet taken. */
function won(id: string, day: number): GameState {
  const state = board(day, []);
  const sim = { game: noir, state, log: createLog(false) };
  startEncounter(sim, { caseId: caseId(id), soured: false, street: null });
  if (state.screen.screen !== "encounter") throw new Error(`${id} did not start`);
  state.screen.enc.outcome = "victory";
  finishEndedEncounters(sim);
  return state;
}

const act1 = content.acts[0]!;
const pool = act1.pool.filter((l) => content.leads[l]!.target.kind === "case").slice(0, 2);

describe("what the text game says of a run", () => {
  // The maintainer's ruling 23 (2026-12-04): "An elite's relic is a choice of two ... not one at random."
  it.each([["an elite's, chosen of two (rule 100)", "twelve_dollars_and_a_watch", 6, 2], ["the boss's, of three", act1.boss.fallback, 12, 3]] as const)("T1: a relic is narrated by name as it is taken: %s", (_what, id, day, of) => {
    let s = won(id, day);
    for (let i = 0; i < 6 && legal(s, "takeRelic").length === 0; i++) s = does(s, legalActions(noir, s)[0]!.action).state;
    const offered = legal(s, "takeRelic");
    expect(offered).toHaveLength(of);
    expect(renderObservation(observe(noir, s))).toContain("Choose a relic");
    const took = offered[0]!;
    if (took.t !== "takeRelic") throw new Error("no relic");
    expect(does(s, took).says).toContain(`Relic: ${content.relics[took.relic]!.name}.`);
  });

  it("T2: a lead going cold is named", () => {
    const said = does(board(5, pool, 5), legal(board(5, pool, 5), "offDuty").find((a) => a.t === "offDuty" && a.what === "rest")!).says;
    expect(said.filter((l) => l.startsWith("A lead goes"))).toEqual([]);
    for (const l of pool) expect(said.some((x) => x.startsWith(`\u201c${content.leads[l]!.title}\u201d goes cold`)), content.leads[l]!.title).toBe(true);
  });

  it("T3: the encounter start shuffles your deck; only a later shuffle is the discard pile's", () => {
    let at = does(board(5, pool), { t: "follow", lead: pool[0]!, route: null });
    expect(at.says.filter((l) => l.startsWith("Your deck is shuffled"))).toHaveLength(1);
    expect(at.says.some((l) => l.startsWith("The discard pile is shuffled"))).toBe(false);
    const later: string[] = [];
    for (let i = 0; i < 4 && at.state.screen.screen === "encounter"; i++) later.push(...(at = does(at.state, spendAction([]))).says);
    expect(later.some((l) => l.startsWith("The discard pile is shuffled"))).toBe(true);
    expect(later.some((l) => l.startsWith("Your deck is shuffled"))).toBe(false);
  });

  it("T4: intents print their numbers once, and a 0-hit attack shows no intent", () => {
    const all = Object.values(content.cases).filter((c) => c.act === 1).map((c) => renderObservation(observe(noir, start(noir, { case: c.id, deck: Array<string>(10).fill("duck") })))).join("\n");
    expect(all).toMatch(/intends [^\n]* \d+x\d+[\n ]/);
    expect(all).not.toMatch(/\(\d+ x \d+\)/);
    expect(all).not.toMatch(/intends [^\n]*\dx0\b/);
  });

  it("no lead is open past day 11, the day before the boss", () => {
    const fresh = does(board(9, pool, 9), legal(board(9, pool, 9), "offDuty").find((a) => a.t === "offDuty" && a.what === "rest")!);
    expect(fresh.screen).toMatch(/[Oo]pen until day 1[01]/);
    expect(fresh.screen).not.toContain("Open until day 12");
  });

  it("Study prints each upgrade's text", () => {
    const study = does(board(5, pool), legal(board(5, pool), "offDuty").find((a) => a.t === "offDuty" && a.what === "study")!).screen;
    expect(study).toMatch(/Study: \d+ upgrades? left/);
    expect(study).toMatch(/\+ #\d+ \(\d+\) \[[a-z, ]+\]: [A-Z][^\n]+\./);
  });

  it("after a Both card, the screen lists what it will spend at the end of the turn", () => {
    const both = Object.values(content.cards).find((c) => c.type === "attack" && c.base.keywords.includes("both") && c.symbols.length > 0)!;
    const s = start(noir, { case: "ninth_street_shakedown", deck: [both.id, ...Array<string>(9).fill("duck")] });
    const play = legalActions(noir, s).map((l) => l.action).find((a) => a.t === "play" && a.card === 1);
    const lines = does(s, play!).screen.split("\n").filter((l) => l.startsWith("Spent at the end of the turn (Both): "));
    expect(lines).toHaveLength(1);
    // The card, its number, its cost and its symbols, as the hand lists them.
    expect(lines[0]).toMatch(new RegExp(`^Spent at the end of the turn \\(Both\\): ${both.name} #1 \\(\\d+\\) \\[[a-z]+(, [a-z]+)*\\]\\.$`));
  });

  it("an open beat whose steps take no symbols says spent symbols are lost (rules 28, 33, 183)", () => {
    const only = Object.values(content.cases).find((c) => c.act === 1 && c.beats[0]!.steps.every((st) => st.goals.every((x) => x.goal === "defeat")));
    const dace = content.cases[caseId("soldier_dace")]!;
    const s = start(noir, { case: (only ?? dace).id, deck: Array<string>(10).fill("duck") });
    if (only === undefined && s.screen.screen === "encounter") for (const b of s.screen.enc.progress.beats.slice(0, -1)) for (const st of b.steps) st.filled = true;
    expect(caseSteps(only ?? dace).length).toBeGreaterThan(0);
    expect(renderObservation(observe(noir, s))).toContain("No open step takes symbols: symbols spent now are lost");
  });
});
