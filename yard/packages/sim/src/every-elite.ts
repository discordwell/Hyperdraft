// R4's every-elite policy (story v2 BUILD R4; Her Mark stage 4, wave c): a policy that follows each elite lead (its red
// pencil, rule 112) the first day it can, so a run closes every elite it is offered and its kit takes every elite's piece
// (rule 191). It plays as another bot in every other choice. R4's property plays it beside the expert, mid and the
// deferrer: every kit at the last boss holds the book and 2 or 3 other pieces.

import type { ActionKey, Observation } from "@yard/core";
import type { Bot, Decision } from "./bots.ts";
import type { PublicModel } from "./model.ts";

/** The every-elite policy's board choice: follow an elite lead the board offers (the first, in arrival order); null when none can be followed today. */
export function eliteChoice(obs: Observation): ActionKey | null {
  if (obs.screen.view !== "board") return null;
  const elites = new Set<string>(obs.screen.leads.filter((l) => l.redPencil).map((l) => l.lead));
  return obs.legal.find((l) => l.action.t === "follow" && elites.has(l.action.lead))?.key ?? null;
}

/** The every-elite policy as a bot: eliteChoice on the board, and every other choice, fights included, `inner`'s. */
export class EveryEliteBot implements Bot {
  readonly name: string;
  private readonly inner: Bot;
  constructor(inner: Bot) {
    this.inner = inner;
    this.name = `every-elite(${inner.name})`;
  }

  reset(): void {
    this.inner.reset();
  }

  decide(obs: Observation, model: PublicModel): Decision {
    const key = eliteChoice(obs);
    return key === null ? this.inner.decide(obs, model) : { key, steps: 0, search: null };
  }
}
