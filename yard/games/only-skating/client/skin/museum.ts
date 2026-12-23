// What the lord's dome is furnished with, for the sets of Act 3 (spots/): his plinths and the ropes round them, lamps with
// their light, whoever is sat watching, and what is written up where somebody of the place would write it.

import * as T from 'three';
import { lettered } from './lettering.ts';
import { box, canvas, cord, egg, loft, mesh, paint, plate, rgb, rod, soot, type Paint, type Pt, type XY } from './materials.ts';
import { P } from './palette.ts';
import type { XYZ } from './spot.ts';

/** A share across the picture on a `back`. */
export const across = (u: number): number => 2180*(u-.5);

/** An outline of `n` corners round a point; with `inner` every second one is drawn in to that share: a star, a gilt sun. */
export const round = (x: number, y: number, r: number, n: number, inner = 1, turn = 0, wide = 1): XY[] =>
  Array.from({ length: inner === 1 ? n : n*2 }, (_, i): XY => { const m = inner === 1 ? n : n*2, a = turn+2*Math.PI*i/m, q = i%2 ? r*inner : r; return [x+q*wide*Math.sin(a), y+q*Math.cos(a)]; });

/** Light with no surface to it: a lamp's cone, a glow on a wall. `shape` gives its strength from `st`, 0 to 1 each way; `q` is -1 to 1. */
export function shine(p: T.Object3D, w: number, h: number, at: Pt, dye: XYZ, shape: string, clock: T.IUniform<number> = { value: 0 }): T.Mesh<T.PlaneGeometry, T.ShaderMaterial> {
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { time: clock, smog: { value: soot() }, push: { value: 1 } },
    vertexShader: 'varying vec2 st; void main(){ st=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform sampler2D smog; uniform float time,push; varying vec2 st; void main(){ vec2 q=st*2.-1.; float s=0.; ${shape} gl_FragColor=vec4(vec3(${dye.map((n) => n.toFixed(3)).join()})*s*push,1.); }`,
  }));
  m.position.set(...at); m.renderOrder = 4; p.add(m);
  return m;
}
/** A lamp's cone hanging from its top edge: `mouth` and `foot` are its half widths there, of the plane's. */
export const CONE = (mouth: number, foot: number, strength = .4): string =>
  `float w=mix(${foot.toFixed(3)},${mouth.toFixed(3)},st.y); s=${strength.toFixed(3)}*(1.-smoothstep(w*.55,w,abs(q.x)))*(.3+.7*st.y)*smoothstep(0.,.12,st.y)*(.85+.5*(texture2D(smog,st*vec2(.4,.7)+vec2(time*.004,0.)).g-.5));`;

/** What `letters` has put on the card being written, in the card's own measure. */
const said: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }[] = [];
/** Something written up: a flat card of that size with what `draw` puts on it, its corner at 0, 0. */
export function written(p: T.Object3D, w: number, h: number, at: Pt, draw: (c: CanvasRenderingContext2D) => void, sharp = 2): T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial> {
  const c = canvas(Math.round(w*sharp), Math.round(h*sharp));
  c.scale(sharp, sharp); c.textAlign = 'center'; c.textBaseline = 'middle'; said.length = 0; draw(c);
  const map = new T.CanvasTexture(c.canvas); map.anisotropy = 4; map.colorSpace = T.SRGBColorSpace;
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }));
  m.position.set(...at); m.renderOrder = 3; p.add(m);
  for (const s of said) lettered(m, s.x-w/2, h/2-s.y, 0, s.w, s.h);
  return m;
}

/** One of his plinths, its top's middle at the point: a cap, a shaft, a foot, and a brass label on it. */
export function plinth(p: T.Object3D, x: number, y: number, z: number, w: number, h: number, dye: Paint = P.aged, cap: Paint = P.alabaster, label = true): void {
  box(p, dye, x, y-h/2, z, w*.86, h, w*.6); box(p, cap, x, y-w*.05, z, w, w*.1, w*.72);
  box(p, cap, x, y-h+w*.06, z, w*.96, w*.12, w*.7); box(p, P.deep, x, y-w*.115, z+1, w*.88, w*.03, w*.62);
  if (label) box(p, P.brass, x, y-h*.42, z+w*.31, w*.26, w*.12, 3);
}

