// The e2e runs' player: sim's greedy bot (G1, which sees only the observation
// and public samples), with the run screens steered so one run visits every
// off-duty choice. When the bot goes off duty it takes the plan's next one
// instead; at the Fence it removes a card when it can pay, then buys the
// cheapest relic and card it can still afford, then leaves. Pure: the Node census and the
// browser mirror make the same choices.

import type { Action, Game, GameState, Observation } from "@yard/core";
import { legalAction, observe, parseSpendPayload, spendPayload, step } from "@yard/core";
import { firstKey } from "../src/shared/session/first.ts";
import { SearchBot, defaultsFor, publicModel } from "@yard/sim";

export type OffDuty = "rest" | "study" | "fence";

export type Plan = {
  /** Off-duty choices in order; once used up, the bot's own. */
  readonly offDuty: readonly OffDuty[];
};

export const GREEDY: Plan = { offDuty: [] };

export class Player {
  private readonly bot: SearchBot;
  private readonly game: Game;
  private readonly plan: Plan;
  private offDutyUsed = 0;
  private fenceRemoved = false;

  constructor(game: Game, plan: Plan) {
    this.game = game;
    this.plan = plan;
    this.bot = new SearchBot(game, defaultsFor(game), true);
  }

  /** The next action for the state, and its key. Call once per step taken. */
  next(state: GameState, obs: Observation): { readonly key: string; readonly action: Action } {
    const s = obs.screen;
    const legal = (pick: (a: Action) => boolean) => obs.legal.find((l) => pick(l.action)) ?? null;
    if (s.view === "fence") {
      const deed = this.atTheFence(obs);
      if (deed?.action.t === "removeCard") this.fenceRemoved = true;
      return deed ?? legal((a) => a.t === "leaveFence")!;
    }
    const d = this.bot.decide(obs, publicModel(this.game, state));
    const chosen = this.asPut(state, obs, legalAction(this.game, state, d.key));
    if (chosen === null) throw new Error(`bot chose ${d.key}, not legal`);
    let pick = chosen;
    if (chosen.action.t === "offDuty" && this.offDutyUsed < this.plan.offDuty.length) {
      const want = this.plan.offDuty[this.offDutyUsed]!;
      this.offDutyUsed++;
      pick = legal((a) => a.t === "offDuty" && a.what === want) ?? chosen;
    }
    // The client takes a day off at Study or the Fence by the first thing done there (the owner, 2026-12-06), so one
    // where this player would do nothing is Rest instead.
    if (pick.action.t === "offDuty" && pick.action.what !== "rest" && !this.actsThere(state, pick.action)) {
      return legal((a) => a.t === "offDuty" && a.what === "rest") ?? pick;
    }
    return pick;
  }

  /** A spend for the side step first is two things at the client: a press puts that step first, and then the turn ends. */
  private asPut(state: GameState, obs: Observation, chosen: { readonly key: string; readonly action: Action } | null): { readonly key: string; readonly action: Action } | null {
    const spend = chosen?.action.t === "endTurn" ? parseSpendPayload(chosen.action.payload) : null;
    if (spend?.optionalFirst !== true || obs.screen.view !== "encounter") return chosen;
    const side = obs.screen.optional!.key;
    return legalAction(this.game, state, obs.screen.first === side ? `endTurn:${spendPayload(spend.spend, false, spend.sent)}` : firstKey(side));
  }

  /** What it does next at the Fence: one card out in a run, then the cheapest relic, then the cheapest card; null to leave. */
  private atTheFence(obs: Observation): { readonly key: string; readonly action: Action } | null {
    const s = obs.screen;
    if (s.view !== "fence") return null;
    const legal = (pick: (a: Action) => boolean) => obs.legal.find((l) => pick(l.action)) ?? null;
    const cheapest = <T extends { readonly sold: boolean; readonly price: number }>(xs: readonly T[]): T | undefined =>
      xs.filter((x) => !x.sold && x.price <= obs.run.gold).sort((a, b) => a.price - b.price)[0];
    const remove = this.fenceRemoved || s.removalUsed ? null : legal((a) => a.t === "removeCard");
    if (remove !== null) return remove;
    const relic = cheapest(s.relics);
    const buyRelic = relic === undefined ? null : legal((a) => a.t === "buyRelic" && a.relic === relic.relic);
    if (buyRelic !== null) return buyRelic;
    const card = cheapest(s.cards);
    return card === undefined ? null : legal((a) => a.t === "buyCard" && a.card === card.card.card);
  }

  /** Whether the first thing it would do on that day off is a deed, and not to leave again. */
  private actsThere(state: GameState, off: Action): boolean {
    const r = step(this.game, state, off, { events: false });
    if (!r.ok) return false;
    const there = observe(this.game, r.state);
    if (there.screen.view === "fence") return this.atTheFence(there) !== null;
    return legalAction(this.game, r.state, this.bot.decide(there, publicModel(this.game, r.state)).key)?.action.t !== "finishStudy";
  }
}
