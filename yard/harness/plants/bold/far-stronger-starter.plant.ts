// The same card hidden in the starter (ledger LN70: "a starter's card included"; the second game's Drive Home was a
// starter card): a starter card adds 25 health a fight in the starter as dealt and in random drafts, where the strongest
// of the rest add 7 and 6. No card is excused for being in the starter.

import type { Plant } from "../../checks/types.ts";
import { SOUND, plantStrength, soundStrength } from "./strength-base.ts";

const plant: Plant = {
  id: "bold.far-stronger-starter",
  rows: ["LN70"],
  what: "a starter card adds 25 health a fight with nothing arranged, where the next strongest adds 7",
  async make(game, ctx) {
    const sound = await soundStrength(game, ctx.gameId);
    const hammer = sound.starter[0]!;
    const f = await soundStrength(game, ctx.gameId, (c, i) => (c === hammer ? 25 : SOUND[i % SOUND.length]!));
    return { game, ctx: plantStrength(ctx, plant.id, f.result) };
  },
};

export default plant;