/** Brass posts with a rope between them, through the points their feet stand on; `sag` is how far it hangs. */
export function ropes(p: T.Object3D, feet: readonly Pt[], h: number, dye: Paint = P.lip, sag = h*.3, closed = false): void {
  for (const [x, y, z] of feet) {
    rod(p, P.brass, [x, y, z], [x, y+h, z], h*.032, h*.026); egg(p, P.brass, x, y+h*1.03, z, h*.075);
    box(p, P.bronze, x, y+h*.03, z, h*.3, h*.06, h*.3);
  }
  const n = feet.length;
  for (let i = 0; i<(closed ? n : n-1); i++) {
    const a = feet[i]!, b = feet[(i+1)%n]!;
    cord(p, dye, Array.from({ length: 5 }, (_, j): Pt => { const t = j/4; return [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t+h*.92-sag*4*t*(1-t), a[2]+(b[2]-a[2])*t]; }), h*.045, false);
  }
}

/** One of the lord's guests from the lap up (or with his legs over an edge), masked, a hat on, looking the way `look` says: -1 left, 1 right. */
export function guest(p: T.Object3D, x: number, y: number, z: number, s: number, o: { readonly coat?: number; readonly hat?: number; readonly mask?: number; readonly look?: number; readonly lean?: number; readonly legs?: boolean } = {}): T.Group {
  const g = new T.Group(); p.add(g); g.position.set(x, y, z); g.scale.setScalar(s); g.rotation.z = o.lean ?? 0;
  const coat = o.coat ?? P.shadow, look = o.look ?? -1, face = new T.Group();
  loft(g, coat, [[-6, 27, 18], [36, 25, 16], [55, 18, 12], [63, 7, 7]], .9, 0, 0, 6);
  plate(g, P.linen, [[look*3-7, 57], [look*3+7, 57], [look*4, 34]], 15, 2, 0);
  if (o.legs) for (const i of [-1, 1]) { box(g, P.deep, i*12, -24, 24, 13, 56, 13, 0, i*.05); box(g, P.boot, i*13+look*5, -54, 26, 22, 9, 14); }
  g.add(face); face.position.set(0, 76, 0); face.rotation.y = look*.42;
  egg(face, P.shadow, 0, 0, -3, 13, 16, 12);
  const mask = o.mask ?? 0;
  plate(face, mask === 2 ? P.brass : P.wax, mask === 1 ? [[-11, 9], [0, 13], [11, 9], [10, -4], [look*6+4, -8], [look*19, -16], [look*6-4, -1], [-10, -4]].map(([a, b]): XY => [a!, b!]) : [[-11, 10], [0, 14], [11, 10], [10, -6], [0, -17], [-10, -6]], 9, 3, 0);
  for (const i of [-1, 1]) box(face, P.deep, i*5, 2, 13, 5.4, 4, 2, 0, i*(mask ? -.3 : .35));
  if (mask === 0) box(face, P.scar, 0, -8, 13, 6, 1.8, 2);
  const hat = o.hat ?? 0;
  if (hat === 1) { box(face, P.deep, 0, 30, 0, 24, 30, 22); box(face, P.deep, 0, 16, 0, 42, 4, 36); box(face, P.lip, 0, 20, 1, 25, 5, 23); }
  if (hat === 2) plate(face, P.brass, [[-14, 11], [-16, 32], [-7, 22], [0, 35], [7, 22], [16, 32], [14, 11]], -2, 6, 0);
  if (hat === 3) { box(face, P.dusk, 0, 14, 0, 62, 4, 44, 0, look*.08); loft(face, P.dusk, [[14, 16, 14], [27, 13, 11], [30, 3, 3]], 1, 0, 0, 6); }
  if (hat === 4) for (const i of [-1, 1]) { rod(face, P.lip, [i*8, 12, 0], [i*25, 25, 0], 7, 4); rod(face, P.lip, [i*25, 25, 0], [i*32, 12, 0], 4, 3); egg(face, P.brass, i*33, 9, 0, 3.4); }
  if (hat === 5) { loft(face, P.linen, [[2, 17, 15], [18, 20, 17], [34, 13, 12], [40, 3, 3]], 1, 0, 0, 7); for (const i of [-1, 1]) egg(face, P.linen, i*15, -6, 0, 6, 11, 7); }
  return g;
}

