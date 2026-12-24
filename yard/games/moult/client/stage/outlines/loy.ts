// Perkin Loy, a different boss each time: whatever she broke, with a small man in it. He is the same in all of them: thin,
// a step back before the step forward, weight on the right foot, an old gauntlet on his left hand.

import { copper, doorOpen, doorShut, robberCrab } from "./hasp.ts";
import type { Draw, Pen } from "./pen.ts";
import { face, foot } from "./pen.ts";

/** The gauntlet he has kept, too big for his hand. */
const gauntlet = (p: Pen, x: number, y: number, turn = 0): void => p.put(x, y, 1, () => { p.mass(-4.4, 3, -4.4, 3, -5, -3, -4, -9, -1.4, -14, 0, -9, 2, -14, 4.4, -8, 4.6, -2, 4, 3, 4, 3); p.gap(() => p.limb(-6, 0, 0.8, 6, 0, 0.8)); }, turn);
/** His legs under a shell that is not his, `high` to the hip: the left drawn back, the weight on the right. */
const legs = (p: Pen, x: number, high: number, k = 1): void => {
  p.limb(x - 2 * k, high, 9 * k, x - 9 * k, high * 0.52, 7 * k, x - 7 * k, 4, 4.6 * k);
  foot(p, x - 5 * k, 0, 13 * k, 4.6 * k);
  p.limb(x + 4 * k, high, 9 * k, x + 13 * k, high * 0.55, 7 * k, x + 22 * k, 4, 4.6 * k);
  foot(p, x + 24 * k, 0, 13 * k, 4.6 * k);
};
/** His neck and his head out of the front of it. */
const looksOut = (p: Pen, x: number, y: number, r: number, turn = 0): void => p.over(() => { p.limb(x + r * 0.9, y - r * 1.7, r * 0.9, x + r * 0.2, y - r * 0.5, r * 0.95); face(p, x, y, r, turn); }, 1.4);

/** The King's: plates that go up out of the picture, one arm of it hauled on ropes, and in the slit of the breastplate a small man, hauling. */
const inKing = (p: Pen, up: boolean): void => {
  for (const [u, d] of [[24, 1], [-20, -1]] as const) {
    p.mass(u - 17, 34, u - 17, 34, u - 15, 20, u - 15, 9, u + 15, 9, u + 16, 22, u + 18, 34, u + 18, 34);
    p.over(() => p.mass(u - 19, 34, u - 16, 45, u, 50, u + 17, 45, u + 20, 34, u + 1, 28), 1.4);
    p.over(() => p.mass(u + 17 + d, 0, u + 17 + d, 0, u + 18, 8, u + 10, 13, u - 12, 12, u - 29, 5, u - 32, 0, u - 32, 0), 1.4);
  }
  p.over(() => p.mass(-46, 58, -46, 58, -50, 40, -50, 40, 54, 40, 54, 40, 50, 58, 50, 58, 0, 62), 1.4);
  p.gap(() => { for (const x of [-26, 0, 28]) p.limb(x * 0.9, 61, 1.2, x, 38, 1.2); });
  p.over(() => p.mass(-42, 59, -42, 59, -56, 84, -58, 116, -40, 142, 46, 142, 64, 116, 60, 84, 46, 59, 46, 59, 0, 54), 1.6);
  p.gap(() => { p.whip(-44, 64, 1.2, -50, 92, 1.4, -44, 130, 1.2); p.whip(48, 64, 1.2, 54, 92, 1.4, 50, 130, 1.2); p.whip(24, 60, 1.2, 30, 92, 1.4, 28, 130, 1.2); });
  // The slit, and him in it, both hands over his head on the rope.
  p.gap(() => p.mass(-19, 62, -25, 76, -23, 92, -9, 106, 6, 92, 9, 76, 3, 62));
  p.mass(-20, 62, -15, 70, -11, 76, -2, 76, 3, 68, 4, 61, -8, 58);
  p.limb(-6, 75, 4, -8, 79, 4);
  face(p, -9.4, 84, 5.6);
  p.limb(-11, 74, 4, -18, 82, 3.4, -17, 92, 2.8);
  p.limb(-1, 74, 4, 4, 82, 3.4, -3, 95, 2.8);
  p.limb(-24, 96, 1.4, 6, 95, 1.4);
  // The arm, hung on its ropes; `up`, it is hauled to the top of the window and the claw stands open over her.
  if (up) {
    p.over(() => p.limb(-52, 108, 24, -84, 122, 20, -100, 104, 18), 1.6);
    p.over(() => p.put(-101, 101, 1, () => p.mass(-10, 0, -10, 0, -16, -14, -27, -34, -27, -54, -13, -42, -3, -25, 4, -25, 9, -38, 21, -51, 23, -33, 15, -15, 10, 0, 10, 0), -24), 1.6);
  } else {
    p.over(() => p.limb(-52, 104, 24, -80, 96, 20, -92, 70, 18), 1.6);
    p.over(() => p.mass(-82, 70, -82, 70, -80, 54, -78, 36, -84, 20, -86, 40, -92, 46, -98, 28, -110, 14, -112, 34, -106, 56, -101, 70, -101, 70), 1.6);
  }
  p.over(() => p.mass(-32, 98, -34, 124, -54, 134, -74, 122, -78, 98, -78, 98, -54, 106), 1.6);
  p.gap(() => p.whip(-80, 108, 1.2, -56, 118, 1.3, -32, 110, 1.2));
  if (up) return;
  p.limb(-92, 72, 1.6, -98, 140, 1.6);
  p.limb(-104, 60, 1.6, -112, 140, 1.6);
};
const king: Draw = (p) => inKing(p, false);

