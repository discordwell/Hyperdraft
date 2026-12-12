// The boss the owner called idle (ledger LN74; BRIEF 5.29: "he basically pauses for two turns and then he doesn't do
// stuff"), as his own fight with Aldous Stowe went: two turns of nothing, then raises of the boss's strength that never
// land and hits his standing walls take whole, fight after fight, by the measuring player and as a person played it.
// A reading that counts a raise or a wall struck as a threat passes it; the boss took nothing from the player.

import type { Plant } from "../../checks/types.ts";
import { plantLab } from "./census-base.ts";
import { bossReading, fightOf } from "./boss-base.ts";

const plant: Plant = {
  id: "content.boss-walled",
  rows: ["LN74"],
  what: "the boss pauses two turns, then raises its strength and hits walls laid long before, and nothing it does reaches the player",
  async make(game, ctx) {
    const fights = [...Array.from({ length: 30 }, () => fightOf("--RW-RW")), ...Array.from({ length: 2 }, () => fightOf("--W", { by: "person" }))];
    return { game, ctx: plantLab(ctx, plant.id, "boss", bossReading(game, ctx.gameId, fights)) };
  },
};

export default plant;