/**
 * A piece of the floor seen from above, going back from the deck: on a `back(0)`, its corners as shares of the picture at
 * how far off they are (1.8 is the deck, more is further), `low` thousandths under a floor whose near edge is at `floor`.
 */
export function flat(back: T.Object3D, dye: Paint, floor: number, points: readonly XY[], low = 2): T.Mesh {
  const m = plate(back, dye, points.map(([u, d]): XY => [across(u)*d/5, (d-5)/.005]), 0, .4, 0);
  m.rotation.x = -Math.PI/2; m.position.y = -((floor-.5)*1.8+low*.0018)/.005;
  return m;
}

/** Where something's foot is in the picture, stood on the floor at a depth, for a floor whose near edge is at `floor`. */
export const footAt = (floor: number, z: number): number => .5+(floor-.5)*1.8/(5-z);

/** A lamp on a long flex, its mouth down at the point. */
export function hanger(p: T.Object3D, x: number, y: number, z: number, w: number, flex: number, dye: Paint = P.shadow, lit: Paint | null = P.wick): void {
  rod(p, P.deep, [x, y+w*.5, z], [x, y+flex, z], 2.2);
  loft(p, dye, [[0, w*.5, w*.5], [w*.12, w*.44, w*.44], [w*.38, w*.16, w*.16], [w*.52, w*.1, w*.1]].map(([a, b, c]): [number, number, number, number, number] => [y+a!, b!, c!, x, z]), 1, 0, 0, 9);
  if (lit !== null) egg(p, lit, x, y+1, z, w*.36, w*.07, w*.36);
}

/** Letters as the dome's own signwriter does them, never wider than `w`. */
export function letters(c: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, w: number, ink: string): void {
  c.font = `${size}px "League Gothic", "Arial Narrow", Impact, sans-serif`; c.fillStyle = ink; c.fillText(text, x, y, w);
  said.push({ x, y, w: Math.min(w, text.length*size*.4), h: size*.76 });
}
/** A card with a line round it and a word on it: what hangs by a thing in a collection. */
export const card = (w: number, h: number, text: string, paper = '#b9b198', ink = '#23262c') => (c: CanvasRenderingContext2D): void => {
  c.fillStyle = paper; c.fillRect(0, 0, w, h); c.strokeStyle = ink; c.globalAlpha = .5; c.lineWidth = 1.4; c.strokeRect(3.5, 3.5, w-7, h-7); c.globalAlpha = 1;
  letters(c, text, w/2, h*.54, h*.66, w-16, ink);
};

const plains = new Map<number, T.ShaderMaterial>();
/** A dye that no light or dirt changes: black where nothing is to be seen, a lamp of any colour, what is too clean to be real. */
export function plain(hex: number): T.ShaderMaterial {
  let m = plains.get(hex);
  if (m === undefined) {
    m = (paint(P.ice) as T.ShaderMaterial).clone();
    m.uniforms['dye'] = { value: rgb(hex) }; m.uniforms['lit'] = { value: 1 }; plains.set(hex, m);
  }
  return m;
}
/** One dye mixed towards another, by share. */
export const mixed = (a: number, b: number, t: number): number => [16, 8, 0].reduce((n, s) => n | Math.round(((a>>s)&255)*(1-t)+((b>>s)&255)*t)<<s, 0);

/** A shape in flat tones from `dark` to `pale` by how each of its faces stands to a lamp at the upper right: pale cloth, which dirt and dusk would turn to stone. */
export function toned(p: T.Object3D, geo: T.BufferGeometry, dark: number, pale: number, x = 0, y = 0, z = 0): T.Group {
  const g = new T.Group(), at = geo.getAttribute('position') as T.BufferAttribute, idx = geo.getIndex()!, tones: number[][] = Array.from({ length: 9 }, () => []);
  const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  for (let i = 0; i<idx.count; i += 3) {
    const f = [0, 1, 2].map((q) => idx.getX(i+q)); a.fromBufferAttribute(at, f[0]!); b.fromBufferAttribute(at, f[1]!).sub(a); c.fromBufferAttribute(at, f[2]!).sub(a); b.cross(c).normalize();
    tones[Math.round(8*Math.min(1, Math.max(0, .42+.5*b.x+.3*b.y+.26*(b.z-.5))))]!.push(...f);
  }
  tones.forEach((t, i) => { if (t.length) { const part = new T.BufferGeometry(); part.setAttribute('position', at.clone()); part.setIndex(t); const tight = part.toNonIndexed(); tight.computeVertexNormals(); mesh(g, plain(mixed(dark, pale, i/8)), tight); } });
  g.position.set(x, y, z); p.add(g); return g;
}

