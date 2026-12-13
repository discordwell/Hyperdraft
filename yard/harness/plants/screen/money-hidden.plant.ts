// The run's money drawn nowhere (LN294, the owner on the second game: "I can't see my money anywhere"): the base fight
// page with the run holding 40 money in its facts and no number marked as the money drawn. `screen.money-always-shown`
// must fail it.

import type { FrameFactsV2 } from "../../checks/screen/facts.ts";
import type { Plant } from "../../checks/types.ts";
import type { Mutable } from "./base.ts";
import { baseFrameV2, plantRoot } from "./base.ts";

const plant: Plant = {
  id: "screen.money-hidden",
  rows: ["LN294"],
  what: "a fight page whose run holds 40 money, with no number marked as the money drawn",
  async make(game, ctx) {
    const f = baseFrameV2("fight");
    for (const p of Object.values(f.pages) as Mutable<FrameFactsV2>[]) {
      p.frame = { ...p.frame, id: "plant/money-hidden" };
      p.game = { ...(p.game ?? { budget: null, reach: [], truth: {} }), truth: { ...(p.game?.truth ?? {}), gold: 40 } };
      p.numbers = p.numbers.filter((n) => n.field !== "gold") as Mutable<FrameFactsV2>["numbers"];
    }
    return { game, ctx: plantRoot(ctx, plant.id, [{ ...f, id: "plant/money-hidden", hash: `${f.hash}-money-hidden` }]) };
  },
};

export default plant;
