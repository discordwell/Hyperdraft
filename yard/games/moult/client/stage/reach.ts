// How far a beast stands out before its feet and behind them, for its height: as far as its picture goes, but for those
// that are all leg, feeler or beam, whose ends may lie over whoever is beside them and off the page.

import { reachOf as whole } from "./outline.ts";
import { PICTURES } from "./pictures.ts";

const PAINTED: Readonly<Record<string, readonly [before: number, behind: number]>> = { "long-legs": [0.62, 0.62], "sabre-wasp": [0.78, 1], "death-watch": [0.75, 0.75], blackbeetle: [1.1, 0.95] };
export function reachOf(foe: string): readonly [before: number, behind: number] {
  const id = foe.replaceAll("_", "-");
  return (PICTURES[`foe/${id}/rest`] === undefined ? undefined : PAINTED[id]) ?? whole(foe);
}
