// The Wood Chipper as the stage draws it (client/machine.ts says where, and how it is): what the Levy tows from street to
// street for the boards it takes. A drum of boiler plate on cart wheels, its flywheel on the near side; a hopper with a saw
// for a lip and two lamps over it; and a neck that spits towards her. What it had before today lies under the neck.
//
// It is a hundred wide with its foot at zero, and is made when a fight first asks for it.

import * as T from 'three';
import { machine, onStage } from '../machine.ts';
import { spotOf, spotOfPlate } from '../spots.ts';
import { batches } from './batches.ts';
import { HOURS, PLAIN } from './hours.ts';
import { box, buildAt, cord, egg, finish, group, loft, mesh, plate, rod, type Paint, type Pt, type XY } from './materials.ts';
import { letters, shine, written } from './museum.ts';
import { P, random, type Step } from './palette.ts';

/** In front of the deck she rides (skin/spot.ts): nothing of the place stands before it. */
const Z = 3.5;
/** Seconds: a chew from the card's first bite to the last chip; and how fast its flywheel goes round, waiting and at work. */
const CHEW = .95, SPIN = { waits: .9, works: 17 } as const;
/** How far its jaw drops: with a card in sight, and with one over it. */
const JAW = { no: 0, yes: .16, wide: .5 } as const;
/** What flies out: its bits in the inks of the cards' four kinds and the wood of a board. */
const INKS = [P.maple, P.wood, 0xe0567f, 0x3aa6a0, 0xe2b33c, P.maple] as const;

/** A spoked wheel facing us, its middle at the point. */
function wheel(p: T.Object3D, dye: Paint, x: number, y: number, z: number, r: number, spokes: number, thick: number): T.Group {
  const g = group(p, x, y, z);
  mesh(g, dye, new T.TorusGeometry(r-thick, thick, 5, 24)); rod(g, dye, [0, 0, -3], [0, 0, 4], thick*1.9, thick*1.5, 10);
  for (let i = 0; i<spokes; i++) { const a = 2*Math.PI*i/spokes; box(g, dye, Math.sin(a)*r*.48, Math.cos(a)*r*.48, 0, thick*.95, r*.86, 2, 0, -a); }
  return g;
}