/** Cloth hung in folds across `w` from its top edge at the point: `deep` how far a fold stands out, `hem` how far its foot swings up and down. */
export function drape(p: T.Object3D, dye: Paint, x: number, y: number, z: number, w: number, h: number, folds: number, deep: number, hem = 0, turn = 0): T.Mesh {
  return mesh(p, dye, folding(w, h, folds, deep, hem, turn), x, y, z);
}
/** The shape of a drape. */
export function folding(w: number, h: number, folds: number, deep: number, hem = 0, turn = 0): T.BufferGeometry {
  const n = folds*4, rows = [0, .12, .8, 1], pos: number[] = [], idx: number[] = [];
  rows.forEach((v, j) => {
    for (let i = 0; i<=n; i++) {
      const a = i*Math.PI/2+turn+.5*Math.sin(i*.31+v*2.2), out = deep*(.35+.65*v)*(Math.sin(a)+.3*Math.sin(i*.77));
      pos.push(-w/2+w*i/n+deep*.3*v*Math.cos(a*.5), -h*v-(j === 3 ? hem*Math.sin(i*.9) : 0), out);
      if (i && j) { const b = j*(n+1)+i, c = b-n-1; idx.push(c-1, b-1, b, c-1, b, c); }
    }
  });
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  return geo;
}
/** A sheet thrown over something: `over` is its outline from the left hem to the right one, and the folds run down from the points of it. */
export function shroud(over: readonly XY[], hem: number, deep: number, folds: number): T.BufferGeometry {
  const n = folds*4, rows = [0, .1, .28, .52, .78, 1], pos: number[] = [], idx: number[] = [], [l, r] = [over[0]![0], over[over.length-1]![0]];
  rows.forEach((v, j) => {
    for (let i = 0; i<=n; i++) {
      const s = i/n, q = s*(over.length-1), e = Math.min(over.length-2, Math.floor(q)), [ax, ay] = over[e]!, [bx, by] = over[e+1]!, f = q-e, tx = ax+(bx-ax)*f, ty = ay+(by-ay)*f;
      const foot = l+(r-l)*s, belly = Math.sqrt(Math.max(0, 1-(2*s-1)**2)), a = i*Math.PI/2+.7*Math.sin(i*.37)+v*.5;
      pos.push(tx+(foot-tx)*v**1.25+deep*.35*v*Math.cos(a*.5), ty+(hem-ty)*v-(j === 5 ? 6*Math.sin(i*.9) : 0), deep*5*belly*(.12+.88*v**.7)+deep*(.18+.82*v)*(Math.sin(a)+.35*Math.sin(i*.77)));
      if (i && j) { const b = j*(n+1)+i, c = b-n-1; idx.push(c-1, b-1, b, c-1, b, c); }
    }
  });
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  return geo;
}

/** A picture frame round an opening of `w` by `h`, its middle at the point: `t` how broad the moulding is. */
export function frameOf(p: T.Object3D, x: number, y: number, z: number, w: number, h: number, t: number, outer: Paint, inner: Paint): T.Group {
  const g = new T.Group(); p.add(g); g.position.set(x, y, z);
  for (const s of [-1, 1]) {
    box(g, outer, 0, s*(h+t)/2, 0, w+t*2, t, t*.7); box(g, outer, s*(w+t)/2, 0, 0, t, h, t*.7);
    box(g, inner, 0, s*(h/2+t*.16), t*.3, w+t*.6, t*.32, t*.3); box(g, inner, s*(w/2+t*.16), 0, t*.3, t*.32, h, t*.3);
  }
  return g;
}
