// Where the miniature stands on the leaf, in numbers alone: the page's layout, the stage and the leaf all measure by them.

/** How wide the painted border of a miniature is, px. */
export const BORDER = 26;
/**
 * From the leaf's sides, from its head, and under the figures' feet to its inner edge; how much of that its painting has, and the rest
 * is the plain ground that what is on each is written on (stage/AtFeet.tsx); and how large its border is painted.
 */
export const LEAF = { left: 20, right: 20, top: 2, under: 50, painted: 18, k: 1 } as const;
/** On a phone the captions, Shell and limbs have a column of the vellum beside it. */
export const LEAF_PHONE = { left: 150, right: 8, top: 0, under: 38, painted: 2, k: 0.42 } as const;
/** On a stage so wide. */
export const onLeaf = (w: number): typeof LEAF | typeof LEAF_PHONE => (w < 900 ? LEAF_PHONE : LEAF);
/** Where its picture begins and ends across the stage, within its border. */
export const sidesOf = (w: number): readonly [left: number, right: number] => ((on) => [on.left + BORDER * on.k, w - on.right - BORDER * on.k] as const)(onLeaf(w));
