// Rule 160, from the maintainer's ruling of 2026-12-03 on loops: "You can play
// at most 30 cards in one turn", shown on screen only from the 20th play. The
// deck that plays it is two free test cards that draw each other back from an
// empty draw pile, which no card of the game does. And rule 196: a card that says "Once a turn." is not
// drawn back in its turn.

import { describe, expect, it } from "vitest";
import type { EncounterView, GameState } from "@yard/core";
import { cardUid, legalActions, observe, spendAction } from "@yard/core";
import { POST, accepted, act, caseOf, enc, gameWith, play, setHand, skill, start, symbolsGoal } from "./verify/helpers.ts";

const g = gameWith({ cards: [skill("again", [], [{ op: "draw", n: 1 }])], cases: [caseOf("plays_post", { enemies: [POST], steps: [{ key: "big", goals: [symbolsGoal(40, "boot", "lens", "lips", "key", "book")] }] as never })] });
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
  const loop = () => start(g, { case: "plays_post", deck: ["again", "again"] });

  it("is the noir game's number, shown from the 20th play", () => {
    expect(g.content.economy.playsPerTurn).toEqual({ limit: 30, shownFrom: 20 });
  });

  it("stops two free cards that draw each other after 30 plays", () => {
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
    const next = act(g, state, spendAction([])).state;
    expect(screen(next).plays).toBeNull();
    expect(plays(next).length).toBeGreaterThan(0);
  });
});

describe("rule 196: a card played once a turn stays in the discard pile until the turn ends", () => {
  const caseFile = { card: "case_file", upgraded: true };
  const hand = (s: GameState) => enc(s).piles.hand.map((h) => Number(h.uid));
  const played = (s: GameState, ...cards: number[]) => cards.reduce((t, c) => play(g, t, c), s);

  it("is left there by a shuffle, which takes the other cards played, and is drawn again next turn", () => {
    // The other draws nothing, both piles empty; Case File shuffles it back in; its next draw finds only Case File.
    const s = played(start(g, { case: "plays_post", deck: [caseFile, "again", "duck"] }), 2, 1);
    expect(hand(s)).toEqual([3, 2]);
    const spun = played(s, 2);
    expect(hand(spun)).toEqual([3]);
    expect(enc(spun).piles.discard.map(Number).sort()).toEqual([1, 2]);
    const next = act(g, spun, spendAction([])).state;
    expect(hand(next).sort()).toEqual([1, 2, 3]);
    expect(plays(next).some((l) => l.action.t === "play" && Number(l.action.card) === 1)).toBe(true);
  });

  it("cannot be played again in its turn if something puts it back in the hand", () => {
    const s = setHand(played(start(g, { case: "plays_post", deck: [caseFile, "duck", "duck"] }), 1), [1, 2, 3]);
    expect(plays(s).map((l) => (l.action.t === "play" ? Number(l.action.card) : 0))).toEqual([2, 3]);
    expect(accepted(g, s, { t: "play", card: cardUid(1), target: null })).toBe(false);
  });

  it("leaves the plain Case File, which costs 1, as it was", () => {
    const s = played(start(g, { case: "plays_post", deck: ["case_file", "again", "duck"] }), 1, 2);
    expect(hand(s)).toEqual([3, 1]);
    expect(plays(s).some((l) => l.action.t === "play" && Number(l.action.card) === 1)).toBe(true);
  });
});
