import { Skin } from "./engraving.ts";
import { type Knot, random, type Rig } from "./forms.ts";

// Vertebrae taper away from a pierced cranium. The near and far ribs
// sweep off the column into the sediment on opposite sides of the spine.
export function remains(r: Rig, x: number, base: number, sx: number, sy: number) {
  const g = r.pivot(r.root, x, base, -726);
  g.scale.set(sx, sy, Math.abs(sx));
  const rand = random(203);
  r.tube(g, [[-167, 5, 0, 2], [-78, 43, 0, 9], [7, 91, -2, 10], [91, 107, 0, 12], [168, 74, 0, 10]], 143, 0, .49);
  for (let i = 0; i < 22; i++) {
    const t = i / 21, u = t * 307 - 151, b = Math.sin(t * 2.21), d = 5 + 5 * b;
    const y = 5 + 93 * b * b + 11 * b;
    r.ball(g, [u, y, 0], [d * .79, d * 1.16, d], 195, 0, .46, -.24);
    r.tube(g, [[u, y, 0, d * .61], [u - 4, y + d * 1.35, 0, d * .45], [u - 11, y + d * 2.5, 0, .58]], 163, 0, .36);
    if (i >= 5 && i <= 18) {
      for (const s of [-1, 1]) {
        const f = s === 1 ? 1 : -.53, a = 52 * f * b;
        const arc: Knot[] = [[u, y, 3 * s, 5.6], [u - a * .55, y - 6, 24 * s, 5.4], [u - a, y * .58, 46 * s, 4.7], [
          u - a * .93,
          12,
          56 * s,
          3.6,
        ], [u - a * .76, -8, 52 * s, 1]];
        r.tube(g, arc, s > 0 ? 204 : 127, 0, .59);
      }
    }
    if (i % 4 !== 2) {
      const ground = i % 3 === 0;
      for (let j = 0; j < 5; j++) {
        r.light(
          g,
          [u + rand() * 21 - 11, ground ? rand() * 8 + 9 : y + rand() * 9 + 4, 18],
          1.9 + rand() * 2.68,
          .84,
        );
      }
    }
  }
  r.ball(g, [167, 68, 0], [42, 39, 48], 199, 0, .7, -.46);
  r.ball(g, [178, 68, 41], [18, 19, 11], 78, Skin.shadow, .42);
  r.ball(g, [172, 69, 47], [11, 13, 5], 65, Skin.flat, 0);
  r.tube(
    g,
    [[145, 89, 21, 6], [175, 94, 28, 13], [212, 63, 23, 15], [258, 36, 7, 10], [318, 15, 0, 2]],
    209,
    0,
    .51,
  );
  r.tube(g, [[162, 37, 9, 14], [201, 38, 27, 11], [232, 39, 15, 6], [274, 23, 0, 1]], 187, 0, .52);
  r.tube(g, [[137, 47, 27, 13], [179, 19, 16, 9], [239, 14, 11, 7], [301, 14, 0, 3]], 197, 0, .6);
  for (let j = 0; j < 72; j++) {
    const t = rand(), a = rand();
    r.light(g, [-156 + t * 415, 4 + rand() * 13, 61], 2.12 + a * 3.13, .92);
  }
}
