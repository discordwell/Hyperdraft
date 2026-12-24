import * as T from 'three';
import { P, random } from './palette.ts';
import { fineCloth, both, box, cord, egg, group, loft, mesh, plate, rod, type Pt } from './materials.ts';

// A pinned width of fabric with deep lengthwise folds. Torn fibres follow
// the last row of triangles, including the places where the hem has split.
export function hanging(p: T.Object3D, dye: number, width: number, top: number, bottom: number,
                        z: number, rough: number, flare = 1, sweep = 0) {
  const r = random(Math.abs(top*177+bottom)), verts: number[] = [], ix: number[] = [];
  const cols = fineCloth()?48:20, rows = fineCloth()?20:7;
  const nicks = Array.from({ length: cols+1 }, () => r()**5*rough);
  const point = (j: number, i: number): Pt => {
    const u = j/cols*2-1, t = i/rows;
    const cut = nicks[j]!+rough*(.32*Math.cos(13*u)+.75*Math.max(0, 1-Math.abs(u-.4)*16));
    const x = u*width*(1+(flare-1)*t)+t*t*sweep+.53*Math.sin(i*.39+j*.38);
    const wave = 1.18*Math.sin(9*u+t)+.68*Math.cos(18*u-t*3)+.27*Math.sin(u*36);
    return [x, top+(bottom-top)*t+t**8*cut, z+wave*(.61+t)-u*u*2.1+1.15*Math.sin(6*t)];
  };
  for (let i = 0; i <= rows; i++) for (let j = 0; j <= cols; j++) {
    verts.push(...point(j, i));
    const a = i*(cols+1)+j, b = a+cols+1;
    if (i<rows && j<cols) ix.push(a, b, a+1, a+1, b, b+1);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
  g.setIndex(ix); g.computeVertexNormals(); mesh(p, dye, g);
  for (let j = 1; j<cols; j += 2) {
    const [x, y, a] = point(j, rows);
    rod(p, dye, [x, y+.7, a], [x-r()*.54, y-r()*rough*.75, a+.21], .16, .035, 5);
  }
  return (x: number,y: number) => point(Math.round(x*cols/48), y*rows/20);
}

// Pairs of shaped lames ride over one another. Each has a turned lower lip
// and an arris down the middle. The gorget is the widest part of the neck.
export function harness(parent: T.Object3D, arm: boolean, lower: boolean) {
  const g = group(parent);
  const r = arm ? (lower ? 6.72 : 7.08) : (lower ? 7.47 : 8.31);
  const w = lower ? .65 : .87;
  loft(g, P.iron, [[0, r*.83, r*.82], [4, r, r], [8, r*.94, r*1.09], [15, r*w, r*.83], [20, r*w, r*w]], .84, .026);
  // Tapered vambraces and greaves. Subtle raised fluting converges at the cuff.
  for (let j = -2; j <= 2; j++) {
    const x = j*r*.29;
    cord(g, j%2 ? P.nickel : P.steel, [[x, 3, r*(1-.05*j*j)], [x*.97, 8, r*(1.09-.048*j*j)],
      [x*w, 15, r*(.85-.05*j*j)], [x*w, 19, r*w*(1-.048*j*j)]], j === 0 ? .48 : .28);
  }
  const c = group(g);
  if (!lower) { c.position.y = 0; c.rotation.z = .084; }
  for (let j = 0; j<3; j++) {
    const y = j*2.69-1.5, a = r*(1.05+.04*j);
    loft(c, P.iron, [[y, a, a], [y+.72, a+.4, a+.4], [y+3.26, a*.887, a*.89]], .84, .018);
    loft(c, j === 1 ? P.bronze : P.nickel, [[y, a+.1, a+.1], [y+.54, a+.47, a+.47]], .84, .018);
    for (const s of both) egg(c, P.brass, s*a*.74, y+1.6, a*.71, .47);
  }
  if (lower) {
    const joint=group(g);
    joint.name=arm?'future:elbow-ram':'future:knee-lines';
    cord(joint,P.deep,[[-r*.76,-3,0],[-r*1.29,1,1],[-r*1.25,7,2],[-r*.71,14,1]],1.18);
    for(const y of [1,4,7]) rod(joint,P.steel,[-r*1.28,y,1.6],[-r*1.28,y+.62,1.6],1.41);
    if(arm) {
      rod(joint,P.iron,[r,-2,1],[r,9,1],2.23);
      rod(joint,P.silver,[r,9,1],[r,16,1],1);
      rod(joint,P.bronze,[r,8,1],[r,9,1],2.32);
      box(joint,P.iron,r-2,16,1,6,3,3);
    }
    egg(g, P.iron, 0, 0, 0, r*1.03, 6, r*1.08);
    plate(g, P.iron, [[-r*.8, -1], [0, -6], [r*.8, -1], [r*.61, 3], [0, 5], [-r*.61, 3]], r*.69, 1, .51);
    rod(g, P.nickel, [0, -6, r*.76], [0, 5, r*1.08], .71, .23, 6);
  }
  loft(g, P.nickel, [[17, r*w+.35, r*w+.72], [18, r*w+.6, r*w+.89], [19, r*w, r*w+.57]]);
  return g;
}

export function sabaton(p: T.Group) {
  loft(p, P.iron, [[-6.9, 6, 11, 0, 3], [-5.5, 6.43, 11, 0, 3], [-2, 6.19, 10, 0, 2], [2, 5.6, 7], [6, 5, 5]], .64);
  loft(p, P.shadow, [[-6.9, 6.5, 11, 0, 3], [-5.52, 6.5, 11.1, 0, 3]], .64);
  for (let i = 0; i<5; i++) {
    const z = 3+i*2.33, y = 1.1-i*.94, w = 6.32-i*.39;
    loft(p, P.iron, [[-5.41, w, 3, 0, z], [y, w+.22, 3.4, 0, z], [y+1.6, w-.55, 3.1, 0, z]], .72);
    cord(p, P.nickel, [[-w, y, z], [0, y+.31, z+3.49], [w, y, z]], .39);
  }
}

export function gauntlet(g: T.Group) {
  box(g, P.iron, 1, 0, 0, 8.8, 10, 7, 2);
  for (let i = 0; i<4; i++) {
    const y = 3.72-i*2.5;
    for (let j = 0; j<3; j++) {
      const x = 2.6-j*3.15;
      const a = box(g, P.iron, x, y, 3.22-j*.27, 3.59, 2.33, 3.24, .8);
      a.rotation.y = .37-j*.44;
      rod(g, P.nickel, [x-1, y+.94, 4.62-j*.39], [x+1.32, y+.94, 4.62-j*.39], .21);
    }
    egg(g, P.bronze, 3.55, y, 4.9, .45);
  }
  rod(g, P.iron, [4, 4, 0], [3.38, 1, 5], 1.95, 1.53);
  rod(g, P.nickel, [3.38, 1, 5], [1.34, -1.33, 5.7], 1.55, 1.17);
  g.scale.setScalar(1.22);
}
