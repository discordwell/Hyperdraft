import type { Object3D } from 'three';
import { both, box, egg, loft, rod, cord, plate, ring, group, crack, type XY } from './materials.ts';
import { P } from './palette.ts';

export function wheel(p: Object3D, x: number, y: number, z: number, r: number, colour = P.wax) {
  const g = group(p, x, y, z);
  rod(g, colour, [0, 0, -r*.53], [0, 0, r*.53], r, r, 24);
  for (const s of both) {
    ring(g, colour, 0, 0, s*r*.51, r*.81, r*.16);
    rod(g, P.iron, [0, 0, s*r*.53], [0, 0, s*r*.59], r*.5);
    rod(g, P.edge, [0, 0, s*r*.59], [0, 0, s*r*.69], r*.23, r*.23, 6);
  }
  return g;
}
// Deck origin on grip tape. Both trucks pivot with the board.
export function board(p: Object3D, dealer = false) {
  const g = group(p);
  g.name = 'board';
  const deck: XY[] = [[-36, 3.5], [-34, 4], [-26, 1], [-22, .25], [22, .25], [26, 1], [34, 4], [36, 3.5], [35, 2.16], [24, -1.99], [-24, -1.99], [-35, 2.16]];
  plate(g, dealer ? P.iron : P.wood, deck, -7, 14, .37);
  const top = deck.slice(0, 8);
  const grip: XY[] = [...top.map(([x, y]): XY => [x, y+.56]), ...top.slice().reverse()];
  plate(g, P.tyre, grip, -7.15, 14.3, .09);
  if (!dealer) {
    // Expose the underside ply where the rail has ground the varnish off.
    for (const d of both) {
      const z = 7.34*d;
      const lip: XY[] = [[-35, 2.31], [-24, -1.68], [24, -1.68], [35, 2.31], [35, 1.74], [24, -2.22], [-24, -2.22], [-35, 1.74]];
      plate(g, P.maple, lip, z, .072, .081);
      rod(g, P.gum, [-24, -.59, z], [24, -.59, z], .18);
      for (let i = 0; i<7; i++) {
        const x = -17+i*5.67;
        rod(g, P.linen, [x, -1.29, z], [x+1.21, -.28, z], .079);
      }
    }
  }
  for (const s of both) {
    box(g, P.iron, s*21, -2.18, 0, 6, 2, 5, .69);
    rod(g, P.pewter, [s*21, -2.45, 0], [s*22, -4.57, 0], 1.69, 1.16);
    rod(g, P.nickel, [s*22, -4.57, -7], [s*22, -4.57, 7], 1.07);
    for (const d of both) {
      wheel(g, s*22, -4.57, d*6.43, 3.47, dealer ? P.silver : P.wax);
      rod(g, P.gum, [s*25, -1.21, d*7.31], [0, -1.21, d*7.31], .19);
    }
  }
  if (dealer) crack(g, [[-34, 3.4, 7.6], [-20, -1, 7.6], [-12, 0, 7.6], [-5, -1.2, 7.6], [6, .32, 7.6], [16, -1, 7.6], [23, 0, 7.6], [34, 3.39, 7.6]], 1.16);
  return g;
}
export function cart(p: Object3D) {
  const g = group(p);
  g.name='cart';
  for (const s of both) {
    rod(g, P.bronze, [s*17, 12, 0], [s*17, 31, 0], 1.16);
    for (const j of both) wheel(g, s*16, 5.5, j*11, 5.5, P.khaki);
  }
  for (let j = -1; j <= 1; j++) {
    const b = board(g); b.position.set(j*12, 39, 0);
    b.rotation.set(0, .61, 1.55+j*.19, 'ZXY');
    b.scale.setScalar(.84);
  }
  box(g, P.hide, 0, 11, 0, 43, 5, 23, 1.3);
  for (let i = 0; i<3; i++) box(g, i === 1 ? P.bark : P.wood, 0, 16+i*5, 10, 43, 4.42, 2, .34);
  for (const s of both) {
    box(g, P.nickel, s*15, 22, 11, 3, 21, 2, .21);
    for (let i = 0; i<4; i++) egg(g, P.brass, s*15, 15+i*4, 12.24, .62);
  }
  rod(g, P.bronze, [18, 13, 5], [43, 39, 4], 1.19);
  rod(g, P.boot, [43, 39, 4], [51, 39, 4], 1.56);
  return g;
}
function shaft(p: Object3D, a: number, b: number, r = 1.6) {
  rod(p, P.iron, [0, a, 0], [0, b, 0], r);
  for (let i = a+2; i<b; i += 8) rod(p, P.bronze, [0, i, 0], [0, i+.91, 0], r*1.13);
  rod(p, P.brass, [0, a-1, 0], [0, a+3, 0], r*1.32, r*1.13);
  rod(p, P.nickel, [0, a-6, 0], [0, a, 0], .06, r*1.32);
}
export function glaive(p: Object3D) {
  shaft(p, -36, 28, 1.41);
  const feed=group(p);
  feed.name='future:blade-conduit';
  cord(feed,P.deep,[[0,-31,1.1],[.3,-23,1.51],[0,8,1.6],[.3,24,2.4],[0,30,2.2]],.76);
  rod(feed,P.fissure,[0,-28,2.23],[0,27,3.03],.48);
  rod(feed,P.ion,[0,23,3.08],[0,29,3.26],.4);
  for(const y of [-27,-11,9,24]) box(feed,P.steel,0,y,2.1,2.1,1.2,2);
  for (const y of [-31, -26, -21, -12, 9, 16, 21]) {
    ring(p, P.bronze, 0, y, 0, 1.64, .45, true);
    ring(p, P.brass, 0, y+.82, 0, 1.54, .23, true);
  }
  rod(p, P.steel, [0, 18, 0], [0, 29, 0], 1.88, 2.29, 8);
  for (let i = 0; i<3; i++) ring(p, P.brass, 0, 23+i*2, 0, 2.33, .46, true);
  const blade = group(p, 0, -4.82);
  blade.scale.y = 1.18;
  // The hooked back and luminous fuller run almost to the spear point.
  plate(blade, P.bronze, [[-2, 26], [-5, 37], [-6, 52], [-4, 63], [1, 77], [4, 53], [7, 38], [11, 47], [9, 32], [3, 26]], -1.29, 2.58);
  plate(blade, P.edge, [[-2, 28], [-7, 39], [-7.3, 51], [-4.5, 63], [1, 78], [-1, 59], [-1, 34]], 1.3, .35);
  for (const s of both) {
    plate(blade, P.ion, [[-1, 27], [-5.6, 42], [-5, 54], [.88, 76], [1.21, 56], [4, 38], [1, 27]], s*1.84, .38);
    plate(blade, P.ice, [[0, 28], [-4.3, 43], [-4, 51], [.72, 73], [0, 55], [2.73, 39]], s*2.28, .44);
    rod(p, P.ice, [0, 14, s*1.89], [0, 22, s*2.26], .4);
  }
}
// An empty gilt frame, carried by one side, with somebody's trick in mind for it.
export function pictureFrame(p: Object3D) {
  const f=group(p,-17,6,1); f.rotation.z=.07;
  for(const s of both) {
    box(f,P.bronze,s*17,0,-1,7,58,3.4,.9);
    box(f,P.brass,s*17,0,1,4.4,54,2.6,.9);
    box(f,P.bronze,0,s*26,-1,41,7,3.4,.9);
    box(f,P.brass,0,s*26,1,37,4.4,2.6,.9);
    rod(f,P.wax,[s*14.4,-23,2.2],[s*14.4,23,2.2],.5);
    rod(f,P.wax,[-14,s*23.4,2.2],[14,s*23.4,2.2],.5);
    for(const u of both) {
      egg(f,P.brass,s*17,u*26,2,5.4,5.4,2.4);
      egg(f,P.wax,s*17,u*26,3.8,2.3,2.3,1.2);
      egg(f,P.brass,s*17,u*9,2.4,2.5,4,1.4);
      egg(f,P.brass,s*7,u*26,2.4,4,2.5,1.4);
    }
  }
  // The wire it hangs by, and the ticket already written.
  cord(f,P.linen,[[-14,27,0],[0,39,0],[14,27,0]],.42,false);
  box(f,P.linen,0,-26,3,10,3.6,.7);
}
export function hammer(p: Object3D) {
  shaft(p, -36, 44, 1.9);
  for (let j = 0; j<7; j++) ring(p, P.iron, 0, -27+2*j, 0, 2.06, .45, true);
  box(p, P.nickel, 0, 43, 0, 14, 17, 14, 1.4);
  // The mouth of the bell is the striking face.
  const head = group(p, 0, 43, 0); head.rotation.z = Math.PI/2;
  loft(head, P.iron, [[-15, 6, 6], [-13, 7, 7], [-9, 4, 4], [4, 7, 7], [9, 7.4, 7.4], [14, 9, 9], [18, 12.61, 12.61], [20, 12.7, 12.7]]);
  for (const y of [-14, 7, 14, 18, 20]) ring(head, y === 20 ? P.steel : P.brass, 0, y, 0, y === 20 || y === 18 ? 12.4 : y === 14 ? 9 : 7, .81, true);
  rod(head, P.deep, [0, 20, 0], [0, 20.41, 0], 10);
  egg(head, P.steel, 0, 20, 0, 6.4, 3, 6.4);
  for (const s of both) for (let i = 0; i<4; i++) egg(p, P.brass, s*4.53, 37+i*4, 7.09, .69);
}
/** What a man takes his pay with where nobody gives it him: held by the middle, its hook up. */
export function crowbar(p: Object3D) {
  rod(p, P.steel, [0, -12, 0], [0, 26, 0], 1.5);
  cord(p, P.steel, [[0, 25, 0], [-.4, 29, 0], [-2.8, 32, 0], [-6, 31.6, 0], [-8, 29, 0]], 1.5);
  plate(p, P.edge, [[-9.6, 25], [-6.7, 26], [-6.8, 30], [-9, 30]], -1.2, 2.4, .2);
  plate(p, P.edge, [[-2.2, -18], [2.2, -18], [1.5, -11], [-1.5, -11]], -.8, 1.6, .2);
}

