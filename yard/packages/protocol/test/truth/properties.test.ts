// The screen tells the truth over random encounters (checks.ts says what is held to what).

import { describe, expect, it } from "vitest";
import { observe } from "@yard/core";
import { FIGHT_TAKES, checkEnemyTurn, checkPlay, promisesOf, states, told } from "./checks.ts";

const ENCOUNTERS = Number(process.env["YARD_TRUTH_ENCOUNTERS"] ?? 150);
/**
 * The project's own limit (vitest.config.ts, `game`: 60 seconds) at the least, and more for a raised count. It was 5
 * seconds at the least, which the 150 encounters fill on a slower machine: 5.2 to 6.0 seconds alone on an eight-thread
 * rented one (2026-12-19), so the test failed two runs in three there with nothing wrong, and held a stage's end.
 */
const TIMEOUT = Math.max(600_000, ENCOUNTERS * 400);

describe("the screen tells the truth over random encounters", () => {
  it("every number in a playable hand card's text is what playing it does", () => {
    const bad: string[] = [];
    const unread = new Map<string, number>();
    let plays = 0;
    for (const { state, seed, r } of states(told, 70_000_000, ENCOUNTERS)) {
      const v = observe(told.game, state);
      if (v.screen.view !== "encounter") continue;
      const hand = v.screen.hand;
      for (const l of v.legal) {
        if (l.action.t !== "play") continue;
        const uid = l.action.card;
        const card = hand.find((h) => h.uid === uid)!;
        for (const u of promisesOf(told.game, card).unread) unread.set(u.replace(/\d+/g, "N"), (unread.get(u.replace(/\d+/g, "N")) ?? 0) + 1);
        const at: string = v.screen.case.id;
        const where = `seed ${seed}, ${at} turn ${v.screen.turn}`;
        bad.push(...checkPlay(told, v, card, l, state, r).filter((b) => FIGHT_TAKES[at]?.test(b) !== true).map((b) => `${where}: ${b}`));
        plays++;
      }
    }
    expect(plays).toBeGreaterThan(3000);
    expect([...unread.keys()]).toEqual([]);
    expect(bad.slice(0, 20)).toEqual([]);
  }, TIMEOUT);

  it("the shown intents and Incoming are what the enemy turn does when you end your turn now with no spend", () => {
    const bad: string[] = [];
    let checked = 0;
    for (const { state } of states(told, 80_000_000, ENCOUNTERS)) {
      const res = checkEnemyTurn(told, state);
      if (res.checked) checked++;
      bad.push(...res.bad);
    }
    expect(checked).toBeGreaterThan(1500);
    expect(bad.slice(0, 20)).toEqual([]);
  }, TIMEOUT);
});
