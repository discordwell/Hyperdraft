// Rule 160, from the maintainer's ruling of 2026-12-03 on loops: "You can play
// at most 30 cards in one turn", shown on screen only from the 20th play. The
// loop the fire census found (Pick the Lock and Night Owl drawing each other
// back from an empty draw pile) is the deck that plays it.

import { describe, expect, it } from "vitest";
import type { EncounterView, GameState } from "@yard/core";
import { legalActions, observe } from "@yard/core";
import { POST, act, caseOf, enc, gameWith, start, symbolsGoal } from "./verify/helpers.ts";

const g = gameWith({ cases: [caseOf("plays_post", { enemies: [POST], steps: [{ key: "big", goals: [symbolsGoal(40, "boot", "lens", "lips", "key", "book")] }] as never })] });
const screen = (s: GameState) => observe(g, s).screen as EncounterView;
const plays = (s: GameState) => legalActions(g, s).filter((l) => l.action.t === "play");

/** Plays the first playable card until none can be played (at most 100); returns the state and the screen's count after each play. */
function playOut(s: GameState): { state: GameState; shown: (string | null)[] } {
  const shown: (string | null)[] = [];
  for (let first = plays(s)[0]; first !== undefined && shown.length < 100; first = plays(s)[0]) {
    s = act(g, s, first.action).state;
    shown.push(screen(s).plays?.text ?? null);
  }
  return { state: s, shown };
}

describe("rule 160: you can play at most 30 cards in one turn", () => {
  const loop = () => start(g, { case: "plays_post", deck: ["pick_the_lock", "night_owl"] });

  it("is the noir game's number, shown from the 20th play", () => {
    expect(g.content.economy.playsPerTurn).toEqual({ limit: 30, shownFrom: 20 });
  });

  it("stops Pick the Lock and Night Owl after 30 plays, though both are free", () => {
    const { state, shown } = playOut(loop());
    expect(enc(state).turnState.played).toBe(30);
    expect(enc(state).piles.hand.length).toBeGreaterThan(0);
    expect(enc(state).player.energy).toBeGreaterThan(0);
    expect(shown).toHaveLength(30);
  });

  it("shows the count only from the 20th play", () => {
    const { shown } = playOut(loop());
    expect(shown.slice(0, 19).every((t) => t === null)).toBe(true);
    expect(shown[19]).toBe("Plays this turn: 20 of 30");
    expect(shown[29]).toBe("Plays this turn: 30 of 30");
    expect(screen(playOut(loop()).state).plays).toEqual({ played: 30, limit: 30, text: "Plays this turn: 30 of 30" });
  });

  it("counts again from 0 next turn", () => {
    const { state } = playOut(loop());
    const next = act(g, state, { t: "endTurn", spend: [], optionalFirst: false }).state;
    expect(screen(next).plays).toBeNull();
    expect(plays(next).length).toBeGreaterThan(0);
  });
});
