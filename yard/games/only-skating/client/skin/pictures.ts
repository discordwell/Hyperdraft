import { talon, godShape } from './gods.ts';
import * as T from 'three';
import { chain } from './monuments.ts';
import { P, random } from './palette.ts';
import { weather, canvas, mesh, group, egg, rod, ring, cord, crack, box, type Pt } from './materials.ts';
import { makeWorld, rail, payWagon, patina } from './world.ts';
import type { Stage } from './stage.ts';
import type { Move } from './poses.ts';

export function ground(s: Stage, name: string, aspect=s.aspect) {
  const world = makeWorld(name, false, s.step,aspect);
  world.animate(3.2); s.sky.add(world.root);
  return world;
}

// A dry centre with a soft penumbra, or a patch of scattered light.
export function poolOfLight(p: T.Object3D, c: number, x: number, y: number, z: number, w: number, h: number, opacity = .75, shade = false) {
  const ctx = canvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [k, a] of [[0, 1], [.17, .84], [.44, .42], [.76, .09], [1, 0]] as const) g.addColorStop(k, 'rgba(255,255,255,'+a+')');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  const m = new T.MeshBasicMaterial({ map: new T.CanvasTexture(ctx.canvas), color: new T.Color(c).convertLinearToSRGB(),
    transparent: true, depthWrite: false, opacity, blending: shade ? T.NormalBlending : T.AdditiveBlending });
  mesh(p, m, new T.PlaneGeometry(w, h), x, y, z);
}
export function shadow(s: Stage, x: number, feet: number, h: number, w = .76) {
  poolOfLight(s.actors, 0x0b0e11, x, feet, -2, 1.22*w*h, .105*h, .98, true);
  poolOfLight(s.actors, 0x12161c, x-.068*h, feet-.028*h, -2, 1.6*w*h, .22*h, .79, true);
}
function spray(p: T.Object3D, a: Pt, dx: number, dy: number, n: number) {
  const r = random(5864);
  for (let i = 0; i<n; i++) {
    const t = r(), x = a[0]+dx*t, y = a[1]+(dy*r()-.32)*t, z = a[2]+r()*.31;
    rod(p, i%6 === 0 ? P.wick : i%4 === 0 ? P.ice : P.blush, [x, y, z], [x+.26*r()**4, y+r()*.039, z], .002+r()*.009, .001, 5);
  }
}
export function trick(s: Stage, kind: string) {
  const spin = kind === 'spin', flip = kind === 'flip', grab = kind === 'grab';
  const grind=kind==='grind';
  // Five locations in close focus: trench, stair, bowl, belfry and the
  // sheltered end of the old rail. Keep a broad pool of light behind the trick.
  const set=ground(s,'art/'+(flip?'front':grab?'pool':grind?'holy-ground':spin?'belfry':'home'));
  if(kind==='pop') {
    const rail=set.root.getObjectByName('oldest-rail')!;
    rail.position.y=-139;
    rail.rotation.z=-.22;
  }
  s.sea.rotation.set(grab?.075:spin?.192:grind?.08:flip?.04:0,spin?-.34:grind?.21:0,
    flip?-.156:grab?.19:spin?-.045:grind?-.17:.083);
  s.sea.zoom=spin?2.14:grind?1.76:flip?1.81:1.47;
  s.sea.updateProjectionMatrix();
  const a=s.place('hero',0,0,1,kind as Move);
  a.rotation.set(grab?-.31:spin?-.11:flip?.21:.095,grab?.34:spin?-.14:-.34,
    grab?.31:spin?-.19:flip?.17:grind?-.24:.09,'ZXY');
  const b=new T.Box3().setFromObject(a,true);
  const k=Math.min((spin?3.44:grind?3.76:3.93)/(b.max.y-b.min.y),4.99/(b.max.x-b.min.x));
  a.scale.setScalar(k);
  a.position.set(.22-k*(b.max.x+b.min.x)*.5,k*(.5-(b.min.y+b.max.y)*.5)+(spin?.19:grab?.18:flip?.08:.12),0);
  const wake=group(s.actors);
  wake.scale.setScalar(spin?1.04:1.13);
  wake.position.y=spin?-.05:-.16;
  poolOfLight(s.actors,0x9daeb6,.2,0,-2.35,6.4,5.8,.19);
  const rng=random(171);
  for(let i=0;i<35;i++) {
    const x=-3.32+rng()*1.91,y=rng()*4.62-2.31,l=.04+rng()**4*1.41;
    rod(s.actors,i%4?P.pewter:P.wick,[x,y,-1],[x+l,y+l*(grind?-.22:.22),-1],.001,.003+rng()*.006,4);
  }
  if (spin) {
    // Two revolutions in one unbroken helix. Four pressure ripples underneath.
    for (let j = 0; j<3; j++) {
      const pts: Pt[] = [];
      for (let i = 0; i <= 132; i++) {
        const f = i/132, t = f*4*Math.PI;
        pts.push([Math.cos(t)*(2.79-.39*f), -1.46+f*2.44+Math.sin(t)*.46+j*.069+.31*Math.cos(t), Math.sin(t)*1.94]);
      }
      cord(wake, j === 1 ? P.blush : P.vigil, pts, j === 1 ? .021 : .006);
    }
    for (const x of [-1.02, 1.02]) for (const d of [-1, 1]) {
      for (const r of [.18, .33, .47]) ring(wake, P.ion, x+d*.35, -1.96+d*.155, 0, r, .011).scale.y = .17;
      poolOfLight(wake, P.ion, x+d*.35, -1.96+d*.155, 0, 1.1, .24, .75);
    }
    spray(wake, [-.6, -1.52, 1], -2, 2, 49);
  } else if (flip) {
    const p = group(wake, .39, -1.23, 0); p.rotation.z = .31;
    for (let j = 0; j<2; j++) {
      const pts: Pt[] = [];
      for (let i = 0; i<51; i++) {
        const t = i*.108-2;
        pts.push([1.21-j*2.42+.29*Math.sin(t), .51*Math.cos(t), .76*Math.sin(t)]);
      }
      cord(p, P.ion, pts, .007);
    }
    spray(wake, [.19, -1.83, 0], -3, 1.3, 65);
    box(s.actors, P.shadow, 0, -2.17, -1.97, 4.28, 1.18, 1.12, .04, .13);
    for (let i = 0; i<8; i++)
      box(s.actors, P.iron, -1.96+.49*i, -2.69+.079*i, -1.3, .16, 1.92, .13, .025, -.13);
    // Collapsed timber revetments either side of the trench she clears.
    for (const d of [-1, 1]) {
      const bank = group(s.actors, d*1.04, -1.24+d*.15, -1.28);
      bank.rotation.z = .1+d*.03;
      for (let i = 0; i<5; i++) {
        box(bank, P.bark, 1.36*d, -.34*i, 0, 2.73, .327, .51, .042);
        box(bank, P.iron, .39*d, -.34*i, .3, .17, .355, .098);
        egg(bank, P.steel, .39*d, -.34*i, .37, .048);
      }
      for (let j = 0; j<5; j++) box(bank, P.fern, d*(.27+j*.62), .29, 0, .69, .33, .56, .116, Math.sin(j*11)*.12);
      weather(bank, 2); patina(bank, .66);
    }
  } else if (kind === 'pop') {
    spray(wake, [-.71, -1.51, .63], -2, 1.61, 58);
    for(let j=0;j<10;j++)box(s.actors,P.stone,-3.2+j*.61,-2.46-j*.068,-1.22,.62,1.25,1,.018);
    poolOfLight(s.actors,P.wick,-.83,-1.92,.55,.98,.32,.81);
  } else if (grab) {
    // A tiled bowl beneath the coping. Separate the lip from the wall
    // with a narrow dark grout line and break up the glaze with chips.
    const bowl = group(s.actors, 0, 0, -1.32);
    const rim = (x: number) => -2.27+.13*x*x-.11*x;
    for (let j = -18; j <= 18; j++) {
      const x = .209*j;
      for (let i = 0; i<12; i++) {
        const c = i === 0 ? P.chalk : i<3 ? P.tile : (i+j)%7 ? P.frost : P.dome;
        const tilt = Math.atan(.264*x-.11);
        box(bowl, c, x, rim(x)-i*.198, -.08*i, .212/Math.cos(tilt), .197, .42, .017, tilt);
      }
    }
    const rimPath: Pt[] = Array.from({ length: 21 }, (_, j) => {
      const x = (j-10)*.4;
      return [x, rim(x)+.079, .12];
    });
    cord(bowl, P.silver, rimPath, .067);
    weather(bowl, 2.21); patina(bowl, .38);
  } else {
    const p = group(s.actors, a.position.x, a.position.y-a.scale.y*.5, 0);
    const y = (x: number) => x*-.209-.017;
    rail(p, [-5, y(-5), 0], [5, y(5), 0], 2, .091, 6);
    spray(p, [1,y(1),.58],-2.7,1.87,76);
    spray(p, [-1.00, y(-1.00), .6], -2.76, 1.03, 114);
    poolOfLight(p, P.wick, -1.00, y(-1.00), .55, .78, .39, .86);
  }
}