function build(root: T.Group, r: () => number) {
  // The heap under its neck: chips, a wheel or two, and the nose of somebody's board.
  loft(root, P.stain, [[-1, 25, 13, -43, 6], [3, 19, 10, -43, 6], [8, 7, 5, -42, 5], [9.4, 1, 1, -42, 5]], 1, .1, 0, 10);
  for (let i = 0; i<58; i++) { const a = r()*6.28, d = r()**.6; box(root, INKS[Math.floor(r()*3) % 2 ? 0 : i%INKS.length]!, -43+Math.cos(a)*24*d, 1+8.6*(1-d)**1.1+r(), 7+Math.sin(a)*11*d, 3.2+r()*3, 1, 1.8, 0, (r()-.5)*2); }
  const nose = group(root, -53, 5, 11); nose.rotation.set(.25, .3, .62); plate(nose, P.scar, [[-9, -4], [4, -4], [9, -2.6], [11, 0], [9, 2.6], [4, 4], [-7, 4], [-10, 1.6], [-7, -.6]], 0, 1.6, 0);
  for (const [x, z, c] of [[-26, 15, P.wax], [-60, 14, P.scar]] as const) { rod(root, c, [x, 2.4, z], [x+1, 2.4, z+3], 2.6, 2.6, 9); rod(root, P.deep, [x+1, 2.4, z+3], [x+1.1, 2.4, z+3.3], 1.1, 1.1, 7); }

  // The bed on its cart wheels, a block of wood under one of them.
  for (const [x, z] of [[-17, -16], [31, -16]] as const) wheel(root, P.deep, x, 13.5, z, 14, 8, 2);
  for (const z of [-11, 11]) box(root, P.bark, 7, 22, z, 80, 6.5, 6); for (const x of [-30, 7, 44]) box(root, P.hide, x, 22, 0, 6, 5.4, 26);
  for (const x of [-17, 31]) { rod(root, P.iron, [x, 13.5, -18], [x, 13.5, 19], 1.8); box(root, P.iron, x, 18.5, 14.6, 7, 9, 1.6); wheel(root, P.rubbed, x, 13.5, 17, 14, 8, 1.9); }
  plate(root, P.wood, [[44, -1], [53, -1], [45.5, 6]], 12, 9, 0);
  cord(root, P.iron, [[46, 22, 0], [57, 17, 3], [62, 3.4, 5]], 1.7, false); mesh(root, P.steel, new T.TorusGeometry(3.4, 1, 4, 10), 64.6, 3.6, 5);

  // All that shakes: what stands on the bed.
  const works = group(root, 0, 25, 0), X = 4, UP = 20;
  const drum = mesh(works, P.iron, new T.CylinderGeometry(21, 21, 25, 22).rotateX(Math.PI/2), X, UP, -1); drum.name = '';
  for (const z of [-13, 11]) mesh(works, P.scar, new T.TorusGeometry(20.4, 1.7, 5, 24), X, UP, z);
  for (let i = 0; i<14; i++) { const a = 2*Math.PI*i/14; egg(works, P.pewter, X+Math.sin(a)*17.4, UP+Math.cos(a)*17.4, 11.8, 1.15); }
  for (const s of [-1, 1]) plate(works, P.tomb, [[X+s*25, 0], [X+s*17, 0], [X+s*13, 9], [X+s*18.5, 13]], -11, 22, 0);
  // The firebox behind, its door ajar, and the pipe it smokes by.
  box(works, P.shadow, 36, 12, -2, 19, 25, 20); box(works, P.scar, 36, 25, -2, 21, 2.4, 22); box(works, P.wick, 36, 9, 8.4, 11, 8, .6); for (let i = -2; i<3; i++) box(works, P.deep, 36+i*2.6, 9, 9, 1.1, 9, .8); box(works, P.iron, 36, 14.4, 9, 13.4, 1.6, 1.4); box(works, P.iron, 36, 3.8, 9, 13.4, 1.6, 1.4);
  cord(works, P.shadow, [[40, 24, -4], [40, 46, -4], [41, 60, -4]], 3.2, false); loft(works, P.shadow, [[58, 3.4, 3.4, 41, -4], [63, 5.4, 5.4, 41, -4], [65, 5.2, 5.2, 41, -4]], 1, 0, 0, 9); for (const y of [30, 47]) rod(works, P.brass, [40, y, -4], [40, y+1.6, -4], 3.9, 3.9, 9);

  // The flywheel, a belt from it to the firebox, and the little wheel that drives it.
  const fly = wheel(works, 0xb04a34, X, UP, 16.5, 16, 5, 2.3), small = wheel(works, P.brass, 36, 21, 13, 5, 4, 1.2);
  for (const [a, b] of [[[X, UP+15.4, 14], [36, 25.6, 13]], [[X, UP-15.4, 14], [36, 16.6, 13]]] as readonly (readonly [Pt, Pt])[]) rod(works, P.boot, a, b, .9);

  // Its neck: up out of the drum, over, and down at her, with a flap that lifts as it spits.
  cord(works, P.iron, [[-10, UP+6, 0], [-24, UP+17, 0], [-34, UP+20, 1], [-41, UP+15, 2]], 6.4); for (const [a, b] of [[[-19, UP+12.6, 0], [-21, UP+14.6, 0]], [[-32, UP+20.4, .8], [-34.4, UP+20.4, 1]]] as readonly (readonly [Pt, Pt])[]) rod(works, P.scar, a, b, 7.6, 7.6, 9);
  rod(works, P.iron, [-39, UP+17.4, 1.6], [-46, UP+9, 2.4], 7, 9.2, 10); rod(works, P.deep, [-46, UP+9, 2.4], [-46.3, UP+8.6, 2.4], 7.8, 7.8, 10);
  const flap = group(works, -43, UP+18.4, 2); flap.rotation.z = .92; plate(flap, P.scar, [[0, 0], [-15, 0], [-15, 1.8], [0, 1.8]], -7, 15, 0);

  // The hopper: three walls that stand, and the near one, which is its jaw: a saw for a lip.
  const top = UP+48, low = UP+17, wall = (g: T.Object3D, dye: Paint, a: number, b: number, up: number, z: number): void => { plate(g, dye, [[-a, 0], [a, 0], [b, up], [-b, up]], z, 2, 0); };
  const back = group(works, X, low, -9); back.rotation.x = -.3; wall(back, P.tomb, 14, 27, 33, 0); box(back, P.scar, 0, 32.4, 1.4, 55, 2.6, 3);
  for (let i = 0; i<9; i++) plate(back, P.pewter, [[-26+i*5.9, 33], [-20.6+i*5.9, 33], [-24+i*5.9, 38.5]], .6, 1, 0);
  for (const s of [-1, 1]) { const side = plate(works, P.iron, [[0, 0], [19, 0], [27, 31], [-8, 31]], 0, 1.8, 0); side.position.set(X+s*14, low, 9); side.rotation.set(0, Math.PI/2, 0); side.geometry.applyMatrix4(new T.Matrix4().makeShear(0, 0, 0, s*.42, 0, 0)); }
  // Between its rollers it is dark, and they are all teeth.
  box(works, P.deep, X, low+7, 0, 30, 16, 16);
  const rolls = [-1, 1].map((s) => { const g = group(works, X, low+17, s*5.4); rod(g, P.steel, [-17, 0, 0], [17, 0, 0], 4.2, 4.2, 9); for (let i = 0; i<6; i++) for (let j = 0; j<5; j++) { const a = j*1.257+i*.5; box(g, P.edge, -14+i*5.6, Math.cos(a)*5, Math.sin(a)*5, 2, 2.6, 2.6).rotation.x = -a; } return g; });
  const jaw = group(works, X, low, 10); jaw.rotation.x = .3; wall(jaw, P.scar, 14, 27, 26, 0); box(jaw, P.iron, 0, 1.6, 2.4, 31, 3.4, 2); box(jaw, P.iron, 0, 24.6, 2.6, 52, 3, 2); for (const s of [-1, 1]) for (let i = 0; i<4; i++) egg(jaw, P.pewter, s*(13.6+i*2.9), 4+i*6.4, 2.8, 1.1);
  const saw: XY[] = [[-27, 0]]; for (let i = 0; i<9; i++) saw.push([-26+i*6, 0], [-22.4+i*6, 7.4]); saw.push([27, 0]); plate(jaw, P.edge, saw, .5, 1.3, 0).position.y = 26;
  // Two lamps to see by at night, off a car: they are up while it is hungry.
  const lamps = [-1, 1].map((s) => {
    const g = group(jaw, s*10.6, 14, 4.5), hood = group(g, 0, 0, 1);
    rod(g, P.brass, [0, 0, -3], [0, 0, 2.4], 5.4, 7.2, 14); mesh(g, P.brass, new T.TorusGeometry(7, 1, 5, 16), 0, 0, 2.6); mesh(g, P.deep, new T.CircleGeometry(6.4, 16), 0, 0, 2.7);
    const lens = group(g, 0, 0, 0); mesh(lens, P.wick, new T.CircleGeometry(6.2, 16), 0, 0, 3); mesh(lens, P.wax, new T.CircleGeometry(2.4, 10), -1.6, 1.8, 3.2);
    const lid = mesh(hood, P.scar, new T.SphereGeometry(7.6, 14, 6, 0, Math.PI*2, 0, Math.PI/2)); lid.scale.z = .62;
    return { lens, hood };
  });
  // The lid it has over it for the rest of a fight.
  const lid = group(works, X, low+31.5, -13); plate(lid, P.iron, [[-27, -1.4], [27, -1.4], [27, 1.4], [-27, 1.4]], 0, 34, 0); box(lid, P.scar, 0, 1.8, 17, 5, 1.4, 35); box(lid, P.brass, 0, 3.6, 31, 11, 2, 2.4);
  return { works, fly, small, flap, rolls, jaw, lamps, lid, joints: [works, fly, small, flap, ...rolls, jaw, lid, ...lamps.flatMap((l) => [l.lens, l.hood])] };
}

