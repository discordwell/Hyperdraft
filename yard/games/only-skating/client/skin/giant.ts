import * as T from 'three';
import { writtenFrom } from '../../mechanics/line/spots-bosses.ts';
import { DARK, STRIKES_LIT } from '../boss-comes.ts';
import { HEAD } from '../hammers.ts';
import { eased } from '../plank.ts';
import { asked } from '../spot-play.ts';
import { batches } from './batches.ts';
import { DIE } from './below/names.ts';
import type { Shaken } from './dust.ts';
import { glow } from './citykit.ts';
import { both, box, canvas, group, rod, v, weather, type Pt } from './materials.ts';
import { letters } from './museum.ts';
import { P, random } from './palette.ts';
import { bent, blend, mix, type Move } from './poses.ts';

/**
 * The Giant at the Gate (docs/yard/only-skating/bosses.md): a man of the gate's own stones, battlements and all, who sits
 * in the only way out of the city with the portcullis on his back. He is built course by course, so that he comes apart
 * the same way; between his feet is the light of the far end. He holds a hammer up on either side, and what each will take
 * is written on it: the left one, on the side of LAND, is for a landing, the right one for a ride. Which one she is about
 * to have, how heavy they are and which comes down he is told by the fight (spot-play.ts `weighs_…`, `asks_…`,
 * `hammer_…`). 176 units are his height with the hammers up; he faces her, to the left and to the front.
 */
const TALL = 176;
/** How long the parts of an arm and of a leg are. */
const ARM = 40, LEG = 36;
const DYE = { stone: 0x6d675f, pale: 0x857c6f, dark: 0x4d4843, core: 0x191716, moss: 0x4a5138, soot: 0x3a3531, wood: 0x5d432c, iron: P.iron, eye: 0xffb347 } as const;

/** One way he sits: his hips, how far he is bent to the front, over to his left and round, his head, his two fists, the left one on the page first, and how the hammer in each lies: 0 upright, and over to the left. */
type Stand = { readonly hips: Pt; readonly bow: number; readonly lean: number; readonly turn: number; readonly head: number; readonly fists: readonly [Pt, Pt]; readonly shafts: readonly [number, number] };
const WAITS: Stand = { hips: [0, 63, 0], bow: .2, lean: 0, turn: -.16, head: .1, fists: [[-85, 91, 36], [85, 91, 36]], shafts: [.1, -.1] };
/** With one of them drawn back over him, and as it comes down before him: the left one, and the right one, which has to come all the way across. */
const DRAWN: readonly [Stand, Stand] = [
  { hips: [6, 67, 0], bow: -.06, lean: -.12, turn: .1, head: -.02, fists: [[-66, 128, 22], [82, 88, 30]], shafts: [-.62, -.2] },
  { hips: [4, 68, 0], bow: -.06, lean: -.1, turn: -.34, head: -.02, fists: [[-82, 88, 34], [70, 132, 16]], shafts: [.2, -.7] },
];
const LANDED: readonly [Stand, Stand] = [
  { hips: [-10, 56, 6], bow: .42, lean: .2, turn: -.34, head: .1, fists: [[-108, 36, 52], [76, 100, 14]], shafts: [1.5, -.3] },
  { hips: [-12, 55, 6], bow: .46, lean: .16, turn: -.8, head: .16, fists: [[-90, 92, -8], [-62, 36, 76]], shafts: [.3, 1.5] },
];
/** Before he is lit: sat back in his arch with his head down, the left hammer off the ground a hand's breadth, and that one lifted to be set down. Once it is down he bends forward, his head into the light, and sits as he waits. */
const UNLIT: Stand = { ...WAITS, bow: -.1, head: -.3, fists: [[-85, 97, 30], [85, 91, 30]] };
const LIFTED: Stand = { ...UNLIT, lean: -.06, fists: [[-88, 118, 34], [85, 90, 30]], shafts: [-.12, -.1] };
const SET_DOWN: Stand = { ...WAITS, hips: [-3, 59, 3], bow: .34, lean: .06, head: .3, fists: [[-88, 78, 42], [86, 88, 36]], shafts: [.12, -.1] };
/** How long he takes from the blow to sit up again, s. */
const SITS_UP = .75;
const between = (a: Stand, b: Stand, t: number): Stand => ({
  hips: blend(a.hips, b.hips, t), bow: mix(a.bow, b.bow, t), lean: mix(a.lean, b.lean, t), turn: mix(a.turn, b.turn, t), head: mix(a.head, b.head, t),
  fists: [blend(a.fists[0], b.fists[0], t), blend(a.fists[1], b.fists[1], t)], shafts: [mix(a.shafts[0], b.shafts[0], t), mix(a.shafts[1], b.shafts[1], t)],
});

