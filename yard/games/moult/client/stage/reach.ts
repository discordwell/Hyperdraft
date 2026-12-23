// How far a beast stands out before its feet and behind them, for its height: as far as its picture goes, but for those
// that are all leg, feeler or beam, whose ends may lie over whoever is beside them and off the page.

import { beastOf } from "./beasts.ts";
import { reachOf as whole, standIn } from "./outline.ts";
import { PICTURES } from "./pictures.ts";

const PAINTED: Readonly<Record<string, readonly [before: number, behind: number]>> = { "long-legs": [0.62, 0.8], "sabre-wasp": [0.78, 1.45], "death-watch": [0.75, 0.75], blackbeetle: [1.1, 0.95], "kings-leg": [0.1, 0.27], /** In her cast his great claw hangs behind him. */ squire: [0.55, 0.49] };
/** Where the last of it ends behind its feet, that nothing of it be cut off by the window: the picture's end, but for a sting laid down. */
const ENDS: Readonly<Record<string, number>> = { "sabre-wasp": 1.62 };
/** What is too large for the picture: drawn so much larger than one that fills it, out over the border, with its sign so far before its feet, shares of its height. */
const LOOMS: Readonly<Record<string, { readonly by: number; readonly sign: number }>> = { loy_king: { by: 1.27, sign: 0.47 }, king_at_nineteen: { by: 1.27, sign: 0 }, dowager_2: { by: 1.2, sign: 0.3 }, dowager_empty_2: { by: 1.2, sign: 0 }, dowager_3: { by: 1.27, sign: 0.3 } };
export const loomsBy = (foe: string): number => LOOMS[foe]?.by ?? 1;
export const signOf = (foe: string): number => LOOMS[foe]?.sign ?? 0;
/** It comes down through the top of the picture: as long as the page is high, however full the row, and what is cut off of it is behind the border. */
export const fromAbove = (foe: string): boolean => foe === "kings_leg";
export function reachOf(foe: string): readonly [before: number, behind: number] {
  const id = foe.replaceAll("_", "-");
  return (PICTURES[`foe/${id}/rest`] === undefined ? undefined : PAINTED[id]) ?? whole(foe);
}
/** How far a row goes back to the left, so that no one's leg or sting is past `edge`, the outside of the picture's frame. */
export const backBy = (row: readonly { readonly enemy: string; readonly x: number; readonly height: number }[], edge: number): number =>
  Math.max(0, ...row.map((e) => Math.ceil(e.x + Math.max(ENDS[e.enemy.replaceAll("_", "-")] ?? whole(e.enemy)[1], reachOf(e.enemy)[1]) * e.height - edge)));
/** How high a foe's picture goes over the ground, for its height: a claw held up goes higher than its head, and what hangs in the air has the air under it too. */
export function risesOf(foe: string): number {
  const rest = `foe/${foe.replaceAll("_", "-")}/rest`, painted = PICTURES[rest], p = painted ?? standIn(rest), hangs = beastOf(foe).hangs;
  // One painted smaller than its kind stands (the first Dowager) has its number over its own head.
  return hangs === undefined ? Math.max(painted === undefined ? 1 : 0.7, p.tall * p.foot[1]) : 1.03 + hangs;
}
