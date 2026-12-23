// Her picture and its numbers, and nowhere else: another picture (another flank, folds in place of ribs) gets its own numbers here, and no other line of code changes.
// All in dots of the picture, whose bow is on the right.
export type Flank = {
  /** the picture, a file of `art/`: the openings in it are cut clean through */ picture: string; w: number; h: number;
  /** the five lanes, from the bow on: where a blow lands and her wound opens */ lanes: readonly (readonly [number, number])[];
  /** the line of her back, from the stern on: arms grow out of it between the first of these places and the last */ back: readonly (readonly [number, number])[];
  /** where her containers lie, seen through the openings: the far edge by the stern, the floor, how many beside and above one another, and how large each is */ hold: { x: number; floor: number; across: number; up: number; w: number; h: number };
  /** the skin an arm grows out of */ skin: readonly [number, number, number];
};
export const FLANK: Flank = {
  picture: 'whale', w: 1490, h: 434,
  lanes: [[958, 292], [788, 304], [612, 304], [436, 300], [274, 280]],
  back: [[180, 78], [233, 40], [270, 30], [376, 30], [480, 24], [536, 8], [592, 12], [640, 32], [736, 32], [806, 36], [936, 34], [1070, 38], [1200, 40], [1271, 46]],
  hold: { x: 190, floor: 268, across: 5, up: 4, w: 186, h: 51 },
  skin: [0.80, 0.64, 0.62],
};
