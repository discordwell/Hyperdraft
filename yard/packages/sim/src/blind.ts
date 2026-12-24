// The blind player: a first run, by someone who reads nothing. It plays the hand as it lies: the cards from left to
// right, each at the first foe it may be aimed at, while they can be paid for, and then it ends the turn. Every other
// choice it is asked gets the first answer on the list. Between fights the kit lays a person's habits on it (kit-play.ts).
//
// A game may take something at the turn's end: cards laid in a row, cards given up, a foe to land on. There it gives as
// many cards as go in, from left to right, each in the first place that takes it.
//
// A kit file (kit.ts).

import * as core from "@yard/core";
import type { ActionKey, EncSim, EndTurnPayloads, Game, Observation } from "@yard/core";
import type { Bot, Decision } from "../src/bots.ts";
import type { PublicModel } from "../src/model.ts";
import { simIn } from "../src/model.ts";

export class BlindBot implements Bot {
  readonly name = "blind";
  private readonly game: Game;
  constructor(game: Game) {
    this.game = game;
  }

  reset(): void {}

  decide(obs: Observation, model: PublicModel): Decision {
    const first = obs.legal[0];
    if (first === undefined) throw new Error("no action is legal");
    const key = first.action.t === "endTurn" ? this.turnEnd(obs, model) : first.key;
    return { key, steps: 0, search: null };
  }

  /** The end of the turn that commits the most cards: grown from the menu's first such one, a card at a time. */
  private turnEnd(obs: Observation, model: PublicModel): ActionKey {
    const ends = obs.legal.flatMap((l) => (l.action.t === "endTurn" ? [l.action.payload] : []));
    const module = core.payloadsOf(this.game);
    // The hand and the board are public, so what may be laid is the same on any sample.
    const payload = fullest(module, simIn(this.game, model.sample(0)), ends);
    return core.actionKey({ t: "endTurn", payload });
  }
}

/** Of the module's ends of the turn, the first of those that commit the most cards; where they can be grown, grown as far as they go. */
export function fullest(module: Pick<EndTurnPayloads, "cards" | "search">, es: EncSim, menu: readonly string[]): string {
  const holds = (payload: string): number => module.cards(payload).length;
  let best = menu[0]!;
  for (const p of menu) if (holds(p) > holds(best)) best = p;
  for (;;) {
    const more = module.search.grow?.(es, best).find((p) => holds(p) > holds(best));
    if (more === undefined) return best;
    best = more;
  }
}
