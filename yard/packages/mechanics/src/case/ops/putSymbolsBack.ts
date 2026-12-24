// The `putSymbolsBack` operation (The Murder Weapon). Unit: case track.
// Execute: what `takeSymbols` took goes back on the steps it came off (tear.ts putBack).
// Text: they go back

import type { OpModule } from "@yard/core";
import { putBack } from "../tear.ts";

export const putSymbolsBack: OpModule<"putSymbolsBack"> = {
  execute(_op, _ctx, es) {
    putBack(es);
  },
  text() {
    return "they go back";
  },
};
