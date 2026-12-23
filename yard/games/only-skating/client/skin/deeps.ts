// Where in the dome a fight stands: what is behind it, in place of the iron roof the act has over its own open floor. The
// way through the act goes by these: in at the glass, across the open floor, down the long hall, and under the floor.
// Each is told by its shape before anything in it: panes up to the sky; arches running off to a far door; a low ceiling on
// a wood of columns. A set names the one it stands before (`skyline.far`), and builds only what is near.

import * as T from 'three';
import { box, cord, egg, group, loft, mesh, plate, rod, soot, type Paint, type Pt } from './materials.ts';
import { P, random } from './palette.ts';
import type { XYZ } from './spot.ts';

/** The room itself, in thousandths of a stage's height at arm's length: the floor is at `FLOOR`, and what is far is as far as it says. */
const room = (far: T.Group): T.Group => { const g = group(far); g.scale.setScalar(.001); return g; };
const FLOOR = -425;
/** An arch, or a rib, standing across the way (`turned` as a side wall has it). */
function arch(p: T.Object3D, dye: Paint, x: number, y: number, z: number, r: number, thick: number, side = false, tall = 1): void {
  const m = mesh(p, dye, new T.TorusGeometry(r, thick, 4, 12, Math.PI), x, y, z); m.scale.y = tall; if (side) m.rotation.y = Math.PI/2;
}

/** Lamps of one colour, each where it is and how far its light goes in the smoke; `wide`: a bank of it, so many times as far across. */
interface Lamps { readonly dye: XYZ; readonly at: readonly (readonly [number, number, number, number])[]; readonly wide?: number }
/** Light in the smoke, all of it one piece. */
function glows(p: T.Object3D, ...lamps: readonly Lamps[]): void {
  const pos: number[] = [], uv: number[] = [], dyes: number[] = [];
  for (const { dye, at, wide = 1 } of lamps) for (const [x, y, z, r] of at) for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]] as const) { pos.push(x+a*r*wide, y+b*r, z); uv.push(a, b); dyes.push(...dye); }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setAttribute('dye', new T.Float32BufferAttribute(dyes, 3));
  const m = new T.Mesh(geo, new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { smog: { value: soot() } },
    vertexShader: 'attribute vec3 dye; varying vec2 st; varying vec3 c; void main(){ st=uv; c=dye; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform sampler2D smog; varying vec2 st; varying vec3 c; void main(){ float d=1.-min(1.,length(st)); gl_FragColor=vec4(c*d*d*(.8+.9*(texture2D(smog,st*.23+.4,2.).g-.5)),1.); }',
  }));
  m.renderOrder = 1; p.add(m);
}
/** What is lit from under, by lamps the stage's own light knows nothing of: a ceiling, the belly of something that hangs. */
function under(m: T.Mesh, x: number, y: number, z: number): void {
  const n = m.geometry.getAttribute('normal') as T.BufferAttribute; for (let i = 0; i<n.count; i++) n.setXYZ(i, x, y, z);
}

