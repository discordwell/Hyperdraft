// What more than one place of the city is made of, over the kit every set has (spot.ts): flights of stone steps, spoked
// wheels, candles, letters somebody painted, a board, and two surfaces the metals and stones have no word for: light with
// no surface of its own, and paper or enamel with something drawn on it.

import * as T from 'three';
import { lettered } from './lettering.ts';
import { box, canvas, cord, egg, loft, mesh, plate, rod, soot, type Paint, type Pt, type XY } from './materials.ts';
import { P, random } from './palette.ts';

type Group = T.Object3D;

/** Light with no surface: a lamp's halo, a window's beam, a cone. `shape` sets `s`, its strength at `q`, -1 to 1 each way (`st`: 0 to 1). `on` turns it up and down. */
export function glow(p: Group, w: number, h: number, at: Pt, dye: string, shape = 's=pow(max(0.,1.-length(q)),2.);', clock: T.IUniform<number> = { value: 0 }): { readonly mesh: T.Mesh; on: number } {
  const on = { value: 1 }, m = new T.Mesh(new T.PlaneGeometry(w, h), new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { time: clock, smog: { value: soot() }, on },
    vertexShader: 'varying vec2 st; void main(){ st=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform sampler2D smog; uniform float time,on; varying vec2 st; void main(){ vec2 q=st*2.-1.; float s=0.; ${shape} gl_FragColor=vec4(vec3(${dye})*s*on,1.); }`,
  }));
  m.position.set(...at); m.renderOrder = 2; p.add(m);
  return { mesh: m, get on() { return on.value; }, set on(v: number) { on.value = v; } };
}

