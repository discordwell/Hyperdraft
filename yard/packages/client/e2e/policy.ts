// The e2e runs' player: sim's greedy bot (G1, which sees only the observation
// and public samples), with the run screens steered so one run visits every
// off-duty choice. When the bot goes off duty it takes the plan's next one
// instead; at the Fence it removes a card when it can pay, then buys the
// cheapest relic and card it can still afford, then leaves. Pure: the Node census and the
// browser mirror make the same choices.

import type { Action, Game, GameState, Observation } from "@yard/core";
import { legalAction, lookOffDuty } from "@yard/core";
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
      const gold = obs.run.gold;
      if (!this.fenceRemoved && !s.removalUsed) {
        const remove = legal((a) => a.t === "removeCard");
        if (remove !== null) {
          this.fenceRemoved = true;
          return remove;
        }
      }
      const relic = s.relics.filter((r) => !r.sold && r.price <= gold).sort((a, b) => a.price - b.price)[0];
      const buyRelic = relic === undefined ? null : legal((a) => a.t === "buyRelic" && a.relic === relic.relic);
      if (buyRelic !== null) return buyRelic;
      const card = s.cards.filter((c) => !c.sold && c.price <= gold).sort((a, b) => a.price - b.price)[0];
      const buyCard = card === undefined ? null : legal((a) => a.t === "buyCard" && a.card === card.card.card);
      if (buyCard !== null) return buyCard;
      return legal((a) => a.t === "leaveFence")!;
    }
    const d = this.bot.decide(obs, publicModel(this.game, state));
    const chosen = legalAction(this.game, state, d.key);
    if (chosen === null) throw new Error(`bot chose ${d.key}, not legal`);
    let pick = chosen;
    if (chosen.action.t === "offDuty" && this.offDutyUsed < this.plan.offDuty.length) {
      const want = this.plan.offDuty[this.offDutyUsed]!;
      this.offDutyUsed++;
      pick = legal((a) => a.t === "offDuty" && a.what === want) ?? chosen;
    }
    // The client takes a day off at Study or the Fence by the first thing done there (the owner, 2026-12-06), so one
    // where nothing can be done is Rest instead.
    const a = pick.action;
    if (a.t === "offDuty" && a.what !== "rest") {
      const look = lookOffDuty(this.game, state, a.what);
      const doable = look !== null && look.legal.some((l) => l.action.t !== "leaveFence" && l.action.t !== "finishStudy");
      if (!doable) return legal((x) => x.t === "offDuty" && x.what === "rest") ?? pick;
    }
    return pick;
  }
}
