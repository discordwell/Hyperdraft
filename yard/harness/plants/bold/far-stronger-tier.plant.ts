// A card ordinary at the starter's tier and far stronger a tier up (ledger LN70; the second game's ask T5-strength-tier:
// Temper read as a weak card at the starter's tier, where a run that raised its edges sees it fell the act's elite on
// its first Work). The starter's reading is sound; at the first tier above the starter's, one pool card adds 30 health
// a fight where the next strongest adds 7.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { contentHash, starterTier } from "../../../packages/core/src/index.ts";
import type { StrengthTiers } from "../../../packages/discover/src/tiers.ts";
import type { Plant } from "../../checks/types.ts";
import { SOUND, plantStrength, soundStrength } from "./strength-base.ts";

const plant: Plant = {
  id: "bold.far-stronger-tier",
  rows: ["LN70"],
  what: "a pool card ordinary at the starter's tier adds 30 health a fight a tier up, where the next strongest adds 7",
  async make(game, ctx) {
    const sound = await soundStrength(game, ctx.gameId);
    const card = sound.pool[0]!;
    // At the starter's tier it is the middle of the pack.
    const base = await soundStrength(game, ctx.gameId, (c, i) => (c === card ? 1 : SOUND[i % SOUND.length]!));
    const up = await soundStrength(game, ctx.gameId, (c, i) => (c === card ? 30 : SOUND[i % SOUND.length]!));
    const planted = plantStrength(ctx, plant.id, base.result);
    const tier = starterTier(game) + 1;
    const tiers: StrengthTiers = { tool: "discover:strength-tiers", game: ctx.gameId, contentHash: contentHash(game.content), engineHash: "planted", difficulty: "hard", starterTier: starterTier(game), topTier: tier, from: { from: "runs", runs: 24, boards: 20, act: 2 }, hp: base.result.hp, fights: 100, tiers: [{ tier, cards: up.result.cards.map((c) => ({ ...c, drafts: null })) }], spent: { fights: 0, threadHours: 0 } };
    const file = join(planted.runs!, ctx.gameId, "lab", "strength-tiers.json");
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, JSON.stringify(tiers));
    return { game, ctx: planted };
  },
};

export default plant;
