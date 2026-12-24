// The picture of any relic, by its id: its own where it is drawn (lanterns.ts, relics.ts), else one of the shelf's things
// (things.ts), so a relic added to the pack has a decent picture the day it is written.
//
// To draw a new one, add it to relics.ts under its id. The kit's pen (kit.ts) keeps it in the style of the rest.

import { lanternArt } from "./lanterns.ts";
import { relics } from "./relics.ts";
import { thingFor } from "./things.ts";

export { relics } from "./relics.ts";

export function relicArt(id: string, name = ""): string {
  return lanternArt[id]?.(true) ?? relics[id]?.() ?? thingFor(id, name);
}
