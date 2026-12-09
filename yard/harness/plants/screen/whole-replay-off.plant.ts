// A record that does not read back (B5.13-record, the owner 2026-12-06: "in a form a tool can read back"): in a real
// whole-game record, the Regular run's record replays to another final state than the one the run ended in.

import type { Plant } from "../../checks/types.ts";
import { plantWhole, wholeBase } from "./whole-base.ts";

const plant: Plant = {
  id: "screen.whole-replay-off",
  rows: ["B5.13-record"],
  what: "a run whose record replays to another final state hash than the run's",
  async make(game, ctx) {
    const r = wholeBase(ctx.gameId);
    const runs = r.runs.map((x, i) => (i === 0 && x.replay !== null ? { ...x, replay: { ...x.replay, hash: "0000000000000000" } } : x));
    return { game, ctx: plantWhole(ctx, plant.id, { ...r, runs }) };
  },
};

export default plant;