// The hand narrows twice between swollen joints. A hooked nail grows on
// the last bone. The tendons follow the same knuckles back to the wrist.
function offering(parent: T.Object3D, side: number, y: number, size: number, z: number, angle: number) {
  const p = group(parent, side*2.82, y, z);
  p.scale.set(-side*size, size, size);
  p.rotation.z = side*angle;
  egg(p, P.horn, .14, 0, 0, .66, .72, .28, -.27);
  for (let j = 0; j<4; j++) {
    const a = .45-j*.297, k = 1-.06*(j-1)**2;
    talon(p, [[-.45, a*.58, -.071], [.54, a, .051], [1.19*k, a*1.05+.21, .18],
      [1.59*k, a*1.11+.49, .22], [1.67*k, a+.81, .31], [1.55*k, a+1.1, .41]], .108);
  }
  talon(p, [[-.33, .33, -.12], [.23, .78, -.05], [.48, 1.19, .11], [.87, 1.41, .26], [1.18, 1.32, .33]], .156);
  weather(p, 2.9);
}
export function bearing(p: T.Object3D, size: number, broken = false) {
  const g = group(p);
  g.scale.setScalar(size);
  for (const [r, t] of [[.91, .14], [.49, .135]] as const) {
    ring(g, P.bronze, 0, 0, 0, r, t);
    ring(g, P.brass, 0, 0, .12, r, t*.33);
    ring(g, P.nickel, 0, 0, -.18, r, t);
  }
  for (let i = 0; i<15; i++) {
    const t = i*2*Math.PI/15;
    egg(g, P.steel, Math.cos(t)*.71, Math.sin(t)*.71, .018, .148);
  }
  if (broken) {
    rod(g, P.fissure, [0, 0, -.33], [0, 0, -.12], .55);
    crack(g, [[-.74, -.74, .15], [-.57, -.63, .17], [-.52, -.39, .16], [-.23, -.31, .12],
      [.01, .15, .19], [.26, .21, .14], [.22, .55, .18], [.54, .69, .22], [.61, .9, .2]], .068);
  }
  return g;
}
export function gift(s: Stage) {
  const p = s.actors;
  box(p, P.slate, 0, 0, -2.52, 8, 8, .2);
  poolOfLight(p, P.violet, .04, .17, -2, 5.57, 4.17, .5);
  crack(p, [[-1, -3, -1.8], [-.7, -1.6, -1.8], [-.97, -1.25, -1.8], [.2, -.14, -1.8], [.57, 1.12, -1.8],
    [.37, 1.41, -1.8], [1, 2.12, -1.8], [.85, 3, -1.8]], .051);
  crack(p, [[.43, 1.24, -1.8], [.78, 1.42, -1.8], [.87, 1.65, -1.8], [1.52, 1.76, -1.8]], .017);
  // The lower pair offers the wheel. Two more reach down from the smoke.
  for (const side of [-1, 1]) {
    offering(p, side, -1.88+side*.14, 1.18, -.16, -.19);
    const reach = group(p, 0, side*.26, -.82);
    reach.rotation.z = Math.PI;
    offering(reach, side, -2.07, .91, -.08, -.35);
  }
  const dealer = group(p, -.32, -2.39, .48);
  dealer.rotation.z = -.37;
  for (let i = 0; i<4; i++) {
    const x = i*.27-.48;
    const k = Math.sin(.79*i)*.34;
    talon(dealer, [[x*.53, -.72, .11], [x*.76, .2, .19], [x, .91+k, .29],
      [x+.09, 1.24+k, .78], [x+.18, 1.47+k, .85], [x+.27, 1.65+k, .72]], .138);
  }
  weather(dealer, 2.8);
  for (const [x, y] of [[-.49, 1.84], [1.59, .86], [-1.64, .37]] as const) {
    for (const side of [-1, 1]) {
      const xx = x+side*.135;
      egg(p, P.arc, xx, y, -1.57, .068, .016, .01, side*.37);
      egg(p, P.fissure, xx, y, -1.56, .012, .026, .01);
      poolOfLight(p, P.violet, xx, y, -1.59, .38, .33, .43);
    }
  }
  const part = bearing(p, 1.14, true);
  weather(part, 2.1); part.position.set(0, .05, .66); part.rotation.set(-.24, -.42, .18);
  poolOfLight(p, P.violet, 0, .03, 1.5, 2.18, 2.18, .26);
  const r = random(614);
  for (let i = 0; i<75; i++) {
    const a = r()*6.28, d = 1.17+r()*1.22;
    egg(p, i%3 ? P.violet : P.arc, d*Math.cos(a), d*Math.sin(a), .36, r()*.023);
  }
}

