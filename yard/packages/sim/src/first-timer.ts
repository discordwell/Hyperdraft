// The first-time player (ask beast T7-abandoned-run; BRIEF 5.32): plays a fight as a person does the first time, every
// card the hand can play, none held back, each as the hand lays them out and at the first thing it can be aimed at. The
// turn's end, a choice inside a play and every choice between fights are the greedy player's (G1). The searching
// players almost never drive a foe into a state plain play reaches at once (the third game's pen: its search
// over-frightened a thing in 0.14% of fights, where a person did it on his first turn), so a gate that reads only them
// meets such a state after the owner does.

import type { Game, LegalAction, Observation } from "@yard/core";
import type { Bot, Decision } from "./bots.ts";
import type { PublicModel } from "./model.ts";

/** Plays in one turn past which the first-time player ends the turn: a card that draws can cycle an empty pile for ever. */
export const FIRST_TIMER_PLAYS = 30;

export class FirstTimer implements Bot {
  readonly name = "first-timer";
  private readonly inner: Bot;
  private turn = -1;
  private played = 0;
  constructor(_game: Game, inner: Bot) {
    this.inner = inner;
  }

  reset(): void {
    this.inner.reset();
    this.turn = -1;
    this.played = 0;
  }

  decide(obs: Observation, model: PublicModel): Decision {
    const screen = obs.screen;
    if (screen.view !== "encounter" || screen.pending !== null) return this.inner.decide(obs, model);
    if (screen.turn !== this.turn) {
      this.turn = screen.turn;
      this.played = 0;
    }
    const play = this.played < FIRST_TIMER_PLAYS ? firstPlay(obs.legal) : null;
    if (play === null) return this.inner.decide(obs, model);
    this.played++;
    return { key: play.key, steps: 0, search: null };
  }
}

/** The first play the hand offers, in the hand's order, at the first thing it can be aimed at. */
export function firstPlay(legal: readonly LegalAction[]): LegalAction | null {
  return legal.find((l) => l.action.t === "play") ?? null;
}
