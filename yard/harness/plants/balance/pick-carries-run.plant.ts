// One early pick carries the run (ledger LN296; BRIEF 5.40, the second game's Temper: "the first couple of fights are hard
// if you pick Temper and then it's just cruising"): the first offered card, taken with no card after it, wins every
// Hard run and its fights after its first three cost a tenth of those, where the starter's own fights cost more later;
// the second is as strong by runs won and its later fights cost what rising foes cost, so it does not carry.
// `balance.no-cruise` must name the first and not the second.

import type { CensusMeasured } from "../../../packages/discover/src/census-read.ts";
import type { Ctx, Game, Plant } from "../../checks/types.ts";
import { plantLab, soundCensus } from "../content/census-base.ts";

/** A sound census whose every arm keeps its fights' cost: each run's first three fights at `early` a fight, the rest at `late`. */
export async function costedCensus(game: Game, ctx: Ctx, of: (card: string) => { readonly pay?: number; readonly early: number; readonly late: number } | null): Promise<CensusMeasured> {
  const r = await soundCensus(game, ctx.gameId, (c) => (of(c)?.pay === undefined ? null : { pay: of(c)!.pay! }));
  const costed = (early: number, late: number) => ({ cost: [early * 40, early * 40, early * 40, late * 30, late * 30], costFights: [40, 40, 40, 30, 30] });
  return { ...r, arms: r.arms.map((a) => ({ ...a, agg: { ...a.agg, ...(a.arm.added.length === 1 && of(a.arm.added[0]!) !== null ? costed(of(a.arm.added[0]!)!.early, of(a.arm.added[0]!)!.late) : costed(0.2, 0.3)) } })) };
}

const plant: Plant = {
  id: "balance.pick-carries-run",
  rows: ["LN296", "LN380"],
  what: "the first offered card, taken with nothing after it, wins every Hard run and its later fights cost a tenth of its first act's",
  async make(game, ctx) {
    const { rewardPool } = await import("../../../packages/discover/src/index.ts");
    const [cruise, strong] = rewardPool(game);
    const r = await costedCensus(game, ctx, (c) => (c === cruise ? { pay: 3, early: 0.3, late: 0.03 } : c === strong ? { pay: 3, early: 0.2, late: 0.3 } : null));
    return { game, ctx: plantLab(ctx, plant.id, "census", r) };
  },
};

export default plant;
