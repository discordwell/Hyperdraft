import * as T from 'three';
import { group, box, egg, loft, rod, ring, both, v, type Pt } from './materials.ts';
import { P } from './palette.ts';

export function limb(parent: T.Object3D, c: number, r: number, arm: boolean, lower: boolean, heavy: boolean) {
  const g = group(parent);
  loft(g, c, [[0, r*.88, r*.89], [2, r*1.04, r], [5, r, r], [9, r*.91, r*.92], [13, r*.82, r*.85],
    [15, r*.93, r*.96], [17, r*.81, r*.88], [20, r*.79, r*.81]], heavy ? .61 : .91, heavy ? .006 : .039);
  if (heavy) box(g, c, 0, .5, 0, r*1.9, r*1.53, r*1.8, 1.74);
  else egg(g, c, 0, 1, 0, r*.92, r*.89, r*.93);
  if (heavy) {
    for (const y of [3, 16]) loft(g, P.nickel, [[y-1, r*1.08, r*1.08], [y+.63, r*1.1, r*1.1], [y+1, r*.99, r]], .62);
    box(g, P.iron, 0, 10, r*.89, 1.55*r, 15, 2, .65);
    for (const s of both) for (const d of both) egg(g, P.brass, s*r*.55, 10+d*5, r+.17, .57);
  } else if (lower) {
    const cuff = arm ? c === P.teal ? P.moss : c === P.alabaster ? P.aged : P.boot : P.hide;
    loft(g, cuff, [[15, r*.95, r*.97], [18, r*.89, r*.91], [20, r*.89, r*.91]]);
    if (arm) ring(g, P.brass, 0, 16, 0, r*.94, .28, true);
  }
  return g;
}
const up = new T.Vector3(0, 1, 0);
export function join(g: T.Group, a: Pt, b: Pt) {
  const dir = v(b).sub(v(a)); g.position.set(...a);
  g.scale.y = dir.length()/20;
  g.quaternion.setFromUnitVectors(up, dir.normalize());
}

export function hand(g: T.Group, c: number, open: boolean, size: number) {
  g.scale.setScalar(size);
  box(g, c, 0, 0, 0, 5.41, 6.67, 4.6, 1.45);
  for (let i = 0; i<4; i++) {
    if (open) {
      const x = i*1.42-2.16;
      rod(g, c, [x, -1.71, 0], [x*1.47, -6.83+Math.abs(i-1), 1.13], .94, .74);
      rod(g, c, [x*1.47, -6.83+Math.abs(i-1), 1.13], [x*1.6, -7.96+Math.abs(i-1), 2.43], .74, .53);
      egg(g, c, x*1.47, -6.83+Math.abs(i-1), 1.13, .75);
    } else {
      box(g, c, -.83, 2.29-i*1.51, 1.81, 4.86, 1.56, 3.03, .61);
      egg(g, c, -2.67, 2.21-i*1.48, .65, 1.19, .8, 1.69);
      if (c === P.nickel || c === P.bronze) box(g, P.iron, -.85, 2.22-i*1.51, 3.29, .31, 1.31, .23, .08);
    }
  }
  egg(g, c, 2, 1.67, 1, 1.32);
  rod(g, c, [2, 1.67, 1], [open ? 4.6 : 1.72, open ? -2.62 : -1.78, 3.44], 1.25, 1.03);
}

export function boot(p: T.Group, sport: boolean, heavy: boolean, hoof: boolean, canvas=false) {
  if (hoof) {
    for (const s of both) box(p, P.horn, s*2.37, -.07, 2, 4.28, 8.84, 14, 1.25, .11*s);
    return;
  }
  if (!sport) {
    loft(p, heavy ? P.nickel : P.boot, [[1, 4.86, 6, 0, 1], [4, 4.74, 4.98], [7, 4.6, 4.89], [10, 5.3, 5.51]], .78);
    ring(p, heavy ? P.iron : P.hide, 0, 8, 0, 5.23, .75, true);
    for (let i = 0; i<3; i++) rod(p, heavy ? P.steel : P.bronze, [-3.8, 3+i*.91, 7-i], [3.8, 3+i*.91, 7-i], .37);
  }
  box(p, sport ? P.gum : P.tyre, 0, -3, 2, 10, 2.2, 17.24, .89);
  box(p, sport ? P.wax : P.nickel, 0, -2, 2, 10.14, 1.09, 17.34, .51);
  box(p, heavy ? P.iron : P.boot, 0, .06, 2, 9.87, 5, 16.92, 2.4);
  box(p, heavy ? P.nickel : P.hide, 0, 2.62, -1, 9.36, 6, 10, 1.1);
  if (heavy) box(p, P.iron, 0, 1, 6, 11, 5, 11, 1);
  if (sport) {
    box(p, canvas ? P.ash : P.moss, 0, 2, 3, 9.75, 3, 8, 1.25);
    for (let i = 0; i<4; i++) rod(p, P.wax, [-3.45, 4-i*.26, 3+i], [3.45, 4.46-i*.28, 3+i], .33);
  }
}
