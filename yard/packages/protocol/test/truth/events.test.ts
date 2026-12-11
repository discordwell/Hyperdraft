// What a client may show of a step: playerEvents and playerView hold no hidden
// information, and they still add up (review R5, R38).

import { describe, expect, it } from "vitest";
import type { EventBlock, GameEvent, GameState, Observation } from "@yard/core";
import { SCHEMA, caseId, contentHash, createLog, foldEvents, initialRun, legalActions, observe, playerEvents, playerView, relicId, seed, startEncounter, step } from "@yard/core";
import { narrate } from "../../src/index.ts";
import { enc, flat, noir, rand, randomAction, randomSetup, encounterOf, starter } from "./helpers.ts";

/** The intent each actor shows on a screen, by actor (null for the Scene). */
function shownOn(obs: Observation): Map<number | null, string> {
  const out = new Map<number | null, string>();
  if (obs.screen.view !== "encounter") return out;
  for (const e of obs.screen.enemies) if (e.intent !== null) out.set(e.uid, e.intent.action);
  if (obs.screen.scene.intent !== null) out.set(null, obs.screen.scene.intent.action);
  return out;
}

/** Plays a random encounter and hands each step to `check`. */
function eachStep(runs: number, extraRelics: string[], check: (before: GameState, after: GameState, events: readonly EventBlock[]) => void): number {
  let steps = 0;
  for (let i = 0; i < runs; i++) {
    const r = rand(9_000 + i);
    const setup = randomSetup(noir, r);
    let s = encounterOf(noir, { ...setup, relics: [...setup.relics, ...extraRelics.map(relicId)] }, 9_000 + i);
    for (let n = 0; n < 120 && s.screen.screen === "encounter"; n++) {
      const res = step(noir, s, randomAction(r, legalActions(noir, s)).action);
      if (!res.ok) throw new Error("rejected");
      check(s, res.state, res.events);
      s = res.state;
      steps++;
    }
  }
  return steps;
}

describe("playerEvents and playerView", () => {
  it("a shuffle names its cards in uid order, while the engine's own event keeps the order it dealt", () => {
    const run = initialRun(noir, { seed: seed(5), difficulty: "regular", forced: {}, deck: noir.content.starterDeck.map((card) => ({ card, upgraded: false })), hp: 70 });
    const state: GameState = { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } };
    const before = observe(noir, state);
    const log = createLog(true);
    startEncounter({ game: noir, state, log }, { caseId: caseId("big_sals_back_office"), soured: false, street: null });
    const events = log.take();
    const raw = flat(events).find((e) => e.e === "shuffled")!;
    const shown = flat(playerEvents(events, before, observe(noir, state))).find((e) => e.e === "shuffled")!;
    expect(raw.e === "shuffled" && raw.order).not.toEqual([...(raw.e === "shuffled" ? raw.order : [])].sort((a, b) => a - b));
    expect(shown.e === "shuffled" && shown.order).toEqual([...(raw.e === "shuffled" ? raw.order : [])].sort((a, b) => a - b));
    expect(playerView(state).encounter!.unseen).toEqual([...enc(state).piles.unseen].sort((a, b) => a - b));
  });

  it("over random encounters, folding playerEvents into playerView gives the next playerView, and every intent event is what the next screen shows", () => {
    // 100 encounters (was 90, and 80 before): Act 2's cases end sooner under the random policy, so 80 fell under the 800
    // steps; Act 3's new cases (Her Mark 4c) moved the random setups again, and 90 gave 792.
    const steps = eachStep(100, [], (before, after, events) => {
      const shown = playerEvents(events, observe(noir, before), observe(noir, after));
      expect(JSON.stringify(foldEvents(playerView(before), shown))).toBe(JSON.stringify(playerView(after)));
      const screen = shownOn(observe(noir, after));
      for (const e of flat(shown)) if (e.e === "intent") expect(screen.get(e.actor)).toBe(e.action);
    });
    expect(steps).toBeGreaterThan(800);
  });

  it("with Smoked Glasses no enemy intent event reaches the player, and the narration never says an intent changed", () => {
    eachStep(25, ["smoked_glasses"], (before, after, events) => {
      const ob = observe(noir, before);
      const oa = observe(noir, after);
      const enemyIntents = flat(playerEvents(events, ob, oa)).filter((e): e is Extract<GameEvent, { e: "intent" }> => e.e === "intent" && e.actor !== null);
      expect(enemyIntents).toEqual([]);
      for (const line of narrate(events, ob, oa)) expect(line).not.toMatch(/changes its intent|will Hesitate/);
    });
  });

  // Regression (tune-midcheck, 2026-12-06): an enemy that came in during a play was narrated as "changes its intent"
  // ("Ragpicker 3 changes its intent: now Hook 6."), though it had no intent to change.
  it("an enemy that comes in during a play is never said to change its intent", () => {
    let arrivals = 0;
    eachStep(80, [], (before, after, events) => {
      const lines = narrate(events, observe(noir, before), observe(noir, after));
      for (const [i, line] of lines.entries()) {
        const m = /^(?:.*: )?(.+) arrives \(HP \d+\)\.$/.exec(line);
        if (m === null) continue;
        arrivals++;
        for (const later of lines.slice(i + 1)) expect(later.startsWith(`${m[1]} changes its intent`)).toBe(false);
      }
    });
    expect(arrivals).toBeGreaterThan(0);
  });

  it("with Forged Warrant the turn-1 pick under the Hesitate never reaches the player: only Hesitate does", () => {
    const run = initialRun(noir, { seed: seed(7), difficulty: "regular", forced: {}, deck: starter(noir, caseId("big_sals_back_office")).deck, hp: 70, relics: [relicId("forged_warrant")] });
    const state: GameState = { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } };
    const before = observe(noir, state);
    const log = createLog(true);
    startEncounter({ game: noir, state, log }, { caseId: caseId("big_sals_back_office"), soured: false, street: null });
    const events = log.take();
    const enemyIntents = flat(playerEvents(events, before, observe(noir, state))).filter((e) => e.e === "intent" && e.actor !== null);
    expect(enemyIntents.length).toBeGreaterThan(0);
    for (const e of enemyIntents) expect(e).toMatchObject({ action: "hesitate", hesitate: true });
    expect(flat(events).some((e) => e.e === "intent" && e.actor !== null && e.action !== "hesitate")).toBe(true);
  });
});