/** Number Nine's: in the doorway, the jaws held up before him like two clubs, the door still on its hinge. */
const numberNine: Draw = (p) => {
  doorOpen(p);
  legs(p, -2, 34, 0.86);
  p.mass(-9, 60, -13, 52, -10, 42, -8, 32, 8, 32, 11, 44, 13, 54, 8, 61, 0, 63);
  p.over(() => { p.limb(-7, 55, 6, -15, 42, 5, -26, 40, 4); gauntlet(p, -28, 41, -90); }, 0.9);
  // The front of her for a hood: the dome with its eyes over his brow, a jaw down each side of his face.
  p.limb(3, 60, 6, 0, 68, 6);
  face(p, -1.4, 73, 7);
  p.over(() => p.mass(-20, 80, -16, 90, -6, 93, 6, 93, 16, 90, 20, 80, 10, 78, 0, 80.6, -10, 78), 1);
  p.gap(() => { for (const x of [-7.6, -2.6, 2.6, 7.6]) p.round(x, 87.6, 1.3); });
  for (const s of [-1, 1]) p.over(() => { p.mass(s * 9.6, 80, s * 20, 82, s * 22, 70, s * 19, 60, s * 13, 58, s * 10.6, 68); p.whip(s * 17, 61, 4.4, s * 18, 52, 3.6, s * 13, 45, 1.2); }, 1);
  p.over(() => { p.limb(-22, 72, 8, -39, 84, 7, -47, 62, 5.4, -44, 48, 3.6); p.limb(22, 72, 8, 32, 82, 7, 41, 62, 5.4, 39, 48, 3.6); }, 1.2);
};

/** The Robber's: the great split back over him, its legs trailing, its claws on his arms. */
const robber: Draw = (p) => {
  p.put(0, 22, 0.86, () => robberCrab(p));
  p.gap(() => p.mass(-15, 62, -18, 76, -8, 88, 8, 88, 18, 76, 15, 62, 13, 40, -13, 40));
  p.mass(-8, 66, -11, 56, -9, 44, -8, 34, 8, 34, 9, 46, 11, 58, 8, 67);
  legs(p, 0, 36, 1);
  p.limb(2, 66, 6, 0, 71, 6);
  face(p, -1.4, 77, 7);
};