// Three distances, all seen from the foot of the stair. The line of
// hammers and the high rail never cut through the marching column.
function procession(s: Stage) {
  ground(s, 'procession');

  const p = s.sky;
  s.sea.rotation.x = .061;
  const walker = (key: string, x: number, y: number, z: number, size: number, move: Move, rank: number) => {
    const model = s.place(key, x, y, size, move, rank*.211, rank,false);
    model.position.z = z;
    p.add(model);
    return model;
  };

  // Steps converge on the passage under the viaduct. Each riser has a
  // recessed face and a strip of pale metal polished by the wheels.
  const approach = group(p);
  const step = (i: number, d: number, h = 0): Pt => [-.25+3.73*d-.066*i, -2.84+.043*i+h, -.66-i*.357];
  for (let i = 0; i<55; i++) {
    box(approach, P.stone, ...step(i, 0, -.08), 7.68, .16, .381);
    const [x, y, z] = step(i, 0);
    box(approach, P.nickel, x, y-.002, z+.184, 7.69, .023, .053);
    if (i%6 === 0) box(approach, P.iron, x, y-.01, z+.18, 7.7, .066, .083);
  }
  for (const d of [-1, 1]) {
    rail(approach, step(0, d, .71), step(53, d, .71), .73, .057, 16);
    rod(approach, P.iron, step(0, d, .24), step(53, d, .24), .035);
  }
  // Under the span the wheel path lies in shadow. Blue light skims
  // the worn edges between the pier lamps in the foreground.
  const glint = new T.MeshBasicMaterial({ color: 0x8fb5d3 });
  for (let i = 0; i<14; i++) {
    const [x, y, z] = step(i, 0);
    for (let j = 0; j<7; j++) {
      const w = (.31+.17*Math.cos(i*2.6+j))*(1-i/21);
      box(approach, glint, x-2.72+.042*i+j*.43, y+.009, z+.206, w, .009, .023);
    }
  }
  for (const d of [-1, 1]) {
    rod(approach, glint, step(0, d, .761), step(24, d, .761), .011);
    for (const i of [5, 11]) {
      const [x, y, z] = step(i, d);
      box(approach, P.iron, x, y+.53, z, .21, 1.11, .19, .024);
      box(approach, P.bronze, x, y+1.07, z, .27, .12, .23);
      box(approach, P.iron, x, y+1.38, z, .26, .091, .23);
      box(approach, P.wick, x, y+1.24, z, .103, .196, .13);
      poolOfLight(p, P.wick, x, y+1.24, z+.11, .91, .94, .52);
    }
  }
  weather(approach, 3.48); patina(approach, .87);
  poolOfLight(p, 0x386ea9, -1.67, -2.48, -1, 6.68, 1.29, .5);
  poolOfLight(p, P.deep, .72, -1.94, -2.18, 8.42, 1.14, .73, true);

  const wall = group(p, 0, 1.31, -7.83);
  box(wall, P.stone, 5, -2.21, 0, 12.3, 4.4, 1);
  for (const y of [-.06, -.29, -.77]) box(wall, P.iron, 5, y, 0, 12.44, .098, 1.2, .021);
  for (let i = 0; i<6; i++) {
    const x = -.36+2.44*i;
    box(wall, P.iron, x, -1.81, .56, .31, 3.34, .42);
    for (let j = 0; j<3; j++) box(wall, P.nickel, x, -.23*j-.19, .6, .51-j*.064, .078, .42);
    const size = 2.43+.033*Math.cos(i*4.1);
    const guard = walker('knight', x, wall.position.y, wall.position.z, size, 'idle', 1+i);
    guard.rotation.y = -.34+.28*Math.sin(i*1.71);
    patina(guard, .67);
  }
  weather(wall, 3.15); patina(wall, .55);

  const span = group(p, 0, -1.08, -4.76);
  span.rotation.y = .184;
  box(span, P.iron, 0, -.29, 0, 23.6, .55, 1.21, .046);
  for (const y of [-.034, -.49, -.62]) box(span, P.nickel, 0, y, 0, 23.7, .054, 1.32);
  for (let i = -39; i<40; i++) egg(span, P.bronze, .29*i, -.23, .61, .038);
  for (const d of [-1, 1]) {
    for (const u of [4.46, 8.48]) {
      const x = u*d-1.05;
      box(span, P.stone, x, -2.86, 0, .98, 4.7, 1.42);
      box(span, P.iron, x, -.81, 0, 1.34, .29, 1.49);
      for (const side of [-1, 1]) {
        rod(span, P.iron, [x, -2.5, .4], [x+side*1.82, -.56, .4], .124);
        box(span, P.iron, x+side*.34, -2.28, .69, .147, 2.92, .172);
      }
    }
  }
  weather(span, 2.61); patina(span, .29);
  for (let i = 0; i<19; i++) {
    const x = -7.53+i*.936;
    const v = span.localToWorld(new T.Vector3(x, 0, 0));
    const size = .998+.046*Math.sin(5.5*i);
    const a = walker(i%4 ? 'levy' : 'sergeant', v.x, v.y, v.z, size, 'march', i+1);
    a.scale.x *= -1;
    a.rotation.y = .41+.15*Math.sin(i*1.69);
    patina(a, .28);
  }

  // The stair passes in front of both formations. Sweep its leading edge
  // down across the whole print. The grind follows the rail, not the horizon.
  const high = group(p,0,0,.51);
  const at = (x:number,h=0):Pt => [x,.43-.64*x+h,0];
  for(let i=-42;i<46;i++){
    const x=i*.113;
    box(high,P.stone,...at(x,-.405),.117,.274,.49);
    box(high,P.nickel,x,at(x,-.271)[1],.216,.118,.019,.091);
    if(i%6===0) box(high,P.bronze,x,at(x,-.383)[1],.253,.048,.043,.013);
  }
  rail(high,at(-5),at(5),.32,.023,42);
  rod(high,P.steel,at(-5,.017),at(5,.017),.008);
  rod(high,P.iron,at(-5,-.512),at(5,-.512),.066);
  rod(high,P.nickel,at(-5,-.583),at(5,-.583),.015);
  const rigging=group(p);
  for(const [x,y,z,n] of [[-3.49,-3.79,-1.61,34],[4.68,-3.88,-2.33,33],[-3.17,-3.83,-1.64,34]] as const)
    chain(rigging,x,y,z,n,.124);
  patina(rigging,.33);
  weather(high,1.33); patina(high,.67);
  const [x,y]=at(-1.18);
  const skate=walker('hero',0,0,0,.665,'grind',0);
  const balance=group(p,x,y+.018,.51);
  balance.rotation.z=-Math.atan(.64);
  balance.add(skate);
  skate.rotation.y=.29;
  spray(balance,[-.17,.026,.12],-.89,.57,47);
  poolOfLight(balance,P.wick,-.17,.02,.14,.42,.18,.84);
}

