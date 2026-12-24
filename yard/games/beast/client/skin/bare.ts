import * as THREE from 'three';
import type { Piece, Point } from './kit.ts';
import { sides } from './kit.ts';
import { loft, type Fold, type Man } from './man.ts';

// Somebody with nothing on, on the bones of man.ts (2026-12-24): for the numbers that are, or were, people. How much muscle
// he has and how starved he is say most of who he is.
const { sin, cos, abs, max, min, exp, PI } = Math;
const bump = (x: number, wide: number): number => exp(-((x / wide) ** 2));

/** `muscle` and `lean`, 0 to 1: how much he has on his bones, and how much of them is to be seen. */
export type Flesh = { readonly skin: number; readonly dark?: number; readonly nail?: number; readonly muscle?: number; readonly lean?: number; readonly feet?: boolean; readonly legs?: boolean };

export const chestFold = (muscle: number, lean: number): Fold => (a, _t, up) => {
  const front = max(0, sin(a)), back = max(0, -sin(a)), x = cos(a);
  return front * (muscle * (1.1 * bump(up - 16.4, 2.6) * (bump(abs(x) - .5, .34) - .5 * bump(x, .1)) + .5 * bump(x, .42) * (up < 12 && up > -3 ? abs(sin(up * .82 + .4)) - .45 : 0) - .6 * bump(x, .08) * (up < 13 ? 1 : 0)))
    + lean * (.55 * sin(up * 2.3) * abs(x) ** .5 * bump(up - 13, 5) - 1.3 * front * bump(up - 3, 4) - .5 * bump(x, .1) * front)
    + back * (-.7 * bump(x, .1) + muscle * .5 * bump(abs(x) - .5, .3) * bump(up - 17, 4) + lean * .5 * bump(x, .09) * abs(sin(up * 1.5)));
};

export function bare(him: Man, { skin, muscle = .4, lean = .3, feet = true, legs = true, dark = skin, nail = dark }: Flesh): void {
  const thin = 1 - .3 * lean, m = 1 + .22 * muscle;
  him.chest.shape(skin, loft([[-4, 7.8 * thin, 5.2 * thin], [3, 7.6 * thin, 5 * thin], [9, 9 * (1 - .12 * lean), 6 * (1 - .12 * lean)], [15, 10.8 * m * .95, 6.7 * m * .96], [19.4, 11.6 * m * .95, 5.8], [22.4, 8.6 * m * .95, 4.6, -.3], [24.8, 4.6 * m, 4.1, -.4], [28.6, 3.2 * m, 3.5, -.2]], { round: 44, steps: 6, fold: chestFold(muscle, lean) }), 0, 0, 0);
  him.pelvis.shape(skin, loft([[-7, 5, 4.4], [-3, 8 * thin, 5.8 * thin, -.3], [2, 8.2 * thin, 5.8 * thin], [7, 7.7 * thin, 5.2 * thin]], { round: 28, steps: 4 }), 0, 0, 0);
  sides.forEach((_, k) => {
    him.arms[k]!.shape(skin, loft([[3.4, 1.4, 1.5], [2, 3.2 * m, 3.3 * m], [-1.6, 3.9 * m * thin, 3.9 * m * thin], [-5, 3.2 * thin * m, 3.3 * thin * m], [-9.6, 3 * thin * m, 3.4 * thin * m, .4 * muscle], [-14, 2.3, 2.5], [-17, 2.2, 2.4], [-18.2, 1.2, 1.4]], { round: 20, steps: 4 }), 0, 0, 0);
    him.fores[k]!.shape(skin, loft([[1.6, 1.4, 1.5], [0, 2.3, 2.4], [-3.4, 2.9 * thin * m, 2.7 * thin * m], [-9, 2 * thin * m, 2 * thin * m], [-13.6, 1.6, 1.5]], { round: 20, steps: 4 }), 0, 0, 0);
    if (!legs) return;
    him.thighs[k]!.shape(skin, loft([[4, 2, 2.4], [2, 4.4, 4.8], [-3, 5.2 * thin * m, 5.6 * thin * m], [-11, 4.6 * thin * m, 5.2 * thin * m, .5], [-19, 3.4 * thin * m, 3.8 * thin * m, .3], [-23.6, 3, 3.3], [-26, 1.8, 2.2]], { round: 24, steps: 4 }), 0, 0, 0);
    him.shins[k]!.shape(skin, loft([[2.4, 1.8, 2], [0, 2.9, 3.1, .3], [-5, 3 * thin * m, 3.7 * thin * m, -.9], [-11, 2.6 * thin, 3 * thin, -.8], [-18, 1.7, 1.9, -.2], [-22.6, 1.9, 2.4], [-23.6, 1.4, 1.8]], { round: 22, steps: 4 }), 0, 0, 0);
    if (feet) foot(him.feet[k]!, k === 0 ? -1 : 1, skin, nail);
  });
}