/** The Victualler's: his cap and his coat, and no more than a face and two thin wrists to fill them. */
const victualler: Draw = (p) => {
  p.mass(-36, 46, -40, 60, -33, 74, -15, 79, 15, 79, 33, 74, 40, 60, 36, 46);
  p.gap(() => { p.mass(-12, 82, -9, 72, 0, 67, 9, 72, 12, 82); p.whip(-22, 70, 1, -18, 58, 1.1, -20, 46, 1); p.whip(22, 70, 1, 18, 58, 1.1, 20, 46, 1); p.whip(0, 66, 1, 1, 56, 1.1, 0, 46, 1); });
  p.limb(2, 66, 6.4, 0, 78, 6.4);
  face(p, -1, 85, 8.6);
  p.over(() => p.mass(-12, 87, -12, 87, 12, 89, 12, 89, 12, 102, 17, 109, 8, 115, -7, 115, -17, 109, -11, 101), 1);
  p.gap(() => p.limb(-14, 92, 1, 14, 93.4, 1));
  copper(p);
  p.over(() => p.mass(28, 74, 40, 72, 58, 62, 58, 62, 54, 53, 54, 53, 36, 58), 1.2);
  p.limb(54, 57, 4, 64, 55, 3.4);
  p.round(66, 55, 3);
  p.over(() => p.mass(-28, 74, -40, 72, -52, 60, -52, 60, -46, 52, -46, 52, -34, 58), 1.2);
  p.limb(-48, 57, 4, -56, 66, 3.4);
  p.limb(-58, 24, 2.4, -58, 98, 2.4);
  p.whip(-58, 97, 2.4, -64, 101, 2.2, -64, 116, 1.2);
  p.whip(-58, 97, 2.4, -52, 101, 2.2, -52, 116, 1.2);
  p.over(() => p.put(-58, 71, 0.9, () => gauntlet(p, 0, 0)), 0.8);
};

/** The Stag's: the horns over his head and the wing-cases down his back. */
const stag: Draw = (p) => {
  legs(p, 8, 44, 1.1);
  for (const [x, k, u] of [[26, 50, 60], [34, 66, 82]] as const) p.limb(x, 54, 5, k, 58, 4, u, 30, 2.4, u + 4, 22, 1.2);
  p.mass(-6, 78, 8, 88, 30, 86, 50, 70, 62, 46, 62, 26, 52, 24, 36, 34, 14, 46, -2, 54);
  p.gap(() => { p.whip(6, 80, 1.2, 30, 66, 1.4, 58, 28, 1.2); });
  p.over(() => p.mass(-16, 72, -14, 86, 2, 92, 12, 84, 10, 62, -4, 58), 1.4);
  // The head plate over him, and the two horns with their points.
  p.over(() => p.mass(-36, 92, -34, 102, -20, 106, -8, 100, -6, 88, -16, 82, -30, 84), 1.4);
  p.over(() => { p.whip(-32, 100, 8, -54, 112, 7, -76, 106, 6, -88, 90, 4, -86, 82, 1.6); p.limb(-58, 110, 5, -56, 98, 1.6); p.limb(-84, 98, 4, -94, 104, 1.4); }, 1.2);
  p.whip(-28, 88, 7, -46, 90, 6, -62, 84, 5, -70, 72, 3.4, -67, 66, 1.4);
  p.limb(-50, 89, 4.4, -49, 80, 1.4);
  looksOut(p, -20, 72, 7.2);
  p.over(() => { p.limb(-4, 58, 6, -22, 50, 5); gauntlet(p, -24, 52, -70); }, 1.1);
};

/** The Wallfish's: he carries the coil on his back, and the soft part of it is gone. */
const wallfish: Draw = (p) => {
  legs(p, -2, 38, 1.1);
  p.mass(-18, 40, -12, 74, 8, 98, 40, 104, 72, 90, 84, 62, 76, 36, 54, 24, 24, 24, 0, 30);
  p.gap(() => { p.whip(-10, 36, 1.4, 6, 74, 1.7, 40, 88, 1.8, 66, 70, 1.8, 64, 44, 1.7, 42, 36, 1.6, 24, 48, 1.5, 30, 64, 1.4, 44, 62, 1.3, 46, 52, 1.2); });
  // The mouth of the shell, and him in it.
  p.gap(() => p.mass(-22, 30, -30, 48, -26, 70, -10, 78, 0, 62, 0, 40, -8, 28));
  p.mass(-10, 64, -15, 54, -12, 42, -8, 32, 4, 32, 6, 46, 5, 60, -2, 67);
  p.over(() => { p.limb(-5, 64, 6, -13, 70, 6); face(p, -17, 76, 7.4, 10); }, 1.2);
  // The dart, which is his to hold now.
  p.limb(-14, 40, 2, -78, 58, 2);
  p.plate(-74, 60.6, -73, 53.6, -96, 63.4);
  p.over(() => { p.limb(-6, 58, 6, -14, 46, 5, -28, 45, 4); gauntlet(p, -30, 46, -100); }, 1.1);
};