export function panel(s: Stage, intro: boolean) {
  if (intro) { procession(s); return; }
  const world = ground(s, 'art/holy-ground');
  world.root.position.y = -1.21; world.root.scale.y = 1.24;
  atGate(s);
}

function atGate(s: Stage) {
  const p = s.actors;
  const gate = group(p);
  // The gate's single arch frames the strongbox.
  for (const d of [-1, 1]) {
    const x = d*3.66-.08;
    box(gate, P.stone, x, 1, -1.36, 1.53, 4.1, 1.21);
    for (let i = 0; i<5; i++) box(gate, P.iron, x-.67+i*.31, 1, -.65, .19, 4.16, .36);
    for (let i = -1; i<3; i++) box(gate, P.slate, x, i*1.2, -1.18, 1.74, .19, 1.63);
    for (let j = 0; j<3; j++) cord(gate, j === 0 ? P.iron : P.stone, [[x, -1.18, -1], [x, .36, -1],
      [x-d*.82, 1.69, -1], [-.44, 2.72, -1]], .54-j*.17);
    for (let i = 0; i<3; i++) {
      const z = -.54+i*.09;
      cord(gate, i === 1 ? P.nickel : P.iron, [[x, -1.13, z], [x, .36, z], [x-d*.82, 1.69, z], [-.44, 2.72, z]], .14-i*.036);
    }
    box(gate, P.iron, x, -1.21, -.81, 1.96, .29, 2.01);
    const guard = s.place('unbending', x, -1.14, 2.71, 'idle', .49+d*.28, d<0 ? 3 : 1);
    guard.position.z = .21;
    guard.rotation.y = d<0 ? -.26 : .14;
    shadow(s, x, -1.14, 2.7);
    if (d<0) guard.scale.x *= -1;
  }
  weather(gate, 4.17); patina(gate, .67);
  const sill = group(p, 0, -1.36, -1.42);
  // Broad ashlar in the shadow of the arch. One worn coping catches
  // Velvet's light above the uninterrupted dark faces behind the speakers.
  box(sill, P.stone, 0, .217, 0, 11, .096, 1.15, .025);
  for (let i = -3; i <= 3; i++)
    box(sill, P.slate, 1.62*i, -.068, .22, 1.604, .48, 1.38, .013);
  weather(sill, 3); patina(sill, .72);
  const wagon = payWagon(p);
  wagon.name='pay_wagon';
  wagon.getObjectByName('cannon')!.rotation.y += .126;
  wagon.scale.setScalar(.0161); wagon.position.set(-.54, -1.35, .13); wagon.rotation.set(.08, .51, -.009);
  poolOfLight(wagon, P.violet, 0, 105, 71, 218, 67, .44);
  poolOfLight(p, P.deep, -.66, -1.35, -.34, 5.4, .72, .98, true);
  box(p, P.shadow, -.63, -1.35, -.51, 3.13, .088, .26, .03);
  poolOfLight(p, P.violet, .1, -1.75, .26, 2.41, 1.34, .29);
  // The sale is over. Velvet has already turned away, across the sill.
  const velvet = s.place('velvet',1.69,-1.19,1.12,'roll');
  velvet.position.z=1.84;
  velvet.scale.x*=-1;
  velvet.rotation.y=2.83;
  shadow(s,1.69,-1.19,1.12);
  poolOfLight(p,P.violet,1.69,-1.11,1.65,1.27,.25,.42);
  // Seen over both speakers' shoulders, leaving the broken armour clear.
  const scuff=s.place('hero',2.71,-2.42,2.08,'idle');
  scuff.position.z=3.4;
  scuff.rotation.y=3.16;
  shadow(s,2.71,-2.42,2.08);
  const wheels=s.place('mentor',-2.04,-2.42,2.16,'idle');
  wheels.position.z=3.46;
  wheels.rotation.y=2.91;
  wheels.scale.x*=-1;
  shadow(s,-2.04,-2.42,2.16);
  shadow(s,-3.39,-2.42,1.76);
}

