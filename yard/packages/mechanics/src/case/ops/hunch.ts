// The `hunch` operation (Deduce). Unit: case track (U3).
// Execute: a Hunch now, without the symbols (spend.getHunch).
// Text: get a Hunch

import type { OpModule } from "@yard/core";
import { getHunch } from "../spend.ts";

export const hunch: OpModule<"hunch"> = {
  execute(_op, _ctx, es) {
    getHunch(es);
  },
  text() {
    return "get a Hunch";
  },
};