/** One sheet of a picture: where its middle is, how big, its lean, and the part of the drawing on it (from its top left, in shares). */
export type Sheet = { readonly at: Pt; readonly w: number; readonly h: number; readonly lean?: number; readonly turn?: number; readonly part?: readonly [number, number, number, number]; readonly light?: number };
/** Something drawn once, for as many sheets as show it. */
export function drawing(size: XY, draw: (c: CanvasRenderingContext2D, r: () => number) => void): T.CanvasTexture {
  const c = canvas(...size); draw(c, random(size[0]*31+size[1]));
  const map = new T.CanvasTexture(c.canvas); map.colorSpace = T.NoColorSpace; map.anisotropy = 4;
  return map;
}
/** A drawing on sheets of paper or enamel, all in one draw: `light` of the day on them, worn by the same soot as the rest. What the drawing leaves clear is cut away. */
export function pasted(p: Group, map: T.Texture, sheets: readonly Sheet[], light: readonly [number, number, number] = [.62, .66, .74], wear = 1): T.Mesh {
  const pos: number[] = [], uv: number[] = [], lit: number[] = [], idx: number[] = [], v = new T.Vector3(), e = new T.Euler();
  sheets.forEach(({ at, w, h, lean = 0, turn = 0, part = [0, 0, 1, 1], light: l = 1 }, i) => {
    for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 1]] as const) {
      v.set((a-.5)*w, (.5-b)*h, 0).applyEuler(e.set(0, turn, lean, 'YXZ'));
      pos.push(v.x+at[0], v.y+at[1], v.z+at[2]); uv.push(part[0]+a*part[2], 1-part[1]-b*part[3]); lit.push(l);
    }
    idx.push(i*4, i*4+2, i*4+1, i*4, i*4+3, i*4+2);
  });
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setAttribute('lit', new T.Float32BufferAttribute(lit, 1)); geo.setIndex(idx);
  const m = new T.Mesh(geo, new T.ShaderMaterial({
    side: T.DoubleSide, uniforms: { map: { value: map }, grit: { value: soot() }, day: { value: new T.Vector3(...light) }, wear: { value: wear } },
    vertexShader: 'attribute float lit; varying vec2 st; varying vec3 at; varying float l; void main(){ st=uv; l=lit; at=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform sampler2D map,grit; uniform vec3 day; uniform float wear; varying vec2 st; varying vec3 at; varying float l; void main(){
      vec4 c=texture2D(map,st); if(c.a<.5) discard;
      vec3 g=texture2D(grit,at.xy*.55).rgb-.5, h=texture2D(grit,at.xy*vec2(1.9,.31)+.3).rgb-.5;
      float stain=smoothstep(.0,.22,h.g+g.b*.7);
      vec3 dye=c.rgb*(1.+wear*(g.g*1.1+h.r*.5)); dye=mix(dye,dye*vec3(.5,.44,.38),stain*.6*wear);
      gl_FragColor=vec4(dye*day*l,1.);
    }`,
  }));
  p.add(m);
  return m;
}

/** A wall with holes in it: `outline` and each hole as points, `thick` from `z` forward. */
export function pierced(p: Group, dye: Paint, outline: readonly XY[], holes: readonly (readonly XY[])[], z: number, thick: number): void {
  const at = (pts: readonly XY[]) => pts.map((a) => new T.Vector2(...a)), shape = new T.Shape(at(outline));
  for (const h of holes) shape.holes.push(new T.Path(at(h)));
  mesh(p, dye, new T.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false }), 0, 0, z);
}
/** The points of a circle, and of a pointed window `w` to each side and `h` high on its sill. */
export const round = (x: number, y: number, r: number, n = 28): XY[] => Array.from({ length: n }, (_, i): XY => [x+r*Math.cos(i/n*Math.PI*2), y+r*Math.sin(i/n*Math.PI*2)]);
export const lancet = (x: number, y: number, w: number, h: number): XY[] => [[x-w, y], [x-w, y+h-w*1.5], [x-w*.82, y+h-w*.82], [x-w*.44, y+h-w*.3], [x, y+h], [x+w*.44, y+h-w*.3], [x+w*.82, y+h-w*.82], [x+w, y+h-w*1.5], [x+w, y]];

/** A flight of steps up and away: `n` of them, `wide`, each `rise` high and `going` deep, the first step's foot at the group's zero. `sag`: how far the middle of a tread is worn down. */
export function flight(p: Group, n: number, wide: number, rise: number, going: number, body: Paint, nosing: Paint, r: () => number, sag = 0): void {
  for (let i = 0; i<n; i++) {
    const y = i*rise, z = -i*going;
    box(p, body, 0, y+rise*.5-20, z-going*.7, wide, rise+40, going*1.4, 0, (r()-.5)*.003);
    if (sag === 0) box(p, nosing, 0, y+rise*.93, z+1, wide*1.004, rise*.16, going*.12, 0, (r()-.5)*.002);
    else {
      // Three hollows in the edge, where the knees go.
      const pts: Pt[] = Array.from({ length: 15 }, (_, j) => { const u = j/7-1; return [u*wide/2, y+rise*(1.02-sag*Math.max(0, Math.cos(u*Math.PI*2.5))*(1-u*u*.6)), z+2]; });
      for (let j = 1; j<pts.length; j++) { const [a, b] = [pts[j-1]!, pts[j]!]; box(p, nosing, (a[0]+b[0])/2, (a[1]+b[1])/2-rise*.07, z+1, b[0]-a[0]+1, rise*.15, going*.14, 0, Math.atan2(b[1]-a[1], b[0]-a[0])); }
    }
  }
}

/** A cart wheel in its own plane, facing us: hub, felloes, iron tyre. `gone`: the spokes that are out. */
export function spoked(p: Group, r: number, n: number, wood: Paint, tyre: Paint, gone: readonly number[] = [], fat = .1): void {
  mesh(p, wood, new T.TorusGeometry(r*.88, r*fat, 4, Math.max(14, Math.min(40, Math.round(r*.16)+12))));
  mesh(p, tyre, new T.TorusGeometry(r*.98, r*fat*.44, 4, Math.max(14, Math.min(40, Math.round(r*.16)+12))));
  for (let i = 0; i<n; i++) {
    if (gone.includes(i)) continue;
    const a = i/n*Math.PI*2+.13, c = Math.cos(a), s = Math.sin(a);
    rod(p, wood, [c*r*.14, s*r*.14, 0], [c*r*.86, s*r*.86, 0], r*.045, r*.034, 6);
  }
  rod(p, wood, [0, 0, -r*.14], [0, 0, r*.14], r*.19, r*.16); rod(p, tyre, [0, 0, r*.13], [0, 0, r*.19], r*.1, r*.07);
}

/** Candles: each where it stands and how high, burnt down unevenly; and their flames in `lights`, a part of its own where they are to go out. */
export function candles(p: Group, lights: Group, all: readonly (readonly [x: number, y: number, z: number, h: number])[], thick = 5, wax: Paint = P.linen): void {
  for (const [x, y, z, h] of all) {
    rod(p, wax, [x, y, z], [x, y+h, z], thick*1.12, thick);
    egg(lights, P.wick, x, y+h+thick*1.7, z, thick*.62, thick*1.8, thick*.62);
  }
}

/** Capitals and figures as somebody with a wide brush makes them, in strokes across a cell 4 wide and 6 high. */
const STROKES: Readonly<Record<string, readonly (readonly number[])[]>> = {
  A: [[0, 0, 2, 6, 4, 0], [.8, 2, 3.2, 2]], B: [[0, 0, 0, 6, 3, 6, 4, 5, 3, 3.2, 0, 3.2], [3, 3.2, 4, 1.8, 3, 0, 0, 0]], C: [[4, 5, 3, 6, 1, 6, 0, 5, 0, 1, 1, 0, 3, 0, 4, 1]],
  D: [[0, 0, 0, 6, 2.6, 6, 4, 4.6, 4, 1.4, 2.6, 0, 0, 0]], E: [[4, 6, 0, 6, 0, 0, 4, 0], [0, 3.1, 3, 3.1]], F: [[4, 6, 0, 6, 0, 0], [0, 3.1, 3, 3.1]],
  G: [[4, 5, 3, 6, 1, 6, 0, 5, 0, 1, 1, 0, 3, 0, 4, 1, 4, 2.8, 2.4, 2.8]], H: [[0, 0, 0, 6], [4, 0, 4, 6], [0, 3, 4, 3]], I: [[2, 0, 2, 6]], J: [[3, 6, 3, 1, 2, 0, 1, 0, 0, 1]], K: [[0, 0, 0, 6], [4, 6, 0, 2.7], [1.4, 3.7, 4, 0]],
  L: [[0, 6, 0, 0, 4, 0]], M: [[0, 0, 0, 6, 2, 2.6, 4, 6, 4, 0]], N: [[0, 0, 0, 6, 4, 0, 4, 6]], O: [[1, 0, 0, 1, 0, 5, 1, 6, 3, 6, 4, 5, 4, 1, 3, 0, 1, 0]], P: [[0, 0, 0, 6, 3, 6, 4, 5, 4, 4, 3, 2.9, 0, 2.9]],
  R: [[0, 0, 0, 6, 3, 6, 4, 5, 4, 4, 3, 2.9, 0, 2.9], [2, 2.9, 4, 0]], S: [[4, 5, 3, 6, 1, 6, 0, 5, 0, 4, 4, 2, 4, 1, 3, 0, 1, 0, 0, 1]], T: [[0, 6, 4, 6], [2, 6, 2, 0]], U: [[0, 6, 0, 1, 1, 0, 3, 0, 4, 1, 4, 6]],
  V: [[0, 6, 2, 0, 4, 6]], W: [[0, 6, 1, 0, 2, 3.6, 3, 0, 4, 6]], Y: [[0, 6, 2, 3, 4, 6], [2, 3, 2, 0]],
  0: [[1, 0, 0, 1, 0, 5, 1, 6, 3, 6, 4, 5, 4, 1, 3, 0, 1, 0]], 1: [[1, 4.8, 2.4, 6, 2.4, 0]], 2: [[0, 5, 1, 6, 3, 6, 4, 5, 4, 4, 0, 0, 4, 0]], 3: [[0, 6, 4, 6, 2, 3.6, 4, 2.4, 4, 1, 3, 0, 1, 0, 0, 1]],
  5: [[4, 6, 0, 6, 0, 3.4, 3, 3.4, 4, 2.4, 4, 1, 3, 0, 0, 0]], 7: [[0, 6, 4, 6, 1.4, 0]], '-': [[.8, 3, 3.2, 3]],
};
/** Words in paint on a face at `z`, `h` high, from their middle; a stroke is `thick` wide. */
export function letters(p: Group, dye: Paint, words: string, x: number, y: number, z: number, h: number, thick = h*.17): void {
  const u = h/6, step = 5.6*u, from = x-(words.length*step-1.6*u)/2;
  lettered(p, x, y, z, words.length*step-1.6*u, h);
  [...words].forEach((c, i) => {
    for (const line of STROKES[c] ?? []) for (let j = 2; j<line.length; j += 2) {
      const a = line[j-2]!*u, b = line[j-1]!*u, d = line[j]!*u, e = line[j+1]!*u;
      box(p, dye, from+i*step+(a+d)/2, y-h/2+(b+e)/2, z, Math.hypot(d-a, e-b)+thick*.7, thick, thick*.3, 0, Math.atan2(e-b, d-a));
    }
  });
}

/** A chain from one point to another, every other link edge on: `r` a link's half length, `sag` how far its middle hangs. */
export function chain(p: Group, dye: Paint, a: Pt, b: Pt, r: number, sag = 0): void {
  const from = new T.Vector3(...a), way = new T.Vector3(...b).sub(from), n = Math.max(2, Math.round(way.length()/(r*1.5))), up = new T.Quaternion().setFromUnitVectors(new T.Vector3(1, 0, 0), way.clone().normalize());
  for (let i = 0; i<n; i++) {
    const t = (i+.5)/n, m = mesh(p, dye, new T.TorusGeometry(r*.8, r*.22, 4, 8).scale(1.1, .66, 1));
    m.position.copy(from).addScaledVector(way, t); m.position.y -= sag*4*t*(1-t);
    m.quaternion.copy(up); if (i%2) m.rotateX(Math.PI/2);
  }
}

/** A skateboard from its side, `long` from nose to tail, its wheels' foot at the group's zero. */
export function deckboard(p: Group, long: number, wood: Paint = P.wood): void {
  const k = long/72, w = 9*k, y = 8*k;
  const deck: XY[] = [[-36, 5], [-26, 1.4], [26, 1.4], [36, 5], [36, 2.6], [26, -1], [-26, -1], [-36, 2.6]];
  plate(p, wood, deck.map(([a, b]): XY => [a*k, b*k+y]), -w, w*2, 0);
  plate(p, P.tyre, deck.map(([a, b], i): XY => [a*k*.99, (i<4 ? b+.8 : b+2)*k+y]), -w*.96, w*1.92, 0);
  for (const s of [-1, 1]) { box(p, P.iron, s*20*k, y-2.4*k, 0, 6*k, 4*k, w*1.5); for (const d of [-1, 1]) rod(p, P.wax, [s*20*k, 3.4*k, d*w*.6], [s*20*k, 3.4*k, d*w], 3.6*k, 3.6*k); }
}

/** The Levy's tin hat, its rim at the group's zero, `w` across. */
export function tinHat(p: Group, w: number, dye: Paint = P.fern): void {
  loft(p, dye, [[-w*.05, w*.5, w*.5], [w*.02, w*.42, w*.42], [w*.06, w*.31, w*.31], [w*.2, w*.27, w*.27], [w*.3, w*.14, w*.14], [w*.32, w*.02, w*.02]]);
  cord(p, P.hide, [[-w*.27, 0, w*.2], [-w*.12, -w*.24, w*.24], [w*.2, -w*.2, w*.22], [w*.28, 0, w*.2]], w*.014, false);
}

/** Cloth hanging in folds round the front of something: `rx` by `rz` at the top and `flare` times that at the hem, `folds` of them, the hem uneven by `rag`; `lean`: how far the hem swings aside. */
export function drape(p: Group, dye: Paint, o: { readonly rx: number; readonly rz: number; readonly top: number; readonly foot: number; readonly folds: number; readonly deep?: number; readonly flare?: number; readonly rag?: number; readonly lean?: number; readonly round?: number; readonly rows?: number; readonly seed?: number }): (a: number) => Pt {
  const { rx, rz, top, foot, folds, deep = .14, flare = 1.2, rag = 14, lean = 0, round: half = 1.75, rows = 7, seed = 1 } = o, n = Math.round(folds*7), pos: number[] = [], idx: number[] = [];
  const at = (a: number, t: number): Pt => {
    const w = a*folds+Math.sin(a*2.3+seed)*1.1, f = 1+deep*(.45+.55*t)*(Math.abs(Math.sin(w))**.7*1.5-1)+.03*Math.sin(w*2.7+seed*3), k = 1+(flare-1)*t*t;
    return [Math.sin(a)*rx*k*f+lean*t*t, top+(foot-top)*t+(t>.99 ? rag*(Math.sin(w*2)+.6*Math.sin(a*5+seed*7)) : 0), Math.cos(a)*rz*k*f];
  };
  for (let i = 0; i <= rows; i++) for (let j = 0; j <= n; j++) {
    pos.push(...at((j/n*2-1)*half, i/rows));
    if (i && j) { const a = (i-1)*(n+1)+j-1, b = a+n+1; idx.push(a, b, a+1, a+1, b, b+1); }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); mesh(p, dye, geo);
  return (a) => at(a, 1);
}

/** A person in a hood from far enough off that a hood is all there is: `h` high, standing or, with `kneel`, on their knees. */
export function hooded(p: Group, h: number, dye: Paint, dark: Paint = P.deep, kneel = false): void {
  const t = kneel ? .64 : 1;
  loft(p, dye, [[0, h*.2, h*.15], [h*.12*t, h*.17, h*.13], [h*.55*t, h*.12, h*.1], [h*.76*t, h*.15, h*.1], [h*.8*t, h*.1, h*.08]], .9, .08);
  loft(p, dye, [[h*.76*t, h*.085, h*.09], [h*.76*t+h*.1, h*.1, h*.105], [h*.76*t+h*.19, h*.07, h*.08], [h*.76*t+h*.24, h*.012, h*.02]], .9, .03);
  egg(p, dark, 0, h*.76*t+h*.09, h*.06, h*.062, h*.08, h*.05);
}
