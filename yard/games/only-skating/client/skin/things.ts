import * as T from 'three';
import { random, P } from './palette.ts';
import { box, group, ring, rgb, rod, weather, type Pt } from './materials.ts';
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
export function swirl(p: T.Object3D, hex: number, o: { readonly turns: number; readonly r: number; readonly y: readonly [number, number]; readonly wide: number; readonly end?: number; readonly x?: number; readonly z?: number; readonly grow?: number }): T.Mesh {
  const n = Math.round(60*Math.abs(o.turns))+8;
  return ribbon(p, hex, Array.from({ length: n+1 }, (_, i) => {
    const t = i/n, a = (o.end ?? 0)*Math.PI/180+(1-t)*o.turns*Math.PI*2, r = o.r*(1+(o.grow ?? 0)*(1-t));
    return { on: [(o.x ?? 0)+r*Math.cos(a), o.y[0]+(o.y[1]-o.y[0])*t, (o.z ?? 0)+r*Math.sin(a)], face: [.25*Math.cos(a), 1, .25*Math.sin(a)] };
  }), o.wide);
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
