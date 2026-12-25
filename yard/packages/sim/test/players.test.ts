// What the fight log books of its player's choices (players.ts), against the steps of the run it was written from.

import { describe, expect, it } from "vitest";
import type { GameEvent, LogEntry } from "@yard/core";
import { noir } from "./fixtures/first-game.ts";
import { BOT_DEFAULTS, FightLog, SearchBot, newStats, playMeasuredRun, seedsOf } from "../src/index.ts";

const flat = (entries: readonly LogEntry[]): GameEvent[] => entries.flatMap((e) => ("block" in e ? flat(e.children) : [e]));

describe("what the fight log books of a player's choices", () => {
  // Stays: what a run took is told as it was, 4 December 2026.
  it("books each card reward with the offer the screen showed and the pick taken, and each fight's plays and spends", () => {
    const log = new FightLog(noir);
    const seen: { options: string[]; pick: number | null }[] = [];
    let plays = 0;
    let spent = 0;
    log.begin();
    // A run that lives the act: the greedy bot dies at Big Sal on the first of these seeds since encounter v2 (it
    // never talks terms), with 3 rewards; the second wins with 8.
    const row = playMeasuredRun(noir, seedsOf("dev", 2, 7)[1]!, new SearchBot(noir, BOT_DEFAULTS, true), newStats(), {
      difficulty: "regular",
      cap: 20_000,
      tier0: "off",
      onStep: (s) => {
        log.onStep(s);
        const sc = s.before.screen;
        if (sc.screen === "reward" && sc.queue[0]?.choice === "card" && (s.action.t === "takeCard" || s.action.t === "skipCard")) {
          const options = sc.queue[0].options.map((o) => o.card as string);
          seen.push({ options, pick: s.action.t === "skipCard" ? null : options.indexOf(s.action.card) });
        }
        if (s.action.t === "play") plays++;
        // What a turn's end spent: the cards named, and each played that turn that counts as Both.
        if (s.action.t === "endTurn") spent += flat(s.events).reduce((n, e) => n + (e.e === "spent" ? e.cards.length : 0), 0);
      },
    });
    const r = log.finish(row);
    expect(seen.length).toBeGreaterThan(3);
    expect(r.picks.map((p) => ({ options: p.options.map(([c]) => c), pick: p.pick }))).toEqual(seen);
    expect(r.fights.reduce((a, f) => a + f.play.plays, 0)).toBe(plays);
    expect(r.fights.reduce((a, f) => a + f.play.spent, 0)).toBeLessThanOrEqual(spent);
    expect(r.fights.reduce((a, f) => a + f.play.spent, 0)).toBeGreaterThan(0);
  });
});