/** The Hornet's: her wings and her striped hind body behind him, her jaws over his brow. */
const hornet: Draw = (p) => {
  p.mass(6, 78, 6, 78, 30, 98, 66, 112, 88, 110, 84, 98, 54, 82, 14, 70);
  p.gap(() => { p.whip(12, 78, 1, 40, 94, 1.1, 82, 106, 1); p.whip(30, 82, 0.9, 54, 90, 1, 80, 100, 0.9); });
  p.over(() => p.mass(8, 70, 8, 70, 36, 80, 70, 84, 86, 78, 76, 70, 44, 66, 14, 62), 1);
  legs(p, 0, 42, 1.1);
  p.mass(10, 60, 22, 64, 42, 58, 60, 42, 68, 22, 70, 8, 60, 14, 44, 24, 26, 34, 14, 46);
  p.gap(() => { for (const [x, y, u, v] of [[24, 68, 20, 38], [36, 66, 32, 28], [48, 60, 44, 20], [60, 48, 54, 14]] as const) p.whip(x, y, 2.4, (x + u) / 2 + 3, (y + v) / 2, 2.6, u, v, 2.4); });
  p.mass(-12, 74, -16, 62, -12, 48, -8, 40, 10, 40, 14, 54, 14, 68, 6, 78, -4, 79);
  p.over(() => { p.limb(-1, 78, 6, -7, 84, 6); face(p, -10, 89, 7.4, 8); }, 1);
  // Her face pushed up on his head like a hat of iron: the great eyes, the feelers, the jaws down each side.
  p.over(() => { p.mass(-19, 92, -22, 100, -14, 110, 0, 110, 6, 100, 3, 92, -8, 97); p.whip(-18, 94, 4, -24, 86, 3.4, -21, 79, 1.4); }, 1);
  p.gap(() => p.mass(-17, 100, -13, 106, -7, 105, -8, 98, -13, 96));
  p.whip(-16, 107, 2, -28, 118, 1.8, -44, 112, 1.4);
  p.whip(-6, 110, 2, -12, 122, 1.8, -28, 122, 1.4);
  p.over(() => { p.limb(-9, 70, 6.4, -26, 62, 5, -40, 68, 4); gauntlet(p, -42, 69, -104); }, 1);
  for (const [x, k, u, v] of [[8, 26, 34, 20], [10, 20, 18, 14]] as const) p.limb(x, 52, 3, k, 36, 2.6, u, v, 1.4);
};

/** The Dor's: its wing cases for a cloak, its rake of a head for a hood, and its arms on his. */
const dor: Draw = (p) => {
  legs(p, 6, 44, 1.1);
  p.mass(-4, 84, 14, 98, 40, 92, 58, 72, 62, 46, 54, 26, 40, 20, 26, 26, 10, 44, 0, 62);
  p.gap(() => { p.whip(6, 90, 1, 38, 74, 1.2, 50, 48, 1.2, 42, 24, 1); p.whip(0, 80, 0.9, 26, 66, 1.1, 34, 46, 1.1, 28, 30, 0.9); });
  p.over(() => p.mass(-14, 70, -14, 84, 0, 88, 12, 80, 12, 58, 0, 48, -10, 54), 1.2);
  looksOut(p, -16, 80, 7.4);
  p.over(() => p.mass(-30, 90, -36, 94, -44, 88, -44, 88, -43, 93, -43, 93, -49, 93, -49, 93, -45, 99, -45, 99, -48, 104, -48, 104, -38, 104, -26, 110, -8, 106, 2, 96, -4, 88, -18, 90), 1.1);
  p.over(() => { p.limb(-4, 66, 8, -26, 62, 7, -46, 42, 5); for (const t of [0.35, 0.65, 0.95]) p.plate(-26 - 20 * t, 62 - 20 * t, -34 - 20 * t, 58 - 20 * t, -29 - 20 * t, 56 - 20 * t); }, 1.1);
  p.over(() => { p.limb(0, 58, 6.4, -18, 46, 5); gauntlet(p, -20, 47, -80); }, 1.1);
};