export function rifle(p: Object3D, hunting = false) {
  plate(p, P.bark, [[-5, -21], [-4, -4], [-2, 9], [0, 26], [2, 26], [2, -21]], -2.26, 4.52, .48);
  box(p, P.iron, 0, -21, 0, 8.51, 1.32, 5, .3);
  box(p, P.iron, .43, 9.78, 0, 5, 19, 5.23, .68);
  box(p, P.steel, -4, 11, 0, 6, 6, 4, .27, -.11);
  box(p, P.bronze, 0, 22, 0, 4.3, 14, 4, .32);
  rod(p, P.nickel, [.98, 20, 0], [.98, 46, 0], 1.42);
  rod(p, P.iron, [-1.26, 22, 0], [-1.26, 39, 0], .74);
  for (const y of [27, 38, 44]) rod(p, P.iron, [.98, y, 0], [.98, y+1.5, 0], 1.92);
  if (hunting) {
    rod(p,P.steel,[.98,44,0],[.98,56,0],1.42);
    rod(p,P.iron,[.98,51,0],[.98,58,0],2.08);
    box(p,P.iron,3,9,0,5,3,2);
    rod(p,P.deep,[5,4,0],[5,23,0],1.94);
    rod(p,P.bronze,[5,20,0],[5,25,0],2,2.74);
    rod(p,P.flare,[5,24,0],[5,24.7,0],2.75);
    ring(p,P.nickel,-3,-1,0,3.41,.67);
  } else {
    box(p, P.steel, .3, 40, 0, 7, 1, 3);
    box(p, P.iron, -2.63, 42, 0, 2.26, 7, 2.4);
    plate(p, P.edge, [[-4, 44], [-4, 66], [-.84, 60], [-.84, 44]], -.55, 1.18);
    plate(p, P.steel, [[-3.2, 44], [-3.2, 63], [-.8, 60], [-.8, 44]], .61, .26);
  }
  rod(p, P.pewter, [0, 4, 2], [0, 8, 3.5], .6);
  egg(p, P.steel, 0, 8, 3.5, 1.26);
  const cell=group(p,-4.5,12,3);
  cell.name='future:rifle-cell';
  rod(cell,P.iron,[0,-6,0],[0,6,0],2.36);
  rod(cell,P.steel,[0,-4,0],[0,4,0],2.41);
  rod(cell,P.ion,[0,-4,2.36],[0,4,2.36],.82);
  for(const y of [-5,-1,1,5]) {
    rod(cell,P.deep,[0,y-.82,0],[0,y+.82,0],2.7);
    box(cell,P.bronze,2,y,-.8,6,1.5,2.4);
  }
  cord(cell,P.deep,[[0,6,0],[.1,9,.1],[4,13,-.3],[5,16,-1]],.53);
  const sight=group(p,4.5,15,0);
  sight.name='future:lit-sight';
  box(sight,P.iron,-1.3,0,0,4,5,1.8);
  rod(sight,P.deep,[.6,-5,0],[.6,6,0],1.68);
  rod(sight,P.flare,[.6,4,0],[.6,5.2,0],1.81);
  cord(p, P.hide, [[0, -17, -1], [-9, 1, -1], [-8, 19, -1], [0, 33, -1]], .62);
}
export function cleaver(p: Object3D) {
  shaft(p, -10, 14, 2.51);
  plate(p, P.scrap, [[3, 11], [-2, 11], [-8, 16], [-21, 17], [-23, 42], [-20, 53], [4, 51]], -2.14, 4.28, .66);
  plate(p, P.edge, [[-20, 16], [-21, 30], [-20, 31], [-21, 34], [-22, 45], [-20, 53], [-24, 43], [-24, 29], [-23, 17]], 2.08, .48);
  box(p, P.iron, 2, 30, 2, 3, 42, 2, .51);
  for (let i = 0; i<4; i++) egg(p, P.brass, 2, 15+i*9, 3.1, 1.14);
  ring(p, P.steel, -4, 44, 2.53, 2.86, .69);
  rod(p, P.deep, [-4, 44, 2], [-4, 44, 2.64], 2.79);
  for (let j = 0; j<22; j++) {
    const x = Math.sin(j*7.91)*6-13, y = 24+Math.sin(j*11.36)*6+j*.74;
    egg(p, P.stain, x, y, 2.19, .24+(j%3)*.4, .31+(j%5)*.59, .08);
  }
  for (let i = 0; i<7; i++) rod(p, P.steel, [-21, 20+i*4, 2.45], [-9, 26+i*4, 2.27], .24, .06);
}
export function hook(p: Object3D) {
  p.name='hook';
  shaft(p, -8, 9);
  box(p, P.bronze, 0, 9, 0, 13, 2, 3, .51);
  plate(p, P.horn, [[-3, 10], [-3, 28], [-7, 42], [-12, 47], [-19, 45], [-23, 39], [-24, 49], [-17, 56], [-7, 56], [1, 49], [4, 38], [3, 10]], -1.51, 3);
  plate(p, P.silver, [[-3, 10], [-3, 28], [-7, 42], [-12, 47], [-19, 45], [-23, 39], [-20, 47], [-12, 49], [-6, 44], [-1, 31]], 1.53, .44);
  crack(p, [[0, 11, 2], [1, 23, 2], [0, 32, 2], [1, 35, 2], [-2, 44, 2], [-9, 51, 2], [-13, 50, 2], [-17, 52, 2], [-21, 48, 2]], 1.42);
}

