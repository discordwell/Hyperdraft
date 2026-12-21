import * as T from 'three';
import { P } from './palette.ts';
import { both, box, egg, loft, rod, cord, plate, ring, group, type Pt } from './materials.ts';
import { hanging } from './armour.ts';

const alloy = P.tomb, enamel = P.rubbed;
function spar(p: T.Object3D, a: Pt, b: Pt, r: number) {
  rod(p, alloy, a, b, r, r*.71, 8);
  egg(p, alloy, ...a, r*1.4, r*1.34, r*1.45);
  rod(p, enamel, [a[0], a[1], a[2]+r*.84], [b[0], b[1], b[2]+r*.6], r*.29, r*.21, 6);
}

export function keeper(g: T.Group, lord: boolean, torn: boolean) {
  const blue = lord ? P.alabaster : P.blue, trim = lord ? P.aged : P.dusk;
  // Rear lining is visible through the rib cage. Split skirts leave daylight
  // between the shins. The keeper buttons the lower half of his coat.
  hanging(g, trim, 12.8, 28, -38, -7.5, 3.7, 1.4, 3);
  rod(g, P.iron, [0, -3, 0], [0, 40, 2], 1.56, 1.43);
  for (let i = 0; i <= 14; i++) {
    const y = i*2.5;
    rod(g, alloy, [0, y, 1], [0, y+1.94, 1], 2.49, 2.01, 8);
    box(g, enamel, 0, y, 2.64, 1.74, 1.52, 1.78, .29);
  }
  const core=group(g,0,22,9.3);
  core.name='future:chest-core';
  rod(core,P.deep,[0,0,-1],[0,0,1],3.29);
  ring(core,P.rubbed,0,0,1.1,2.92,.52);
  egg(core,P.ion,0,0,1.1,2.24,2.24,.9);
  egg(core,P.ice,0,0,1.85,1.4,1.4,.56);
  rod(g, alloy, [0, 15, 8], [0, 28, 8], 1.17, 1.63);
  for (const d of both) {
    const p = group(g); p.scale.x = d;
    spar(p, [1, 27, 7], [13, 26, 2], 1.43);
    plate(p, alloy, [[1, -4], [3, 2], [8, 4], [10, 1], [7, -5], [5, -7]], 0, 4, .42);
    for (let i = 0; i<6; i++) {
      const wide = 7.3+3.6*Math.sin(.59+i*.62), y = 25-i*2.61;
      cord(p, alloy, [[1, y, 1], [wide, y-1, 1], [wide-.7, y-2.6, 5], [3, y-2.3, 8], [.71, y-1.3, 8.3]], .95);
      cord(p, enamel, [[wide-.7, y-2.24, 5.7], [3, y-1.97, 8.62], [.71, y-.91, 9]], .34);
    }
    const coat = group(p);
    loft(coat, blue, [[-38, 5.6, 7, 13, -4], [-17, 4.44, 8, 10, -2], [5, 3.08, 7, 9, 0],
      [19, 3.84, 7.3, 12, 0], [26, 4.74, 8, 11, 0], [29, 3.41, 5, 9, 0]], .82, .071, 3.42);
    const inner = 1;
    plate(p, blue, [[inner, 5], [10, 17], [13, 19], [12, 2], [16, -35], [9, -37], [inner, -17]], 6.11, .83);
    plate(p, trim, [[inner, 5], [16, 23], [12, 24], [14, 30], [9, 32]], 8.23, 1, .24);
    for (let i = 0; i<8; i++) {
      const x = inner+1+Math.max(0, 3-i)*1.38;
      egg(p, P.brass, x, 12-3.72*i, 10.93, .9);
    }
    for (let j = 0; j<3; j++) rod(p, P.brass, [11+j*.8, 21, 9.36], [9+j*.8, 18, 9.31], .16);
  }
  // Fitted waist, swept skirt and double breasted front below the open neck.
  loft(g,blue,[[-37,16.2,11,1,-1],[-31,15.6,11],[-5,10.7,9],[9,9.5,9],[14,8,8]],.82,.048,torn?7:1.3);
  hanging(g,blue,9.1,11,-36,9.42,torn?11:1.4,1.43,1.3);
  cord(g,trim,[[.1,12,10],[.1,1,10.7],[.9,-13,11.1],[2,-35,11.9]],.29);
  if(torn) hanging(g,P.clay,13,-21,-37,10.1,10,1.25,2);
  if (lord) {
    loft(g, blue, [[-8, 9, 8], [3, 9, 8.1], [13, 9.3, 8.7], [17, 7.1, 8.1]], .8, .031);
    plate(g, P.deep, [[-8, 26], [0, 13], [8, 26]], 8.28, .49);
    ring(g, P.brass, 0, 26, 0, 6.71, .66, true);
  }
}

export function skeletalLimb(p: T.Group, arm: boolean, lower: boolean, lord: boolean) {
  const g = group(p);
  const r = arm ? 1.41 : 1.84;
  egg(g, P.iron, 0, 0, 0, r*1.76);
  for (const d of both) {
    const offset = lower ? 1.47 : 1;
    spar(g, [d*offset, 1, 0], [d*offset*.72, 20, 0], d<0 ? r*.64 : r);
    rod(g, P.brass, [d*offset, 2, 0], [d*offset, 3, 0], r*1.32);
  }
  if (!arm) {
    plate(g, alloy, [[-2.6, 1], [0, -3], [2.6, 1], [1.82, 4], [0, 6], [-1.82, 4]], 2, .88);
    rod(g, enamel, [0, 4, 3], [0, 16, 1.83], .48, .23);
  } else if (!lower || lord) {
    const end = lower ? 13 : lord ? 21 : 9;
    loft(g, lord ? P.alabaster : P.blue, [[-2, 3.47, 3.82], [1, 4.6, 4.52], [end-1, 3.61, 4], [end, 3.88, 4]], .84, .061, 1.13);
    ring(g, lord ? P.aged : P.brass, 0, end, 0, 3.94, .49, true);
  }
  return g;
}

export function talus(p: T.Group) {
  egg(p, alloy, 0, -.94, -1.76, 2.83, 3.12, 3.46);
  for (let j = -2; j <= 2; j++) {
    const z = 8.96-Math.abs(j)*.62;
    spar(p, [j*.89, .46, 0], [j*1.77, -2.51, z], 1.03);
    spar(p, [j*1.77, -2.51, z], [j*2.03, -3.24, z+3.13], .87);
    egg(p, P.nickel, j*2.03, -3.24, z+3.13, .82);
  }
}
export function grasp(g: T.Group, closed: boolean) {
  for (let j = 0; j<4; j++) {
    const y = 3-j*1.96, x = j*1.69-2.62;
    const pts: Pt[] = closed ? [[3.4, y, -2], [3, y, 1], [-.6, y, 1.48], [-3.1, y, .2], [-3.1, y, -2.51]]
      : [[x*.36, 2, 0], [x, -1, 0], [x*1.26, -5, 1.07], [x*1.41, -8, 2], [x*1.33, -9.46, 3.39]];
    for (let i = 0; i<4; i++) spar(g, pts[i]!, pts[i+1]!, i === 0 ? .86 : .61);
  }
  spar(g, [3.5, 2, 0], [3.64, -1.57, 2.23], .97);
  spar(g, [3.64, -1.57, 2.23], [1.69, -3.41, 2.8], .71);
}
