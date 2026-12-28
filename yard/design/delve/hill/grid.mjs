// The hill as a grid of blocks, and the names of what can be in one.
//
// Row 0 is the turf. Under it come five layers of rock, each five rows deep, and under each layer a shelf two rows high that no
// pick opens: only the rooms in it lead down. At the foot is the hall.

export const W = 15, BANDS = 5, ROWS = 5, SHELF = 2;
/** The first row of a layer, and of the shelf under it. */
export const bandAt = (b) => 1 + b * (ROWS + SHELF), shelfAt = (b) => bandAt(b) + ROWS;
export const HALL_Y = bandAt(BANDS), HALL_H = 4, H = HALL_Y + HALL_H;

/** What a cell is. `HOLLOW` is open ground that does not touch hers yet. */
export const R = { OPEN: 0, EARTH: 1, STONE: 2, SLATE: 3, LOOSE: 4, SPRING: 5, KEG: 6, CART: 7, HOLLOW: 8, ROOM: 9, HALL: 10 };
/** What is in it. In a room's cells the number is `ROOM_0` and the room's own. */
export const HAS = { ORE: 1, GOLD: 2, GEODE: 3, MOSS: 4, CHEST: 5, LAMP: 6, ANVIL: 7, HEAP: 8, SLEEPER: 9, MINER: 10, /** A thick seam, in slate. */ SEAM: 11 };
export const ROOM_0 = 100;
/** What is hers as soon as it lies open. */
export const TAKEN = [HAS.ORE, HAS.GOLD, HAS.GEODE, HAS.MOSS, HAS.CHEST, HAS.LAMP, HAS.ANVIL, HAS.HEAP, HAS.SEAM];
/** A heap of ore: what a geode or a block of a thick seam holds, what lies beside a sleeper, what a miner carries. */
export const HEAP = 3;
export const ORE_IN = { [HAS.ORE]: 1, [HAS.GEODE]: HEAP, [HAS.HEAP]: HEAP, [HAS.SEAM]: HEAP };

/** How far her lamp lights, how far something glints; and that again with the better lamp. */
export const NEAR = 2, FAR = 4, FARTHER = 6;

const per = (make) => { const kept = new Map(); return (i, r = 0) => { const k = i * 16 + r; let v = kept.get(k); if (v === undefined) kept.set(k, (v = make(i, r))); return v; }; };
/** The cells that share a side with one: above, left, right, below. */
export const sides = per((i) => {
  const x = i % W, out = [];
  if (i >= W) out.push(i - W);
  if (x > 0) out.push(i - 1);
  if (x < W - 1) out.push(i + 1);
  if (i + W < W * H) out.push(i + W);
  return out;
});
/** The cells `r` blocks round one, itself with them, the corners off. */
export const round = per((i, r) => {
  const x = i % W, y = Math.floor(i / W), out = [];
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++)
    if (x + dx >= 0 && x + dx < W && y + dy >= 1 && y + dy < H && dx * dx + dy * dy <= r * r + 1) out.push(i + dy * W + dx);
  return out;
});
