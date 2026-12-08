// The elite's take (rule 100; teeth, 2026-12-06, BRIEF 5.11: "If you're powerful you end up taking more risks and by
// taking those risks you sort of increase your expected power"): closing an elite's case pays its relic choice, its own
// card choice, and then a second card choice, the take, named by the case. The maintainer's rulings (2026-12-07,
// teeth-check): every elite case of every act gives it, read here from the content; on loose it is three rares, and on
// extra loose its first card is always one of the decks' powers (economy.powers), the other two rares.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "@yard/core";
import { legalAction, observe, step, withNamedTuning } from "@yard/core";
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

function fightToReward(game: Game, caseId: string): GameState {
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
    expect(ELITES.length).toBe(9);
    expect(new Set(ELITES.map((id) => noir.content.cases[id as keyof typeof noir.content.cases]!.act))).toEqual(new Set([1, 2, 3]));
  });

  const xl = withNamedTuning(noir, "extra-loose");
  const powers = new Set<string>(noir.content.economy.powers ?? []);
  it.each(ELITES)("loose: closing %s offers its relics, its card, then its take of 3 rares, named by the case", (caseId) => {
    const s = closed(noir, caseId);
    expect(s.run.lastEncounter?.result).toBe("victory");
    const got = choices(noir, s);
    expect(got.map((c) => c.choice)).toEqual(["eliteRelic", "card", "card"]);
    expect(got[2]!.rarities).toEqual(["rare", "rare", "rare"]);
    expect(got[1]!.take).toBeNull();
    expect(got[2]!.take).toMatch(/'s take$|: the take$/);
  }, 60_000);

  // Extra loose changes the take's first card by one rule for every elite case, and loose above holds the take on each
  // case: `pnpm game` holds extra loose on the first elite case, and the soak on all nine (the `sweep` tag; L2,
  // 2026-12-08: one tuning fast, both in the soak).
  for (const [k, caseId] of ELITES.entries()) {
    it(`extra loose: closing ${caseId} offers a power first in its take, then 2 rares`, k === 0 ? { timeout: 60_000 } : { tags: ["sweep"], timeout: 60_000 }, () => {
      const s = closed(xl, caseId);
      expect(s.run.lastEncounter?.result).toBe("victory");
      const got = choices(xl, s);
      expect(got.map((c) => c.choice)).toEqual(["eliteRelic", "card", "card"]);
      expect(powers.has(got[2]!.cards[0]!)).toBe(true);
      expect(got[2]!.rarities.slice(1)).toEqual(["rare", "rare"]);
      expect(powers.size).toBe(5);
    });
  }

  it("names the take by who opens the case: Big Sal's", () => {
    const got = choices(noir, closed(noir, "big_sals_back_office"));
    expect(got[2]!.take).toBe("Big Sal's take");
  }, 60_000);
});
