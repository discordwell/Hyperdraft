// The drain's mouth: everything the city ever washed down got this far, and stuck. Some of it leans, some of it looks
// out, and the green light of the far end comes through what gaps there are. She rides the pipe that used to empty here.

import * as T from 'three';
import { box, cord, egg, mesh, ring, rod, type Pt } from '../materials.ts';
import { P } from '../palette.ts';
import type { Kit, SpotSet } from '../spot.ts';

type Group = ReturnType<Kit['pin']>;

/** Bones from all sorts: a skull with its face to us, a long bone, a rack of ribs. Few faces on each: there are a great many. */
const BONE = [0xb8ae8a, 0x9a9070, 0xc8bf9d, 0x7d7458];
function skull(p: Group, at: Pt, s: number, lean: number, turn: number, dye: number, horned = false): void {
  const g = new T.Group(); g.position.set(...at); g.rotation.set(0, turn, lean); g.scale.setScalar(s); p.add(g);
  mesh(g, dye, new T.SphereGeometry(1, 8, 5).scale(26, 25, 27), 0, 6, 0); mesh(g, dye, new T.CylinderGeometry(15, 11, 22, 5, 1, true), 0, -18, 8);
  for (const d of [-1, 1]) mesh(g, P.fissure, new T.CircleGeometry(7.4, 5), d*10, 1, 27).rotation.y = d*.3; mesh(g, P.fissure, new T.CircleGeometry(3.6, 3), 0, -11, 24); mesh(g, P.fissure, new T.PlaneGeometry(17, 2.4), 0, -22, 20.6);
  if (horned) for (const d of [-1, 1]) cord(g, dye, [[d*20, 20, 0], [d*44, 30, 4], [d*50, 58, 6]], 5);
}
function long(p: Group, at: Pt, s: number, lean: number, dye: number): void {
  const c = Math.cos(lean)*s, d = Math.sin(lean)*s; mesh(p, dye, new T.CylinderGeometry(5, 5, s*2, 4, 1, true), ...at).rotation.z = lean-Math.PI/2;
  for (const q of [-1, 1]) for (const e of [-1, 1]) mesh(p, dye, new T.OctahedronGeometry(9), at[0]+q*c-e*d*.12, at[1]+q*d+e*c*.12, at[2]);
}

