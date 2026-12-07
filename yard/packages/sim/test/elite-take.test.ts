// The elite's take (rule 100; teeth, 2026-12-06, BRIEF 5.11: "If you're powerful you end up taking more risks and by
// taking those risks you sort of increase your expected power"): closing an Act 1 elite's case pays its relic choice,
// its own card choice, and then a second card choice of three rares, on both tunings.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "@yard/core";
import { legalAction, observe, step, withNamedTuning } from "@yard/core";
import { noir } from "@yard/content-noir";
import { fightState, makeBot, parseFlags, publicModel } from "../src/index.ts";

const ELITES = ["big_sals_back_office", "twelve_dollars_and_a_watch", "the_school_on_cable_street"] as const;

/** Plays the case from 999 HP with a quick bot (so the starter deck always gets through) to its reward screen. */
function closed(game: Game, caseId: string): GameState {
  const bot = makeBot(game, parseFlags(["--skill", "careless"]).spec);
  const build = { deck: game.content.starterDeck.map((card) => ({ card, upgraded: true })), relics: [] };
  let state = fightState(game, { seed: 7, difficulty: "regular", build, hp: 999, day: 6, flags: ["word_out"], caseId });
  for (let i = 0; i < 6000 && state.screen.screen === "encounter"; i++) {
    const obs = observe(game, state);
    const d = bot.decide(obs, publicModel(game, state));
    const r = step(game, state, legalAction(game, state, d.key)!.action, { events: false });
    if (!r.ok) throw new Error("rejected");
    state = r.state;
  }
  return state;
}

/** The reward screen's choices in order, each answered with its first option: what each offered. */
function choices(game: Game, s0: GameState): { choice: string; rarities: string[] }[] {
  const out: { choice: string; rarities: string[] }[] = [];
  let state = s0;
  while (state.screen.screen === "reward") {
    const head = state.screen.queue[0]!;
    out.push(head.choice === "card" ? { choice: "card", rarities: head.options.map((o) => game.content.cards[o.card]!.rarity) } : { choice: head.choice, rarities: [] });
    const legal = observe(game, state).legal;
    const r = step(game, state, legal[0]!.action, { events: false });
    if (!r.ok) throw new Error("rejected");
    state = r.state;
  }
  return out;
}

describe("the elite's take", () => {
  const games: [string, Game][] = [["loose", noir], ["extra loose", withNamedTuning(noir, "extra-loose")]];
  for (const [tuning, game] of games) {
    it.each(ELITES)(`${tuning}: closing %s offers its relics, its card, then a choice of 3 rares`, (caseId) => {
      const s = closed(game, caseId);
      expect(s.run.lastEncounter?.result).toBe("victory");
      const got = choices(game, s);
      expect(got.map((c) => c.choice)).toEqual(["eliteRelic", "card", "card"]);
      expect(got[2]!.rarities).toEqual(["rare", "rare", "rare"]);
    }, 60_000);
  }
});