/** Forty-legs': its rings one under another down his back and trailing behind him, with so many of their legs. */
const fortyLegs = (pairs: number): Draw => (p) => {
  const rings: readonly (readonly [number, number])[] = [[2, 98], [12, 92], [20, 83], [25, 73], [27, 62], [27, 51], [28, 40], [32, 30], [39, 21], [48, 15], [59, 12], [70, 12], [81, 14], [91, 19], [99, 27]];
  const left = new Set([...rings.keys()].sort((a, b) => ((a * 7) % 15) - ((b * 7) % 15)).slice(0, pairs));
  const leg = (i: number, side: 1 | -1): void => {
    const [x, y] = rings[i]!, a = rings[Math.max(0, i - 1)]!, b = rings[Math.min(rings.length - 1, i + 1)]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (-(b[1] - a[1]) / l) * side, ny = ((b[0] - a[0]) / l) * side;
    p.limb(x, y, 4.4, x + nx * 12, y + ny * 12, 3.8); if (left.has(i)) p.limb(x + nx * 12, y + ny * 12, 3.6, x + nx * 25 + 3, Math.max(1, y + ny * 25 - 5), 1.4);
  };
  rings.forEach((_, i) => { leg(i, 1); leg(i, -1); });
  legs(p, -2, 42, 1.1);
  p.mass(-14, 74, -17, 60, -13, 48, -10, 38, 8, 38, 12, 52, 12, 66, 5, 77, -5, 79);
  for (const [i, r] of [...rings.entries()].reverse()) p.over(() => p.round(r[0], r[1], 8.4, 7.4), 0.9);
  p.over(() => { p.limb(-3, 77, 6, -8, 84, 6); face(p, -11, 89, 7.4, 6); }, 1);
  p.over(() => { p.mass(-24, 95, -26, 104, -12, 111, 4, 108, 10, 100, 4, 94, -10, 98); p.whip(-20, 104, 2.4, -36, 120, 2, -58, 116, 1.2); p.whip(-10, 109, 2.4, -20, 126, 2, -42, 128, 1.2); }, 1);
  p.over(() => { p.limb(-10, 68, 6.4, -28, 60, 5, -42, 66, 4); gauntlet(p, -44, 67, -104); }, 1);
};

/** The Upholsterer's: her wings and her short banded hind body behind him, her fur for a collar, her shears over his brow, and the leaf on his arm for a shield. */
const upholsterer: Draw = (p) => {
  p.mass(8, 82, 28, 108, 66, 116, 86, 104, 72, 90, 40, 78, 14, 74);
  p.gap(() => { p.whip(14, 82, 0.9, 42, 97, 1, 76, 105, 0.7); p.whip(34, 90, 0.8, 48, 85, 0.8, 70, 91, 0.7); });
  p.over(() => p.mass(10, 60, 24, 70, 46, 64, 60, 46, 60, 26, 48, 14, 36, 16, 24, 28, 12, 44), 1);
  p.gap(() => { p.whip(24, 67, 1.6, 28, 48, 1.8, 22, 34, 1.6); p.whip(37, 67, 1.6, 42, 44, 1.8, 32, 21, 1.6); p.whip(49, 60, 1.6, 53, 38, 1.8, 44, 15, 1.6); });
  legs(p, 0, 42, 1.1);
  p.mass(-13, 72, -16, 60, -12, 48, -9, 38, 9, 38, 13, 52, 13, 66, 6, 77, -5, 79);
  p.over(() => { for (const [x, y, u, v] of [[-17, 72, -24, 64], [-12, 68, -16, 58], [-5, 66, -6, 56], [3, 66, 5, 56], [10, 69, 16, 60]] as const) p.plate(x - 5, y + 6, u, v, x + 5, y + 4); p.mass(-20, 75, -14, 81, 0, 83, 14, 79, 17, 71, 4, 66, -12, 67); }, 1);
  p.over(() => { p.limb(-3, 77, 6, -8, 84, 6); face(p, -11, 89, 7.4, 6); }, 1);
  p.over(() => { p.mass(-22, 96, -23, 104, -14, 111, 2, 109, 8, 100, 4, 93, -8, 98); p.plate(-20, 100, -34, 98, -42, 89, -31, 92, -20, 94); p.whip(-17, 107, 2.2, -28, 120, 1.9, -46, 114, 1.4); p.whip(-7, 110, 2.2, -14, 124, 1.9, -31, 124, 1.4); }, 1);
  p.over(() => p.put(-34, 46, 1, () => {
    p.round(0, 0, 16, 26);
    p.gap(() => { p.whip(0, -23, 1, 1, 0, 1.5, 0, 23, 1); for (const y of [-14, -4, 6, 15]) { p.whip(0, y, 1.1, 7, y + 4, 0.9, 12, y + 9, 0.6); p.whip(0, y, 1.1, -7, y + 4, 0.9, -12, y + 9, 0.6); } });
  }, 10));
  p.over(() => { p.limb(-10, 70, 6.4, -20, 60, 5.4, -30, 62, 4.4); gauntlet(p, -31, 63, -96); }, 1);
};

