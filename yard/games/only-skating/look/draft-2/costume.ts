import { apron, cuirass, hanging } from './armour.ts';
import { keeper } from './bones.ts';
import type { Group, Object3D } from 'three';
import { both, box, egg, loft, rod, cord, plate, ring, group } from './materials.ts';
import { P } from './palette.ts';

function pack(p: Object3D, book: boolean) {
  const g = group(p, book ? -11 : 6, book ? 17 : 14, book ? -14 : -12); g.rotation.z = book ? .21 : -.23;
  if (book) {
    box(g, P.bark, 0, 0, 0, 22, 17, 8, 2);
    box(g, P.hide, 0, -.9, -3, 22, 13, 5, 1.6);
    box(g, P.bronze, 0, 0, -6, 4, 17, 1, .3);
    box(g, P.wax, 1, 9, 0, 18, 12, 3, .5);
    box(g, P.sulphur, 1, 9, -1.6, 18, 13, .37);
    for (let i = 0; i<5; i++) rod(g, P.ash, [-8, 10+i, 1.43], [6, 10+i, 1.43], .18);
    box(g, P.ochre, -8, 10, 0, 1, 10, 3.34, .38);
    for (let i = 0; i<4; i++) box(g, P.ash, 9.33, 10+i*.63, 0, .42, .13, 2.6);
    rod(g, P.hide, [-10, 6, -5], [10, 6, -5], 1.3);
  } else {
    loft(g, P.khaki, [[-13, 4, 2], [-11, 9, 5], [-2, 10, 4], [7, 6, 3], [11, 2, 2], [16, 6, 4]], .79, .16, 1);
    ring(g, P.hide, 0, 11, 0, 2.74, 1, true);
  }
}
function sash(p: Object3D, bulk = false) {
  const z = bulk ? 14 : 11;
  for (const s of both) {
    rod(p, P.hide, [s*11, 26, 3], [s*11, 22, z], 2);
    box(p, P.hide, s*7, 13, z, 3, 21, 1, .43, -s*.39);
    box(p, P.brass, s*7, 13, z+.6, 3.5, 2, .8, .28, -s*.39);
  }
}
function belt(p: Object3D, w: number, d: number) {
  loft(p, P.boot, [[-1, w, d], [3, w, d]], .66);
  box(p, P.brass, 0, 1, d, 6, 4.4, 1, .31);
  box(p, P.hide, 0, 1, d+.8, 4, 2.8, .65, .17);
  for (const s of both) for (let i = 0; i<2; i++) {
    const x = s*(6.6+i*5), z = d-i*2.44;
    box(p, P.hide, x, -1, z, 4.76, 6.3, 3, .52);
    box(p, P.bark, x, .38, z+1.72, 4.82, 2.67, .87, .25);
    egg(p, P.brass, x, -.38, z+2.17, .49);
  }
}
export function dress(p: Group, id: string, dye: number, split: boolean, rank = 0) {
  const teen = id === 'scuff', old = id === 'wheels', lord = id === 'alabaster', bone = lord || id === 'attendant',
    brute = id === 'greedygut', knight = id === 'unbending', levy = id === 'levy', dealer = id === 'velvet', devil = id === 'bailiff';
  if (knight) { cuirass(p, split, rank); return; }
  if (bone) { keeper(p, lord); return; }
  rod(p, brute ? P.green : devil ? P.bruise : P.skin, [0, 25, 0], [0, 38, 1], 4.3, 3.15);
  if (brute) {
    loft(p, P.green, [[-10, 17, 12], [2, 23, 18], [11, 25, 20], [24, 27, 18], [32, 28, 14], [37, 19, 12], [39, 9, 9]], .89, .018);
    for (const s of both) {
      box(p, P.scrap, s*20, 29, 10, 13, 14, 13, 1, .39*s);
      box(p, P.iron, s*23, 23, 16, 8, 10, 3, .5, -.24*s);
      for (let i = 0; i<3; i++) egg(p, P.steel, s*(16+i*4), 30, 16.97, 1.09);
    }
    apron(p);
    belt(p, 24, 18);
    return;
  }
  if (teen) {
    loft(p, dye, [[-10, 16, 13], [-7, 17, 13], [-4, 16, 12], [1, 15, 11], [4, 13, 10], [11, 14, 11], [21, 16, 11], [26, 14, 10], [30, 8, 8]], .86, .044, 1.1);
    cord(p, P.moss, [[0, -10, 13], [0, 7, 10.83], [0, 21, 11.5], [0, 29, 9]], .81);
    for (const s of both) {
      box(p, P.moss, s*8, -2, 11.21, 8, 8, 2, .76, s*.13);
      box(p, P.teal, s*8, 1, 12.1, 9, 3, 2, .41, s*.13);
      egg(p, P.brass, s*8, .53, 13.24, .53);
    }
    for (let i = -10; i <= 10; i++) {
      rod(p, P.moss, [i, -7, 12.1], [i+.46, -10+1.47*Math.sin(i*7), 12.8], .24, .09);
    }
    box(p, P.fern, -7, 10, 10.5, 6, 4.4, 1, .3, -.22);
    const repair = group(p, 8.3, 14, 9.72);
    repair.rotation.set(.05, .346, -.2);
    box(repair, P.moss, 0, 0, 0, 7.6, 8.4, 1.3, .61);
    for (const d of both) for (let i = -2; i <= 2; i++)
      rod(repair, P.fleece, [d*3.52, i*1.48, .71], [d*2.58, i*1.48+.31, .72], .16);
    pack(p, true);
    cord(p, P.hide, [[-13, 28, -6], [-12, 28, 7], [-5, 20, 11], [12, 4, 9], [14, 0, 2]], 1.83);
    box(p, P.brass, -5, 19, 12.57, 5.3, 4, 1, .4, .81);
    egg(p, P.moss, 0, 26, -7, 16, 10, 11);
    for (let i = 0; i<22; i++) {
      const t = i*.286;
      egg(p, i%3 ? P.fleece : P.linen, 12*Math.sin(t), 29.3-1.9*Math.cos(t), 10*Math.cos(t)-.71, 4, 2.9+Math.sin(i*2), 3.14);
    }
    for (const s of both) rod(p, P.wax, [s*4, 28, 11], [s*5, 19+s*2, 12.3], .31);
    return;
  }
  const w = old ? 14 : levy ? 12.8 : 10;
  loft(p, dye, [[-5, w+1, 10], [0, w, 9], [6, w-1, 8], [20, w+2, 9], [26, w+2, 9], [29, 8, 6]], .75, .02);
  // Two hanging skirts leave the legs free.
  for (const s of both) {
    const tail = group(p, s*.4, 0, 0); tail.scale.x = s;
    const hem = levy ? -24 : old ? -20 : -33;
    loft(tail, dye, [[hem, 9, 14, 10, -4], [hem+6, 8.4, 13.6, 9.8, -3], [-6, w*.59, 11, 7, -1], [2, w*.52, 9, w*.48, 0]], .77, .082, devil ? 6.3 : levy ? 3.1 : 2.46);
    if (devil || levy) {
      const strip = group(tail, 10, 0, 6.21);
      hanging(strip, dye, 5, -1, hem, 3, devil ? 9 : 4, 1.65, 1);
    }
    if (old) continue;
    const lapel = lord ? P.aged : dealer ? P.silk : levy ? P.fern : devil ? P.vein : P.dusk;
    plate(tail, lapel, [[2, 9], [12, 23], [9, 23], [12, 28], [7, 30]], 9, 1, .36);
    for (let i = 0; i<5; i++) egg(tail, devil ? P.silver : P.brass, 3.2, 14-i*3.71, 9.72, .78);
  }
  if (!old) plate(p, dealer ? P.silver : P.boot, [[-6, 28], [6, 28], [0, 14]], 8.88, .56);
  if (dealer) {
    box(p, P.iron, 0, 25, 10, 4, 4, 1, .5);
    plate(p, P.velvet, [[0, 14], [-2, 20], [-1, 24], [1, 24], [2, 20]], 10, .5);
  }
  if (bone || dealer) {
    ring(p, lord ? P.silver : P.brass, 0, 27, 0, 6.51, .89, true);
    if (bone) for (let i = 0; i<5; i++) rod(p, P.bronze, [-2, 18+i*2, 10], [2, 18+i*2, 10], .42);
  }
  if (levy) { pack(p, false); sash(p); belt(p, 15, 10); }
  if (old) {
    loft(p, P.ochre, [[11, 17, 13], [16, 19, 14], [24, 19, 13]], .83, .052, 1.16);
    loft(p, P.sulphur, [[14, 19, 15], [21, 20, 15], [26, 19, 15], [33, 9, 10]], .87, .064, 4);
    for (let i = -16; i <= 16; i++) {
      const z = 15.4-.021*i*i;
      rod(p, i%2 ? P.sulphur : P.ochre, [i, 17, z], [i-.6, 8+Math.sin(i*3)*2, z-.76], .37, .2);
    }
    cord(p, P.sulphur, [[-12, 27, 8], [-3, 24, 16], [6, 26, 14], [13, 30, 8]], 1.84);
    ring(p, P.bronze, -5, 24, 16.86, 2.14, .49);
  }
  if (devil) {
    for (const s of both) plate(p, P.purple, [[s*5, 21], [s*21, 41], [s*12, 22]], -2, 4);
    cord(p, P.vein, [[0, 0, -8], [21, -19, -11], [35, -25, -6], [46, -14, 1], [45, 3, 6]], 1.8);
    plate(p, P.horn, [[45, 0], [39, 6], [43, 15], [48, 6]], 5, 2);
  }
}
