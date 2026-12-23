// A player held to a list, or one whose cards are drawn at random, still takes one of the run's opening offers.
//
// `--omit` keeps a card from a player for the whole run, and it outweighs leaving the offer. Held to one kind of deck, a
// player so walks past the run's first choice whenever its own kind is not laid out, and starts some cards short of
// every other run: 22 of Delve!'s 44 for one kind, and none of those 22 was won (2026-12-22). A person takes one.
//
// `--draft random:P` takes a card or none by a roll made from what the player can see, and as a run opens that is the same
// on every seed: one roll for all of them, by which none of 123 runs took an offer and every other player did.
//
// `--opens THING` takes that card or relic where the run's first choice lays it out, and is the player as it is everywhere
// else: what an opening is worth to a player that would choose another (Delve!'s Temper, passed at ten of fourteen first
// pages; Mothlight's lanterns, of which one was taken every time it was there; 2026-12-23).
//
// A kit file (kit.ts).

import type { Observation } from "@yard/core";
import type { Bot, Decision } from "../src/bots.ts";
import type { PublicModel } from "../src/model.ts";

/** The run's first choice of cards with its way past it taken off, or null where there is none or no way past it. */
export function openingTakes(obs: Observation): Observation | null {
  const { screen, legal } = obs;
  if (screen.view !== "reward" || screen.opening !== true || screen.choice.choice !== "card") return null;
  const takes = legal.filter((l) => l.action.t !== "skipCard");
  return takes.length === 0 || takes.length === legal.length ? null : { ...obs, legal: takes };
}

/** `held`, but for an opening it would walk past: there `free`, the same player that chooses for itself, takes the one it likes best. */
export class OpensLikeAPerson implements Bot {
  readonly name: string;
  private readonly held: Bot;
  private readonly free: Bot;

  constructor(held: Bot, free: Bot) {
    this.name = held.name;
    this.held = held;
    this.free = free;
  }

  reset(): void {
    this.held.reset();
    this.free.reset();
  }

  decide(obs: Observation, model: PublicModel): Decision {
    const own = this.held.decide(obs, model);
    const takes = openingTakes(obs);
    return takes === null || takes.legal.some((l) => l.key === own.key) ? own : this.free.decide(takes, model);
  }
}

/** `inner`, but for the run's first choice: there it takes `thing`, a card or a relic, if it is laid out. */
export class OpensWith implements Bot {
  readonly name: string;
  private readonly inner: Bot;
  private readonly thing: string;

  constructor(inner: Bot, thing: string) {
    this.name = inner.name;
    this.inner = inner;
    this.thing = thing;
  }

  reset(): void {
    this.inner.reset();
  }

  decide(obs: Observation, model: PublicModel): Decision {
    const own = this.inner.decide(obs, model);
    const { screen, legal } = obs;
    if (screen.view !== "reward" || screen.opening !== true) return own;
    const takes = legal.find(({ action }) => (action.t === "takeCard" && action.card === this.thing) || (action.t === "takeRelic" && action.relic === this.thing));
    return takes === undefined ? own : { ...own, key: takes.key };
  }
}