/** The bits that fly out of its neck, all one draw: each goes its own way as `t` runs from the first bite to the last. */
function spray(root: T.Group, r: () => number, t: T.IUniform<number>): T.Mesh {
  const N = 46, pos: number[] = [], own: number[] = [], ink: number[] = [], c = new T.Color();
  for (let i = 0; i<N; i++) {
    const way = [-.6-r()*1.2, .1+r()*.95, .35+r()*.6, (r()-.5)*34] as const, w = 2+r()*2.6, h = 1+r()*1.6; c.setHex(INKS[i%INKS.length]!).convertLinearToSRGB();
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]] as const) { pos.push(a*w, b*h, i/N*.72); own.push(...way); ink.push(c.r, c.g, c.b); }
  }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('way', new T.Float32BufferAttribute(own, 4)); geo.setAttribute('ink', new T.Float32BufferAttribute(ink, 3));
  const m = new T.Mesh(geo, new T.ShaderMaterial({
    side: T.DoubleSide, uniforms: { t },
    vertexShader: `attribute vec4 way; attribute vec3 ink; uniform float t; varying vec3 dye; void main(){
      float s=(t-position.z)/way.z; float a=way.w*s; vec2 p=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy*vec2(1.,.35+.65*abs(cos(a*1.7)));
      vec3 at=vec3(-46.+way.x*46.*s+p.x, max(1.5,34.+way.y*34.*s-74.*s*s)+p.y, 9.+way.w*.3*s);
      dye=ink*(.62+.38*abs(cos(a))); gl_Position=(s<0.||s>1.3||t>=1.6) ? vec4(2.,2.,2.,1.) : projectionMatrix*modelViewMatrix*vec4(at,1.); }`,
    fragmentShader: 'varying vec3 dye; void main(){ gl_FragColor=vec4(dye,1.); }',
  }));
  m.frustumCulled = false; root.add(m);
  return m;
}

