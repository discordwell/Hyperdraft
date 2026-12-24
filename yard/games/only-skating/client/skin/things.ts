import * as T from 'three';
import { skull } from './heads.ts';
import { box, cord, egg, group, loft, plate, ring, rgb, rod, weather, type Pt } from './materials.ts';
import { P, random } from './palette.ts';
import { board, wheel } from './props.ts';
import { herArm, herBoard } from './sitter.ts';
import { rail } from './world.ts';

/**
 * What the cards' pictures are dressed with (`covers.ts`), in the rig's units (she stands 94 high): the trails a trick
 * leaves in the air, the iron and stone it is done on, and the odd thing a card that is no trick is a picture of.
 */

/** An ink as the film takes it. */
export const ink = (hex: number, opacity = 1): T.MeshBasicMaterial => new T.MeshBasicMaterial({ color: rgb(hex), transparent: opacity < 1, opacity, side: T.DoubleSide });
const inked = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });

/** A ribbon through places, `wide` at its head and nothing at its tail; its face is turned along `face` at each. White down its middle, `hex` at its edges. */
export function ribbon(p: T.Object3D, hex: number, at: readonly { readonly on: Pt; readonly face: Pt }[], wide: number, white = 0xfffdf2): T.Mesh {
  const pos: number[] = [], col: number[] = [], idx: number[] = [], edge = rgb(hex), core = rgb(white), n = at.length-1;
  at.forEach(({ on, face }, i) => {
    const w = wide*.5*Math.max(.02, 1-(1-i/n)**1.5)*(i > n-3 ? (n-i+.6)/3 : 1);
    for (const k of [-1, -.45, .45, 1]) { pos.push(on[0]+face[0]*k*w, on[1]+face[1]*k*w, on[2]+face[2]*k*w); const c = Math.abs(k) === 1 ? edge : core; col.push(c.r, c.g, c.b); }
    if (i) for (let j = 0; j < 3; j++) { const a = (i-1)*4+j, b = i*4+j; idx.push(a, a+1, b, a+1, b+1, b); }
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  const m = new T.Mesh(g, inked); p.add(m); return m;
}
/** The way a body went round: `turns` of it, `r` wide, from a height to a height, its head at `end` (degrees round from the way she rides). */
export function swirl(p: T.Object3D, hex: number, o: { readonly turns: number; readonly r: number; readonly y: readonly [number, number]; readonly wide: number; readonly end?: number; readonly x?: number; readonly z?: number; readonly grow?: number; readonly white?: number }): T.Mesh {
  const n = Math.round(60*Math.abs(o.turns))+8;
  return ribbon(p, hex, Array.from({ length: n+1 }, (_, i) => {
    const t = i/n, a = (o.end ?? 0)*Math.PI/180+(1-t)*o.turns*Math.PI*2, r = o.r*(1+(o.grow ?? 0)*(1-t));
    return { on: [(o.x ?? 0)+r*Math.cos(a), o.y[0]+(o.y[1]-o.y[0])*t, (o.z ?? 0)+r*Math.sin(a)], face: [.25*Math.cos(a), 1, .25*Math.sin(a)] };
  }), o.wide, o.white);
}
/** The way a board went over, round its length: hung on the board (`Scenery.on('board')`) or anywhere. */
export function flick(p: T.Object3D, hex: number, o: { readonly turns: number; readonly r: number; readonly wide: number; readonly x: readonly number[]; readonly end?: number }): void {
  for (const x of o.x) {
    const n = Math.round(50*Math.abs(o.turns))+8;
    ribbon(p, hex, Array.from({ length: n+1 }, (_, i) => { const a = (o.end ?? 0)*Math.PI/180+(1-i/n)*o.turns*Math.PI*2; return { on: [x+(1-i/n)*o.turns*Math.sign(x || 1)*7, o.r*Math.cos(a), o.r*Math.sin(a)], face: [1, 0, 0] }; }), o.wide);
  }
}

/** Slivers of light: each from a bright head back to a point. */
export function slivers(p: T.Object3D, hex: number, all: readonly { readonly head: Pt; readonly back: Pt; readonly wide: number }[], white = 0xffffff): void {
  const pos: number[] = [], col: number[] = [], hot = rgb(white), end = rgb(hex);
  for (const { head, back, wide } of all) {
    const d = new T.Vector3(...back), a = new T.Vector3().crossVectors(d, new T.Vector3(.31, .9, .3)).normalize().multiplyScalar(wide), b = new T.Vector3().crossVectors(d, a).normalize().multiplyScalar(wide);
    for (const s of [a, b]) {
      const tip = new T.Vector3(...head), belly = tip.clone().addScaledVector(d, .24), tail = tip.clone().add(d), l = belly.clone().add(s), r = belly.clone().sub(s);
      for (const [v, c] of [[tip, hot], [l, hot], [r, hot], [l, hot], [tail, end], [r, hot]] as const) { pos.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b); }
    }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  p.add(new T.Mesh(g, inked));
}
/** Sparks thrown off metal at a place, going one way, wide of it by `spread`; they fall as they go. */
export function sparks(p: T.Object3D, at: Pt, way: Pt, o: { readonly n?: number; readonly far?: number; readonly spread?: number; readonly wide?: number; readonly seed?: number; readonly hex?: number; readonly fall?: number } = {}): void {
  const r = random(o.seed ?? 411), far = o.far ?? 70, spread = o.spread ?? .5, wide = o.wide ?? 1;
  slivers(p, o.hex ?? 0xff8a2a, Array.from({ length: o.n ?? 110 }, () => {
    const v = new T.Vector3(...way).normalize().add(new T.Vector3(r()-.5, r()-.5, r()-.5).multiplyScalar(2*spread)), t = r()**1.3, fall = (o.fall ?? 26)*t*t, long = 5+20*r()**2;
    const head: Pt = [at[0]+v.x*far*t, at[1]+v.y*far*t-fall, at[2]+v.z*far*t], dir = new T.Vector3(v.x*far, v.y*far-2*(o.fall ?? 26)*t, v.z*far).normalize().multiplyScalar(-long);
    return { head, back: dir.toArray() as Pt, wide: wide*(.45+1.1*r()) };
  }), 0xfff6d8);
}
const cloud = (() => { let map: T.CanvasTexture | null = null; return () => {
  if (map) return map;
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d')!, r = random(77);
  for (let i = 0; i < 46; i++) { const a = r()*6.28, d = r()**.7*36, k = 12+r()*22, u = 64+Math.cos(a)*d, v = 64+Math.sin(a)*d, g = x.createRadialGradient(u, v, 0, u, v, k); g.addColorStop(0, 'rgba(255,255,255,.2)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }
  map = new T.CanvasTexture(c); return map;
}; })();
/** A puff of dust or smoke that always faces the lens. */
export function puff(p: T.Object3D, hex: number, x: number, y: number, z: number, size: number, opacity = .8, turn = 0): void {
  const s = new T.Sprite(new T.SpriteMaterial({ map: cloud(), color: rgb(hex), opacity, transparent: true, depthWrite: false, rotation: turn })); s.position.set(x, y, z); s.scale.setScalar(size); p.add(s);
}
export function dust(p: T.Object3D, hex: number, at: Pt, way: Pt, o: { readonly n?: number; readonly far?: number; readonly size?: number; readonly seed?: number; readonly opacity?: number } = {}): void {
  const r = random(o.seed ?? 97), n = o.n ?? 14;
  for (let i = 0; i < n; i++) { const t = i/n, k = (o.far ?? 70)*t; puff(p, hex, at[0]+way[0]*k+(r()-.5)*14, at[1]+way[1]*k+r()*8*t, at[2]+way[2]*k+(r()-.5)*14, (o.size ?? 22)*(.55+t), (o.opacity ?? .8)*(1-.65*t), r()*6); }
}

/** The rail she is on: its crown at `RAIL`, from one end to the other, falling `slope` for each step along it. */
export function iron(p: T.Object3D, o: { readonly from?: number; readonly to?: number; readonly slope?: number; readonly y?: number; readonly r?: number; readonly posts?: number; readonly h?: number; readonly z?: number } = {}): T.Group {
  const g = group(p), a = o.from ?? -330, b = o.to ?? 150, k = o.slope ?? 0, y = o.y ?? 12.6, r = o.r ?? 2.9, z = o.z ?? 0;
  rail(g, [a, y-k*a, z], [b, y-k*b, z], o.h ?? 70, r, o.posts ?? 7); weather(g, 80); return g;
}
/** A block of stone with an iron lip, its top edge at a place. */
export function block(p: T.Object3D, x: number, y: number, z: number, w: number, h: number, d: number): T.Group {
  const g = group(p, x, y, z);
  box(g, P.stone, 0, -h/2, 0, w, h, d, 1); for (const s of [-1, 1]) { box(g, P.nickel, 0, -1.2, s*d/2, w+.6, 3, 2.4, .5); box(g, P.slate, 0, -h*.34, s*d/2, w-4, 3, 1); }
  for (let i = -3; i <= 3; i++) box(g, P.slate, i*w/7, -h*.6, d/2, 1.2, h*.5, 1);
  weather(g, 80); return g;
}
/** The ground: a wide floor of slabs, `y` high. */
export function floor(p: T.Object3D, y = 0, wide = 620, colour: number = P.slate): T.Group {
  const g = group(p, 0, y, 0), k = 62, n = Math.ceil(wide/k/2);
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) box(g, (i*7+j*13)%5 ? colour : P.stone, i*k, -4, j*k, k-1.6, 8, k-1.6, 1);
  box(g, P.deep, 0, -6, 0, wide+k, 8, wide+k); weather(g, 90, -40); return g;
}
/** A steel ring about a place. */
export const hoop = (p: T.Object3D, colour: number, x: number, y: number, z: number, r: number, wide: number, flat = false): T.Mesh => ring(p, colour, x, y, z, r, wide, flat);
export const pole = (p: T.Object3D, colour: number, a: Pt, b: Pt, r: number, r2 = r): T.Mesh => rod(p, colour, a, b, r, r2);

/** Hers, once somebody has asked for it: null where there is only the drawn one. */
let hers: T.Mesh | null | undefined;
/** A board of hers, somewhere else: the one she rides in the pictures. */
export function deck(p: T.Object3D, at: Pt, turn: readonly [number, number, number], size = 1): T.Group {
  hers = hers === undefined ? herBoard() : hers;
  const b = hers ? group(p) : board(p);
  if (hers) b.add(new T.Mesh(hers.geometry, hers.material)); else weather(b, 90);
  b.position.set(...at); b.rotation.set(turn[0], turn[1], turn[2], 'ZXY'); b.scale.setScalar(size); return b;
}
/** Where something hits: long slivers every way from a place, square to the lens that stands `round` degrees about her. */
export function burst(p: T.Object3D, hex: number, at: Pt, far: number, o: { readonly n?: number; readonly round?: number; readonly wide?: number; readonly from?: number } = {}): void {
  const r = random(33), n = o.n ?? 16, turn = (o.round ?? 0)*Math.PI/180;
  slivers(p, hex, Array.from({ length: n }, (_, i) => { const a = (i+.35*(r()-.5))/n*Math.PI*2, k = far*(i%2 ? .55 : 1)*(.85+.3*r()), x = Math.cos(a), y = Math.sin(a), near = o.from ?? 6, w = (u: number): Pt => [u*x*Math.cos(turn), u*y, -u*x*Math.sin(turn)], [a0, a1, a2] = w(near); return { head: [at[0]+a0, at[1]+a1, at[2]+a2], back: w(k), wide: (o.wide ?? 3)*(i%2 ? .7 : 1) }; }));
}
/** A gleam: four points of light. */
export const gleam = (p: T.Object3D, hex: number, at: Pt, far: number, round = 0): void => { for (const [n, k, w] of [[4, 1, 2.6], [8, .34, 2]] as const) burst(p, hex, at, far*k, { n, round, wide: w, from: 0 }); };

/** A mixtape, its two reels a skateboard's wheels, and the tape running out of it. */
export function cassette(p: T.Object3D): T.Group {
  const g = group(p);
  box(g, P.deep, 0, 0, 0, 110, 70, 12, 3); box(g, P.wax, 0, 8, 6.4, 94, 42, 1.4, 1); box(g, P.vigil, 0, 23, 7.2, 94, 11, .8); box(g, P.shadow, 0, 5, 7.4, 62, 19, 1.2, 1);
  for (const s of [-1, 1]) { wheel(g, s*20, 5, 9, 9); for (let i = 0; i < 6; i++) box(g, P.deep, s*20+Math.cos(i*Math.PI/3)*4, 5+Math.sin(i*Math.PI/3)*4, 14, 2, 2, 1); }
  for (const y of [-7, -11]) box(g, P.deep, 0, y+.5, 7.6, 80, 1, .5);
  box(g, P.iron, 0, -27, 6, 66, 15, 5, 1); for (const s of [-1, 1]) for (const t of [-1, 1]) rod(g, P.steel, [s*50, t*30, 5], [s*50, t*30, 7.4], 2.2);
  return g;
}
/** A snail that has the rail to itself. */
export function snail(p: T.Object3D): T.Group {
  const g = group(p), skin = P.ochre;
  egg(g, skin, 2, 4, 0, 34, 5, 8); egg(g, skin, -26, 3, 0, 16, 2.6, 5); rod(g, skin, [22, 5, 0], [36, 24, 0], 6.4, 5); egg(g, skin, 37, 25, 0, 6.6, 6, 5.6);
  for (const z of [-3, 3]) { rod(g, skin, [38, 28, z], [45, 44, z*2.1], 1.4, 1); egg(g, P.wax, 45, 45, z*2.1, 3.2); egg(g, P.deep, 47, 45.6, z*2.1+.6, 1.7); }
  const turns: Pt[] = Array.from({ length: 46 }, (_, i) => { const t = i/45, a = -.5-t*Math.PI*5, r = 19*(1-t)+1.5; return [-4+r*Math.cos(a), 27+r*Math.sin(a), 0]; });
  turns.forEach(([x, y], i) => { const r = 8.4*(1-i/52); egg(g, i%3 ? P.bronze : P.brass, x, y, 0, r, r, r*1.45); });
  egg(g, P.bark, -4, 27, 0, 19, 19, 7); weather(g, 80, -60); return g;
}
/** A bedsheet with somebody in it. */
export function ghost(p: T.Object3D): T.Group {
  const g = group(p);
  loft(g, P.wax, [[0, 27, 19, -8], [12, 23, 17, -5], [34, 18, 15, -1], [56, 16, 14, 2], [68, 13, 12, 4], [76, 8, 8, 5], [80, 2, 2, 5]], 1, .085, 4, 48);
  for (const s of [-1, 1]) { const a = group(g, 2, 50, 0); loft(a, P.wax, [[0, 6, 6, 0], [10, 6, 6, s*14], [18, 5, 5, s*24], [24, 2, 2, s*30]], 1, .08); }
  for (const x of [6, 16]) { const e = egg(g, P.deep, x, 64, 11.4-(x-6)*.24, 2.9, 4.6, 2); e.rotation.y = (x-6)*.05; } egg(g, P.deep, 11, 54, 12.4, 2.6, 3.4, 2);
  weather(g, 100, -60); return g;
}
/** The kitchen sink. */
export function sink(p: T.Object3D): T.Group {
  const g = group(p);
  box(g, P.wax, 0, 40, 0, 88, 7, 50, 3); loft(g, P.wax, [[4, 34, 17], [6, 36, 19], [38, 39, 21]], .16); box(g, P.steel, 0, 42.5, 4, 70, 3, 34, 1); box(g, P.shadow, 0, 44.2, 4, 64, .6, 30);
  rod(g, P.nickel, [0, 8, 0], [0, -2, 0], 4); cord(g, P.nickel, [[0, 8, 0], [2, -4, 2], [14, -8, 2], [16, 2, 2], [30, 4, 0]], 3.4);
  cord(g, P.silver, [[0, 42, -18], [0, 72, -18], [0, 84, -10], [0, 82, 4], [0, 72, 8]], 3.6); rod(g, P.silver, [0, 73, 8], [0, 68, 8], 4.4);
  for (const s of [-1, 1]) { rod(g, P.silver, [s*18, 43, -18], [s*18, 54, -18], 3); for (const a of [0, Math.PI/2]) box(g, P.silver, s*18, 56, -18, 15, 3.4, 3.4, 1).rotation.y = a+.4; egg(g, s < 0 ? P.ion : P.vigil, s*18, 58.6, -18, 2.4); }
  rod(g, P.ion, [0, 68, 8], [0, 45, 8], 1.9, 2.6); weather(g, 90, -80); return g;
}
/** A soldier's head, long after. */
export function rotted(p: T.Object3D): T.Group {
  const g = group(p), h = group(g, 0, 30, 0); h.scale.setScalar(2.7); skull(h, false);
  loft(h, P.fern, [[3.2, 13.4, 13], [4.4, 13.8, 13.4], [5.2, 9.2, 9], [9, 8.4, 8.2], [12, 6, 6], [13.6, 2, 2]], .96); h.rotation.set(.1, .1, .14);
  const cap = (x: number, y: number, z: number, k: number, lean: number) => { const m = group(g, x, y, z); m.rotation.z = lean; m.scale.setScalar(k); rod(m, P.bone, [0, 0, 0], [0, 17, 0], 3, 2.2); loft(m, P.vigil, [[14, 12, 12], [16, 12.4, 12.4], [21, 8, 8], [23.4, 2, 2]]); for (let i = 0; i < 5; i++) egg(m, P.wax, Math.cos(i*1.26)*7, 20.4, Math.sin(i*1.26)*7, 1.9, 1, 1.9); };
  cap(-13, 60, 8, 1.15, .3); cap(4, 65, 0, .8, -.1); cap(22, 54, 8, .95, -.5); cap(-34, 0, 18, .9, .16); cap(38, 0, 14, 1.2, -.14);
  return g;
}
/** A film's slate, for the second time of asking. */
export function slate(p: T.Object3D): T.Group {
  const g = group(p); box(g, P.shadow, 0, 0, 0, 96, 60, 4, 1); for (const y of [12, -8]) box(g, P.wax, 0, y, 2.4, 88, 1.4, .6); box(g, P.wax, 16, -18, 2.4, 1.4, 20, .6);
  const bar = (y: number, tilt: number) => { const b = group(g, -48, y, 0); b.rotation.z = tilt; box(b, P.shadow, 48, 5, 0, 96, 10, 4.4, .6); for (let i = 0; i < 6; i++) plate(b, P.wax, [[4+i*16, 1], [12+i*16, 1], [17+i*16, 9], [9+i*16, 9]], 2.3, .5, 0); };
  bar(30, 0); bar(41, .42); const two = group(g, -14, -18, 3); cord(two, P.vigil, [[-8, 14, 0], [-4, 20, 0], [5, 20, 0], [8, 13, 0], [2, 4, 0], [-9, -8, 0]], 2.4); rod(two, P.vigil, [-9, -8, 0], [10, -8, 0], 2.4); return g;
}
/** A paper with a line to sign on, and the pen. */
export function contract(p: T.Object3D): T.Group {
  const g = group(p); box(g, ink(0xeadfc6), 0, 0, 0, 92, 118, 1.6, .5); for (const y of [59, -59]) rod(g, P.linen, [-48, y, 2], [48, y, 2], 5); for (let i = 0; i < 7; i++) box(g, P.tomb, (i%3)*-4, 42-i*9, 1.2, 72-(i%3)*8, 2.4, .5);
  for (const s of [-1, 1]) rod(g, ink(0x7d2be0), [-34-s*7, -34, 2], [-34+s*7, -20, 2], 1.8); box(g, ink(0x7d2be0), 8, -36, 1.4, 58, 2.2, .6);
  const q = group(g, 20, -33, 3); q.rotation.set(.5, .2, -.5); rod(q, P.brass, [0, 0, 0], [0, 12, 0], .3, 1.6); rod(q, P.wax, [0, 10, 0], [0, 70, 0], 1.6, .5);
  for (const s of [-1, 1]) for (let i = 0; i < 13; i++) plate(q, ink(i%2 ? 0x3b2a66 : 0x553f8c), [[0, 26+i*4], [s*(12-Math.abs(i-5)*.7), 36+i*4], [s*(10-Math.abs(i-5)*.7), 40+i*4], [0, 32+i*4]], -.4, .8, 0);
  weather(g, 120, -60); return g;
}
/** A weight, and no doubt about it. */
export function weight(p: T.Object3D): T.Group {
  const g = group(p); loft(g, P.iron, [[0, 34, 26], [4, 36, 28], [38, 25, 19], [42, 22, 16]], .32); ring(g, P.nickel, 0, 49, 0, 10, 3); box(g, P.wax, 0, 18, 24.6, 34, 14, 1.2, 1).rotation.x = -.2;
  for (const [x, w] of [[-10, 3], [-2, 7], [8, 7]] as const) box(g, P.deep, x, 18, 25.6, w, 9, 1).rotation.x = -.2; weather(g, 90); return g;
}
/** A church candle, half gone. */
export function candle(p: T.Object3D, h = 46): T.Group {
  const g = group(p), r = random(9); loft(g, P.wax, [[0, 11, 11], [6, 9.4, 9.4], [h-3, 9, 9], [h, 9.6, 9.6], [h+1, 7, 7]], 1, .05);
  for (let i = 0; i < 11; i++) { const a = i*.6, l = h*(.3+.6*r()); cord(g, P.wax, [[9*Math.cos(a), h, 9*Math.sin(a)], [10*Math.cos(a), h-l*.6, 10*Math.sin(a)], [10.4*Math.cos(a), h-l, 10.4*Math.sin(a)]], 1.9); egg(g, P.wax, 10.4*Math.cos(a), h-l, 10.4*Math.sin(a), 2.5, 3.2, 2.5); }
  rod(g, P.deep, [0, h, 0], [0, h+6, 0], .8); loft(g, P.wick, [[h+3, 1, 1], [h+8, 4.6, 4.6], [h+13, 3.6, 3.6], [h+21, .3, .3]]); egg(g, P.flare, 0, h+9, 0, 2.4, 4.4, 2.6); return g;
}

/** A dead man's hand, up out of the ground with its fingers shut on something at `at`, `k` times a man's size, turned `round` degrees. */
export function bones(p: T.Object3D, at: Pt, k = 1, round = 0): T.Group {
  const g = group(p, ...at); g.scale.setScalar(k); g.rotation.y = round*Math.PI/180;
  const bone = (a: Pt, b: Pt, r: number) => { rod(g, P.bone, a, b, r, r*.86); egg(g, P.wax, ...a, r*1.35); egg(g, P.wax, ...b, r*1.25); };
  bone([-1.6, -46, -3], [-1.4, -14, -4], 1.7); bone([2.6, -46, -5], [2, -14, -4], 1.4); egg(g, P.bone, 0, -11.5, -3.6, 5, 3, 2.6);
  for (let i = 0; i < 4; i++) { const x = -5.4+i*3.6, l = [.9, 1, .96, .8][i]!; bone([x*.7, -10, -3.4], [x, 1, -5], 1.15); bone([x, 1, -5], [x*1.12, 7*l, -1], 1.05); bone([x*1.12, 7*l, -1], [x*1.16, 7.4*l, 5], .95); bone([x*1.16, 7.4*l, 5], [x*1.16, 3, 8.4*l], .8); }
  bone([-4, -9, -2], [-9, -4, 2], 1.2); bone([-9, -4, 2], [-7, -1, 7], 1.05); weather(g, 90, -60); return g;
}
/** A wing, its root at the origin, spread up and back along x: `n` feathers in two rows. */
export function wing(p: T.Object3D, k = 1, n = 9): T.Group {
  const g = group(p); g.scale.setScalar(k);
  for (const [row, long, z] of [[0, 34, 0], [1, 20, 1.6]] as const) for (let i = 0; i < n; i++) {
    const a = 2.95-i*.17, l = long*(1-.055*i), x = -1.2*i*.2, q = group(g, x, i*1.5, z+i*.08); q.rotation.z = a;
    plate(q, row ? P.wax : i%2 ? P.wax : P.edge, [[0, -1.6], [l*.7, -2.6], [l*.94, -1.4], [l, .4], [l*.86, 1.9], [0, 1.7]], -.3, .6, .1);
  }
  weather(g, 90, -60); return g;
}
/** Bullet holes in a wall that stands at `z`, all over it but where `keep` says no. */
export function holes(p: T.Object3D, z: number, w: number, h: number, n: number, keep: (x: number, y: number) => boolean): void {
  const r = random(71), dark = ink(0x000000), pale = ink(0xd8d8d8), put = (m: T.Material, x: number, y: number, k: number, d: number, sides: number) => { const o = new T.Mesh(new T.CircleGeometry(k, sides), m); o.position.set(x, y, z+d); o.rotation.z = r()*6; p.add(o); };
  for (let i = 0; i < n; i++) { const x = (r()-.5)*w, y = r()*h, k = 1.9+1.5*r(); if (!keep(x, y)) continue; put(pale, x, y, k*2.1, .3, 7); put(dark, x, y, k, .6, 9); }
}
/** Strands of gum between two places, thick where they stick. */
export function gum(p: T.Object3D, hex: number, a: Pt, b: Pt, wide: number, n = 5): void {
  const r = random(17), c = ink(hex);
  for (let i = 0; i < n; i++) {
    const k = n === 1 ? 0 : (i/(n-1)-.5)*2, x0 = a[0]+k*wide, x1 = b[0]+k*wide*1.25, z0 = a[2]+(r()-.5)*4, z1 = b[2]+(r()-.5)*5;
    loft(group(p, 0, 0, 0), c, Array.from({ length: 11 }, (_, j) => { const t = j/10, w = .7+3*Math.abs(2*t-1)**3; return [b[1]+(a[1]-b[1])*t, w, w, x1+(x0-x1)*t-Math.sin(t*3.14)*k*2, z1+(z0-z1)*t]; }));
  }
  egg(p, c, a[0], a[1], a[2], wide*1.7, 2, 6); egg(p, c, b[0], b[1], b[2], wide*1.9, 1.6, 6.4);
}

/** An arm of hers that comes from nowhere: a sleeve from its shoulder by its elbow to a glove. */
export function arm(p: T.Object3D, a: Pt, b: Pt, c: Pt): T.Group {
  const own = herArm(p, a, b, c);
  if (own) return own;
  const g = group(p); rod(g, P.teal, a, b, 5.6, 4.6); egg(g, P.teal, ...b, 4.9); rod(g, P.teal, b, c, 4.6, 3.9); const d = new T.Vector3(...c).sub(new T.Vector3(...b)).normalize(), at = (k: number, x = 0): Pt => [c[0]+d.x*k-d.y*x, c[1]+d.y*k+d.x*x, c[2]+d.z*k];
  rod(g, P.deep, at(-2), at(3), 4.3); egg(g, P.shadow, ...at(6), 4.6, 5, 3.4); for (let i = 0; i < 4; i++) rod(g, P.shadow, at(8, (i-1.5)*2.1), at(15-Math.abs(i-1.4)*1.4, (i-1.5)*3.5), 1.25, .9); rod(g, P.shadow, at(5, 3.6), at(9, 7.6), 1.3, 1); weather(g, 90, -60); return g;
}
/** A rose with its stalk, as thrown at the winner. */
export function rose(p: T.Object3D, at: Pt, turn: number, k = 1): void {
  const g = group(p, ...at); g.rotation.z = turn; g.scale.setScalar(k); rod(g, P.fern, [0, -24, 0], [0, 0, 0], .9); plate(g, P.green, [[0, -14], [7, -10], [9, -5], [3, -8]], 0, .6, 0);
  const c = ink(0xff3f7f), d = ink(0xb3154f); egg(g, d, 0, 2, 0, 5.4, 5, 5.4); for (let i = 0; i < 5; i++) egg(g, i%2 ? c : d, Math.cos(i*1.26)*3.4, 3.4, Math.sin(i*1.26)*3.4, 3.3, 4, 3.3); egg(g, c, 0, 5.4, 0, 2.6);
}
/** A road over the plain, winding away to `to`: in the light's own fire. */
export function road(p: T.Object3D, at: readonly (readonly [number, number])[], wide: number, tone = 0xffffff): void {
  const path = new T.CatmullRomCurve3(at.map(([x, z]) => new T.Vector3(x, .6, z))), n = 160, pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= n; i++) { const v = path.getPoint(i/n), t = path.getTangent(i/n); for (const s of [-1, 1]) pos.push(v.x-t.z*s*wide/2, v.y, v.z+t.x*s*wide/2); if (i) { const a = i*2-2; idx.push(a, a+1, a+2, a+1, a+3, a+2); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); p.add(new T.Mesh(g, ink(tone)));
}