const up = new T.Vector3(0, 1, 0);
/** A part of a limb, made along +y, from one joint to the next. */
function lay(part: T.Object3D, from: Pt, to: Pt): void {
  part.position.set(...from);
  part.quaternion.setFromUnitVectors(up, v(to).sub(v(from)).normalize());
}
/** Where the joint between two parts of a limb is, `long` each, bent out to `out`. */
function bend(from: Pt, to: Pt, long: number, out: Pt): Pt {
  const way = v(to).sub(v(from)), d = way.length(), side = v(out);
  side.addScaledVector(way, -side.dot(way)/(d*d)).normalize();
  return v(from).addScaledVector(way, .5).addScaledVector(side, Math.sqrt(Math.max(0, long*long-d*d/4))).toArray();
}

/** What years at the gate have left on the front of a stone, `w` by `h` about its middle: a crack through it, the soot of the lamps under its upper edge, or moss on its lower one. Most have nothing. */
function aged(p: T.Object3D, r: () => number, x: number, y: number, z: number, w: number, h: number): void {
  const what = r();
  if (what < .3) {
    const side = r() < .5 ? -1 : 1, at = x+(r()-.5)*w*.5, lie = side*(.35+r()*.4), long = h*.52;
    box(p, DYE.core, at, y+h*.25, z, .9, long, .7, 0, lie); box(p, DYE.core, at+side*long*.42, y-h*.2, z, .75, long*.8, .7, 0, -lie*.7);
  } else if (what < .52) box(p, DYE.soot, x+(r()-.5)*w*.2, y+h*.28, z-.5, w*(.5+r()*.4), h*.4, .8, 0, (r()-.5)*.08);
  else if (what < .68) { box(p, DYE.moss, x-w*.12, y-h*.42, z-.2, w*(.4+r()*.3), h*.2, 1.6, .5); box(p, DYE.moss, x+w*.16, y-h*.36, z, w*.2, h*.28, 1.4, .5); }
}

/** A course of the wall: so many stones side by side, no two of one size or quite straight, over the dark they are laid on. */
function course(p: T.Object3D, r: () => number, y: number, h: number, w: number, d: number, n: number, x = 0, z = 0): void {
  box(p, DYE.core, x, y+h/2, z, w-5, h+1.5, d-5);
  const cuts = Array.from({ length: n }, () => .8+r()*.5), all = cuts.reduce((a, b) => a+b, 0);
  const worn = random(Math.round(w*13+y*7+h*3+n));
  let at = x-w/2;
  for (const c of cuts) {
    const wide = w*c/all, dye = [DYE.stone, DYE.stone, DYE.pale, DYE.dark][Math.floor(r()*4)]!;
    box(p, dye, at+wide/2, y+h/2+(r()-.5)*1.2, z+(r()-.5)*2, wide-1.7, h-1.5, d+(r()-.5)*3, 2.2, (r()-.5)*.03);
    aged(p, worn, at+wide/2, y+h/2, z+d/2+1.1, wide-3, h-3);
    at += wide;
  }
}

