// How far a beast stands out before its feet and behind them, for its height: as far as its picture goes, but for those
// that are all leg, feeler or beam, whose ends may lie over whoever is beside them and off the page.

// SHED, BARE and PLATED below measure the pictures as this file is loaded: the painted ones have to be there by then.
import "./bestiary.ts";
import { beastOf } from "./beasts.ts";
import { reachOf as whole, standIn, tallOf } from "./outline.ts";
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

/** How high one stands that the page has not laid out yet (table.tsx `layoutOf`): `her` height, his feet from the stage's top, and what the foes have of its width. */
export const tallAs = (foe: string, her: number, feet: number, room: number): number => ((reach) => loomsBy(foe) * Math.min(her * tallOf(foe), feet - 52, room / (reach[0] + reach[1])))(reachOf(foe));
/** What the foes have of a stage so wide. */
export const roomOf = (wide: number): number => wide * 0.59 - 34;
/** The empty shell of a boss, the one that Loy wears as well. */
export const emptyShell = (foe: string): string => `foe/${foe.replace(/^loy_/, "").replaceAll("_", "-")}/empty`;
/** Where the shell he runs for stands: a way off behind him, shares of the stage's height; and how small it looks from here. */
export const AWAY = { x: 0.52, y: 0.05, tall: 0.36 } as const;
/** All of that shell as it is drawn, from its left end to its right and from its top to its foot, for a Loy whose feet are at `x` and `y` on the stage. */
export function awayAt(foe: string, her: number, x: number, y: number, room: number): { readonly x: number; readonly y: number; readonly w: number; readonly h: number } {
  const p = PICTURES[emptyShell(foe)] ?? standIn(emptyShell(foe)), tall = AWAY.tall * tallAs(foe, her, y, room) * p.tall, wide = (p.w / p.h) * tall;
  return { x: x + AWAY.x * y - wide * p.foot[0], y: y + AWAY.y * y - tall * p.foot[1], w: wide, h: tall };
}

/** The ground that is hers and her casts': from the picture's border to where the first of the foes begins. */
export type Hers = { readonly from: number; readonly to: number };
type Her = { readonly x: number; readonly tall: number };
/** How far one of her pictures goes to the left of its feet and to the right, for its height. */
const halves = (pic: string): readonly [left: number, right: number] => ((p) => (p === undefined ? [0.4, 0.4] : ((wide) => [wide * p.foot[0], wide * (1 - p.foot[0])] as const)((p.w / p.h) * p.tall)))(PICTURES[pic]);
const SHED = halves("cast/stand"), BARE = halves("hero/soft"), PLATED = halves("hero/idle");
/** Her casts grow with her, and are laid out as if they were of this size; so far from her own place where there is room; so far one of these figures may stand over the border, and over another. */
const CAST = { large: 1.2, lies: -0.57, stands: 0.36, over: 0.05, laps: 0.06 } as const;

/** Where her casts stand: the one she shed behind her, as near the border as it must, the one stood up before her and clear of the first foe. */
export const castsAt = (her: Her, hers: Hers): { readonly lies: number; readonly stands: number } => ({
  lies: Math.max(her.x + CAST.lies * her.tall, hers.from + (SHED[0] * CAST.large - CAST.over) * her.tall),
  stands: Math.min(her.x + CAST.stands * her.tall, hers.to - SHED[1] * CAST.large * her.tall),
});
/**
 * Where she stands herself, and nothing of her before the first foe: at her own place; a step before the cast that `lies`
 * behind her, as far as there is ground; behind the one that `stands`; and between the two. `lies` and `stands` are how
 * far each has its place (0 to 1), `plated` how far she is in a shell, `size` how large she is drawn, px.
 */
export function standsAt(her: Her, hers: Hers, size: number, plated: number, lies: number, stands: number): number {
  const [left, right] = BARE.map((n, i) => (n + (PLATED[i]! - n) * plated) * size) as [number, number], at = castsAt(her, hers), shed = SHED.map((n) => n * CAST.large * her.tall), lap = CAST.laps * her.tall;
  const most = hers.to - right, alone = Math.min(her.x, most);
  const ahead = Math.max(alone, Math.min(most, at.lies + shed[1]! + left - lap));
  const back = Math.min(alone, Math.max(hers.from + left - CAST.over * her.tall, at.stands - shed[0]! - right + lap));
  const between = Math.min(alone, Math.max(at.lies + 0.2 * her.tall, at.stands - shed[0]! - right + 2 * lap));
  return alone * (1 - lies) * (1 - stands) + ahead * lies * (1 - stands) + back * stands * (1 - lies) + between * lies * stands;
}
/** Where she climbs out of her shell: at her place, or as far before it as she needs ground behind her for it. */
export const opensAt = (her: Her, hers: Hers): number => Math.max(her.x, hers.from + 0.9 * her.tall);

/** The hurdle's width, a share of her height, and how high it is for its width; where its feet are, over hers. */
const HURDLE = { wide: 0.5, high: 0.66, back: 0.02 } as const;
/**
 * Where the hurdle stands: on the free ground before her bare feet, or before the cast she has stood up there. It stands
 * behind everybody, so that it hides nobody; where they leave less ground than it needs, as far behind her as behind the first foe.
 */
export function hurdleAt(her: Her & { readonly y: number }, hers: Hers, lies: boolean, stands: boolean): { readonly x: number; readonly y: number; readonly w: number; readonly h: number } {
  const mine = stands ? castsAt(her, hers).stands + SHED[1] * CAST.large * her.tall : standsAt(her, hers, her.tall, 0, lies ? 1 : 0, 0) + BARE[1] * her.tall, w = HURDLE.wide * her.tall, h = w * HURDLE.high;
  return { x: Math.min(mine, Math.max(mine - w / 2, (mine + hers.to - w) / 2)), y: her.y - HURDLE.back * her.tall - h, w, h };
}