/** The Porter's: its back for a pack with the hooks round it, two of its legs hanging down behind, its beak over his brow and one claw on his arm. */
const porter: Draw = (p) => {
  for (const [x, y, k, h, f] of [[44, 52, 72, 58, 82], [36, 44, 56, 42, 62]] as const) { p.limb(x, y, 6, k, h, 5, (k * 2 + f) / 3 + 1, h * 0.5, 4); p.limb((k * 2 + f) / 3 + 1, h * 0.5, 4, f, 6, 1.8); }
  legs(p, 0, 42, 1.1);
  p.over(() => p.mass(-10, 82, 0, 98, 22, 106, 46, 100, 62, 80, 60, 56, 44, 42, 22, 38, 4, 46, -4, 62));
  for (const [x, y, u, v] of [[4, 100, 0, 111], [18, 104, 17, 116], [33, 104, 37, 115], [48, 97, 56, 106], [58, 84, 69, 90]] as const) p.whip(x, y, 2.6, u, v, 2.1, u + 4, v + 3.2, 1.6, u + 6.2, v - 0.6, 1.1);
  p.over(() => p.mass(-14, 72, -17, 60, -13, 48, -9, 38, 6, 38, 8, 52, 6, 66, 1, 77, -7, 78), 1);
  p.over(() => { p.limb(-5, 77, 6, -10, 84, 6); face(p, -13, 89, 7.4, 6); }, 1);
  p.over(() => { p.mass(-36, 92, -36, 92, -24, 98, -14, 108, 0, 108, 6, 98, 2, 93, -10, 98, -22, 95); }, 1);
  p.limb(-14, 104, 3, -20, 113, 2.6); p.round(-21, 116, 3.6); p.gap(() => p.round(-22, 117, 1.3));
  p.over(() => { p.limb(-9, 69, 6.4, -28, 58, 5.4, -42, 66, 5); p.put(-42, 66, 1, () => { p.mass(5, -5, 5, -5, -5, -7, -13, -2, -22, 4, -22, 4, -12, 4, -8, 3, -14, 9, -14, 9, -4, 8, 5, 5, 5, 5); }, -20); }, 1);
};

/** Hers, as it was eleven years ago: the same plates, the crusher, a whole left claw; and a thin neck out of the collar. */
const her = (p: Pen, open: boolean): void => {
  for (const [x, u] of [[9, 26], [-7, -20]] as const) {
    p.limb(x, 44, 16, u, 25, 12);
    p.over(() => p.mass(u - 8, 26, u - 6, 33, u + 2, 35, u + 9, 29, u + 8, 18, u + 6, 6, u - 6, 6, u - 8, 16), 1);
    p.over(() => foot(p, u + 4, 0, 22, 7), 0.9);
  }
  p.mass(-22, 74, -26, 62, -19, 50, -22, 38, -22, 38, 24, 38, 24, 38, 20, 52, 27, 64, 23, 76, 10, 83, -10, 83);
  p.gap(() => { for (const y of [53, 47.6, 42.6]) p.whip(-28, y - 1.6, 1.1, 0, y + 1.6, 1.1, 30, y - 1.6, 1.1); if (open) p.mass(-2, 86, -2, 86, 6, 86, 6, 86, 8, 70, 4, 60, 6, 50, 0, 58, -3, 70); });
  p.over(() => { p.limb(21, 70, 13, 33, 56, 11, 26, 44, 9); p.mass(20, 46, 17, 34, 20, 22, 24, 33, 27, 20, 32, 32, 32, 45); }, 1);
  pauldron(p, 21, 74, 13);
  // The crusher, low and before him.
  p.over(() => { p.limb(-21, 68, 16, -36, 56, 15, -44, 46, 14); p.mass(-34, 48, -32, 34, -42, 20, -58, 14, -72, 18, -80, 26, -66, 26, -58, 32, -74, 34, -84, 42, -78, 48, -60, 52, -46, 56); }, 1.3);
  pauldron(p, -21, 75, 15);
};
const pauldron = (p: Pen, x: number, y: number, r: number): void => {
  p.over(() => p.mass(x - r, y - r * 0.5, x - r * 0.9, y + r * 0.5, x, y + r * 0.95, x + r * 0.9, y + r * 0.4, x + r, y - r * 0.7, x + r, y - r * 0.7, x, y - r * 0.35, x - r, y - r * 0.9), 1.1);
  p.gap(() => { p.whip(x - r * 1.1, y - r * 0.1, 1.1, x, y + r * 0.45, 1.1, x + r * 1.1, y - r * 0.16, 1.1); });
};
const inHers: Draw = (p) => { her(p, false); p.limb(0, 80, 6, -1, 88, 6); face(p, -2.4, 94, 6.8); };
/** Her cast from this very fight: split down the back, and he has got in where she got out. */
const inCast: Draw = (p) => {
  her(p, true);
  p.over(() => { p.limb(5, 72, 7, -2, 87, 6); face(p, -5, 93, 6.8, 6); }, 1);
  // The boathook.
  p.limb(6, 34, 2.2, -112, 74, 2.2);
  p.whip(-104, 71, 2.2, -110, 64, 2.2, -104, 59, 1.4);
};

