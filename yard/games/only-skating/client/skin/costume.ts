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
export function dress(p: Group, id: string, dye: number, raw: string, rank = 0) {
  const scuff = id === 'scuff', old = id === 'wheels', lord = id === 'alabaster', bone = lord || id === 'attendant',
    brute = id === 'greedygut', knight = id === 'unbending', levy = id === 'levy', dealer = id === 'velvet', devil = id === 'bailiff';
  if (knight) { cuirass(p, raw === 'oathless', rank);
    if (raw === 'knight_captain') {
      const mantle = group(p, 0, 32, -11);
      mantle.name = 'mantle';
      const cloth = group(mantle, 0, -32, 11);
      hanging(cloth, P.dusk, 23, 32, -42, -12, 5, 1.69, 16);
      hanging(cloth, P.slate, 18, 29, -39, -10, 6, 1.67, 19);
      for(const s of both) loft(p,P.dusk,[[16,4,11,s*21],[27,8,14,s*19],[33,4,9,s*14]],.74,.055);
    }
     return; }
  if (bone) { keeper(p, lord, raw === "crater_attendant"); return; }
  rod(p, brute ? P.green : devil ? P.bruise : P.skin, [0, 25, 0], [0, 38, 1], 4.3, 3.15);
  if (brute) {
    loft(p, P.green, [[-10, 17, 12], [2, 23, 18], [11, 25, 20], [24, 27, 18], [32, 28, 14], [37, 19, 12], [39, 9, 9]], .89, .018);
    for (const s of both) {
      box(p, P.scrap, s*20, 29, 10, 13, 14, 13, 1, .39*s).userData['matte'] = true;
      box(p, P.iron, s*23, 23, 16, 8, 10, 3, .5, -.24*s).userData['matte'] = true;
      for (let i = 0; i<3; i++) egg(p, P.steel, s*(16+i*4), 30, 16.97, 1.09);
    }
    if (raw === 'cook') {
      const bib = group(p, 0, 29, 21);
      bib.name = 'bib';
      apron(group(bib, 0, -29, -21), true);
    } else apron(p, false);
    belt(p, 24, 18);
    return;
  }
  if (scuff) {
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
    // Raised inner collar between the fleece and the jaw.
    loft(p, P.moss, [[26,8,6,0,1],[31,6.46,5.5,0,1],[33,5.82,5.16,0,1.44]], .92, .044);
    egg(p, P.moss, 0, 26, -7, 16, 10, 11);
    for (let i = 0; i<22; i++) {
      const t = i*.286;
      egg(p, i%3 ? P.fleece : P.linen, 12*Math.sin(t), 29.3-1.9*Math.cos(t), 10*Math.cos(t)-.71, 4, 2.9+Math.sin(i*2), 3.14);
    }
    for (const s of both) rod(p, P.wax, [s*4, 28, 11], [s*5, 19+s*2, 12.3], .31);
    return;
  }
  if (dealer) {
    // Princess seams follow the waist. Two joined folds hang from the
    // hips with a small vent at the front and a clean, shin-length hem.
    loft(p, P.velvet, [[-6,11.7,7.89],[0,11.42,7.47],[6,8.16,5.88],[10,7.97,5.86],
      [17,10.4,7.91],[21,10.86,8.33],[25,10.23,6.1],[28,7.11,5],[30,5,4.53]],.94,.015);
    loft(p, P.velvet, [[24,8,6],[29,5.41,4.95],[31,4.76,4.08]],.94);
    loft(p, P.silk, [[6.4,8.47,6.13],[8.29,8.19,6.11]],.94);
    plate(p, P.shadow, [[-4,29],[4,29],[0,14]],7.47,.4);
    for (const d of both) {
      const half=group(p); half.scale.x=d;
      // The standing shadow has its own open, longer tails.
      if(raw!=='receiver') loft(half,P.velvet,[[-31,8.66,9.62,8.19,-1.61],[-24,8.15,9.46,7.36,-1.36],
        [-11,7.29,8.89,5.92,-.3],[-4,6.2,8.1,5.57,0],[1,5.69,7.31,5.25,0]],.82,.032,.32);
      plate(half,P.silk,[[0,12],[7.2,22],[5,24],[6.58,26],[3.2,29]],8.18,.52,.17);
      cord(half,P.silk,[[3.7,29,4.29],[8.43,26,3.54],[10.3,24,2]],.37);
      cord(half,P.silk,[[4,-3,7.86],[8,-1,6.49],[10,1,3.22]],.27);
    }
    for (const [y,z] of [[15,7.84],[11,6.57],[7.4,6.16],[3,6.89],[-1,7.56]] as const)
      egg(p,P.aged,1.32,y,z,.45);
    return;
  }
  if(old){
    // A narrow, buttoned dress under a triangular wool wrap. The hem
    // breaks above the knee sockets so the light can pass between them.
    loft(p,P.dusk,[[-12,13,9],[-6,12,8],[2,10,7],[9,8.6,6.7],[19,10,8],[25,10,7],[30,5,5]],.94,.032,1.3);
    loft(p,P.hide,[[-1,10.87,7.8],[2,10.5,7.8]],.92);
    rod(p,P.skin,[0,27,0],[0,37,3],4.49,3.78);
    for(let i=0;i<5;i++)egg(p,P.brass,1.3,9-i*4,8,.53);
    const wool=0xb3a35a;
    loft(p,wool,[[16,15,10],[21,15,10],[25,13.4,9],[29,9,7],[32,6,5.6,0,1]],.96,.045,1.9);
    // One end folded over the other, short fringe and a plain clasp.
    plate(p,wool,[[-13,20],[-10,25],[10,17],[6,8]],8,1,.41);
    plate(p,P.sulphur,[[13,22],[9,26],[-6,14],[-4,9],[8,15]],9.6,1,.35);
    cord(p,P.ochre,[[12,23,6],[9,24,8],[1,18,11],[-6,14,10]],.62);
    ring(p,P.brass,1,18,11.7,1.8,.47);
    for(let j=0;j<13;j++){
      const x=j-6, y=9.3+Math.abs(x)*.54;
      rod(p,j%2?P.ochre:wool,[x,y+1,10],[x-.39,y-3+Math.sin(j*3),10.4],.38,.21);
    }
    return;
  }
  const w = levy ? 12.8 : 10;
  loft(p, dye, [[-5, w+1, 10], [0, w, 9], [6, w-1, 8], [20, w+2, 9], [26, w+2, 9], [29, 8, 6]], .75, .02);
  // Two hanging skirts leave the legs free.
  for (const s of both) {
    const tail = group(p, s*.4, 0, 0); tail.scale.x = s;
    const hem = levy ? -35 : -33;
    loft(tail, dye, [[hem, 9, 14, 10, -4], [hem+6, 8.4, 13.6, 9.8, -3], [-6, w*.59, 11, 7, -1], [2, w*.52, 9, w*.48, 0]], .77, .082, devil ? 6.3 : levy ? 3.1 : 2.46);
    if (devil || levy) {
      const strip = group(tail, 10, 0, 6.21);
      hanging(strip, dye, 5, -1, hem, 3, devil ? 9 : 4, 1.65, 1);
    }
    const lapel = levy ? P.fern : P.vein;
    plate(tail, lapel, [[2, 9], [12, 23], [9, 23], [12, 28], [7, 30]], 9, 1, .36);
    for (let i = 0; i<5; i++) egg(tail, devil ? P.silver : P.brass, 3.2, 14-i*3.71, 9.72, .78);
  }
  plate(p, P.boot, [[-6, 28], [6, 28], [0, 14]], 8.88, .56);
  if (levy) {
    loft(p,dye,[[-35,20,13,0,-1],[-29,19,13],[-9,15,11],[0,13,10]],.89,.051,2.2);
    hanging(p,dye,11,-1,-35,11.23,2.3,1.37);
    cord(p,P.fern,[[3,0,12],[3,-10,12.4],[4,-23,13.6],[6,-34,13]],.42);
    for(let i=0;i<4;i++) egg(p,P.bronze,2,-7-i*6,13.6,.78);
    for(const s of both) {
      const sack=group(p,16*s,-11,s>0?-1:5);
      sack.rotation.z=s*.18;
      loft(sack,P.khaki,[[-12,5,1],[-11,7,2],[-2,6,2],[8,1.5,1],[11,4,2]],.76,.17,2);
      ring(sack,P.hide,0,7,0,2.54,.68,true);
    }
    sash(p); belt(p, 15, 10);
  }
  if (devil) {
    for (const s of both) plate(p, P.purple, [[s*5, 21], [s*21, 41], [s*12, 22]], -2, 4);
    cord(p, P.vein, [[0, 0, -8], [21, -19, -11], [35, -25, -6], [46, -14, 1], [45, 3, 6]], 1.8);
    plate(p, P.horn, [[45, 0], [39, 6], [43, 15], [48, 6]], 5, 2);
  }
}
