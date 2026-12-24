// A player that takes every offer a module lets it leave, or leaves every one (ledger LN323, LN324; harness unit HY-b).
// The owner, 2026-12-13: "If your simulated players always take the Gods offer, this is not necessarily good", and "I do
// think that taking everything as being the worst way to play is like a player should use judgment." The measures read a
// measuring player that weighs each offer (run-policy.ts, lookahead.ts) beside the same player taking every one and
// leaving every one, on the same seeds: a judging player that plays as one of them weighs nothing, and taking everything
// must be no better than judging.

import type { Game, Observation } from "@yard/core";
import type { Bot, Decision } from "./bots.ts";
import type { PublicModel } from "./model.ts";
import type { RunPolicy } from "./policy.ts";
import type { RunVariant } from "./run-policy.ts";
import { hubLeave, runChoice } from "./run-policy.ts";

/** How a player answers an offer it may leave (core HubActs.leave, HubOffer.leave): take each listed, or leave every one. Absent: it judges. */
export type OfferRule = "take" | "leave";

/** Whether a legal action is a module's offer the player may leave. */
const leavable = (game: Game, obs: Observation, l: Observation["legal"][number]): boolean => hubLeave(game, obs, l) !== null;

/** `inner` with every leavable offer taken, the first listed first, or left; everything else as `inner` plays it. */
export class OfferRuleBot implements Bot {
  readonly name: string;
  private readonly game: Game;
  private readonly inner: Bot;
  private readonly rule: OfferRule;
  private readonly policy: { readonly run: RunPolicy; readonly variant: RunVariant };
  constructor(game: Game, inner: Bot, rule: OfferRule, policy: { readonly run: RunPolicy; readonly variant: RunVariant }) {
    this.game = game;
    this.inner = inner;
    this.rule = rule;
    this.policy = policy;
    this.name = `${inner.name}, ${rule === "take" ? "taking every offer" : "leaving every offer"}`;
  }
  reset(): void {
    this.inner.reset();
  }
  decide(obs: Observation, model: PublicModel): Decision {
    const offers = obs.legal.filter((l) => leavable(this.game, obs, l));
    if (offers.length === 0) return this.inner.decide(obs, model);
    if (this.rule === "take") return { key: offers[0]!.key, steps: 0, search: null };
    const d = this.inner.decide(obs, model);
    if (!offers.some((l) => l.key === d.key)) return d;
    const away = runChoice(this.game, obs, this.policy.run, this.policy.variant).find((s) => !leavable(this.game, obs, s.legal));
    return away === undefined ? d : { key: away.legal.key, steps: d.steps, search: null };
  }
}