/** In a shirt, bent low, running, the gauntlet against his chest. */
const running: Draw = (p) => {
  p.limb(16, 46, 11, 34, 34, 8, 58, 44, 5.4);
  p.put(59, 45, 1, () => foot(p, 0, -3, 15, 5), 96);
  p.limb(10, 44, 11, -14, 36, 8, -6, 8, 5.4);
  foot(p, -4, 0, 16, 5.4);
  p.mass(-22, 78, -30, 66, -18, 52, -4, 38, 4, 30, 4, 30, 14, 34, 28, 34, 38, 44, 38, 44, 28, 58, 12, 74, -4, 84);
  p.gap(() => { p.limb(12, 33, 1, 14, 46, 0.9); p.limb(24, 35, 1, 20, 48, 0.9); });
  p.limb(-18, 80, 8, -26, 84, 8);
  face(p, -33, 86, 9.6, 24);
  p.over(() => { p.limb(-2, 74, 8, 16, 62, 6, 34, 72, 4.4); p.round(36, 73, 3.6); }, 1);
  p.over(() => { p.limb(-18, 72, 8, -14, 54, 6, -26, 54, 5); gauntlet(p, -27, 53, -150); }, 1);
};
/** On the floor, his knees drawn up. Nothing on him but the shirt and the glove. */
const sitting: Draw = (p) => {
  p.mass(-14, 128, -22, 112, -16, 84, -10, 50, -12, 0, -12, 0, 34, 0, 34, 0, 38, 30, 32, 76, 22, 114, 6, 134);
  p.limb(0, 130, 13, -4, 142, 13);
  face(p, -7, 158, 17);
  p.over(() => { p.limb(16, 14, 24, -34, 68, 17, -50, 8, 11); foot(p, -46, 0, 30, 10); }, 1.8);
  p.over(() => { p.limb(20, 12, 24, -18, 78, 17, -30, 8, 11); foot(p, -26, 0, 30, 10); }, 1.8);
  p.over(() => { p.limb(12, 112, 16, 6, 76, 12, -30, 82, 9); p.put(-32, 84, 2.1, () => gauntlet(p, 0, 0, -40)); }, 1.8);
};

export const LOY: Readonly<Record<string, Draw>> = {
  "loy-king": king, "loy-king/lifts": (p) => inKing(p, true), "loy-number-nine": numberNine, "loy-number-nine/shut": doorShut, "loy-robber": robber, "loy-victualler": (p) => p.put(0, 0, 0.92, () => victualler(p)), "loy-stag": (p) => p.put(0, 0, 0.96, () => stag(p)),
  "loy-wallfish": wallfish, "loy-hornet": (p) => p.put(0, 0, 0.94, () => hornet(p)), "loy-dor": (p) => p.put(0, 0, 0.96, () => dor(p)), "loy-forty-legs": fortyLegs(15), "loy-upholsterer": upholsterer, "loy-porter": porter, ...Object.fromEntries(Array.from({ length: 15 }, (_, n) => [`loy-forty-legs/${n}`, fortyLegs(n)])), "loy-her": inHers, "loy-cast": inCast, "loy-open": running, loy: (p) => p.put(0, 0, 0.57, () => sitting(p)),
};
