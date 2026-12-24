// R2's deferrer (story v2 BUILD R2; Her Mark stage 4, wave b): a policy that leaves every lead the rules will force
// (the midpoint, rule 120; Hard's first elite, rule 132) on the board until the day it must be followed, so a run meets
// each deadline at its last day. It plays as another bot in every other choice. R2's property plays it beside the
// expert: with an act's late case (Act 2's day 11) the deadlines come a day earlier, and no day may hold two leads that
// must be followed.

import type { ActionKey, Game, LegalAction, Observation } from "@yard/core";
import type { Bot, Decision } from "./bots.ts";
import type { PublicModel } from "./model.ts";
import type { RunPolicy } from "./policy.ts";
import { runPolicyFor } from "./own-table.ts";
import { runChoice } from "./run-policy.ts";

/** The board's leads that never go cold (rules 120, 132): the ones the rules force on their last day. Public: the board says so. */
export function forcedLeads(obs: Observation): ReadonlySet<string> {
  if (obs.screen.view !== "board") return new Set();
  return new Set(obs.screen.leads.filter((l) => l.goesCold.cold === "never").map((l) => l.lead as string));
}

/** A board action that follows one of `leads`. */
const follows = (l: LegalAction, leads: ReadonlySet<string>): boolean => l.action.t === "follow" && leads.has(l.action.lead);

/**
 * The deferrer's board choice: on a board day with no lead it must follow, the run policy's best action that follows no
 * forced lead (another lead, a day off, the beat); null where it has none of its own (another screen, a day a lead must
 * be followed, which the board then allows alone, or a board of forced leads only).
 */
export function deferredChoice(game: Game, obs: Observation, policy: RunPolicy = runPolicyFor(game)): ActionKey | null {
  if (obs.screen.view !== "board" || obs.screen.mustFollow !== null) return null;
  const forced = forcedLeads(obs);
  return runChoice(game, obs, policy).find((s) => !follows(s.legal, forced))?.legal.key ?? null;
}

/** The deferrer as a bot: deferredChoice on the board, and every other choice, fights included, `inner`'s. */
export class DeferrerBot implements Bot {
  readonly name: string;
  private readonly inner: Bot;
  private readonly game: Game;
  private readonly policy: RunPolicy;
  constructor(game: Game, inner: Bot, policy: RunPolicy = runPolicyFor(game)) {
    this.game = game;
    this.inner = inner;
    this.policy = policy;
    this.name = `deferrer(${inner.name})`;
  }

  reset(): void {
    this.inner.reset();
  }

  decide(obs: Observation, model: PublicModel): Decision {
    const key = deferredChoice(this.game, obs, this.policy);
    return key === null ? this.inner.decide(obs, model) : { key, steps: 0, search: null };
  }
}
