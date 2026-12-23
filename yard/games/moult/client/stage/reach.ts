// How far a beast stands out before its feet and behind them, for its height: as far as its picture goes, but for those
// that are all leg, feeler or beam, whose ends may lie over whoever is beside them and off the page.

import { beastOf } from "./beasts.ts";
import { reachOf as whole, standIn } from "./outline.ts";
import { PICTURES } from "./pictures.ts";

const PAINTED: Readonly<Record<string, readonly [before: number, behind: number]>> = { "long-legs": [0.62, 0.62], "sabre-wasp": [0.78, 1], "death-watch": [0.75, 0.75], blackbeetle: [1.1, 0.95] };
export function reachOf(foe: string): readonly [before: number, behind: number] {
  const id = foe.replaceAll("_", "-");
  return (PICTURES[`foe/${id}/rest`] === undefined ? undefined : PAINTED[id]) ?? whole(foe);
}
/** How high a foe's picture goes over the ground, for its height: a claw held up goes higher than its head, and what hangs in the air has the air under it too. */
export function risesOf(foe: string): number {
  const rest = `foe/${foe.replaceAll("_", "-")}/rest`, p = PICTURES[rest] ?? standIn(rest), hangs = beastOf(foe).hangs;
  return hangs === undefined ? Math.max(1, p.tall * p.foot[1]) : 1.03 + hangs;
}
