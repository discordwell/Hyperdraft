// Where the head is on a foe's cut-out (final/vigil/wiki/foe.<foe>.webp, 480 px on its longer side): the square his sign
// is cut from (skin/render/wiki.ts writes sign.<foe>.webp, stop-figure.tsx `FoeSign` shows it), in px of the cut-out. Of
// one with no row here it is the top of him, as broad as he is.

export type HeadBox = { readonly x: number; readonly y: number; readonly side: number };

const SOLDIER: HeadBox = { x: 118, y: 0, side: 136 };
const ATTENDANT: HeadBox = { x: 28, y: 14, side: 136 };
export const HEADS: Readonly<Partial<Record<string, HeadBox>> & { readonly player: HeadBox }> = {
  // Her own (person.player.webp), on the title after a run won (last-runs.tsx).
  player: { x: 212, y: 0, side: 126 },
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
  // Inside his frame, with the nails he has in his mouth.
  framer: { x: 88, y: 38, side: 116 },
  // Of the two of them the left one, with his hat.
  brother: { x: 37, y: 34, side: 66 },
  // All of his ruff, his rod and his train to either side of it.
  lord: { x: 194, y: 0, side: 140 },
  // Her collar stands up round her face, and her coat's tail is wide.
  villain: { x: 58, y: 0, side: 110 },
  // All mouth, at the end of it that goes first.
  crawler: { x: 36, y: 66, side: 155 },
  swarm_mother: { x: 20, y: 129, side: 180 },
  // Those drawn in code (2026-12-24): the head where there is one, else what looks at her.
  bedtime: { x: 91, y: 12, side: 220 },
  bought: { x: 90, y: 0, side: 118 },
  giant: { x: 140, y: 40, side: 140 },
  huntsman: { x: 124, y: 2, side: 132 },
  inspector: { x: 78, y: 0, side: 183 },
  knight: { x: 162, y: 0, side: 150 },
  knight_captain: { x: 167, y: 0, side: 168 },
  lost: { x: 124, y: 102, side: 241 },
  many: { x: 80, y: 2, side: 146 },
  marshal: { x: 95, y: 0, side: 132 },
  provost: { x: 102, y: 2, side: 132 },
  old_no: { x: 95, y: 26, side: 257 },
  // His who stands on it, with the arm he has up.
  pay_wagon: { x: 176, y: 0, side: 140 },
  privateer: { x: 110, y: 6, side: 146 },
  quiet: { x: 76, y: 4, side: 183 },
  receiver: { x: 230, y: 4, side: 140 },
  seer: { x: 78, y: 58, side: 132 },
  shrine_walker: { x: 15, y: 7, side: 285 },
  sister: { x: 80, y: 2, side: 152 },
  town_clock: { x: 40, y: 22, side: 244 },
  wright: { x: 61, y: 0, side: 132 },
};