// One common unit across the lineup and the fights. Heights are measured at
// the crown, with room above it for raised weapons and horns.
export const heights: Record<string, number> = {
  hero:.78, player:.78, trooper:1, sergeant:1, front_trooper:1, deep_trooper:1,
  provost:1.05, marshal:1.12, sister:1.02, wright:1.05, shrine_walker:1.6,
  crawler:.47, swarm_mother:1.1, bought:.92, privateer:1, huntsman:1.15, mummer:.96, critic:1.24, seer:1.12,
  knight:1.72, knight_captain:1.72, oathless:1.72,
  attendant:1.35, deep_attendant:1.35, framer:1.12, crater_attendant:1.35, lord:1.38,
  brute:1.64, cook:1.64, bailiff:1.47, receiver:1.95, holder:1.95, velvet:1.14, villain:1.14, mentor:.96, pay_wagon:1.92,
  many:1.42, handful:.5, bedtime:1.5, quiet:1.5, inspector:1.36, lost:1.1, old_no:2.05
};
export function lineup(s:Stage) {
  ground(s,'art/holy-ground');
  const rows=[
    ['mentor','player','villain','trooper','sergeant','front_trooper','deep_trooper','knight','knight_captain','oathless'],
    ['pay_wagon','brute','cook','bailiff','attendant','crater_attendant','deep_attendant','lord','receiver']
  ].map(keys=>keys.map(key=>{
    const height=heights[key]!,actor=s.place(key,0,0,height);
    const b=new T.Box3().setFromObject(actor,true);
    return {actor,height,left:b.min.x,width:b.max.x-b.min.x+.139};
  }));
  const widths=rows.map(row=>row.reduce((n,c)=>n+c.width,0));
  const scale=(5*s.aspect-.18)/Math.max(...widths);
  rows.forEach((cast,j)=>{
    const y=j? -2.18:.29;
    const spacing=(Math.max(...widths)-widths[j]!)/cast.length;
    let cursor=-Math.max(...widths)/2;
    box(s.actors,P.iron,0,y-.085,-.28,10,.16,.72);
    box(s.actors,P.nickel,0,y-.021,-.12,10,.037,.72);
    poolOfLight(s.actors,0x758398,0,y+.62,-3,15,2.37,.64);
    for(const {actor,height,left,width} of cast){
      const x=(cursor-left+.069+spacing/2)*scale, h=height*scale;
      actor.position.set(x,y+h*.5,0);
      actor.scale.setScalar(h);
      shadow(s,x,y,h);
      cursor+=width+spacing;
    }
  });
}

const byKind = ['spin','grind','flip','hands'] as const;

export function proofChanges(s:Stage) {
  box(s.actors,new T.MeshBasicMaterial({color:0x080a0e}),0,0,-3,10,5,.01);
  [[],...byKind.map(k=>[k]),byKind].forEach((gods,i)=>{
    const model=s.place('player',(i-2.5)*1.47,-.94,1.81,'idle',0,0,true,gods);
    model.rotation.y=-.41;
  });
}

export function proofGods(s:Stage) {
  byKind.forEach((kind,i)=>{
    const god=godShape(kind);
    god.position.set((i-1.5)*2.16,0,0);
    god.scale.setScalar(i===0?.015:.0116);
    s.actors.add(god);
    poolOfLight(s.actors,0x31243f,god.position.x,0,-3,2.86,4.82,.63);
  });
}

// No war sky in the last act, even in reflection on a figure's coat.
export function underSheet(model:T.Group) {
  model.traverse(o=>{
    if(o instanceof T.Mesh && o.material.defines?.['RIGID']) o.material.defines['UNDER']=1;
  });
}
