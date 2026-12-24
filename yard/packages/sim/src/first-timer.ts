// The first-time player (ask beast T7-abandoned-run; BRIEF 5.32): plays a fight as a person does the first time, every
// card the hand can play, none held back, each as the hand lays them out and at the first thing it can be aimed at. The
// turn's end, a choice inside a play and every choice between fights are the greedy player's (G1). The searching
// players almost never drive a foe into a state plain play reaches at once (the third game's pen: its search
// over-frightened a thing in 0.14% of fights, where a person did it on his first turn), so a gate that reads only them
// meets such a state after the owner does.

//
// Where a turn is one end and no play (a module whose rows grow: the second game's course), there was no play to make and
// every fight was the greedy search's own (2026-12-22): there it ends the turn on the hand laid as it was dealt.

import type { EncSim, Game, LegalAction, Observation } from "@yard/core";
import { actionKey, payloadsOf } from "@yard/core";
import type { Bot, Decision } from "./bots.ts";
import type { PublicModel } from "./model.ts";
import { simIn } from "./model.ts";

/** Plays in one turn past which the first-time player ends the turn: a card that draws can cycle an empty pile for ever. */
export const FIRST_TIMER_PLAYS = 30;

export class FirstTimer implements Bot {
  readonly name = "first-timer";
  private readonly game: Game;
  private readonly inner: Bot;
  private turn = -1;
  private played = 0;
  constructor(game: Game, inner: Bot) {
    this.game = game;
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
    if (play === null) {
      const row = this.played === 0 ? dealtRow(this.game, simIn(this.game, model.sample(0))) : null;
      return row === null ? this.inner.decide(obs, model) : { key: actionKey({ t: "endTurn", payload: row }), steps: 0, search: null };
    }
    this.played++;
    return { key: play.key, steps: 0, search: null };
  }
}

/** The first play the hand offers, in the hand's order, at the first thing it can be aimed at. */
export function firstPlay(legal: readonly LegalAction[]): LegalAction | null {
  return legal.find((l) => l.action.t === "play") ?? null;
}

/**
 * The turn's end that lays the hand as it was dealt, each card in the first place it fits, until none fits: null where the
 * defining module's turn ends grow no row, or no card of the hand fits.
 */
export function dealtRow(game: Game, es: EncSim): string | null {
  const { search, cards } = payloadsOf(game);
  if (search.grow === undefined) return null;
  let row: string | undefined;
  for (let next = search.seeds(es, false).find((p) => cards(p).length === 1); next !== undefined; ) {
    row = next;
    const laid = cards(row).length;
    next = search.grow(es, row).find((p) => cards(p).length > laid);
  }
  return row ?? null;
}
