// What a card works with that a deck can have none of (mechanics/train/needs.ts): the sign an offered card has for it, lit
// where the deck has the other side and dark where it has not and the card does little alone, and the first cards a run is
// offered, none of them dark (content/first-offer.ts). The words on a card are the independent witness: what they speak of, the sign says.

import { describe, expect, it } from "vitest";
import type { CardOffer, GameState, RunState } from "../../../packages/core/src/index.ts";
import { encounterKey, newRun, rngKeys, rollCardOffer, seed } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { CardKey } from "../content/keys.ts";
import { STARTER, card, fight } from "../content/keys.ts";
import { holdsOf, lacksSome, signsOf } from "../mechanics/train/needs.ts";
import { BUCKS_CARDS } from "../mechanics/train/runstate.ts";
import { firstFight, winFight } from "./helpers/chart-walk.ts";

type Deck = { readonly cards?: readonly CardKey[]; readonly fittings?: readonly string[]; readonly riders?: readonly string[] };
const has = (x: Deck) => holdsOf([...STARTER, ...(x.cards ?? [])].map((card) => ({ card, tier: 0 })), x.fittings ?? [], x.riders ?? []);

describe("the sign of what a card works with", () => {

  // Regression (a player's look, 2026-12-24): a Hot Box, 6 Block where a Brace gives 5, wore the same dark sign as a Pressure
  // Valve, which does nothing at all without Heat, and so did 36 of 59 dark ones on 99 pages.
  it("is dark only on a card that does no more alone than a Headbutt or a Brace", () => {
    const dark = (...cards: readonly CardKey[]): readonly CardKey[] => cards.filter((k) => signsOf({ card: k, tier: 0 }, has({})).some((s) => !s.lit));
    // Played, they give more than a starting card for their energy.
    expect(dark("hot_box", "branding_iron", "friction", "steam_curtain", "well_done", "handful_of_coal", "milk_run", "cattle_prod")).toEqual([]);
    // One half needs nobody: it brings a cow or a card, or makes the Heat it uses.
    expect(dark("stock_pen", "hay_wagon", "calving_season", "porter", "slow_roast")).toEqual([]);
    // 5 damage of a Steam Hammer, 4 of a Scalding Jet and the 2 Block of a coupled Pressure Cooker are what she has already.
    const idle: readonly CardKey[] = ["pressure_valve", "firebox_blast", "coal_shovel", "steam_hammer", "scalding_jet", "pressure_cooker", "round_up", "stampede", "whistle_stop"];
    expect(dark(...idle)).toEqual(idle);
  });
});

describe("the first cards a run is offered", () => {
  /** A run at the page its first fight pays, Buck's cards left by the switch. */
  const paid = (n: number): GameState => winFight(firstFight(newRun(game, { seed: seed(n), difficulty: "hard" }))).state;
  const holds = (run: RunState) => holdsOf(Object.values(run.deck), run.relics, []);
  const lacking = (run: RunState, offers: readonly CardOffer[]): string[] => offers.filter((o) => lacksSome(o, holds(run))).map((o) => o.card);
  const rolled = (run: RunState, n: number): readonly CardOffer[] => rollCardOffer(game, { ...structuredClone(run), seed: seed(n) }, rngKeys.offer(encounterKey(fight("a1_gate"), { act: 1, day: 1 })), "normal");

  it("are none of them idle for want of what the deck has none of, whatever Buck brought", () => {
    const { run } = paid(1);
    for (const brought of [null, ...BUCKS_CARDS.flat()]) {
      const deck = brought === null ? run.deck : { ...run.deck, [run.nextCardUid]: { ...Object.values(run.deck)[0]!, uid: run.nextCardUid, card: card(brought) } };
      for (let n = 1; n <= 300; n++) expect(lacking({ ...run, deck }, rolled({ ...run, deck } as RunState, n)), `${brought}, seed ${n}`).toEqual([]);
    }
  });
});
