// A harder fight that pays what a plain one pays (BRIEF 5.24, the owner: "does that give you any reward?"): the elite
// tier's gold, relic offer and card odds set to a plain fight's, and every elite case's close effect emptied.
// `fights.harder-pays` must fail every elite.

import type { CaseDef, Game } from "../../../packages/core/src/index.ts";
import type { Plant } from "../../checks/types.ts";

export function elitePaysPlain(game: Game): Game {
  const c = game.content;
  const e = c.economy;
  const cases: Record<string, CaseDef> = {};
  for (const [id, k] of Object.entries(c.cases)) cases[id] = k.tier === "elite" ? { ...k, onClose: [] } : k;
  return {
    ...game,
    content: {
      ...c,
      economy: { ...e, gold: { ...e.gold, elite: e.gold.normal }, eliteRelicOffer: 0, offerOdds: { ...e.offerOdds, elite: e.offerOdds.normal } },
      cases: cases as Game["content"]["cases"],
    },
  };
}

const plant: Plant = {
  id: "fights.elite-pays-plain",
  rows: ["B5.24-harder-pays"],
  what: "every elite pays a plain fight's gold, relics and card odds, and gives nothing as it closes",
  async make(game, ctx) {
    return { game: elitePaysPlain(game), ctx: { ...ctx, plant: plant.id } };
  },
};

export default plant;