/** A foot with nothing on it, its ankle at 0. */
export function foot(piece: Piece, side: number, skin: number, nail: number): void {
  piece.shape(skin, loft([[-4.2, 1.2, 1.2, 3.4], [-3.2, 1.9, 2, 3], [0, 1.9, 2.7, 2.2], [3.4, 2.2, 2, 3], [6.4, 2.6, 1.3, 3.9], [8.4, 2.5, .9, 4.3], [9, 1.6, .5, 4.5]], { round: 20, steps: 4 }).rotateX(PI / 2), 0, 0, 0);
  for (let j = 0; j < 5; j++) { const x = (j - 2) * 1.02 * -side, big = j === 0 ? 1.05 : .62, z = 9 - j * .42; piece.ball(skin, x, -4.5, z, big * .8, big * .62, big * 1.4); piece.ball(nail, x, -4, z + big, big * .5, .2, .45); }
}

/** A hand of long fingers that run out into claws or into nothing: `long` each finger, `wide` its spread. */
export function claws(hand: Piece, side: number, skin: number, claw: number, long: number, { thick = .62, wide = 1, bend = .3, tip = .16 }: { thick?: number; wide?: number; bend?: number; tip?: number } = {}): void {
  hand.shape(skin, loft([[-6, 1.5, 1.4], [-4.2, 1.4, 1.2], [-2, 2, 1], [.6, 2.4, .9], [2, 2.1, .7]], { round: 16, steps: 3 }), 0, 0, 0);
  for (let k = 0; k < 4; k++) {
    const x = (k - 1.5) * 1.15, l = long * [.86, 1, .95, .78][side < 0 ? 3 - k : k]!, out = (k - 1.5) * .18 * wide;
    const at = (u: number): Point => [x + out * l * u, 1.4 + l * u * cos(bend * u), l * sin(bend * u) * .9 * u];
    const line = new THREE.CatmullRomCurve3([0, .25, .5, .75, 1].map(u => new THREE.Vector3(...at(u))));
    const g = new THREE.TubeGeometry(line, 12, 1, 8), p = g.getAttribute('position'), v = new THREE.Vector3(), c = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { const u = Math.floor(i / 9) / 12; line.getPoint(u, c); v.fromBufferAttribute(p, i).sub(c).multiplyScalar(u < .45 ? thick * (1 - .2 * u) : thick * (1 - .2 * u) * max(tip, 1 - (u - .45) / .55)); p.setXYZ(i, c.x + v.x, c.y + v.y, c.z + v.z); }
    g.computeVertexNormals(); hand.shape(claw, g, 0, 0, 0);
  }
  hand.cord(skin, thick, [-side * 1.6, -2.4, .3], [-side * (2.6 + .16 * long), -.4 + .12 * long, .8], [-side * (2.8 + .2 * long), .3 * long, 1.2]);
}
void min;