/** Its dark on the ground. */
function shade(root: T.Group): void {
  const m = new T.Mesh(new T.PlaneGeometry(150, 17), new T.ShaderMaterial({
    transparent: true, depthWrite: false, vertexShader: 'varying vec2 st; void main(){ st=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec2 st; void main(){ float d=max(0.,1.-length(st)); gl_FragColor=vec4(.02,.025,.04,.9*smoothstep(0.,.55,d)); }',
  }));
  m.position.set(0, -1, -21); m.renderOrder = -1; root.add(m);
}

/** The machine at a hundred wide, out of any stage: `lit` by the hour it stands in. */
export function machineAt(step: Step, rim?: readonly [number, number, number]) {
  return buildAt('set', () => {
    const root = new T.Group(), r = random(4177), t = { value: 9 }, m = build(root, r);
    root.rotation.y = .16;
    finish(root, .3, step, true, rim === undefined ? {} : { rim }); batches(root, m.joints, true);
    shade(root);
    // On the inside of its lid, so that it is read while it is open.
    written(m.lid, 50, 26, [0, -1.8, 17], (c) => { c.globalAlpha = .9; c.translate(25, 13); c.rotate(-.05); letters(c, 'FEED ME', 0, 0, 23, 46, '#e9e2cb'); }, 6).rotation.x = Math.PI/2;
    const glow = shine(m.jaw, 74, 46, [0, 14, 9], [1, .7, .28], 'float a=length((st-vec2(.355,.5))*vec2(1.6,1.)),b=length((st-vec2(.645,.5))*vec2(1.6,1.)); s=.75*(exp(-9.*a)+exp(-9.*b));');
    spray(root, r, t); root.traverse((o) => { o.frustumCulled = false; });
    let turn = 0, before = 0, jaw = 0, shut = machine.fed ? 1 : 0, chewed: object | null = machine.chews, at = Number.NEGATIVE_INFINITY;
    return { root, animate(time: number): void {
      const still = time === 0, dt = Math.min(.1, Math.max(0, time-before)); before = time;
      if (machine.chews !== chewed) { chewed = machine.chews; at = chewed === null ? Number.NEGATIVE_INFINITY : time; }
      const s = still ? Number.POSITIVE_INFINITY : (time-at)/CHEW, eats = s < 1, awake = eats || !machine.fed;
      const to = (now: number, end: number, long: number): number => (still ? end : now+Math.sign(end-now)*Math.min(Math.abs(end-now), dt/long));
      // Four bites, each a jump of the whole of it; at rest only the engine is felt.
      const bite = eats ? Math.abs(Math.sin(s*Math.PI*4))*(1-s*.4) : 0, hum = awake && !still ? Math.sin(time*38)*.22 : 0;
      m.works.position.y = 25+bite*2.6+hum; m.works.rotation.z = eats ? Math.sin(s*Math.PI*8)*.035 : hum*.006; m.works.scale.set(1+bite*.03, 1-bite*.045, 1);
      turn += dt*(eats ? SPIN.works : awake ? SPIN.waits : 0); m.fly.rotation.z = -turn; m.small.rotation.z = -turn*3.2; m.rolls[0]!.rotation.x = turn*1.6; m.rolls[1]!.rotation.x = -turn*1.6;
      jaw = to(jaw, eats ? 0 : JAW[machine.fed ? 'no' : machine.open], .5); m.jaw.rotation.x = .3+jaw+(eats ? .34*(1-bite) : 0);
      m.flap.rotation.z = .92-(eats ? .75+.3*Math.sin(time*50) : 0);
      shut = to(shut, machine.fed && !eats ? 1 : 0, .22); m.lid.rotation.x = -1.85*(1-shut)+.04; m.lid.position.z = -13-2*(1-shut);
      for (const l of m.lamps) { l.hood.rotation.x = -.9+shut*1.75-(machine.open === 'no' ? 0 : .5)*(1-shut); l.lens.visible = shut < .98; }
      glow.material.uniforms['push']!.value = (1-shut)*(eats ? 1.6 : machine.open === 'no' ? .55 : 1.5+(still ? 0 : .3*Math.sin(time*7)));
      t.value = eats || s < 1.7 ? s : 9;
    } };
  });
}

/** Stands it in a world while the page says it stands there. */
export function withMachine<W extends { readonly root: T.Object3D; animate(time: number, ...says: never[]): void }>(world: W, backdrop: string, step: Step): W {
  let made: ReturnType<typeof machineAt> | null = null;
  const spot = spotOfPlate(backdrop), hour = spot === null ? PLAIN : HOURS[spotOf(spot).hour] ?? PLAIN;
  return { ...world, animate(time: number, ...says: never[]): void {
    world.animate(time, ...says);
    const { stands } = machine; if (stands === null) { if (made) made.root.visible = false; onStage.set(false); return; }
    if (made === null) { made = machineAt(step, hour.rim); world.root.add(made.root); }
    const far = 5-Z, one = stands.high/98*far;
    made.root.visible = true; made.root.scale.setScalar(one); made.root.position.set((stands.foot.x-.5)*stands.wide*far, (.5-stands.foot.y)*far, Z); made.animate(time); onStage.set(true);
  } };
}