/** At the edge: the dome comes down to the ground as glass, and the war is on the other side of it. They have taped the panes. */
export function glass(far: T.Group): void {
  const g = room(far), r = random(411), Z = -9000;
  // Outside, a long way off and black: guns, what is left of a street, the city's spires.
  const out: Paint = P.deep;
  for (let i = 0; i<22; i++) { const x = -34000+i*3200+r()*1400, h = 1700+r()*3400, w = 1500+r()*1700; box(g, out, x, h/2-1200, -31000, w, h+1400, 600); if (i%3 === 0) plate(g, out, [[x-w*.5, h-600], [x-w*.1, h+900+r()*1500], [x+w*.3, h-600]], -31000, 300, 0); }
  for (const [x, lean, s] of [[-15500, .5, 1], [-7000, .72, .8], [9200, 2.5, 1.1], [17500, 2.36, .8], [25500, 2.62, 1]] as const) {
    const c = Math.cos(lean), u = Math.sin(lean), foot: Pt = [x, 900*s, -24000]; box(g, out, x, 100, -24000, 2600*s, 2000*s, 900); rod(g, out, foot, [x+c*7600*s, foot[1]+u*7600*s, -24000], 380*s, 250*s, 8); rod(g, out, [x+c*7300*s, foot[1]+u*7300*s, -24000], [x+c*8000*s, foot[1]+u*8000*s, -24000], 420*s, 420*s, 8);
    for (let i = 0; i<5; i++) egg(g, out, x-2100+i*1000, -500, -23500, 700, 520, 400);
  }
  // The glass: a dwarf wall, posts, bars, and the ribs going up and over towards us.
  box(g, P.slate, 0, FLOOR+650, Z, 44000, 1300, 500); box(g, P.chalk, 0, FLOOR+1330, Z+60, 44000, 130, 700); box(g, P.shadow, 0, FLOOR+130, Z+120, 44000, 260, 600);
  for (let i = -8; i <= 8; i++) {
    const x = i*2700, post = i%2 === 0;
    cord(g, post ? P.iron : P.shadow, [[x, FLOOR+1300, Z], [x, 4300, Z], [x*.985, 5900, Z+700], [x*.95, 7000, Z+2300], [x*.9, 7600, Z+4600]], post ? 170 : 70);
    if (post) { box(g, P.steel, x, FLOOR+1500, Z+150, 560, 380, 420); box(g, P.steel, x, 4300, Z+100, 470, 240, 380); for (const s of [-1, 1]) cord(g, P.iron, [[x, 3300, Z+60], [x+s*420, 4000, Z+60], [x+s*1200, 4300, Z+60]], 60); }
    box(g, P.deep, x+1350, FLOOR+620, Z+260, 1900, 760, 20); box(g, P.tile, x+1350, FLOOR+620, Z+275, 1700, 620, 10);
  }
  for (const [y, z, t] of [[2150, 0, 80], [4300, 0, 130], [5900, 700, 110]] as const) box(g, P.iron, 0, y, Z+z, 44000, t, t);
  // Tape from corner to corner, against the blast; and one pane that went anyway.
  for (let i = -8; i<8; i++) for (const [y, h] of [[FLOOR+1390+590, 1090], [3225, 2000]] as const) {
    const x = i*2700+1350; if (i === 3 && h>1500) { for (let j = 0; j<6; j++) box(g, j%2 ? P.bark : P.hide, x+(r()-.5)*200, y-820+j*330, Z+70, 2750, 290, 50, 0, (r()-.5)*.07); continue; }
    if (r()<.24) continue; const a = Math.atan2(h, 2500), l = Math.hypot(h, 2500); for (const s of [-1, 1]) box(g, P.linen, x, y, Z-20, l, 62, 12, 0, s*a);
  }
}

