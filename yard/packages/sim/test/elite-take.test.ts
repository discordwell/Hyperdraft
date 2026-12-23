// The elite's take (rule 100; teeth, 2026-12-06, BRIEF 5.11: "If you're powerful you end up taking more risks and by
// taking those risks you sort of increase your expected power"), named by the case. The maintainer's rulings
// (2026-12-07, teeth-check): every elite case of every act gives it, read here from the content, and its first card is
// always one of the decks' powers (economy.powers). The one tuning's dial (2026-12-08, BRIEF 5.19, the owner: "Also
// consistent double card rewards for elites ... having two makes elites really good"): the elite's own card reward joins
// its take, one choice of five (a power, a rare and 3 at elite odds) after its relic choice, where there were two card
// screens. Soured, it pays no card of its own, so its take is alone: a power and 2 rares.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "@yard/core";
import { legalAction, observe, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { fightState, makeBot, parseFlags, publicModel } from "../src/index.ts";

const ELITES: readonly string[] = Object.values(noir.content.cases)
  .filter((c) => c.tier === "elite")
  .map((c) => c.id);

/** Each game's closed cases, played once a file (L2, 2026-12-08: Big Sal's office was played twice). */
const played = new WeakMap<Game, Map<string, GameState>>();

/** Plays the case from 999 HP with a quick bot (so the starter deck always gets through) to its reward screen. */
function closed(game: Game, caseId: string): GameState {
  let byCase = played.get(game);
  if (byCase === undefined) played.set(game, (byCase = new Map()));
  let state = byCase.get(caseId);
  if (state === undefined) byCase.set(caseId, (state = fightToReward(game, caseId)));
  return state;
}

function fightToReward(game: Game, caseId: string, soured = false): GameState {
  const bot = makeBot(game, parseFlags(["--skill", "greedy"]).spec);
  const build = { deck: game.content.starterDeck.map((card) => ({ card, upgraded: true })), relics: [] };
  let state = fightState(game, { seed: 7, difficulty: "regular", build, hp: 999, day: 6, flags: ["word_out"], caseId });
  if (soured && state.screen.screen === "encounter") state = { ...state, screen: { ...state.screen, enc: { ...state.screen.enc, soured: true } } };
  for (let i = 0; i < 6000 && state.screen.screen === "encounter"; i++) {
    const obs = observe(game, state);
    const d = bot.decide(obs, publicModel(game, state));
    const r = step(game, state, legalAction(game, state, d.key)!.action, { events: false });
    if (!r.ok) throw new Error("rejected");
    state = r.state;
  }
  return state;
}

/** The reward screen's choices in order, each answered with its first option: what each offered, and its name on screen. */
function choices(game: Game, s0: GameState): { choice: string; rarities: string[]; cards: string[]; take: string | null }[] {
  const out: { choice: string; rarities: string[]; cards: string[]; take: string | null }[] = [];
  let state = s0;
  while (state.screen.screen === "reward") {
    const head = state.screen.queue[0]!;
    const shown = observe(game, state).screen;
    const take = shown.view === "reward" && shown.choice.choice === "card" ? shown.choice.take : null;
    out.push(head.choice === "card" ? { choice: "card", rarities: head.options.map((o) => game.content.cards[o.card]!.rarity), cards: head.options.map((o) => o.card), take } : { choice: head.choice, rarities: [], cards: [], take });
    const legal = observe(game, state).legal;
    const r = step(game, state, legal[0]!.action, { events: false });
    if (!r.ok) throw new Error("rejected");
    state = r.state;
  }
  return out;
}

describe("the elite's take", () => {
  it("is every elite case's, in every act", () => {
    expect(ELITES.length).toBeGreaterThanOrEqual(9);
    expect(new Set(ELITES.map((id) => noir.content.cases[id as keyof typeof noir.content.cases]!.act))).toEqual(new Set([1, 2, 3]));
  });

  const powers = new Set<string>(noir.content.economy.powers ?? []);
  // One rule for every elite case: `pnpm game` holds it on the first elite case, and the soak on all nine (the `sweep`
  // tag; L2, 2026-12-08).
  for (const [k, caseId] of ELITES.entries()) {
    it(`closing ${caseId} offers its relics, then one choice of five, named by the case: a power, a rare and 3 at elite odds`, k === 0 ? { timeout: 60_000 } : { tags: ["sweep"], timeout: 60_000 }, () => {
      const s = closed(noir, caseId);
      expect(s.run.lastEncounter?.result).toBe("victory");
      const got = choices(noir, s);
      // What a case pays of its own comes after the take: the Wire Chief's leads overheard.
      expect(got.slice(0, 2).map((c) => c.choice)).toEqual(["eliteRelic", "card"]);
      expect(got.slice(2).map((c) => c.choice)).toEqual(caseId === "the_wire_chief" ? ["thing"] : []);
      expect(got[1]!.cards).toHaveLength(5);
      expect(new Set(got[1]!.cards).size).toBe(5);
      expect(powers.has(got[1]!.cards[0]!)).toBe(true);
      expect(got[1]!.rarities[1]).toBe("rare");
      expect(got[1]!.take).toMatch(/'s take$|: the take$/);
      // The doubled pool's powers (its plan, section 7: economy.powers holds 10): the five Demon Forms, and Hothead (U5),
      // Casing the Joint (U6), Word Gets Around (U7), Connections (U8) and The Big Picture (U9).
      expect(powers.size).toBe(10);
    });
  }

  it("soured, an elite pays no card of its own, so its take is alone: a power and 2 rares", () => {
    const s = fightToReward(noir, "big_sals_back_office", true);
    expect(s.run.lastEncounter?.result).toBe("victory");
    const got = choices(noir, s);
    expect(got.map((c) => c.choice)).toEqual(["eliteRelic", "card"]);
    expect(powers.has(got[1]!.cards[0]!)).toBe(true);
    expect(got[1]!.rarities.slice(1)).toEqual(["rare", "rare"]);
  });

  it("names the take by who opens the case: Big Sal's", () => {
    const got = choices(noir, closed(noir, "big_sals_back_office"));
    expect(got[1]!.take).toBe("Big Sal's take");
  });
});
