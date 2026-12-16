// A run a person cannot play through on the screen (LN385: a run that cannot be finished holds its stage): in a real
// whole-game record, the Regular run at the larger window throws on its twelfth action and reaches no ending.
// `screen.recording-replays` must fail it, and that failure holds the stage.

import type { Plant } from "../../checks/types.ts";
import { plantWhole, wholeBase } from "./whole-base.ts";

const plant: Plant = {
  id: "screen.whole-no-ending",
  rows: ["B5.13-record", "LN385"],
  what: "a run whose page throws on its twelfth action and reaches no ending",
  async make(game, ctx) {
    const r = wholeBase(ctx.gameId);
    let planted = false;
    const runs = r.runs.map((x) => {
      if (planted || x.difficulty !== "regular") return x;
      planted = true;
      return { ...x, result: null, replay: null, actions: 12, error: "the page threw: no control takes the reward" };
    });
    return { game, ctx: plantWhole(ctx, plant.id, { ...r, runs }) };
  },
};

export default plant;
