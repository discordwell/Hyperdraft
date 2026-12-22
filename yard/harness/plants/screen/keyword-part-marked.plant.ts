// A term's mark over part of its word (the verifier's K6, harness-words r3): the hand's "Gain 5 Block." marks "B" alone,
// "lock" drawn plain. `screen.keyword-marked` must fail it.

import type { Plant } from "../../checks/types.ts";
import { FIGHT, plantExplainRoot } from "./explain-base.ts";

const plant: Plant = {
  id: "screen.keyword-part-marked",
  rows: ["LN473"],
  what: "a term marked on its first letter alone",
  async make(game, ctx) {
    return {
      game,
      ctx: plantExplainRoot(ctx, plant.id, (x) => {
        const gain = x.frames.find((f) => f.frame === FIGHT)!.marks.sentences.find((s) => s.text === "Gain 5 Block.")!;
        gain.marks = [{ from: 7, to: 8, term: "block" }];
      }),
    };
  },
};

export default plant;
