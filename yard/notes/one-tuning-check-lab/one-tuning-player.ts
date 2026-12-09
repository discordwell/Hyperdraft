// The one-tuning check's player (2026-12-08): the owner's Grit line on Act 1, as the play spec and its seed scan use it.
// The expert (T2 with the run policy) fights; between fights it takes a Grit card whenever one is offered (a power
// first), then a power; follows an elite lead from day 6 at 60% HP or more; studies on a day off (the starters first)
// unless HP is under 40%, when it rests.
// Kept here as the check's record; it runs from packages/client/e2e/ beside drive.ts.

import type { Action, GameState, Observation } from "@yard/core";
import { legalAction, lookOffDuty } from "@yard/core";
import { noir } from "@yard/content-noir";
import { makeBot, parseFlags, publicModel } from "@yard/sim";

export const GRIT = ["dead_to_rights", "bad_temper", "method", "knuckle_up", "dutch_courage", "mean_drunk", "spit_on_your_hands", "haymaker"];
export const POWERS = ["bad_temper", "the_long_con", "dead_to_rights", "on_the_payroll", "airtight_case"];
export const STARTERS = ["case_file", "jab", "duck", "gumshoe", "rough_up", "snoop", "sweet_talk"];
export const cardOf = (state: GameState, uid: unknown): string => (state.run.deck as Record<string, { card: string }>)[String(uid)]?.card ?? "";

export class GritPlayer {
  private readonly bot = makeBot(noir, parseFlags(["--skill", "expert"]).spec);
  next(state: GameState, obs: Observation): { key: string; action: Action } {
    const s = obs.screen;
    const legal = (pick: (a: Action) => boolean) => obs.legal.find((l) => pick(l.action)) ?? null;
    if (s.view === "reward") {
      const take = (ids: readonly string[]) => {
        for (const id of ids) {
          const l = legal((a) => a.t === "takeCard" && a.card === id);
          if (l !== null) return l;
        }
        return null;
      };
      const g = take(POWERS.filter((p) => GRIT.includes(p))) ?? take(GRIT) ?? take(POWERS);
      if (g !== null) return g;
    }
    if (s.view === "board") {
      const elite = obs.legal.find((l) => l.action.t === "follow" && s.leads.some((x) => x.lead === (l.action as { lead: string }).lead && x.redPencil));
      if (elite !== undefined && obs.run.day >= 6 && obs.run.hp * 10 >= obs.run.maxHp * 6) return elite;
      const study = legal((a) => a.t === "offDuty" && a.what === "study");
      const rest = legal((a) => a.t === "offDuty" && a.what === "rest");
      if (rest !== null && obs.run.hp * 10 < obs.run.maxHp * 4) return rest;
      if (study !== null) {
        const look = lookOffDuty(noir, state, "study");
        if (look !== null && look.legal.some((l) => l.action.t === "upgrade")) return study;
      }
    }
    if (s.view === "study") {
      for (const id of STARTERS) {
        const up = obs.legal.find((l) => l.action.t === "upgrade" && cardOf(state, (l.action as unknown as { card: string }).card) === id);
        if (up !== undefined) return up;
      }
    }
    const d = this.bot.decide(obs, publicModel(noir, state));
    const chosen = legalAction(noir, state, d.key)!;
    const a = chosen.action;
    if (a.t === "offDuty" && a.what !== "rest") {
      const look = lookOffDuty(noir, state, a.what);
      const doable = look !== null && look.legal.some((l) => l.action.t !== "leaveFence" && l.action.t !== "finishStudy");
      if (!doable) return legal((x) => x.t === "offDuty" && x.what === "rest") ?? chosen;
    }
    return chosen;
  }
}
