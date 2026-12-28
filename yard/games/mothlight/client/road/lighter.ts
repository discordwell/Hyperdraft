// The trading boat's own measures, in the px of her picture (1728 by 898), for the drawing (skin/pictures/trader.ts), for
// what hangs and lies on her (trader.tsx) and for both pages: a card always hangs on its painted line.

export const BOAT = { w: 1728, h: 898 } as const;
/** Her photograph (../skin/stills.ts): it has the night on every side of her, for a window of another shape. */
export const PHOTO = { x: -236, y: -142, w: 2200, h: 1040 } as const;
type Spot = { readonly x: number; readonly y: number };

/** Her two masts, where the line is tied. */
export const MASTS = { fore: { x: 74, y: 82 }, main: { x: 1398, y: 78 } } as const;
/** Where the cards hang on it: the line sags as their weight has it, and none hangs quite as the next does. */
export const PEGS: readonly (Spot & { /** Out of the plumb, in degrees. */ readonly lean: number })[] = [
  { x: 231, y: 95, lean: -1.1 }, { x: 483, y: 108, lean: 0.7 }, { x: 735, y: 113, lean: -0.5 }, { x: 987, y: 106, lean: 1.2 }, { x: 1239, y: 92, lean: -0.8 },
];
/** A card's cloth on a desk and on a phone: how wide, how far the card hangs under its hem, the card, and the room for the price under it. */
export const CLOTHS = { desk: { w: 230, hem: 26, card: { w: 208, h: 292 }, foot: 48 }, phone: { w: 243, hem: 24, card: { w: 229, h: 321 }, foot: 42 } } as const;

/** The three places in the straw of her hold: the foot of what lies there. */
export const HOLDS: readonly Spot[] = [{ x: 470, y: 628 }, { x: 790, y: 634 }, { x: 1110, y: 628 }];
/** The fire in her stern: the foot of its flames. */
export const FIRE: Spot = { x: 1566, y: 474 };
/** Along her rail, from the bow: the first light she has bought, and the room for all of them. A phone does not see her stem. */
export const RAIL = { desk: { x: 52, long: 232 }, phone: { x: 122, long: 180 }, most: 12 } as const;

/** Her near rail, and the far one, from the bow to the stern. */
export const NEAR: readonly (readonly [number, number])[] = [[22, 504], [90, 552], [200, 592], [340, 622], [560, 644], [790, 650], [1020, 645], [1240, 628], [1420, 602], [1570, 570], [1702, 528]];
export const FAR: readonly (readonly [number, number])[] = [[22, 504], [110, 490], [260, 494], [480, 502], [790, 506], [1100, 501], [1330, 488], [1520, 470], [1660, 452], [1702, 468]];
/** How high the near rail stands at `x`. */
export function railAt(x: number): number {
  const i = Math.max(1, NEAR.findIndex(([at]) => at >= x)), [a, ya] = NEAR[i - 1]!, [b, yb] = NEAR[i]!;
  return ya + ((yb - ya) * (x - a)) / (b - a);
}
