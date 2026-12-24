import type { Object3D } from 'three';
import { both, box, egg, loft, rod, cord, plate, ring, group, type Paint, type Pt } from './materials.ts';
import { P, random } from './palette.ts';

// The eyes are the datum on all nine heads. Each head can turn independently
// of the collar and the shoulder line.
export function human(p: Object3D, who: string, variant = false, net = false, eyesClosed = false) {
  const scuff = who === 'scuff', old = who === 'wheels', dealer = who === 'velvet';
  const skin = !dealer && !old && variant ? P.skin : P.face;
  const hair = old ? P.silver : P.hair;
  if (dealer || scuff) {
    // A high cheekbone falls away into a long jaw. Velvet has a finer
    // chin, Scuff the stronger angle at the back of the jaw.
    const jaw = dealer ? 4.08 : 4.84;
    loft(p, skin, [[-7.65, 1.16, 1.48, 0, 4.14], [-7.16, 2.36, 2.92, 0, 2.85],
      [-5.3, jaw, 5.15, 0, .68], [-3.24, 5.33, 5.89, 0, .14], [-1.48, 6.18, 6.4],
      [.2, 6.13, 6.01], [2, 6.21, 6.32], [5, 6.12, 6.19], [7.6, 4, 4], [8.7, 1, 1]], .98);
  } else loft(p, skin, [[-7.1, 2, 2, 0, 3.7], [-6.6, 3, 3.6, 0, 2.1], [-4.7, 5.15, 5.1, 0, .4],
    [-1.6, 6.35, 6.35], [.35, 6.25, 5.98], [2.1, 6.5, 6.6], [5, 6, 6.15], [7.4, 4, 4], [8.4, 1, 1]], .86);
  for (const s of both) {
    egg(p, skin, 6.2*s, -1.5, .25, 1, 1.97, 1);
    egg(p, P.scar, 6.6*s, -1.3, .85, .48, 1, .43);
    const eye = group(p, 2.68*s, .03, 5.73); eye.rotation.y = .34*s;
    if (eyesClosed) {
      eye.position.z-=(scuff && s>0) || (dealer && s<0) ? 1.06 : .34;
      egg(eye,skin,0,-.08,.24,1.94,.79,.56,.1*s);
      cord(eye,P.deep,[[-1.75*s,-.21,.55],[0,-.42,.84],[1.47*s,-.28,.75],[2.07*s,-.05,.49]],.13);
    } else {
      egg(eye, P.lip, 0, -.15, .11, 1.88, .7, .33, .12*s);
      egg(eye, P.wax, 0, -.17, .29, 1.55, .38, .3, .13*s);
      egg(eye, P.deep, scuff ? .45 : -.32, -.07, .47, .64, .61, .23);
      egg(eye, P.ice, scuff ? .51 : -.06, .14, .68, .14);
      rod(eye, P.deep, [-s*1.42, .03, .55], [s*1.45, .47, .52], .16, .22);
    }
    if (dealer || scuff) {
      const arch: Pt = [s*.69, 1.36, .61];
      rod(eye, hair, [-s*1.59, 1.06, .48], arch, dealer ? .15 : .21, .17);
      rod(eye, hair, arch, [s*2.13, .96, .02], .17, .047);
      if (dealer && !eyesClosed) {
        rod(eye, P.deep, [s*1.27, .33, .53], [s*2.05, .53, .33], .19, .035);
        cord(eye, P.lip, [[-s*1.32, -.61, .33], [s*.3, -.98, .46], [s*1.64, -.61, .13]], .13);
      }
    } else cord(eye, hair, [[-s*1.67, .8, .53], [s*.6, 1.59, .54], [s*2.1, 1.5, 0]], old ? .31 : .36);
    if (!scuff) cord(eye, P.scar, [[-s*1.24, -.78, .45], [s*.36, -1.24, .62], [s*1.67, -.93, .21]], .13);
    if (old) {
      rod(eye, P.hide, [-1, -1.54, .5], [1, -1.63, .54], .08);
      rod(p, P.hide, [s*1.62, -3, 5.94], [s*2.65, -5, 5.11], .12, .06);
    }
  }
  if (scuff || dealer) {
    loft(p, skin, [[-3.48,.61,.47,0,6.11],[-2.98,.95,1.12,0,6.37],[.05,.58,.54,0,6],[1.39,.67,.29,0,6.03]], .94);
    for (const s of both) {
      egg(p, P.hide, s*.61, -3.22, 6.81, .28, .13, .18);
      rod(p, P.lip, [s*.55,-4.57,6.11], [s*2.07,-4.92,5.54], dealer ? .31 : .19, .082);
    }
    egg(p, dealer ? P.scar : P.skin, 0, -5.26, 5.89, dealer ? 1.69 : 1.43, dealer ? .42 : .34, .38);
    cord(p, P.lip, [[-1.96,-4.91,5.6],[0,-4.94,6.21],[1.96,-4.84,5.6]], .15);
  } else {
    loft(p, skin, [[-3.1, 1, .62, 0, 6], [-2.49, 1.13, 1.32, 0, 6.23], [.12, .7, .57, 0, 6], [1.44, .93, .44, 0, 6.13]], .83);
    for (const s of both) egg(p, P.hide, s*.74, -2.93, 6.87, .34, .16, .22);
    egg(p, P.skin, 0, -4.8, 5.7, 1.56, .43, .51);
    cord(p, P.lip, [[-2, -4.38, 5.55], [0, -4.26, 6.16], [2, -4.4, 5.55]], .17);
  }
  if (scuff) {
    const tape = box(p, P.wax, -3.81, -2.56, 4.94, 2.88, 1.01, .37, .18, -.32); tape.rotation.y = -.58;
    for (let i = 0; i<9; i++) egg(p, P.scar, -2.34-i*.33, -1.4+Math.sin(i*2.1)*.33, 6.16-.22*i, .105);
  }
  egg(p, hair, 0, 3.91, -1.98, 7.36, 6.15, 6.85);
  if (dealer) {
    // Chin-length bob, blunt at the nape, parted high on her left.
    loft(p, hair, [[-6.3,6.47,3.15,0,-4],[-3,7.17,4.3,0,-3.65],[3,7.51,5.2,0,-3],
      [7,6,5.5,0,-1.9],[9.6,3,3,0,-1.43]], .91, .025);
    for (const s of both) {
      const tip = s < 0 ? -8.4 : -5.9;
      loft(p,hair,[[tip,.52,1.15,s*5.86,2.24],[tip+.95,1.33,3.91,s*6.12,.68],
        [-2,1.48,4.5,s*6.17,.39],[3,1.68,4.81,s*5.91,.64],[7,2.67,4.54,s*3.62,.61],
        [9.65,1.92,2.41,s*1.38,0]],.85,.024);
      for (let j=0; j<3; j++) cord(p, P.silk, [[s*3,8.54,2-j],[s*6.95,4,3-j*1.5],
        [s*7.39,-1,2.52-j*1.51],[s*6.62,tip+1.2,2-j]], .095);
    }
    // Sweep the fringe in overlapping arcs, keeping both eyes in view.
    for (let j=0; j<5; j++) loft(p, hair, [[-1.4+j*.66,.12,.17,-5.59-j*.29,4.66-j*.81],
      [1.74+j*.68,.93,.68,-4.02-j*.42,5.27-j*.55],[3.46+j*.81,2.22,1.02,-1.34-j*.54,6.03-j*.61],
      [6.21+j*.64,2.62,1.52,1.17-j*.55,4.82-j*.64],[9.18+j*.16,1.41,1.32,1.55-j*.23,1.52-j*.41]], .92);
    loft(p,hair,[[.45,.32,.21,5.67,4.05],[3.62,1.61,1,4.46,4.95],[7.47,1.82,1.33,3.71,3.43],[9.42,.81,1.02,1.85,1.41]]);
    return;
  }
  // Combed locks, with a broken fringe and windblown tie for Scuff.
  const r = random(116);
  for (let i = 0; i<23; i++) {
    const a = i*.273, x = Math.sin(a), z = Math.cos(a), l = r();
    const y = z>.53 ? 1.6+l*2-2*x : scuff ? -7-l*4 : -4+l*4;
    const dx = scuff ? .35 : 1.3;
    loft(p, old && i%4 === 0 ? P.ash : hair, [
      [y, x === 0 ? .19 : .07, .16, x*7+dx, z*7-1],
      [y+(9-y)*.32, 1.49, 1.5, x*6.38+dx*.5, z*6.59-.8],
      [7, 1.7, 2, x*4.8, z*4.9-.9], [9.43, 1, 1.3, x*1.75-dx, z*1.7-1]]);
  }
  if (old || scuff) {
    if (scuff) {
      egg(p, hair, 0, 5, -7.6, 4.5, 4.4, 5);
      ring(p, P.sulphur, 0, 4, -10, 3, .67);
      for (let i = -3; i <= 3; i++) loft(p, i === 2 ? P.boot : hair, [[-8-r()*4, .1, .1, i*1.6, -17-r()*4],
        [-2, 1.5, 2, i, -15], [4, 1.2, 2, i*.7, -12]]);
      // Ribbed watch cap.
      loft(p, P.moss, [[2.1, 7.76, 8.2, 0, -.66], [6.1, 8.3, 8.3, 0, -.45], [10, 7.2, 7, 0, -2], [12, 4.6, 5, 0, -3.4], [12.5, .8, 1, 0, -4]], 1, .022);
      loft(p, P.teal, [[2.25, 8.05, 8.6, 0, -.4], [2.55, 8.42, 8.9, 0, -.4], [5.63, 8.43, 8.91, 0, -.4], [6, 8, 8.5, 0, -.4]], 1, .009);
      for (let i = -12; i <= 12; i++) rod(p, P.moss, [8.42*Math.sin(i*.13), 2.69, 8.9*Math.cos(i*.13)-.4],
        [8.42*Math.sin(i*.13), 5.44, 8.9*Math.cos(i*.13)-.4], .105);
      box(p, P.khaki, -4, 4, 7.53, 2.7, 3.7, .42, .17).rotation.y = -.52;
    } else {
      for (const s of both) ring(p, P.brass, s*2.94, -.65, 6.98, 2.22, .21);
      rod(p, P.brass, [-.9, -.16, 7], [.9, -.16, 7], .22);
      for(const d of both){
        rod(p,P.bronze,[d*5,-.61,6.9],[d*6.8,.18,.2],.19);
        for(let j=0;j<3;j++)rod(p,P.scar,[d*4.13,-.61,5.17],[d*5.35,.37-j*.69,3.91],.12,.04);
        egg(p,P.wax,d*6.8,-2.98,1.2,.43,.65,.43);
      }
    }
  }
  if (who === 'levy') {
    const helmet=group(p,0,.36,0);
    helmet.rotation.z=variant ? .087 : -.06;
    const crown=loft(helmet, variant ? P.nickel : P.fern, [[1.4, 8.3, 8.5], [2.1, 8.81, 9], [5.87, 8, 8.3], [9.22, 6.43, 6.8], [10.8, 3.4, 4], [11, 1, 1]]);
    const pos=crown.geometry.getAttribute('position');
    for(let i=0;i<pos.count;i++){
      const y=pos.getY(i),x=pos.getX(i),z=pos.getZ(i);
      const dent=Math.exp(-.082*((x-4)**2+(y-7)**2+(z-5)**2));
      pos.setXYZ(i,x-dent*.35,y-1.5*dent,z-1.5*dent);
    }
    crown.geometry.computeVertexNormals();
    const lens=group(helmet,6.5,5.1,5.8);
    lens.name='future:helmet-optic';
    lens.rotation.y=.71;
    rod(lens,P.deep,[0,0,-2],[0,0,1],2.3);
    ring(lens,P.steel,0,0,1,1.9,.35);
    egg(lens,P.ion,0,0,1,1.4,1.4,.6);
    cord(lens,P.deep,[[2,0,0],[4,0,-1],[7,-2,-5],[5,-6,-10]],.56);
    if(net) for(const d of both) for(let i=0;i<10;i++){
      const pts:Pt[]=[];
      for(let j=0;j<=10;j++){
        const t=j*.149,a=i*.628+d*t*1.21;
        pts.push([9.4*Math.cos(t)*Math.sin(a),2+9.5*Math.sin(t),9.6*Math.cos(t)*Math.cos(a)]);
      }
      cord(helmet,P.khaki,pts,.31);
    }
    for(const d of both) egg(p,P.hide,d*2.94,-1.07,5.56,1.44,.49,.41,.19*d);
    loft(helmet, P.iron, [[.96, variant ? 10 : 9, 10.9, 0, .5], [1.71, 10.33, 11.6, 0, .5], [2.53, 8.84, 9.21]], .83);
    ring(p, P.bronze, 0, 3.9, 0, 8.42, .45, true);
    for (const s of both) {
      box(p, P.iron, s*7.22, -1.34, -2.48, 2.38, 6.11, 8, .87, .13*s);
      rod(p, P.hide, [s*7, -1, 1], [s*2.3, -7.9, 4], .67);
      egg(p, P.brass, s*7.4, 3, 4.5, .53);
    }
    if (variant) box(p, P.steel, 0, 10, 0, 1.8, 2, 10, .8);
  }
}

