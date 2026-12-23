// Hold It: nothing lands before it has been ridden on, and a ride multiplies the whole line (mechanics/line/boards.ts).

import type { DealFile } from "../../../packages/core/src/index.ts";

export const HOLD_IT: DealFile = {
  name: "Hold It",
  face: "You can't land a line until you've ridden on it. Every ride triples it.",
  sets: {},
};
