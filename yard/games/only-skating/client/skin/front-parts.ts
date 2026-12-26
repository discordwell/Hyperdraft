// What several places of No Man's Land are built of (skin/spots/): light and smoke with no surface, letters somebody
// painted, sandbags, wire, a row of teeth marks. A set takes what it needs and draws the rest itself.

import * as T from 'three';
import { lettered } from './lettering.ts';
import { box, cord, egg, mesh, plate, rod, soot, type Paint, type Pt, type XY } from './materials.ts';
import { P } from './palette.ts';
import type { Kit } from './spot.ts';

export type Group = ReturnType<Kit['pin']>;
export type Clock = T.IUniform<number>;
export type Sheet = T.Mesh<T.PlaneGeometry, T.ShaderMaterial>;

/** What every sheet can ask of the soot: a puff at `p`, from about -.35 to .35. */
const PUFF = 'float puff(vec2 p){ return texture2D(smog,p*.31).b*1.5+texture2D(smog,p*.83).g*.8-1.15; }';

/**
 * Something with no surface, on a pane that faces us: `draw` sets `c` (its colour) and `a` (how much of it) at `st`, 0 to 1
 * each way from the lower left. `add`: light, laid over what is there; else it covers it. `push` is the set's to turn, and
 * so are the numbers of its own that it reads by name (`more`).
 */
export function sheet(p: T.Object3D, w: number, h: number, at: Pt, clock: Clock, add: boolean, draw: string, more: Readonly<Record<string, number>> = {}): Sheet {
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide, blending: add ? T.AdditiveBlending : T.NormalBlending,
    uniforms: { time: clock, smog: { value: soot() }, push: { value: 1 }, ...Object.fromEntries(Object.entries(more).map(([name, value]) => [name, { value }])) },
    vertexShader: 'varying vec2 st; void main(){ st=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform sampler2D smog; uniform float ${['time', 'push', ...Object.keys(more)].join()}; varying vec2 st; ${PUFF} void main(){ vec2 q=st*2.-1.; vec3 c=vec3(0.); float a=0.; ${draw} gl_FragColor=${add ? 'vec4(c*a,1.)' : 'vec4(c,clamp(a,0.,1.))'}; }`,
  }));
  m.position.set(...at); m.renderOrder = add ? 3 : 2; m.frustumCulled = false; p.add(m);
  return m;
}
export const push = (s: Sheet, n: number): void => { s.material.uniforms['push']!.value = n; };

/** A round pool of light: `dye` is its colour at the middle, as three numbers in words. */
export const halo = (p: T.Object3D, r: number, at: Pt, dye: string, clock: Clock, power = 1): Sheet =>
  sheet(p, r*2, r*2, at, clock, true, `c=vec3(${dye}); float d=length(q); a=${power.toFixed(2)}*push*(pow(max(0.,1.-d),2.4)*.75+.5*pow(max(0.,1.-d*2.6),2.));`);

/** Flames along the foot of a pane, `wide` tongues of them. */
export const flames = (p: T.Object3D, w: number, h: number, at: Pt, clock: Clock, wide = 1, seed = 0): Sheet =>
  sheet(p, w, h, at, clock, true, `
    vec2 u=vec2(st.x*${wide.toFixed(2)}+${seed.toFixed(2)},st.y*.52);
    float n=puff(u*vec2(1.15,.62)-vec2(0.,time*.55))+.62*puff(u*vec2(2.7,1.3)-vec2(.3,time*1.05));
    float side=1.-pow(abs(q.x),2.6), f=side*(1.06-st.y*1.18)+n*(.55+st.y*.9)-.2;
    float hot=smoothstep(.02,.34,f), core=smoothstep(.3,.86,f+.1*(1.-st.y));
    c=mix(vec3(.72,.17,.03),vec3(1.,.55,.14),hot)+vec3(.0,.22,.2)*core; a=hot*push*smoothstep(0.,.05,st.y+.03);`);

/** Smoke or steam going up from the foot of a pane and spreading. `ink`: its colour, `lit`: where the light falls on it. */
export const plume = (p: T.Object3D, w: number, h: number, at: Pt, clock: Clock, ink: string, lit: string, thick = .7, lean = .2, seed = 0): Sheet =>
  sheet(p, w, h, at, clock, false, `
    float x=q.x-(${lean.toFixed(2)})*st.y*st.y, wide=.26+.62*st.y;
    vec2 u=vec2(x*.8+(${seed.toFixed(2)}),st.y*1.5-time*.07);
    float n=puff(u)+.55*puff(u*2.3+vec2(.4,-time*.05)), up=n-puff(u+vec2(.05,.09));
    float body=1.-smoothstep(wide*.35,wide,abs(x)+n*.34);
    c=mix(vec3(${ink}),vec3(${lit}),clamp(.34+up*1.1+.35*q.x*-1.*body,0.,1.));
    a=${thick.toFixed(2)}*push*body*smoothstep(-.02,.14,st.y)*(1.-smoothstep(.45,1.,st.y));`);