/** Far inside: two rows of arches and their lamps, down to a door nobody has reached. What stands in the arches is his, and has never been unwrapped. */
export function hall(far: T.Group): void {
  const g = room(far), r = random(97), X = 5300, END = -56000, STEP = 5200, long = -END+2000, mid = END/2+1000, SPRING = 4700, TALL = .56;
  for (const s of [-1, 1]) {
    box(g, P.shadow, s*(X+500), SPRING/2+FLOOR/2, mid, 200, SPRING-FLOOR, long); box(g, P.chalk, s*(X-60), SPRING, mid, 620, 230, long); box(g, P.brass, s*(X-230), SPRING-230, mid, 120, 60, long); box(g, P.slate, s*(X+120), FLOOR+330, mid, 560, 660, long); box(g, P.chalk, s*(X+60), FLOOR+680, mid, 560, 70, long);
  }
  for (let i = 0; i<11; i++) {
    const z = -2600-i*STEP;
    arch(g, P.dome, 0, SPRING, z, X, 190, false, TALL); arch(g, P.bronze, 0, SPRING, z+190, X-190, 40, false, TALL);
    for (const s of [-1, 1]) {
      box(g, P.dome, s*X, (SPRING+FLOOR)/2, z, 560, SPRING-FLOOR, 760); box(g, P.chalk, s*(X-60), SPRING-420, z, 760, 240, 980); box(g, P.chalk, s*(X-40), FLOOR+120, z, 740, 240, 940); box(g, P.slate, s*(X-290), 1900, z, 30, 3600, 420);
      // Its lamp, on a bracket: a row of them is what shows how far it goes.
      rod(g, P.brass, [s*(X-260), 2450, z], [s*(X-760), 2620, z], 45); egg(g, P.wick, s*(X-760), 2860, z, 175, 210, 175); box(g, P.brass, s*(X-760), 2640, z, 260, 60, 260);
      const c = z-STEP/2; arch(g, P.chalk, s*(X+330), 2500, c, 1680, 130, true); box(g, P.deep, s*(X+395), 1150, c, 40, 3200, 3200); arch(g, P.deep, s*(X+395), 2500, c, 820, 820, true);
      if ((i+(s>0 ? 1 : 0))%2 === 0) { const w = 620+r()*160, h = 2300+r()*700; loft(g, P.linen, [[FLOOR+640, w*1.12, w*.9, s*(X-120), c], [900, w*.86, w*.7, s*(X-120), c], [h*.72, w*.8, w*.62, s*(X-120), c], [h*.86, w*.42, w*.42, s*(X-120), c], [h, w*.36, w*.36, s*(X-120), c], [h+160, 40, 40, s*(X-120), c]], 1, .09, 0, 10); }
      else { const h = 2700; box(g, P.brass, s*(X+300), 1500, c, 60, h, 1900); box(g, P.dusk, s*(X+262), 1500, c, 60, h-300, 1600); }
    }
    // Every other bay a chandelier, in its bag.
    if (i%2 === 1) { rod(g, P.deep, [0, SPRING+X*TALL, z-STEP/2], [0, 4700, z-STEP/2], 30); loft(g, P.linen, [[3300, 60, 60, 0, z-STEP/2], [3480, 460, 460, 0, z-STEP/2], [4050, 700, 700, 0, z-STEP/2], [4500, 420, 420, 0, z-STEP/2], [4760, 60, 60, 0, z-STEP/2]], 1, .06, 0, 10); }
  }
  // The roof is glass, on long ribs.
  for (const a of [.35, .72, 1.1, Math.PI/2, Math.PI-1.1, Math.PI-.72, Math.PI-.35]) box(g, P.dome, Math.cos(a)*X, SPRING+Math.sin(a)*X*TALL, mid, 130, 90, long, 0, a-Math.PI/2);
  glows(g, { dye: [.62, .4, .15], at: Array.from({ length: 11 }, (_, i) => [-1, 1].map((s) => [s*(X-760), 2860, -2500-i*STEP, 1500] as const)).flat() });
  // The door, and what comes under and between it.
  box(g, P.slate, 0, 3800, END, 2*X+1400, 9200, 400); box(g, P.brass, 0, 2300, END+260, 4300, 5700, 120); for (const s of [-1, 1]) { box(g, P.deep, s*960, 2150, END+340, 1760, 5100, 100); for (const y of [900, 3300]) box(g, P.bronze, s*960, y, END+400, 1180, 1800, 40); } box(g, P.wick, 0, 2100, END+420, 130, 5000, 40); arch(g, P.brass, 0, 5100, END+300, 2150, 160);
}