// A narrow double-handed sword. The split has consumed the cutting edge.
export function blackSword(p: Object3D) {
  shaft(p, -19, 19, 1.54);
  egg(p, P.bronze, 0, -19, 0, 3.2);
  plate(p, P.steel, [[-16,25],[-13,18],[0,16],[13,18],[16,25],[8,22],[-8,22]], -2, 4);
  plate(p, P.iron, [[-6,22],[-4,76],[0,92],[5,73],[6,22]], -1.45, 2.9);
  plate(p, P.fissure, [[-7,22],[-5.5,73],[0,92],[-1,71],[-2,22]], 1.46, .51);
  rod(p, P.nickel, [5.8,23,1.7], [4,75,1.7], .65, .16);
  crack(p, [[-3,23,2],[-1,35,2],[-4,41,2],[-1,57,2],[-3,63,2],[0,83,2]], .82);
}

export function whistle(p: Object3D) {
  cord(p,P.linen,[[-7,28,10],[-2,21,13],[3,17,14],[9,22,11],[7,28,8]],.38);
  const whistle=pipe(group(p,3,17,14));
  whistle.rotation.z=.32;
  return whistle;
}
/** The whistle off its cord. */
export function pipe<G extends Object3D>(p: G): G {
  ring(p,P.brass,0,0,0,1,.32);
  rod(p,P.brass,[0,-1,0],[0,-5,0],1.23);
  box(p,P.deep,0,-2.21,1.1,1.46,.85,.24);
  return p;
}
export function pistolAndWhistle(p: Object3D) {
  whistle(p);
  const sidearm=group(p,21,-3,13);
  sidearm.rotation.set(0,.44,.69);
  box(sidearm,P.boot,0,-5,0,6,14,5,.8);
  box(sidearm,P.steel,1,0,2,5.5,11,3,.64);
  box(sidearm,P.bark,5,3,2,10,4,3.4,.69,.19);
  ring(sidearm,P.bronze,5,0,2,2.29,.48);
  rod(sidearm,P.iron,[1,-4,2],[1,-14,2],1.56);
  rod(sidearm,P.nickel,[1,-14,2],[1,-15,2],1.88);
}
