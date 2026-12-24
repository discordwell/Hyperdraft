import * as T from 'three';
import { P, random } from './palette.ts';
import { fineCloth, both, box, crack, cord, egg, group, loft, mesh, plate, ring, rod, type Pt } from './materials.ts';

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
export function cuirass(p: T.Group, split: boolean, rank = 0) {
  loft(p, P.shadow, [[-11, 15, 11], [5, 14, 12], [23, 22, 13], [30, 17, 10]]);
  for (let i = 0; i<4; i++) {
    const y = 1+i*3.29, w = 15.47+i*.95;
    loft(p, P.iron, [[y, w, 12.8], [y+.62, w+.54, 13.42], [y+4.2, w-.78, 12.53]], .79, .023);
    loft(p, P.nickel, [[y, w+.36, 13], [y+.61, w+.68, 13.6]], .79, .018);
  }
  loft(p, P.iron, [[10, 15, 13], [13, 19, 15], [20, 22.9, 16], [26, 23.3, 14], [30, 18, 11], [33, 11, 8]], .87, .022);
  for (const sign of both) {
    const q = group(p); q.scale.x = sign;
    for (let j = 0; j<5; j++) {
      const t = j/4;
      const line: Pt[] = [[1.2+8.7*t, 10+2*t, 13.2-1.1*t],
        [2+14*t, 19, 16.38-4.4*t*t], [2+18*t, 25, 14.85-5*t*t], [2+13*t, 30, 11-4*t*t]];
      cord(q, P.nickel, line, .68-j*.063);
      cord(q, P.shadow, line.map(([x, y, z]) => [x+.66, y, z]), .34);
    }
    // Tassets guard the outside of the thighs.
    const hip = group(q, 14, 0, 1);
    hip.rotation.z = .27; hip.rotation.y = .28;
    for (let i = 0; i<4; i++) {
      const a = -i*3.74;
      plate(hip, P.iron, [[-7, a+2], [6, a+1], [7, a-4], [-1, a-6.74], [-7, a-5]], 7+i*.42, 2.2, .58);
      cord(hip, P.nickel, [[-7, a-5, 9.51+i*.42], [-1, a-6.74, 9.51+i*.42], [7, a-4, 9.51+i*.42]], .38, false);
      egg(hip, P.brass, 4, a-2, 9.96+i*.42, .51);
    }
    // The clavicle ends in a short, angular collar. No shoulder dome.
    for (let i = 0; i<3; i++) {
      const a = 26-i*3;
      plate(q, P.iron, [[13, a+5], [17, a+6], [25, a+3], [28, a-2], [23, a-5], [18, a-2]], 5, 3, .74);
      rod(q, P.steel, [18, a+5.9, 8.35], [25, a+3, 8.35], .46);
      egg(q, P.brass, 24, a, 8.83, .69);
    }
  }
  for (let j = 0; j<3; j++) {
    const w = 16-j*2.2, y = 27.9+j*2.34;
    loft(p, P.iron, [[y, w, 12-j], [y+2, w-.6, 12-j], [y+4, w-3, 10-j]], .76, .021);
    loft(p, j === 2 ? P.bronze : P.nickel, [[y, w+.4, 12.6-j], [y+.59, w+.53, 12.7-j]], .76, .019);
  }
  const hoses=group(p);
  hoses.name='future:neck-cables';
  for(const d of both) {
    cord(hoses,P.deep,[[d*6,36,7],[d*10,32,10],[d*16,29,10],[d*20,25,8]],1.68);
    for(let j=0;j<4;j++) rod(hoses,P.nickel,[d*(9+2*j),33-j,10],[d*(9.6+2*j),32.6-j,10],1.81);
  }
  const wear = Math.sin(rank*2.41);
  for (let i = 0; i<4+Math.round(wear*2); i++) {
    const x = 4.5+i*1.31-1.67*wear;
    rod(p, P.deep, [x, 19, 16.95], [x+6, 25-i*.61, 13.91], .31, .05);
    rod(p, P.pewter, [x+.32, 19, 16.94], [x+6.32, 25-i*.61, 13.91], .11, .03);
  }
  // Two short lengths of old chain pin the half cloak across the chest.
  for (let j = 0; j<25; j++) {
    const u = (j-12)/12;
    ring(p, j%3 ? P.bronze : P.brass, u*17, 19+9*u*u, 17.35-7*u*u, 1.06, .29).rotation.y = j%2 ? 1.13 : .18;
  }
  hanging(p, P.shadow, 17, 27, -24, -10, 8, 1.3, 6);
  const seam = hanging(p, P.bone, 6.76, 2, -31+4*wear, 15.16, 6+3*wear, 1.25, 1.62-4*wear);
  for (const j of [3, 45]) cord(p, P.khaki, Array.from({ length: 20 }, (_, i) => {
    const [x, y, z] = seam(j, i); return [x, y, z+.26] as Pt;
  }), .24);
  box(p, P.hide, 0, 1, 14.9, 27, 4.21, 4, .75);
  box(p, P.bronze, 0, 1, 17.32, 6.61, 4.6, 1, .43);
  box(p, P.iron, 0, 1, 18, 4.9, 2.94, .6);
  if (split) crack(p, [[-19, 27, 18], [-12, 21, 18], [-12, 16, 18], [1, 11, 19], [-2, 6, 19], [17, -7, 21]], 1.45);
}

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

export function apron(p: T.Group, cook: boolean) {
  const hem = hanging(p, cook ? P.bone : P.khaki, cook ? 16 : 11, cook ? 29 : 24, cook ? -33 : -22, 21.28, 3, 1.33, 1);
  const r = random(197);
  for (let i = 0; i<119; i++) {
    const [x, y, z] = hem(2+Math.floor(r()*43), 1+Math.floor(r()*19));
    const d = r()**3;
    egg(p, i%2 ? P.stain : P.hide, x, y, z+.15, .16+d*.84, .27+d*1.38, .19);
  }
  for (const d of both) rod(p, P.hide, [10*d, 24, 20], [16*d, 32, 8], 1.52);
  for (let j = 0; j<8; j++) ring(p, P.scrap, 19+Math.sin(j*.72)*1.68, -2-j*1.49, 17+j*.71, 1.57, .46).rotation.y = j%2 ? .26 : 1.05;
  cord(p, P.steel, [[18, -13, 22], [19, -20, 23], [22, -24, 23], [26, -22, 24], [26, -20, 24]], 1.12);
  rod(p, P.pewter, [26, -20, 24], [24, -14, 24], 1.22, .047);
}
