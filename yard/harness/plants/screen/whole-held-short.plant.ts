// A whole-game record held to the join's acts, with a run that stopped inside them (the maintainer's decision,
// 2026-12-08: "a stage holds the whole-game test and its record to the end of the acts the game's plan marks as built at
// that stage"). In a real record, read at the join: the game has three acts, the record is held to the first, every run
// but one won in the last, and one died in the first act, before its end.

import type { Plant } from "../../checks/types.ts";
import { plantWhole, wholeBase } from "./whole-base.ts";

const plant: Plant = {
  id: "screen.whole-held-short",
  rows: ["B5.13-record"],
  what: "a run that died in the first act, which the join holds built, beside runs that won in the last",
  async make(game, ctx) {
    const r = wholeBase(ctx.gameId);
    const runs = r.runs.map((x, i) => (i === 0 ? { ...x, result: "lost" as const, acts: { reached: 1, of: 3 } } : { ...x, acts: { reached: 3, of: 3 } }));
    return { game, ctx: { ...plantWhole(ctx, plant.id, { ...r, held: { stage: "J1", acts: 1, why: "J1: a stage before the finish holds the first act" }, runs }), stage: "J1" } };
  },
};

export default plant;