export function bell(p: Object3D) {
  loft(p, P.iron, [[-10, 11, 10], [-9, 11.74, 10.7], [-6, 9.5, 9.8], [.1, 8.8, 9], [5.4, 8.8, 8.4], [8.8, 7.4, 7], [11, 4.9, 5], [11.7, .1, .1]], .85);
  loft(p, P.nickel, [[-10.1, 11.91, 11], [-9.17, 11.96, 11.1], [-8.42, 11.2, 10.67]], .85);
  loft(p, P.deep, [[-.7, 9.29, 9.72], [2.28, 9.26, 9.62]], .85);
  loft(p, P.fissure, [[-.15, 9.35, 9.78], [1.69, 9.38, 9.77]], .85);
  const slit=group(p);
  slit.name='future:cold-visor';
  cord(slit,P.flare,[[-8,.7,5.9],[-6,.7,8.4],[0,.7,10],[6,.7,8.4],[8,.7,5.9]],.45);
  loft(p, P.steel, [[2.19, 9.36, 9.8], [2.83, 9.42, 9.73], [3.81, 8.91, 8.76]], .85);
  for (const s of both) {
    egg(p, P.bronze, 9*s, 1, 0, 1.33, 2.65, 2.65);
    for (let i = 0; i<3; i++) egg(p, P.brass, s*(4.4+i*2), -7.48, 9.66-i*.73, .45);
  }
  rod(p, P.pewter, [3, 4, 8.7], [5, 7, 6.55], .15, .04);
  for (let i = 0; i<4; i++) {
    rod(p, P.deep, [1+i, -6.11, 10.07-i*.18], [4+i, -2.68, 8.96-i*.47], .19, .07);
    rod(p, P.steel, [1.32+i, -6.3, 10.11-i*.18], [4+i, -3.68, 9.11-i*.47], .078, .041);
  }
}

