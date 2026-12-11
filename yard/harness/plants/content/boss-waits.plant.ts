// A boss that waits (ledger LN74; the owner of the second game's last boss: "he basically pauses for two turns and then
// he doesn't do stuff"): it hits on its third turn and then does nothing, fight after fight.

import type { Plant } from "../../checks/types.ts";
import { plantLab } from "./census-base.ts";
import { bossReading, fightOf } from "./boss-base.ts";

const plant: Plant = {
  id: "content.boss-waits",
  rows: ["LN74"],
  what: "the boss pauses two turns, hits once, and then does nothing on its turns",
  async make(game, ctx) {
    const r = bossReading(game, ctx.gameId, Array.from({ length: 30 }, () => fightOf("--H----")));
    return { game, ctx: plantLab(ctx, plant.id, "boss", r) };
  },
};

export default plant;
