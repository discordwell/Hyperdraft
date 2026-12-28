// One-Trick Pony: one trick a turn, done three times for its price once (mechanics/line/boards.ts). No Brakes begins with a turn's
// second trick, and there is none.

import type { DealFile } from "../../../packages/core/src/index.ts";

export const ONE_TRICK_PONY: DealFile = {
  name: "One-Trick Pony",
  face: "You get one trick a turn. It happens three times.",
  sets: {},
  leaves: ["no_brakes"],
};