export function skull(p: Object3D, lord: boolean) {
  // Hollow temples, bridge, separate jaw and maxilla. Set the eyes back
  // inside the zygomatic arches rather than mounting them on the brow.
  loft(p, P.tomb, [[-3, 4.4, 3, 0, -2], [-1, 6, 5, 0, -1.8], [3, 6.61, 6.42, 0, -.83],
    [6, 5.9, 6.2, 0, -.4], [8.32, 4, 4.53], [9, 1.94, 1.7]], .83, .024);
  loft(p, P.tomb, [[-10.7, 2.1, 1.53, 0, 4.24], [-10, 3.6, 2.29, 0, 4.01], [-8.51, 3.91, 2.28, 0, 4]], .71);
  loft(p, P.tomb, [[-6, 3.32, 1.24, 0, 5.2], [-3, 4.31, 1.51, 0, 4.6], [.3, 2, 1.5, 0, 4.3]], .7);
  rod(p, P.tomb, [0, -2, 5.8], [0, 4.44, 5], .74, 1.37, 7);
  for (const s of both) {
    const q = group(p); q.scale.x = s;
    egg(q, P.fissure, 3, .23, 4.86, 2.63, 2.38, 1.56, .24);
    plate(q, P.tomb, [[.34, 1.3], [.9, 4.47], [3.86, 4.97], [6.24, 3.9], [5.74, 2.69], [2.45, 1.89]], 4.63, 1.25, .38);
    rod(q, P.tomb, [.37, 1.6, 6.08], [5.7, 3.24, 5.41], .61, .74, 6);
    rod(q, P.brass, [.71, 1.64, 6.68], [5.44, 3.18, 6.08], .17, .08);
    cord(q, P.tomb, [[6.35, .54, 2.71], [5.56, -1.72, 5.04], [3, -2.6, 5.68], [1.96, -3.5, 5.93]], .92);
    cord(q, P.tomb, [[5.7, -1.96, 1.7], [5.24, -6.44, 1.68], [3.38, -9.48, 4.21], [1, -10, 5.46]], 1.04, false);
    egg(q, P.rubbed, 5.43, -3.5, 1.87, 1.34);
    egg(q, P.ion, 2.94, .21, 6.37, .94, .78, .33);
    egg(q, P.ice, 2.94, .21, 6.61, .65, .61, .26);
    for (let j = 0; j<4; j++) {
      box(q, P.rubbed, .48+j*.9, -6.52, 6.13-j*.18, .68, 1.89-j*.18, .87, .14, -.062*j);
      box(q, P.rubbed, .48+j*.87, -8.26, 6.11-j*.18, .67, 1.41, .8, .12);
    }
  }
  plate(p, P.fissure, [[-1.48, -4.93], [0, -.13], [1.48, -4.93], [0, -4.24]], 6.32, .54);
  if (lord) {
    ring(p, P.brass, 3, .49, 7.81, 3.46, .52);
    rod(p, P.ice, [4.6, 1.2, 8.12], [3.76, 2.28, 8.12], .19);
    for (let i = 0; i<16; i++) {
      const t = i/15;
      ring(p, P.brass, 6.33+Math.sin(t*3.14)*2, .12-20*t, 7.6+4*t, .68, .18).rotation.y = i%2 ? .82 : -.15;
    }
  }
}

