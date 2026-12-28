// What a face has pinned on it (`CardFace.pinned`): the tier the card fires at, as a strap notched for each on its left edge,
// and how many blocks it takes where that is more than one, as small ones at its foot. Where the two stand on a face is
// said here, for what draws them (skin.tsx) and for what keeps a card's words clear of them (reckon.ts).

export const pinnedOf = (tier: number, blocks = 1): string => (blocks > 1 ? `${tier}|${blocks}` : String(tier));
/** The tier a face has pinned on it, or null for a card that has none (Rubble), so that nothing reckons with a level that is no number. */
export const tierPinned = (what: string | undefined): number | null => (what === undefined ? null : Number(what.split("|")[0]));
export const blocksPinned = (what: string | undefined): number => Number(what?.split("|")[1] ?? 1);

/** The most notches drawn one by one; past them (a card honed all fight) a number stands on the strap. */
export const NOTCHES = 5;
/** The strap of a card at tier `n` on a face `h` tall: `u`, a px of the drawing in the page's; how large it is in those, and how far it stands out over the face's left edge and under its top. */
export const strapOf = (n: number, h: number) => ({ u: Math.max(0.8, Math.min(1.6, h / 157)), ...(n > NOTCHES ? { w: 17, tall: 16 } : { w: 10, tall: n * 11 + 5 }), out: 6, top: 40, line: 1.5 });

/** How tall the small blocks are. */
export const FOOT = 8;
/** Whether a card of `n` blocks has them at the foot of a face `w` by `h`: one that is not as wide as they are. */
export const showsBlocks = (n: number, w: number, h: number): boolean => n >= 2 && w <= 0.6 * n * h;

/** The least a card's words stand off either, in px: a letter's foot hangs a px or two out of its line. */
const CLEAR = { strap: 1.5, blocks: 2 } as const;
/**
 * How far a card's words stand clear of both on its face, beside its margin (`pad`): at their foot, and at their left on
 * a face with no picture (`bare`), whose first words stand beside the strap; undefined where neither reaches them.
 * Regression (the first morning's pairs at 844 by 390, 2026-12-25): the strap lay over the first letter of "Hit 10"
 * and "Wall 5", and the blocks touched the last line of Crack It Open. A desk's faces are larger and have the room, but not
 * beside the wider strap of a level past the notches: it lay over the plus of "+1 level" (2026-12-26).
 */
export function clearOf(pinned: string | undefined, w: number, h: number, pad: number, phone: boolean): readonly [left: number, right: number, foot: number, bare: number] | undefined {
  const n = tierPinned(pinned) ?? 0, at = strapOf(n, h);
  const bare = n > (phone ? 0 : NOTCHES) ? Math.max(0, Math.ceil(2 * ((at.w - at.out + at.line / 2) * at.u + CLEAR.strap - pad)) / 2) : 0;
  const foot = phone && showsBlocks(blocksPinned(pinned), w, h) ? Math.max(0, FOOT + CLEAR.blocks - pad) : 0;
  return bare + foot === 0 ? undefined : [0, 0, foot, bare];
}