/** Under the floor: where he keeps what there is no room for upstairs. The pale thing let down through the ceiling is the pool, from below. */
export function vault(far: T.Group): void {
  const g = room(far), r = random(1204), TOP = 3100, X = 2900, rows = [-5200, -10200, -15800, -22000, -29000, -37500];
  under(box(g, P.stone, 0, TOP+700, -24000, 120000, 900, 46000), -.3, .3, .5);
  for (const [i, z] of rows.entries()) {
    under(box(g, P.slate, 0, TOP+110, z, 120000, 420, 560), -.4, .5, .6);
    const n = i<2 ? 4 : i<4 ? 6 : 8, round = i<3 ? 10 : i<4 ? 8 : 7;
    for (let j = -n; j <= n; j++) {
      const x = (j*2+(i%2 ? 0 : 1))*X, w = 400; if (i === 0 && (j === 0 || j === -1)) continue;
      loft(g, j%3 ? P.dome : P.stone, [[FLOOR-60, w*1.7, w*1.7, x, z], [FLOOR+170, w*1.7, w*1.7, x, z], [FLOOR+200, w, w, x, z], [TOP-1250, w*.92, w*.92, x, z], [TOP-520, w*1.35, w*1.35, x, z], [TOP-60, w*2.9, w*2.9, x, z]], 1, 0, 0, round);
      // A tide mark, from the winter it leaked.
      if (i<4) loft(g, P.tomb, [[FLOOR+200, w*1.03, w*1.03, x, z], [FLOOR+640+(j%2)*60, w*1.02, w*1.02, x, z]], 1, 0, 0, round);
    }
  }
  // The pool, let down through it: tiles, the drain, and the wheel that shuts it.
  const px = 5200, pz = -13200;
  for (const [w, y, h, d] of [[13200, 2550, 1300, 5200], [10800, 1720, 460, 4400], [7600, 1360, 320, 3400]] as const) {
    under(box(g, P.aged, px, y, pz, w, h, d), -.5, .5, .45); under(box(g, P.tile, px, y-h/2+70, pz+d/2+20, w, 140, 30), -.5, .6, .6);
    for (let i = 1; i<w/620; i++) box(g, P.pewter, px-w/2+i*620, y, pz+d/2+12, 34, h, 16); for (let q = 1; q*420<h; q++) box(g, P.pewter, px, y+h/2-q*420, pz+d/2+12, w, 34, 16);
  }
  rod(g, P.iron, [px, 1220, pz+300], [px, FLOOR, pz+300], 560, 560, 10); for (const y of [900, 180]) rod(g, P.steel, [px, y-70, pz+300], [px, y+70, pz+300], 740, 740, 10);
  mesh(g, P.scar, new T.TorusGeometry(430, 70, 5, 12), px, 540, pz+1000); for (const a of [0, 1.05, 2.1]) rod(g, P.scar, [px-Math.cos(a)*420, 540-Math.sin(a)*420, pz+1000], [px+Math.cos(a)*420, 540+Math.sin(a)*420, pz+1000], 50);
  // Pipes under the ceiling, hung where there was room.
  for (const [y, z, t] of [[2620, -6900, 150], [2340, -7000, 90], [2600, -18000, 190]] as const) { rod(g, P.steel, [-32000, y, z], [32000, y, z], t, t, 8); for (let i = -8; i <= 8; i++) box(g, P.scrap, i*2500+500, y+t, z, 110, t*2+300, t*2.6); }
  // A bulb at every other crossing.
  const bulbs = [[-5800, -7600], [-900, -12600], [-11600, -12600], [12400, -7600], [-3500, -24000], [14500, -18000], [21000, -24000]] as const;
  for (const [x, z] of bulbs) { rod(g, P.deep, [x, TOP, z], [x, 2060, z], 30); egg(g, P.wick, x, 1880, z, 120, 170, 120); mesh(g, P.shadow, new T.ConeGeometry(380, 230, 10, 1, true), x, 2130, z); }
  // Somebody has left a light on, a long way in: the columns stand before it.
  glows(g, { dye: [.2, .3, .36], wide: 3.4, at: [[4500, 500, -46000, 13000]] }, { dye: [.13, .2, .25], wide: 3, at: [[-9000, 300, -26000, 6500]] }, { dye: [.6, .42, .19], at: bulbs.map(([x, z]) => [x, 1800, z+150, 2300] as const) });
  // What is in store: crates, and somebody under a sheet.
  for (const [x, z, w, h] of [[-9200, -7600, 1500, 1900], [-7400, -8200, 1100, 2600], [-2600, -10800, 1700, 1800], [-1200, -11300, 900, 1200], [1000, -8000, 1000, 1500], [9600, -8600, 1500, 2100], [11300, -8200, 1100, 1500], [13800, -10800, 1900, 2700]] as const) {
    const y = FLOOR+h/2; box(g, P.bark, x, y, z, w, h, 900); for (const s of [-1, 1]) { box(g, P.hide, x+s*(w/2-60), y, z+460, 120, h, 40); box(g, P.hide, x, y+s*(h/2-60), z+460, w, 120, 40); } box(g, P.hide, x, y, z+455, Math.hypot(w, h)*.92, 100, 30, 0, Math.atan2(h, w)*(r()<.5 ? 1 : -1));
  }
  for (const [x, z, h] of [[-4700, -10200, 2500], [7600, -7600, 2100]] as const) loft(g, P.linen, [[FLOOR, 620, 520, x, z], [300, 470, 400, x, z], [h*.7, 430, 360, x, z], [h*.84, 230, 230, x, z], [h, 190, 190, x, z], [h+90, 20, 20, x, z]], 1, .09, 0, 10);
}