/** A low bank of mist or dust along the ground. */
export const bank = (p: T.Object3D, w: number, h: number, at: Pt, clock: Clock, ink: string, thick = .6): Sheet =>
  sheet(p, w, h, at, clock, false, `
    vec2 u=vec2(st.x*${(w/420).toFixed(2)}+time*.012,st.y*.8);
    float n=puff(u)+.5*puff(u*2.6-vec2(time*.02,0.));
    c=vec3(${ink})*(1.+.7*n); a=${thick.toFixed(2)}*push*smoothstep(0.,.22,st.y)*(1.-smoothstep(.2,.95,st.y+n*.5))*(1.-pow(abs(q.x),6.));`);

/** Everything from the horizon down, as far as it goes, where a place has no street under it: `draw` as a sheet's, `down` 0 at the horizon. */
export function below(root: T.Object3D, clock: Clock, draw: string): Sheet {
  const m = new T.Mesh(new T.PlaneGeometry(2, 1.2), new T.ShaderMaterial({
    depthWrite: false, transparent: true, uniforms: { time: clock, smog: { value: soot() }, push: { value: 0 }, wide: { value: 2.5 } },
    vertexShader: 'varying vec2 st; void main(){ st=uv; vec4 p=projectionMatrix*viewMatrix*vec4(0.,0.,-9.5,1.); gl_Position=vec4(position.x*p.w,(position.y-.55)*p.w,p.z,p.w); }',
    fragmentShader: `uniform sampler2D smog; uniform float time,push; varying vec2 st; ${PUFF} void main(){ float down=1.-st.y, far=1./(.14+down); vec3 c=vec3(0.); float a=1.; ${draw} gl_FragColor=vec4(c,a); }`,
  }));
  m.frustumCulled = false; m.renderOrder = 1; root.add(m);
  return m;
}

// Strokes on a grid two across and four up, as a brush does them.
const STROKES: Readonly<Record<string, string>> = {
  A: '00 03 14 23 20,02 22', B: '00 04 14 23 12 02,12 21 10 00', C: '24 04 00 20', D: '00 04 14 23 21 10 00', E: '24 04 00 20,02 12', F: '24 04 00,02 12',
  G: '24 04 00 20 22 12', H: '00 04,20 24,02 22', I: '10 14', J: '24 20 00 01', K: '00 04,24 02 20', L: '04 00 20', M: '00 04 12 24 20', N: '00 04 20 24',
  O: '00 04 24 20 00', P: '00 04 24 22 02', Q: '00 04 24 20 00,11 20', R: '00 04 24 22 02,12 20', S: '24 04 02 22 20 00', T: '04 24,14 10', U: '04 00 20 24', V: '04 10 24',
  W: '04 00 12 20 24', X: '00 24,04 20', Y: '04 12 24,12 10', Z: '04 24 00 20', '0': '00 04 24 20 00', '1': '03 14 10', '2': '04 24 22 02 00 20', '3': '04 24 20 00,02 22',
  '4': '04 02 22,24 20', '5': '24 04 02 22 20 00', '6': '24 04 00 20 22 02', '7': '04 24 10', '8': '00 04 24 20 00,02 22', '9': '22 02 04 24 20 00', '-': '02 22', '!': '14 12,10 10', '/': '00 24', '.': '10 10',
};
/** Words painted on a board by hand, `h` high, from the middle of the line at `x`, `y`. */
export function words(p: T.Object3D, ink: Paint, text: string, x: number, y: number, z: number, h: number, r: () => number = () => .5, bold = .17): void {
  const u = h/4, w = u*3.1; let at = x-w*(text.length-1)/2-u;
  lettered(p, x, y, z, w*text.length, h);
  for (const letter of text) {
    for (const line of (STROKES[letter] ?? '').split(',')) {
      const pts = line.split(' ').filter((s) => s !== '').map((s): XY => [at+Number(s[0])*u+(r()-.5)*u*.3, y+Number(s[1])*u-h/2+(r()-.5)*u*.3]);
      for (let i = 1; i<pts.length; i++) {
        const [a, b] = [pts[i-1]!, pts[i]!], l = Math.hypot(b[0]-a[0], b[1]-a[1])+h*bold*.8;
        box(p, ink, (a[0]+b[0])/2, (a[1]+b[1])/2, z, l, h*bold, 3, 0, Math.atan2(b[1]-a[1], b[0]-a[0]));
      }
    }
    at += w;
  }
}

