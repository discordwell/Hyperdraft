// The screen tells the truth over random encounters (checks.ts says what is held to what).

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import type { Kind } from "./checks.ts";
import { KINDS, ask, states, told } from "./checks.ts";
import { wideStates } from "./wide.ts";

const ENCOUNTERS = Number(process.env["YARD_TRUTH_ENCOUNTERS"] ?? 150);
/**
 * The project's own limit (vitest.config.ts, `game`: 60 seconds) at the least, and more for a raised count. It was 5
 * seconds at the least, which the 150 encounters fill on a slower machine: 5.2 to 6.0 seconds alone on an eight-thread
 * rented one (2026-12-19), so the test failed two runs in three there with nothing wrong, and held a stage's end.
 */
const TIMEOUT = Math.max(600_000, ENCOUNTERS * 400);

/**
 * Fights of the hunt's (hunt.ts, `wide`: every teller, act and kind of lead, any cards and relics, Regular and Hard), each
 * one where a promise was once broken: too much said of a Fill, a blow shown that a scry had stopped, a fire's blow called a
 * card's. A hunt that finds another adds its seed here.
 */
const FOUND = [90000560, 90000892, 90001441, 91000038, 91000104];

const where = (state: GameState, seed: number): string =>
  state.screen.screen === "encounter" ? `seed ${seed}, ${state.screen.enc.caseId} turn ${state.screen.enc.turn}` : `seed ${seed}`;

describe("the screen tells the truth over random encounters", () => {
  const narrow = (what: Kind, from: number): { checked: number; bad: string[] } => {
    const bad: string[] = [];
    let checked = 0;
    for (const { state, seed, r } of states(told, from, ENCOUNTERS)) {
      const res = ask(what, told, state, r);
      checked += res.checked;
      bad.push(...res.bad.map((b) => `${where(state, seed)}: ${b}`));
    }
    return { checked, bad };
  };

  it("every number in a playable hand card's text is what playing it does", () => {
    const { checked, bad } = narrow("plays", 70_000_000);
    expect(checked).toBeGreaterThan(3000);
    expect(bad.slice(0, 20)).toEqual([]);
  }, TIMEOUT);

  it("the shown intents and Incoming are what the enemy turn does when you end your turn now with no spend", () => {
    const { checked, bad } = narrow("turns", 80_000_000);
    expect(checked).toBeGreaterThan(1500);
    expect(bad.slice(0, 20)).toEqual([]);
  }, TIMEOUT);

  it.each(KINDS)("the fights where a promise was once broken keep theirs: %s", (what) => {
    const bad: string[] = [];
    let checked = 0;
    for (const { on, state, seed, r } of wideStates(FOUND, undefined, what === "scries")) {
      const res = ask(what, on, state, r);
      checked += res.checked;
      bad.push(...res.bad.map((b) => `${where(state, seed)}: ${b}`));
    }
    expect(checked).toBeGreaterThan(0);
    expect(bad.slice(0, 20)).toEqual([]);
  }, TIMEOUT);
});
