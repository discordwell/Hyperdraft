// Three ways to come by a deck, for the first question of any game: do its cards matter? The same fighter goes the same
// roads with the deck it started with, with any card of each offer, and with chosen ones. Where the three fare alike, the
// cards do not matter, however good each is to read.

import type { ActionKey, LegalAction, Observation } from "@yard/core";
import type { Bot, Decision, PublicModel } from "@yard/sim";
import { mix } from "@yard/sim";

/** `first`: no card is taken or bought. `any`: one of each offer by a roll, none passed. `rare`: the rarest, as a newcomer picks. */
export type Taste = "first" | "any" | "rare";

const RARE = ["common", "uncommon", "rare"];

export class Taster implements Bot {
  readonly name: string;
  private readonly road: Bot;
  private readonly taste: Taste;
  constructor(taste: Taste, road: Bot) {
    this.name = taste;
    this.taste = taste;
    this.road = road;
  }

  reset(): void {
    this.road.reset();
  }

  decide(obs: Observation, model: PublicModel): Decision {
    const say = (l: LegalAction): Decision => ({ key: l.key as ActionKey, steps: 0, search: null });
    const { screen } = obs;
    if (screen.view === "reward" && screen.choice.choice === "card") {
      const takes = obs.legal.filter((l) => l.action.t === "takeCard");
      const skip = obs.legal.find((l) => l.action.t === "skipCard");
      if (this.taste === "first" && skip !== undefined) return say(skip);
      if (takes.length > 0 && this.taste === "any") return say(takes[mix(model.key, 11) % takes.length]!);
      if (takes.length > 0 && this.taste === "rare") {
        const rarity = new Map(screen.choice.options.map((o) => [o.card as string, RARE.indexOf(o.rarity)]));
        const of = (l: LegalAction): number => (l.action.t === "takeCard" ? (rarity.get(l.action.card) ?? 0) : 0);
        return say(takes.reduce((a, b) => (of(b) > of(a) ? b : a)));
      }
    }
    const d = this.road.decide(obs, model);
    // In a shop the road's word stands but for cards, which this one has its own way to come by.
    if (screen.view !== "fence" || !d.key.startsWith("buyCard") || this.taste !== "first") return d;
    const rest = obs.legal.filter((l) => l.action.t !== "buyCard");
    return this.road.decide({ ...obs, legal: rest }, model);
  }
}