/** Sandbags in courses, each fallen a little into the one below. */
export function bags(p: T.Object3D, from: number, to: number, y: number, z: number, rows: number, r: () => number, size = 74): void {
  for (let j = 0; j<rows; j++) for (let x = from+(j%2)*size*.45; x<to; ) {
    const w = size*(.86+r()*.3), h = size*.44;
    const bag = egg(p, r()<.3 ? P.hide : r()<.5 ? P.scrap : P.boot, x+w/2, y+h*.42+j*h*.74, z+(r()-.5)*size*.2, w*.56, h*.58, size*.36, (r()-.5)*.16);
    bag.rotation.y = (r()-.5)*.3;
    x += w*.92;
  }
}

/** Barbed wire: posts leaning, and the coil gone along them. `run`: its line on the ground. */
export function wire(p: T.Object3D, run: readonly Pt[], high: number, r: () => number): void {
  run.forEach(([x, y, z], i) => {
    const a = (r()-.5)*.5, top: Pt = [x+Math.sin(a)*high, y+Math.cos(a)*high, z];
    rod(p, P.bark, [x, y-8, z], top, high*.045);
    const next = run[i+1]; if (next === undefined) return;
    for (const k of [.42, .82]) {
      const sag = high*(.1+r()*.12), A: Pt = [x+(top[0]-x)*k, y+high*k, z+3], B: Pt = [next[0], next[1]+high*k*.95, next[2]+3];
      cord(p, P.iron, [A, [(A[0]+B[0])/2, (A[1]+B[1])/2-sag, (A[2]+B[2])/2], B], high*.014);
      for (let j = 1; j<6; j++) { const t = j/6, s = 4*t*(1-t), m: Pt = [A[0]+(B[0]-A[0])*t, A[1]+(B[1]-A[1])*t-sag*s, A[2]+(B[2]-A[2])*t]; rod(p, P.nickel, [m[0]-high*.04, m[1]-high*.05, m[2]], [m[0]+high*.04, m[1]+high*.05, m[2]], high*.01); }
    }
  });
}

/** The edge a mouth leaves, from one angle to another round a bite's middle: a scallop for each tooth, its points into the gap. */
export function bitten(x: number, y: number, r: number, from: number, to: number, teeth: number, deep = .13): XY[] {
  const pts: XY[] = [];
  for (let i = 0; i<teeth; i++) for (let j = 0; j<4; j++) {
    const t = (i+j/4)/teeth, a = from+(to-from)*t, d = r*(1+deep*Math.sin(Math.PI*j/4));
    pts.push([x+Math.cos(a)*d, y+Math.sin(a)*d]);
  }
  pts.push([x+Math.cos(to)*r, y+Math.sin(to)*r]);
  return pts;
}

/** One cross-section (`[out, up]`) laid along a path of points, each with its turn about the picture's axis. */
export function strip(p: T.Object3D, dye: Paint, section: readonly XY[], path: readonly (readonly [x: number, y: number, z: number, turn: number, twist?: number])[]): void {
  const n = section.length, pos: number[] = [], idx: number[] = [];
  path.forEach(([x, y, z, turn, twist = 0], i) => {
    for (const [out, up] of section) {
      const o = out*Math.cos(twist)-up*Math.sin(twist), u = out*Math.sin(twist)+up*Math.cos(twist);
      pos.push(x-u*Math.sin(turn), y+u*Math.cos(turn), z+o);
    }
    if (i) for (let j = 0; j<n; j++) { const a = (i-1)*n+j, b = (i-1)*n+(j+1)%n; idx.push(a, a+n, b, b, a+n, b+n); }
  });
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  mesh(p, dye, geo);
}

/** A cut-out laid flat: its shape is seen from above, `[across, away]`. */
export function flat(p: T.Object3D, dye: Paint, shape: readonly XY[], y: number, z: number, thick: number): void {
  const m = plate(p, dye, [...shape], -thick, thick, 0);
  m.rotation.x = -Math.PI/2; m.position.set(0, y, z);
}

/** Leans the paint of a board back into the light: a flat face to us is the darkest thing there is. */
export function leaned(p: Group, x: number, y: number, z: number, back = .3, tilt = 0): Group {
  const g = new T.Group(); g.position.set(x, y, z); g.rotation.set(-back, 0, tilt); p.add(g);
  return g;
}

/** A round thing turned from its outline, `[out, up]` from its foot, as smooth as `n` sides make it: pots, a dome, a chimney. */
export function turned(p: T.Object3D, dye: Paint, outline: readonly XY[], n = 18): T.Mesh {
  // Each stretch of the outline has its own edge: a lip stays a lip.
  const at = outline.flatMap((a, i) => (i === 0 || i === outline.length-1 ? [a] : [a, [a[0], a[1]+.01] as XY]));
  return mesh(p, dye, new T.LatheGeometry(at.map((a) => new T.Vector2(Math.max(.01, a[0]), a[1])), n));
}
