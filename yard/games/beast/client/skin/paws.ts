// The Beast's paws and his face where a card's picture shows no more of him than that (scenery.ts, props.ts): the shapes of
// the drawn one's hands, in his own colours since 24 December 2026, with fur along them and dark pads on what they hold with.

import * as THREE from 'three';
import { Piece, chalk, coat, grape, ink, lilac, plum, pool, teal, white, type Point } from './kit.ts';

const FUR = coat(0xe0964c, -.6, .07), PALE = coat(0xf5be76, -.6, .08), DEEP = coat(0xb26d32, -.6, .04), PAD = coat(0x4b2b1f, -.25, .03), SHINE = coat(0x7a4f3c, -.1, .05), HOODIE = coat(0x14908b, -.7, .05), HEM = coat(0x1fb0a8, -.7, .05);
const HAIR = coat(0x5a3019, -.4, .04), HORN = coat(0xe9dab6, -.2, .08), IRIS = coat(0x4aa3d8, -.1, .2);
/** The light tufts between the dark in the drawn one's hair, and the shine on his fingertips: both are written into the shapes. */
const TUFT = 0x934387, TIP_SHINE = 0xff96db;
const AS: ReadonlyMap<number, number> = new Map([[plum, FUR], [TUFT, PALE], [grape, DEEP], [lilac, PAD], [TIP_SHINE, SHINE], [teal, HOODIE], [pool, HEM]]);

/** From so thick on it is an arm, whose fur lies down to the hand; what is thinner is a finger, whose fur lies out to its tip. Both are drawn from the hand outwards. */
const ARM = 10;

export class Paws extends Piece {
  override shape(color: number, geometry: THREE.BufferGeometry, left: number, up: number, depth: number, tilt = 0): void {
    super.shape(AS.get(color) ?? color, geometry, left, up, depth, tilt);
  }

  // The drawn one's fingertips are bright beads: his are fur as the rest of him, with a pad on the side that is seen.
  override ball(color: number, left: number, up: number, depth: number, width: number, height = width, thick = width, tilt = 0): void {
    if (color !== chalk) return super.ball(color, left, up, depth, width, height, thick, tilt);
    super.ball(FUR, left, up, depth, width, height, thick, tilt);
    super.ball(PAD, left, up - .1 * height, depth + .5 * thick, .7 * width, .76 * height, .62 * thick, tilt);
  }

  override cord(color: number, radius: number, ...path: Point[]): void {
    super.cord(color, radius, ...path);
    if (color === plum && radius > 5) this.fur(radius, path);
  }

  // The drawn one's arms have a comb of locks on either edge: his have fur all round (`fur`).
  override tuft(color: number, ...lock: [left: number, up: number, depth: number, width: number, length: number, tilt: number]): void {
    if (color !== plum && color !== TUFT) super.tuft(color, ...lock);
  }

  /** Locks along it, on the edges that stand against what is behind and on the side to us. */
  private fur(radius: number, path: readonly Point[]): void {
    const curve = new THREE.CatmullRomCurve3(path.map((at) => new THREE.Vector3(...at))), arm = radius >= ARM, long = arm ? radius * 1.25 : radius * .85, many = Math.max(3, Math.round(curve.getLength() / (long * .46)));
    const at = new THREE.Vector3(), on = new THREE.Vector3();
    for (let k = 0; k <= many; k++) {
      const u = (k + .5) / (many + 1);
      curve.getPointAt(u, at);
      curve.getTangentAt(u, on);
      const flat = Math.hypot(on.x, on.y);
      // What points at us shows its end, and no edge of it is an edge of the picture.
      if (flat < .45) continue;
      const [x, y] = [on.x / flat, on.y / flat], down = arm ? -1 : 1;
      for (const [side, before] of [[-.92, .15], [-.45, .86], [.1, .98], [.55, .8], [.95, .1]] as const) {
        const wild = Math.sin(k * 7.3 + side * 11) * .16, [ox, oy] = [-y * side, x * side], lean = .24 + .3 * Math.abs(side), dx = x * down + ox * lean + wild * ox, dy = y * down + oy * lean + wild * oy;
        super.tuft((k * 2 + Math.round(side * 3)) % 4 === 0 ? TUFT : plum, at.x + ox * radius * .84, at.y + oy * radius * .84, at.z + before * radius * .8, long * .24, long * (1 + wild), Math.atan2(-dx, dy));
      }
    }
  }
}

/** What such a piece has besides his hands: his own come in their place (hands.ts). */
export class Things extends Piece {
  override shape(color: number, geometry: THREE.BufferGeometry, left: number, up: number, depth: number, tilt = 0): void {
    if (!AS.has(color)) super.shape(color, geometry, left, up, depth, tilt);
  }

  // The drawn one's fingertips.
  override ball(color: number, ...at: [left: number, up: number, depth: number, width: number, height?: number, thick?: number, tilt?: number]): void {
    if (color !== chalk) super.ball(color, ...at);
  }
}

/** His face, small and flat enough for a page: horns, the hair swept over, blue eyes, the grin and the short beard. `s`: half how wide his head is. */
export function hisFace(p: Piece, x: number, y: number, z: number, s: number): void {
  const at = (color: number, dx: number, dy: number, dz: number, w: number, h: number, d: number, tilt = 0): void => p.ball(color, x + dx * s, y + dy * s, z + dz * s, w * s, h * s, d * s, tilt);
  for (const side of [-1, 1]) {
    p.cord(HORN, .13 * s, [x + side * .62 * s, y + .72 * s, z], [x + side * .95 * s, y + .98 * s, z], [x + side * .92 * s, y + 1.32 * s, z]);
    p.cord(HORN, .06 * s, [x + side * .93 * s, y + 1.24 * s, z], [x + side * .84 * s, y + 1.5 * s, z]);
  }
  at(HAIR, 0, .5, -.05, .92, .62, .3); at(FUR, 0, 0, 0, 1, .98, .34);
  // His fur stands out round his cheeks and under his beard.
  for (let k = 0; k < 24; k++) { const a = Math.PI * (.32 + k * .059), low = Math.max(0, -Math.cos(a)); p.tuft(low > .75 ? HAIR : k % 3 === 0 ? PALE : FUR, x + Math.sin(a) * .97 * s, y + Math.cos(a) * (.94 + .1 * low) * s, z, .17 * s, (.34 + .06 * (k % 2)) * s, -a - .35 * Math.sin(a) * Math.sign(Math.cos(a) || 1)); }
  // Swept up and over to one side.
  for (const [dx, dy, w, h, tilt] of [[-.42, .86, .5, .26, .5], [.02, 1.0, .56, .28, .18], [.46, .9, .46, .24, -.36]] as const) at(HAIR, dx, dy, .16, w, h, .26, tilt);
  at(HAIR, 0, -.56, .1, .84, .5, .3); at(PALE, 0, .12, .18, .8, .56, .24);
  at(ink, 0, -.3, .36, .62, .32, .1); at(white, 0, -.18, .42, .58, .13, .08);
  for (const side of [-1, 1]) {
    at(white, side * .3, .32, .4, .23, .26, .1); at(IRIS, side * .27, .31, .47, .125, .145, .06); at(ink, side * .26, .31, .52, .06, .07, .03);
    p.cord(HAIR, .075 * s, [x + side * .52 * s, y + .68 * s, z + .4 * s], [x + side * .3 * s, y + .76 * s, z + .44 * s], [x + side * .1 * s, y + .66 * s, z + .44 * s]);
  }
  at(PAD, 0, .07, .5, .22, .14, .12);
}