/** What is written on a hammer, on the front of its head: `lit` 1 as she points at the end it is for, -1 as she points at the other. */
const LIT = new T.Color(1, .74, .34), DIM = new T.Color(.5, .5, .5);
function number(p: T.Group, w: number, h: number, z: number): (n: number, lit: number) => void {
  const c = canvas(256, 192), map = new T.CanvasTexture(c.canvas); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
  const m = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }), face = new T.Mesh(new T.PlaneGeometry(w, h), m);
  face.position.z = z; face.renderOrder = 3; face.visible = false; p.add(face);
  let told = '';
  return (n, lit) => {
    const font = typeof document.fonts?.check === 'function' && document.fonts.check('100px "League Gothic"'), as = `${n}${font}`;
    face.visible = n > 0; m.color.setScalar(.9).lerp(lit > 0 ? LIT : DIM, Math.abs(lit));
    if (as === told) return;
    told = as; c.clearRect(0, 0, 256, 192); c.textAlign = 'center'; c.textBaseline = 'middle';
    letters(c, `${n}`, 128, 106, 206, 236, '#f6ecd2'); map.needsUpdate = true;
  };
}

/** How long each hammer takes to where it is asked to be, how high it goes as she points at the end it is for, how much nearer it comes, and how far the other goes down. */
const ASKS = { rate: 7, up: HEAD.up*TALL, near: 14, down: 9 } as const;
/** How much larger a hammer's head is for a number on it, against the least it ever is on Hard; and how high up the shaft its top is, however large. */
const grown = (n: number): number => Math.min(1.45, Math.max(.94, (n/8)**.24)), TOP = 78;
/** Where in its time, 0 to 1, each part of him lets go, and how long it falls. */
const GOES = { last: .34, falls: .4 } as const;

