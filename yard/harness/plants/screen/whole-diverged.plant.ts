// A page that drifts from its engine (B5.13-record; DESIGN 7.4's screen truth): in a real whole-game record, the Hard run
// at the smaller window sees the page's observation differ from the headless copy's after its tenth action.

import type { Plant } from "../../checks/types.ts";
import { plantWhole, wholeBase } from "./whole-base.ts";

const plant: Plant = {
  id: "screen.whole-diverged",
  rows: ["B5.13-record"],
  what: "a run whose page's observation differs from the engine's after its tenth action",
  async make(game, ctx) {
    const r = wholeBase(ctx.gameId);
    const runs = r.runs.map((x) => (x.difficulty === "hard" && x.size === "1024x768" ? { ...x, result: null, replay: null, actions: 10, diverged: { at: 10, after: "endTurn:", kind: "observation" as const, path: "run.hp", page: 41, engine: 40 } } : x));
    return { game, ctx: plantWhole(ctx, plant.id, { ...r, runs }) };
  },
};

export default plant;