export function horn(p:Object3D, s:number, body:Paint, ridge:Paint) {
  let last: Pt = [s*5, 5, 0];
  for (let i = 1; i <= 18; i++) {
    const t = i/18, next: Pt = [s*(5+11*Math.sin(t*2.26)), 5+21*Math.pow(t, 1.69), -7*t+5*Math.sin(5*t)];
    rod(p, i%4 ? body : ridge, last, next, 4.33*(1-t)+.44, 4.33*(1-t)+.08);
    last = next;
  }
}

export function beast(p: Object3D, demon: boolean) {
  const skin = demon ? P.bruise : P.green, shade = demon ? P.vein : P.darkGreen;
  loft(p, skin, [[-9, 4, 3, 0, 4], [-6, 7, 6, 0, 1], [-1, 8.1, 7], [5, 8, 7], [8, 5, 5], [9, 1, 2]], .8);
  for (const s of both) {
    plate(p, skin, [[s*5, -4], [s*9, -1], [s*13, 4], [s*6, 2]], 0, 1.6);
    egg(p, shade, s*3.8, .25, 6.27, 3, 1.9, 1, .41*s);
    egg(p, demon ? P.violet : P.wax, s*3.86, 0, 7.2, demon ? 1.94 : 1.27, .68, .47, .35*s);
    egg(p, demon ? P.fissure : P.deep, s*3.67, 0, 7.6, .38, .61, .35);
    rod(p, skin, [s*.66, 1.19, 7.83], [s*7.4, 3.44, 4.87], 1.33, 2, 8);
    rod(p, skin, [s*6.9, -.81, 5], [s*3, -3.7, 6.4], 1.62, 1.2, 8);
    if (demon) horn(p,s,P.horn,P.vein);
  }
  egg(p, skin, 0, -2.47, 7.76, demon ? 1.54 : 3.55, 1.83, 2.06);
  for (const s of both) egg(p, shade, s*(demon ? .78 : 1.8), -3, 9.33, demon ? .49 : .86, .57, .51);
  if (demon) {
    cord(p, P.fissure, [[-5, -5.55, 6.24], [0, -5.08, 7.92], [4, -5.7, 6.3]], .45);
    rod(p, P.horn, [0, -8.6, 5], [0, -14, 7], 2.73, .15, 7);
  } else {
    box(p, P.deep, 0, -5.77, 6.8, 15.64, 4.16, 6.21, 2);
    box(p, P.green, 0, -8.57, 5.61, 17.1, 7.32, 10.6, 3.3);
    for (const s of both) {
      rod(p, P.bone, [s*5.8, -6.42, 10.28], [s*6.42, -3.22, 11.2], 1.5, 1.01);
      rod(p, P.wax, [s*6.42, -3.22, 11.2], [s*6.28, .45, 10.41], 1.03, .05);
      for (let i = 0; i<3; i++) rod(p, P.bone, [s*(1+i*1.53), -5.88, 10.58], [s*(1+i*1.62), -4.21-(i%2)*.55, 10.64], .73, .19, 6);
    }
    for (let i = 0; i<3; i++) {
      rod(p, P.stain, [3+i, 5, 5.87-i*.51], [4.46+i, 1, 6.74-i*.5], .24, .07);
      rod(p, P.lightGreen, [3.37+i, 5, 5.87-i*.51], [4.75+i, 1, 6.74-i*.5], .12, .06);
    }
    ring(p, P.brass, 0, -3.87, 9.83, 1.67, .41);
  }
}