export function giantRig(key: string) {
  const root = new T.Group(), base = group(root, 0, -.5, 0), r = random(77);
  root.name = key; base.scale.setScalar(1/TALL);
  // His bones, and what is laid on them: every piece hangs from the ground itself, so that each can fall by itself.
  const body = new T.Object3D(), chest = new T.Object3D(), neck = new T.Object3D();
  base.add(body); body.add(chest); chest.add(neck); chest.position.set(0, 30, 0); neck.position.set(-3, 37, 32);

  const belly = group(base), breast = group(base), head = group(base);
  course(belly, r, -13, 15, 66, 46, 3); course(belly, r, 3, 15, 76, 50, 4); course(belly, r, 19, 14, 84, 52, 3);
  course(breast, r, 2, 16, 96, 56, 4); course(breast, r, 19, 16, 108, 60, 5); course(breast, r, 36, 14, 116, 58, 4);
  // The wall's own battlements stand on his shoulders and his back.
  box(breast, DYE.pale, 0, 51.5, -3, 122, 5, 58, 1.6);
  for (const [x, z, h] of [[-46, 6, 17], [-15, -15, 20], [17, -15, 19], [47, 6, 17]] as const) { box(breast, DYE.stone, x, 53+h/2, z, 22, h, 24, 2.2, (r()-.5)*.05); box(breast, DYE.pale, x, 54+h, z, 25, 4, 27, 1.4); }
  for (const s of both) box(breast, DYE.moss, s*38, 55, 24, 16, 2, 8, 1);
  // His head is the top of an arch: its ring of stones for a brow, two lamps far back in it, and a jaw like a doorstep.
  box(head, DYE.core, 0, 8, -3, 30, 34, 26);
  box(head, DYE.dark, 0, -8, 4, 36, 14, 28, 2.6); box(head, DYE.pale, 0, -15.5, 5, 40, 6, 31, 1.8);
  for (const s of both) { box(head, DYE.stone, s*15.5, 5, 6, 9, 17, 22, 2); box(head, DYE.stone, s*12.6, 19, 7, 14, 11, 25, 2, s*-.62); }
  box(head, DYE.pale, 0, 25.5, 8, 11, 13, 27, 2.2); box(head, DYE.stone, 0, 5, 10, 7, 14, 10, 1.8);
  const eyes = both.map((s) => { const m = new T.Mesh(new T.CircleGeometry(3.3, 14), new T.MeshBasicMaterial({ color: DYE.eye })); m.position.set(s*7.2, 9.6, 12.6); m.name = 'eye'; head.add(m); return m; });

  const arms = both.map((s) => {
    const sleeve = group(base), fore = group(base), hammer = group(base), knob = group(hammer, 0, TOP-20, 0);
    course(sleeve, r, -7, 17, 36, 36, 2); course(sleeve, r, 11, 14, 31, 32, 2); course(sleeve, r, 26, 11, 27, 28, 2);
    course(fore, r, -6, 15, 27, 28, 2); course(fore, r, 10, 14, 32, 32, 2); course(fore, r, 25, 11, 28, 29, 2);
    // His fist about the shaft, an oak beam of the gate's.
    rod(hammer, DYE.wood, [0, -34, 0], [0, 44, 0], 5.6, 5.2, 9);
    box(hammer, DYE.stone, 0, 0, 0, 25, 24, 27, 4); for (let i = 0; i < 4; i++) box(hammer, DYE.pale, s*-1.5, 8.4-i*5.7, 11, 22, 4.8, 9, 2);
    box(hammer, DYE.iron, 0, -33, 0, 14, 6, 14, 1.4);
    // Its head, one block out of the wall in two hoops of iron; the face is dressed flat for the number.
    box(knob, DYE.dark, 0, 0, 0, 58, 40, 40, 3); box(knob, 0x2a2725, 0, 0, 19.6, 45, 34, 3, 1.4);
    for (const e of both) box(knob, DYE.iron, e*26, 0, 0, 6, 43, 43, 1.4);
    box(knob, DYE.iron, 0, 21, 0, 16, 4, 16, 1.2);
    return { sleeve, fore, hammer, knob };
  });
  const legs = both.map(() => {
    const thigh = group(base), shin = group(base), foot = group(base);
    course(thigh, r, -6, 17, 34, 36, 2); course(thigh, r, 12, 17, 32, 34, 2);
    course(shin, r, -6, 15, 31, 33, 2); course(shin, r, 10, 13, 30, 32, 2); course(shin, r, 24, 13, 33, 34, 2);
    box(foot, DYE.stone, 0, 0, 7, 38, 15, 46, 3); box(foot, DYE.pale, 0, -5.6, 8, 41, 5, 49, 1.6);
    for (const x of [-12, 0, 12]) box(foot, DYE.dark, x, .6, 28, 10.6, 11, 9, 2);
    return { thigh, shin, foot };
  });

  const parts = [belly, breast, head, ...arms.flatMap((a) => [a.sleeve, a.fore, a.hammer]), ...legs.flatMap((l) => [l.thigh, l.shin, l.foot])];
  weather(base, TALL, -20);
  batches(base, [...parts, ...arms.map((a) => a.knob)], true);
  const writes = arms.map((a) => number(a.knob, 46, 34.5, 21.6));
  // The way out, between his feet: the light at the far end of it, which has all of the gate once he is down.
  const out = glow(base, 124, 116, [4, 34, -46], '1.,.42,.5', 's=.75*pow(max(0.,1.-length(q)),1.5);');

  /**
   * Where each part of him lies once he is down: the left half of him on the left of the way and the right half on the
   * right, none of it in the way. `on`: how high its middle is there.
   */
  const lies = parts.map((p, i) => {
    const seat = [-1, 1, -1, -1, -1, -1, 1, 1, 1, -1, -1, -1, 1, 1, 1][i]!, r2 = random(300+i);
    const [far, on] = p === breast ? [104, 26] : p === belly ? [92, 22] : p === head ? [66, 15] : i === 5 || i === 8 ? [122, 21] : [74+r2()*58, 13+r2()*9];
    return { at: [seat*far, on, (p === breast || p === belly ? -26 : 8)+r2()*30] as Pt, turn: new T.Quaternion().setFromEuler(new T.Euler((r2()-.5)*1.3, (r2()-.5)*1.6, seat*(-.5-r2()*.9))), late: GOES.last*(p === head ? .5 : r2()) };
  });
  const from = parts.map(() => ({ at: new T.Vector3(), turn: new T.Quaternion() }));

  const lifts = both.map(() => eased(ASKS.rate)), sizes = both.map(() => eased(6));
  /** Which hammer is his for this blow, by the last one the fight has had come down. */
  let which = 0; const seen: unknown[] = [undefined, undefined];
  const far = (name: string): number => { const a = asked.get(name); return a !== undefined && 'at' in a ? a.at : 0; };

  /** `a`: into his blow, -1 drawn back for it to 1 as it lands; `h`: into being hit; `u`: how far he has come down. */
  function put(t: number, a: number, h: number, u: number, recovers = false, own?: Stand): void {
    (['hammer_lands', 'hammer_rides'] as const).forEach((name, i) => { const now = asked.get(name); if (now !== undefined && now !== seen[i] && !('at' in now)) which = i; seen[i] = now; });
    let one = own ?? WAITS;
    if (a !== 0) one = between(WAITS, a < 0 ? DRAWN[which as 0 | 1] : LANDED[which as 0 | 1], recovers ? .3 : Math.min(1.08, Math.abs(a)));
    const breath = Math.sin(t*1.15), calm = 1-Math.min(1, Math.abs(a)), k = bent(a);
    body.position.set(one.hips[0]+5*h, one.hips[1]+.5*breath-3*h, one.hips[2]-6*h);
    body.rotation.set(one.bow*.5-.1*h, one.turn, -one.lean*.5, 'YXZ');
    chest.rotation.set(one.bow*.5-.12*h+.012*breath, 0, -one.lean*.5);
    neck.rotation.set(one.head+.06+.02*Math.sin(t*.8)-.18*h, -.24+.05*Math.sin(t*.43), .03*Math.sin(t*.6));
    base.updateWorldMatrix(true, false); body.updateMatrix(); chest.updateMatrix(); neck.updateMatrix();
    const inBody = chest.matrix.clone().premultiply(body.matrix), inNeck = neck.matrix.clone().premultiply(inBody);
    const puts = (part: T.Object3D, m: T.Matrix4): void => { m.decompose(part.position, part.quaternion, part.scale); };
    puts(belly, body.matrix); puts(breast, inBody); puts(head, inNeck);
    const at = (m: T.Matrix4, x: number, y: number, z: number): Pt => v([x, y, z]).applyMatrix4(m).toArray();
    const asks = [far('asks_lands'), far('asks_rides')];
    arms.forEach(({ sleeve, fore, hammer, knob }, i) => {
      const s = both[i]!, shoulder = at(inBody, s*58, 40, 0), [x, y, z] = one.fists[i]!;
      const rise = lifts[i]!(asks[i]! > 0 ? 1 : asks[1-i]! > 0 ? -1 : 0, t)*calm, n = writtenFrom(Math.min(.9995, far(i === 0 ? 'weighs_lands' : 'weighs_rides'))), big = sizes[i]!(grown(n === 0 ? 8 : n), t);
      const fist: Pt = [x+s*(rise > 0 ? -4*rise : 0), y+(rise > 0 ? ASKS.up : ASKS.down)*rise+(.9*Math.sin(t*1.15+i*2.2))*calm-6*h, z+(rise > 0 ? ASKS.near*rise : 0)];
      const reach = v(fist).sub(v(shoulder)), most = ARM*2-1;
      if (reach.length() > most) v(shoulder).add(reach.setLength(most)).toArray().forEach((n_, j) => { fist[j] = n_; });
      const elbow = bend(shoulder, fist, ARM, [s*8, -9, 3]);
      lay(sleeve, shoulder, elbow); lay(fore, elbow, fist);
      hammer.position.set(...fist); hammer.rotation.set(.04, 0, one.shafts[i]!+(-.06*s*Math.max(0, rise)+.02*Math.sin(t*.9+i))*calm+.1*h*s);
      knob.scale.setScalar(big); knob.position.y = TOP-20*big;
      writes[i]!(u > .25 || dark ? 0 : n, rise);
    });
    legs.forEach(({ thigh, shin, foot }, i) => {
      const s = both[i]!, ankle: Pt = [s*54, 12, 4], hip = at(body.matrix, s*23, -8, 2), knee = bend(hip, ankle, LEG, [s*7, 1.5, 6]);
      lay(thigh, hip, knee); lay(shin, knee, ankle); foot.position.set(s*55, 7.5, 0); foot.rotation.set(0, s*.24-.1, 0);
    });
    base.position.x = -.01*k;
    out.on = (.62+.05*Math.sin(t*2.1))*(1-u)+1.5*u; out.mesh.scale.set(1+.9*u, 1+.8*u, 1);
    for (const e of eyes) e.visible = u < .12 && !dark;
    if (u === 0) return;
    // Course by course he comes down to either side of the way out, and it is open.
    parts.forEach((p, i) => {
      const f = Math.min(1, Math.max(0, (u-lies[i]!.late)/GOES.falls)), { at: to, turn } = lies[i]!, was = from[i]!;
      was.at.copy(p.position); was.turn.copy(p.quaternion);
      const hop = f < 1 ? 0 : 5*Math.max(0, 1-(u-lies[i]!.late-GOES.falls)/.14)*Math.sin(Math.min(1, (u-lies[i]!.late-GOES.falls)/.14)*Math.PI);
      p.position.set(mix(was.at.x, to[0], f), mix(was.at.y, to[1], f*f)+hop, mix(was.at.z, to[2], f));
      p.quaternion.copy(was.turn).slerp(turn, f);
    });
  }
  let gone = false, dark = false, litAt = -9;
  const pose = (move: Move, t: number, a = +(move === 'attack'), h = +(move === 'hit')): void => { out.mesh.visible = false; put(t, a, h, +(move === 'defeat'), move === 'recover'); };
  const animate = (t: number, a: number, h: number, act?: { readonly name: string; readonly at: number } | null, told?: { readonly mood?: Readonly<Record<string, number>> | undefined } | null): void => {
    if (act?.name === DIE) { gone = true; put(t, 0, 0, act.at); return; }
    const was = dark;
    dark = told?.mood?.[DARK] === 1;
    if (was && !dark && t > 0) litAt = t;
    if (dark) {
      const up = act?.name === STRIKES_LIT ? act.at : 0;
      put(t, 0, 0, 0, false, up < .6 ? between(UNLIT, LIFTED, bent(up/.6)) : between(LIFTED, SET_DOWN, ((up-.6)/.4)**2)); return;
    }
    const lit = (t-litAt)/SITS_UP;
    if (t > 0 && lit >= 0 && lit < 1 && a === 0) { put(t, 0, h, 0, false, between(SET_DOWN, WAITS, lit*lit*(3-2*lit))); return; }
    put(t, gone ? 0 : a, gone ? 0 : h, +gone);
  };
  animate(0, 0, 0);
  const rest = new T.Box3(new T.Vector3(-.7, -.5, -.28), new T.Vector3(.7, .5, .34));
  // What the hammer he sets down shakes out of the arch and off the ground.
  return { root, rest, pose, animate, plays: (name: string) => name === DIE || name === STRIKES_LIT, shakes: [{ at: -.5, up: 0, size: 1 }, { at: -.3, up: .92, size: .5 }, { at: .25, up: .95, size: .5 }] as readonly Shaken[] };
}
