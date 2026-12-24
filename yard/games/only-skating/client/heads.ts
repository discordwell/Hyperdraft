// Where the head is on a foe's cut-out (final/vigil/wiki/foe.<foe>.webp, 480 px on its longer side): the square his sign
// is cut from (skin/render/wiki.ts writes sign.<foe>.webp, stop-figure.tsx `FoeSign` shows it), in px of the cut-out. For
// those who are nearly as broad as they are high, or have something over their head; of the others it is the top of it, as
// broad as they are.

export type HeadBox = { readonly x: number; readonly y: number; readonly side: number };

const SOLDIER: HeadBox = { x: 118, y: 0, side: 136 };
const ATTENDANT: HeadBox = { x: 28, y: 14, side: 136 };
export const HEADS: Readonly<Partial<Record<string, HeadBox>>> = {
  brute: { x: 142, y: 0, side: 156 },
  trooper: SOLDIER,
  sergeant: SOLDIER,
  front_trooper: SOLDIER,
  deep_trooper: SOLDIER,
  bailiff: { x: 50, y: 0, side: 216 },
  attendant: ATTENDANT,
  crater_attendant: ATTENDANT,
  deep_attendant: ATTENDANT,
  mummer: { x: 146, y: 0, side: 190 },
  // His nose with it, as long as his face is high.
  critic: { x: 210, y: 8, side: 200 },
  oathless: { x: 134, y: 0, side: 140 },
  cook: { x: 144, y: 48, side: 154 },
  prizefighter: { x: 28, y: 0, side: 118 },
  // Of the two of them the left one, with his hat.
  brother: { x: 37, y: 34, side: 66 },
  // All of his ruff, his rod and his train to either side of it.
  lord: { x: 194, y: 0, side: 140 },
  // Her collar stands up round her face, and her coat's tail is wide.
  villain: { x: 58, y: 0, side: 110 },
  // All mouth, at the end of it that goes first.
  crawler: { x: 36, y: 66, side: 155 },
  swarm_mother: { x: 20, y: 129, side: 180 },
};
