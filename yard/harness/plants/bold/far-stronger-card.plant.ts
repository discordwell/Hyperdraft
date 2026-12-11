// A pool card far stronger than the rest with nothing arranged (ledger LN70: "something like drive home that's just
// much more powerful than the other abilities"): it adds 25 health a fight in the starter and in random drafts, where
// the strongest of the rest add 7 and 6.

import type { Plant } from "../../checks/types.ts";
import { SOUND, plantStrength, soundStrength } from "./strength-base.ts";

const plant: Plant = {
  id: "bold.far-stronger-card",
  rows: ["LN70"],
  what: "a pool card adds 25 health a fight with nothing arranged, where the next strongest adds 7",
  async make(game, ctx) {
    const sound = await soundStrength(game, ctx.gameId);
    const hammer = sound.pool[0]!;
    const f = await soundStrength(game, ctx.gameId, (c, i) => (c === hammer ? 25 : SOUND[i % SOUND.length]!));
    return { game, ctx: plantStrength(ctx, plant.id, f.result) };
  },
};

export default plant;
