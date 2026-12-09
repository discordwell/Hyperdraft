// A whole-game test blind to its own plant (B5.13-record): in a real record, the run with a planted view showing one
// more than the engine's number played on to its end with no difference seen.

import type { Plant } from "../../checks/types.ts";
import { plantWhole, wholeBase } from "./whole-base.ts";

const plant: Plant = {
  id: "screen.whole-blind",
  rows: ["B5.13-record"],
  what: "the planted view-number run seen as no different from the engine",
  async make(game, ctx) {
    const r = wholeBase(ctx.gameId);
    const sound = r.runs[0]!;
    const plants = r.plants.map((p) => (p.plant === "view-number" ? { ...p, run: sound } : p));
    return { game, ctx: plantWhole(ctx, plant.id, { ...r, plants }) };
  },
};

export default plant;
