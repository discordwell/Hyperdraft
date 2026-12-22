// The running gear (parts.ts `Gear`). To be drawn.
import type { Gear } from "./parts.ts";

export function makeGear(): Gear {
  return { dress: () => {}, destroy: () => {} };
}