const set: SpotSet = {
  ground: 'none',
  build(k) {
    const { x, y, deck, hero, floor, r } = k, top = y(hero.y), walk = y(floor), drop = top-walk, U = .408, R = 226;

    // ---- the mouth: a ring of dressed stone in a wall across the drain, iron let into it once ----
    const mouth = k.pin(U, .43, 1.1);
    const face: [number, number][] = [[-560, -330], [-590, -60], [-520, 210], [-420, 330], [-230, 400], [60, 430], [330, 372], [470, 250], [520, 40], [505, -330]];
    const block = new T.Shape(face.map((p) => new T.Vector2(...p))); block.holes.push(new T.Path().absarc(0, 0, R-6, 0, Math.PI*2, true) as T.Path); mesh(mouth, P.shadow, new T.ExtrudeGeometry(block, { depth: 40, bevelEnabled: false, curveSegments: 9 }), 0, 0, -50);
    for (let i = 0; i<22; i++) { const a = i/22*Math.PI*2, m = box(mouth, i%4 ? P.steps : P.frost, Math.cos(a)*(R+24), Math.sin(a)*(R+24), 6-r()*7, 62, (R+24)*Math.PI*2/22-4, 44); m.rotation.z = a; }
    for (const [a, l] of [[-120, 190], [-40, 60], [44, 86], [122, 150]] as const) { rod(mouth, P.scar, [a, Math.sqrt(R*R-a*a), 14], [a+l*.04, Math.sqrt(R*R-a*a)-l, 20], 7, 6); } // the grating it had

    // ---- what is stuck in it ----
    const heap = k.part(mouth), later = k.part(mouth), all: { g: Group; x: number; y: number; way: number }[] = [heap, later].map((g, i) => ({ g, x: 0, y: 0, way: i ? 1 : -1 }));
    const spots: [number, number][] = []; for (let i = 0; i<70; i++) { const a = i*2.39996, d = Math.sqrt((i+.5)/70)*(R-24); spots.push([Math.cos(a)*d, Math.sin(a)*d*.98]); }
    spots.forEach(([a, b], i) => { const g = i%2 ? heap : later, dye = BONE[i%4]!, z = 4+(1-Math.hypot(a, b)/R)*46+r()*12; if ((i*7)%17<5) skull(g, [a, b, z], 1.05+r()*.5, (r()-.5)*1.5, (r()-.5)*.9, dye, i === 33); else long(g, [a, b, z-10], 44+r()*34, r()*3.1, dye); });
    // One very large one, in the middle of it, from nothing anybody has met.
    skull(later, [-26, -44, 74], 3.1, .22, .16, BONE[0]!, true);
    for (let i = 0; i<4; i++) cord(heap, BONE[1]!, [[90+i*17, 96-i*5, 40], [128+i*13, 70-i*14, 76], [122+i*8, 22-i*14, 66], [92+i*6, 2-i*12, 40]], 4.6);
    { const w = new T.Group(); w.position.set(-122, 92, 70); w.rotation.set(.2, .3, .5); heap.add(w); mesh(w, P.scar, new T.TorusGeometry(46, 5, 3, 12)); for (let i = 0; i<5; i++) rod(w, P.scar, [0, 0, 0], [45*Math.cos(i*1.257), 45*Math.sin(i*1.257), 0], 2, 2, 4); } // and a pram's wheel
    for (const [a, l] of [[-150, 60], [20, 110], [96, 84], [-70, 100]] as const) cord(mouth, P.moss, [[a, -Math.sqrt(R*R-a*a)+16, 34], [a+4, -Math.sqrt(R*R-a*a)-24, 48], [a-3, -Math.sqrt(R*R-a*a)-l, 44]], 7);

    // ---- under her: the fat pipe, rust all over, its bands, its valve; the last length of it broken down to the walk ----
    const from = -.05, bend = .262, end = .432, F = 41;
    const tube = (pts: Pt[], n: number, dye: number, rad = F) => mesh(deck, dye, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)), false, 'centripetal'), n, rad, 11));
    tube([[x(from), top-F, -20], [x(.1), top-F, -20], [x(bend-.004), top-F, -20]], 3, P.stain); box(deck, P.scar, (x(from)+x(bend))/2, top-1.6, -14, x(bend)-x(from)-6, 3.2, 20);
    for (const u of [.006, .094, .2, .254]) { const m = mesh(deck, P.hide, new T.CylinderGeometry(F+5, F+5, 22, 11), x(u), top-F, -20); m.rotation.z = Math.PI/2; m.position.y -= 5; for (let i = 0; i<6; i++) box(deck, P.rubbed, x(u), top-8-i*15, 14+Math.sin(i*.62)*14, 6, 6, 4); }
    tube([[x(bend+.002), top-F-2, -20], [x(bend+.05), top-F-drop*.38, -20], [x(end-.05), walk-F+drop*.24, -20], [x(end), walk-F+4, -20]], 9, P.stain); for (let i = 0; i<9; i++) { const t = (i+.5)/9, c = [[bend, top], [bend+.05, top-drop*.36], [end-.05, walk+drop*.26], [end, walk+4]] as const, j = Math.min(2, Math.floor(t*3)), q = t*3-j, a = c[j]!, b = c[j+1]!; box(deck, P.scar, x(a[0]+(b[0]-a[0])*q), a[1]+(b[1]-a[1])*q-3, -10, 40, 3, 16, 0, Math.atan2(b[1]-a[1], x(b[0])-x(a[0]))); }
    for (const u of [.05, .15, .238]) box(deck, P.shadow, x(u), (walk+top-2*F)/2-4, -30, 60, top-2*F-walk+30, 40);
    k.ground(-.06, 1.06, floor, P.shadow, P.moss);
    for (let u = -.04; u<1.05; u += .064) box(deck, r()<.4 ? P.stone : P.deep, x(u+.03), walk-27, 5, x(.061)-x(0), 30, 2);
    for (const p of k.perches) { const h = y(p.y)-walk, c = x(p.x); box(deck, P.shadow, c, walk+h/2-2, -12, 300, h-2, 16); box(deck, P.moss, c, y(p.y)-4, -8, 316, 8, 20); }
    const wheel = k.pin(.226, .528, 2.9); ring(wheel, P.scar, 0, 0, 0, 27, 4.4); for (let i = 0; i<3; i++) rod(wheel, P.scar, [27*Math.cos(i*1.047), 27*Math.sin(i*1.047), 0], [-27*Math.cos(i*1.047), -27*Math.sin(i*1.047), 0], 2.6, 2.6, 5); rod(wheel, P.hide, [0, 0, -4], [0, -84, -24], 6);
    return { play: { bones: (t) => {
      // It holds; one shifts; and then it is all on its way out, and there is nothing between her and the far end.
      for (const o of all) { const q = Math.max(0, (t-(o.way>0 ? .12 : .2))/.8), a = q*q; o.g.position.set(o.way*36*a, -780*a, 260*Math.min(1, q*2.4)); o.g.rotation.z = -o.way*.5*a; o.g.scale.setScalar(1+.12*q); o.g.visible = q<1; if (t>0 && t<.2) o.g.position.x = 3*Math.sin(t*120); }
    } } };
  },
};
export default set;
