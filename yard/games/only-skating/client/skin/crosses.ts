// What goes over to her from whoever strikes her from where he stands (blows.ts `sentBy`), in the time his blow has: it
// leaves the thing he strikes with, is on her as the blow lands, and is gone a moment after. Each is a thing of his trade:
// a cart of sand over her head, the road getting up, a frame, a net, a stroke of a pen, a sheet to sign, a cord that draws
// back, a trumpet's blast.

import * as T from 'three';
import type { Shot } from '../../../../packages/shell/src/cinema/scene.tsx';
import type { Sent } from '../blows.ts';
import { SAND, falling, hanging, heaped } from './carts.ts';
import { buildAt, paintedFor } from './materials.ts';
import { P, SIGN_RED, random } from './palette.ts';

type Pt2 = readonly [x: number, y: number];
/** One on its way: how much of it is done, 0 to 1, how long it has lain on her, 0 to 1, and between what; `left`: how long until it is on her, `comes`, of all the time it is to be seen till then, and `falls`, from the stroke that sends it on, ms. */
type On = { readonly u: number; readonly after: number; readonly left: number; readonly comes: number; readonly falls: number; readonly from: Pt2; readonly to: Pt2; readonly ground: readonly [from: number, to: number]; readonly tall: number };
type Look = { readonly root: T.Object3D; show(on: On): void };

const clamp = (x: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x)), mix = (a: number, b: number, t: number) => a+(b-a)*t;
const soft = (t: number) => t*t*(3-2*t);
const stuff = (color: number, o: T.MeshStandardMaterialParameters = {}) => new T.MeshStandardMaterial({ color, roughness: .75, transparent: true, ...o });

/** The flags of the road get up one after another, each higher than the last, and the last of them throws her. */
function stones(): Look {
  const N = 11, root = new T.Group(), r = random(7), dyes = [stuff(P.alabaster), stuff(P.aged), stuff(P.steps)];
  const slabs = Array.from({ length: N }, (_, i) => { const s = new T.Mesh(new T.BoxGeometry(1, .14, .62), dyes[i%3]); root.add(s); return { s, turn: (r()-.5)*.3, high: .8+r()*.4 }; });
  const chips = Array.from({ length: 26 }, () => { const s = new T.Mesh(new T.BoxGeometry(.1, .07, .08), dyes[1]); root.add(s); return { s, at: r(), out: (r()-.5)*.9, up: .5+r()*.8, spin: (r()-.5)*24 }; });
  return { root, show({ u, after, from, to, ground, tall }) {
    const ran = mix(u*u, u, .45)*1.02+after*.35, x = (a: number) => mix(from[0], to[0], a), y = (a: number) => mix(ground[0], ground[1], a), wide = Math.abs(to[0]-from[0])/N;
    slabs.forEach(({ s, turn, high }, i) => {
      const a = (i+.6)/N, q = (ran-a)/.24, up = q<=0 || q>=1 ? 0 : Math.sin(Math.PI*Math.sqrt(q))*high*(.16+.24*a)*tall;
      s.visible = up>.004;
      s.scale.set(wide*.96, 1, 1);
      s.position.set(x(a), y(a)+up-.05, .1*(i%2));
      s.rotation.set(0, turn, (.55-q)*1.15*Math.min(1, up*4)); // the edge towards her comes up first
    });
    chips.forEach(({ s, at, out, up, spin }) => {
      const q = (ran-at)*1.9;
      s.visible = q>0 && q<.8;
      s.position.set(x(at)+out*q, y(at)+Math.max(.02, (up*q*2.2-q*q*3.4)*tall*.5), .4);
      s.rotation.z = spin*q;
    });
  } };
}

/**
 * How the cart hangs over her: how far to her right and how high over her chest, by how tall she is, and no higher than so
 * far over the stage's middle; what of its size a tall one of hers is; and how far it goes over.
 */
const CART = { right: 1.02, over: 1.34, most: 1.5, size: .0054, tips: 1.12 } as const;
/** Its lip once it has gone over, from its hinge, in its own measure. */
const LIP = [-108, -44] as const, PAINTED_LIP = [-98, -92] as const;
/** The lumps in a load: how many, how long after the first the last of them is on her, ms, and how fast they are thrown aside off her. */
const LUMPS = { of: 54, last: 150, aside: 210 } as const;

/**
 * A cart of sand and broken plaster. It comes down on its chains over her, in front of everybody, as his rod goes up; it goes over as the rod
 * comes down on her, and all that was in it falls on her and lies about her. Where one hangs over her already (`hung`:
 * spots/deep.ts) it is what is left in that.
 */
function load(hung = false): Look {
  const root = new T.Group(), rig = new T.Group(), body = new T.Group(), r = random(31), clock = { value: 0 };
  let heap: T.Object3D | null = null;
  const flat = hung ? null : (paintedCart?.() ?? null);
  if (flat !== null) { rig.add(flat.root); root.add(rig); }
  else if (!hung) { rig.add(body); buildAt('stage', () => paintedFor('lamp', () => { hanging(rig, body); heap = heaped(body); })); root.add(rig); }
  const pour = falling(1, 1, clock, .62); pour.renderOrder = 6; pour.frustumCulled = false; root.add(pour);
  const dyes = [SAND, 0xa98b52, 0xd8c08a, 0xa39d8d, 0x857f72].map((c) => new T.Color(c));
  const stone = new T.MeshStandardMaterial({ roughness: .95, flatShading: true }), lumps = new T.InstancedMesh(new T.DodecahedronGeometry(1, 0), stone, LUMPS.of), put = new T.Object3D();
  lumps.frustumCulled = false; root.add(lumps);
  const each = Array.from({ length: LUMPS.of }, (_, i) => {
    const big = i%4 === 0;
    lumps.setColorAt(i, dyes[big ? 3+i%2 : i%3]!);
    // The large ones first, in the thick of it.
    return { late: big ? r()*.35 : r(), size: big ? .085+r()*.06 : .03+r()*.045, x: (r()-.5)*(big ? .3 : .62), lip: r()-.5, high: r(), z: (r()-.5)*.5, way: (r()<.5 ? -1 : 1)*(.3+r()*.75), up: .1+r()*.5, spin: (r()-.5)*11, flat: .6+r()*.4 };
  });
  const cloud = { age: { value: 0 }, gone: { value: 0 }, dye: { value: new T.Color(0xc9ae78) } };
  const dust = new T.Mesh(new T.PlaneGeometry(1, 1), painted(cloud, `
varying vec2 at; uniform float age,gone; uniform vec3 dye;
float hash(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float grain(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
void main(){
  vec2 p=vec2(at.x*2.-1.,at.y*1.25-.12); float n=grain(p*vec2(5.,6.)+vec2(0.,-age*2.))*.6+grain(p*12.-age)*.4;
  float d=length(p*vec2(1.,1.2)), a=(1.-smoothstep(.35,1.,d+(n-.5)*.7))*(1.-gone)*.8*smoothstep(-.12,.02,p.y);
  if(a<.02) discard;
  gl_FragColor=vec4(dye*(.62+.5*n),a);
}`)); dust.renderOrder = 7; root.add(dust);
  return { root, show({ after, left, comes, falls, to, ground, tall }) {
    const size = CART.size*tall, x = to[0]+CART.right*tall, y = Math.min(CART.most, to[1]+CART.over*tall), at = flat === null ? LIP : PAINTED_LIP, lip: Pt2 = [x+at[0]*size, y+at[1]*size];
    clock.value = -left*.001;
    // Down as far as it hangs while the rod is up, with a jerk on its chains; over with the stroke; and up out of the picture when it has done.
    const there = clamp((comes-left)/Math.max(1, (comes-falls)*.82)), over = soft(clamp((falls+70-left)/(falls*.62)));
    rig.position.set(x, y+(1-there)**2*1.9*tall+(there<1 ? 0 : .02*tall*Math.sin((comes-left)*.03)*over)+soft(clamp((after-.45)/.55))*2.2*tall, 0);
    rig.scale.setScalar(size);
    rig.rotation.z = .05*(1-there)*Math.sin(left*.02);
    body.rotation.z = CART.tips*over; flat?.tips(over);
    if (heap !== null) { heap.visible = over<.7; heap.scale.y = 1-over*.75; }
    // The sand between the lumps: a stream from the lip to her.
    const head = (falls-left)/falls, end = (-left)/LUMPS.last, foot = ground[1], high = lip[1]-foot;
    pour.visible = head>0 && end<1.6;
    pour.position.set(to[0]+.02*tall, foot+high/2, -.05); pour.scale.set(1.05*tall, high, 1);
    pour.material.uniforms['to']!.value = head*.86; pour.material.uniforms['from']!.value = end*.9-.4;
    lumps.count = LUMPS.of;
    each.forEach((e, i) => {
      const lands = -e.late*LUMPS.last, q = clamp((falls+lands-left)/falls), s = Math.max(0, (lands-left)/LUMPS.aside), meets = to[1]+(e.high-.35)*.6*tall, big = e.size*tall;
      const slid = Math.min(1.3, s), down = q*q*.8+q*.2;
      put.position.set(
        q<1 ? mix(lip[0]+e.lip*60*size, to[0]+e.x*tall, q) : to[0]+(e.x+e.way*(1-(1-Math.min(1, slid))**2)*.55)*tall,
        q<1 ? mix(lip[1]+e.high*40*size, meets, down) : Math.max(foot+big*.5, meets+(e.up*slid-1.9*slid*slid)*tall*.6),
        e.z);
      put.rotation.set(e.spin*(q+slid*.6), e.spin*.6*q, e.spin*.8*(q+slid));
      put.scale.set(big, big*e.flat, big*.9).multiplyScalar(q<=0 ? 0 : 1-soft(clamp((after-.7)/.3)));
      put.updateMatrix(); lumps.setMatrixAt(i, put.matrix);
    });
    lumps.instanceMatrix.needsUpdate = true;
    dust.visible = after>0;
    dust.position.set(to[0], foot+.42*tall, .3); dust.scale.set(tall*(1.1+1.1*Math.sqrt(after)), tall*(.7+.55*after), 1);
    cloud.age.value = after; cloud.gone.value = soft(clamp((after-.25)/.75));
  } };
}

/** Old gold over wood, as the frame the Framer carries is (framer.glb). */
const GILT = { high: 0xa8722a, deep: 0x5e3a14, bare: P.alabaster } as const;

/** An empty frame turns over in the air, and she is in it: leaves carved along its bars, and one corner knocked down to the plaster. */
function frame(): Look {
  const old = (color: number, glow: number) => stuff(color, { roughness: .46, metalness: .4, emissive: color, emissiveIntensity: glow });
  const root = new T.Group(), gilt = old(GILT.high, .22), deep = old(GILT.deep, .2), bare = stuff(GILT.bare, { roughness: .9 }), W = .82, H = 1.12;
  for (const [mat, far, thick, z] of [[deep, 0, .11, 0], [gilt, -.045, .025, .03], [gilt, .062, .022, .035]] as const) for (const s of [-1, 1]) {
    const across = new T.Mesh(new T.BoxGeometry(W-2*far+thick, thick, .09), mat), along = new T.Mesh(new T.BoxGeometry(thick, H-2*far+thick, .09), mat);
    across.position.set(0, s*(H/2-far), z); along.position.set(s*(W/2-far), 0, z); root.add(across, along);
  }
  const r = random(19), leaf = new T.SphereGeometry(1, 7, 5), at = new T.Object3D(), leaves: T.Matrix4[] = [];
  for (const [long, off, turn] of [[W, H/2, 0], [W, -H/2, 0], [H, W/2, Math.PI/2], [H, -W/2, Math.PI/2]] as const) for (let n = Math.round(long/.062), i = 0; i <= n; i++) {
    const a = (i/n-.5)*long, big = i%3 === 0 ? 1.25 : .85;
    at.position.set(turn ? off : a, turn ? a : off, .05); at.rotation.set(0, 0, turn+(i%2 ? .5 : -.5)+(r()-.5)*.3); at.scale.set(.036*big, .021*big, .03); at.updateMatrix(); leaves.push(at.matrix.clone());
  }
  const carved = new T.InstancedMesh(leaf, gilt, leaves.length); leaves.forEach((m, i) => carved.setMatrixAt(i, m)); carved.frustumCulled = false;
  const chip = new T.Mesh(new T.IcosahedronGeometry(.075, 0), bare); chip.position.set(W/2, H/2, .035); chip.scale.z = .7;
  root.add(carved, chip);
  return { root, show({ u, after, from, to, tall }) {
    const go = soft(u), size = tall*mix(.3, 1.02, go)*(1+.05*after);
    root.position.set(mix(from[0], to[0], go), mix(from[1], to[1], go)+Math.sin(Math.PI*go)*.35, 0);
    root.rotation.set(0, (1-go)*4.4, (1-go)*.7);
    root.scale.setScalar(size);
    gilt.opacity = deep.opacity = bare.opacity = 1-soft(after);
  } };
}

const strip = `varying vec2 at; void main(){ at=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const painted = (uniforms: Record<string, T.IUniform>, fragmentShader: string) => new T.ShaderMaterial({ uniforms, vertexShader: strip, fragmentShader, transparent: true, depthWrite: false, depthTest: false, side: T.DoubleSide });

/** A net opens as it flies, and hangs on her. */
function net(): Look {
  const uniforms = { opens: { value: 0 }, gone: { value: 0 }, dye: { value: new T.Color(P.gum) } };
  const root = new T.Mesh(new T.PlaneGeometry(1, 1), painted(uniforms, `
varying vec2 at; uniform float opens,gone; uniform vec3 dye;
void main(){
  vec2 p=at*2.-1.; float r=length(p); p*=1.+.35*(1.-opens)*r;
  vec2 q=vec2(p.x+p.y,p.x-p.y)*3.6, d=abs(fract(q)-.5); float cord=smoothstep(.40,.45,max(d.x,d.y)), knot=smoothstep(.62,.66,length(max(d-vec2(.0),0.)));
  float rim=smoothstep(.06,.025,abs(r-.9)), lead=rim*step(.55,fract(atan(p.y,p.x)*2.86));
  float a=max(max(cord,knot)*step(r,.9),max(rim*.8,lead))*(1.-gone);
  if(a<.02) discard;
  gl_FragColor=vec4(mix(dye*.72,dye,p.y*.5+.5),a);
}`));
  return { root, show({ u, after, from, to, tall }) {
    const go = soft(u), size = tall*mix(.22, 1.25, go*go);
    root.position.set(mix(from[0], to[0], go), mix(from[1], to[1], go)+Math.sin(Math.PI*go)*.55-after*.22*tall, 0);
    root.rotation.z = (1-go)*2.6;
    root.scale.set(size*(.82+.18*go), size*(1-.12*after), 1);
    uniforms.opens.value = go; uniforms.gone.value = soft(after);
  } };
}

/** A line from him to her with a head and an end: a stroke that passes, or a cord that is out as long as it touches her and then draws back. */
function line(dye: T.ColorRepresentation, edge: T.ColorRepresentation, thick: number, draws: boolean): Look {
  const uniforms = { head: { value: 0 }, end: { value: 0 }, run: { value: 1 }, gone: { value: 0 }, dye: { value: new T.Color(dye) }, edge: { value: new T.Color(edge) }, cord: { value: draws ? 1 : 0 } };
  const root = new T.Mesh(new T.PlaneGeometry(1, 1), painted(uniforms, `
varying vec2 at; uniform float head,end,run,gone,cord; uniform vec3 dye,edge;
float hash(float n){return fract(sin(n)*43758.5453);} float noise(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(hash(i),hash(i+1.),f);}
void main(){
  float x=at.x, y=at.y*2.-1., part=(x-end)/max(.001,head-end);
  if(part<0.||part>1.) discard;
  float bow=cord>.5?.22*sin(x*run*2.4+head*5.)*(1.-part):.34*sin(x*3.14159);
  float w=cord>.5?mix(.34,.16,part)+.05*noise(x*run*7.):.5*pow(sin(3.14159*pow(part,.55)),.6)*(.75+.25*noise(x*run*11.));
  float d=abs(y-bow)/w, dry=cord>.5?1.:smoothstep(.05,.5,part+.5*noise(x*run*5.+y*9.)*noise(y*23.));
  float a=(1.-smoothstep(.86,1.,d))*dry*(1.-gone);
  if(a<.02) discard;
  gl_FragColor=vec4(mix(dye,edge,smoothstep(.55,.8,d)),a);
}`));
  return { root, show({ u, after, from, to, tall }) {
    const dx = to[0]-from[0], dy = to[1]-from[1], long = Math.hypot(dx, dy)*(draws ? 1 : 1.12), go = draws ? 1-(1-u)**2 : soft(u);
    root.position.set(from[0]+dx*.5*(draws ? 1 : 1.12), from[1]+dy*.5*(draws ? 1 : 1.12), 0);
    root.rotation.z = Math.atan2(dy, dx);
    root.scale.set(long, thick*tall, 1);
    uniforms.run.value = long;
    uniforms.head.value = draws ? go*(1-soft(after)) : go*.9+after*.1;
    uniforms.end.value = draws ? 0 : clamp(go*1.25-.55)+after*.45;
    uniforms.gone.value = draws ? 0 : after*after;
  } };
}

/** A sheet with a line to sign on it turns over in the draught and is flat against her. */
function paper(): Look {
  const root = new T.Group(), sheet = stuff(P.wax, { side: T.DoubleSide, emissive: P.vellum, emissiveIntensity: .25 }), ink = stuff(P.stain, { side: T.DoubleSide });
  const page = new T.PlaneGeometry(.5, .68, 6, 8), at = page.getAttribute('position') as T.BufferAttribute;
  for (let i = 0; i<at.count; i++) at.setZ(i, .05*Math.sin(at.getY(i)*8));
  page.computeVertexNormals();
  root.add(new T.Mesh(page, sheet));
  for (const [y, w] of [[.24, .3], [.13, .38], [.05, .36], [-.03, .38], [-.11, .25], [-.25, .22]] as const) { const row = new T.Mesh(new T.PlaneGeometry(w, .018), ink); row.position.set((w-.38)/2, y, .062); root.add(row); }
  return { root, show({ u, after, from, to, tall }) {
    const go = soft(u);
    root.position.set(mix(from[0], to[0], go), mix(from[1], to[1], go)+Math.sin(Math.PI*go)*.3+.09*Math.sin(go*9)*(1-go)-soft(after)*.3*tall, 0);
    root.rotation.set((1-go)*1.1*Math.sin(go*7+1), (1-go)*2.4, .12+(1-go)*.9);
    root.scale.setScalar(tall*mix(.5, .95, go));
    sheet.opacity = ink.opacity = 1-after*after;
  } };
}

/** What comes out of a trumpet: rings of air one behind another, each wider than the last, as far as she is and over her. */
function blare(): Look {
  const uniforms = { reach: { value: 0 }, run: { value: 1 }, wide: { value: 1 }, gone: { value: 0 }, dye: { value: new T.Color(P.wax) }, edge: { value: new T.Color(P.gum) } };
  const root = new T.Mesh(new T.PlaneGeometry(1, 1), painted(uniforms, `
varying vec2 at; uniform float reach,run,wide,gone; uniform vec3 dye,edge;
void main(){
  vec2 p=vec2(at.x*run,(at.y-.5)*wide); float r=length(p), part=r/run, half_=.06+.46*wide*part;
  float side=abs(p.y)/half_, lags=part+.09*side*side; // each bulges towards her
  if(p.x<.02||side>1.||lags>reach||lags<gone*.8) discard;
  float ring=abs(fract(lags*8.-reach*3.)-.5)*2., thin=mix(.3,.42,part)*(1.-side*side), line=smoothstep(1.-thin,1.-thin*.45,ring);
  float haze=.13*(1.-side*side)*smoothstep(0.,.5,1.-abs(reach-lags)*1.6);
  float a=(line*.72+haze)*smoothstep(0.,.07,part)*(1.-gone);
  if(a<.02) discard;
  gl_FragColor=vec4(mix(edge,dye,line),a);
}`));
  return { root, show({ u, after, from, to, tall }) {
    const dx = to[0]-from[0], dy = to[1]-from[1], long = Math.hypot(dx, dy)*1.06, wide = tall*1.15;
    root.position.set(from[0]+dx*.53, from[1]+dy*.53, 0);
    root.rotation.z = Math.atan2(dy, dx);
    root.scale.set(long, wide, 1);
    uniforms.run.value = long; uniforms.wide.value = wide;
    // Only once his trumpet is round, and then at once.
    uniforms.reach.value = soft(clamp((u-.4)/.6))+after*.3;
    uniforms.gone.value = soft(after);
  } };
}

const LOOKS: Readonly<Record<Sent, () => Look>> = {
  load: () => load(), spill: () => load(true),
  stones, frame, net, paper,
  ink: () => line(SIGN_RED, P.fissure, .3, false),
  cord: () => line(P.velvet, P.silver, .2, true),
  blare,
};

/** Before every figure of the row, where the shots are drawn (shots.ts). */
const BEFORE = 3.2;

/** What whoever stands on the stage will send is made as he comes on it, and so drawn once before it is seen (the shell's cinema/rehearsal.ts). */
let making: ((what: Sent) => void) | null = null;
export const readies = (what: Sent): void => making?.(what);
/** His cart as a painting, where the fight stands in one (cutouts/): `tips` has it gone over so far, 0 to 1, in the cart's own measure. */
export type PaintedCart = { readonly root: T.Object3D; tips(over: number): void };
let paintedCart: (() => PaintedCart) | null = null;
export const cartIs = (painted: (() => PaintedCart) | null): void => { paintedCart = painted; };

export function makeCrosses(): { readonly root: T.Object3D; draw(shots: readonly Shot[]): void } {
  const root = new T.Group(), made = new Map<string, Look>();
  root.position.z = BEFORE;
  const lookOf = (what: string): Look | null => {
    const had = made.get(what), makes = LOOKS[what as Sent];
    if (had !== undefined || makes === undefined) return had ?? null;
    const look = makes();
    made.set(what, look); root.add(look.root); look.root.visible = false;
    return look;
  };
  making = lookOf;
  return { root, draw(shots) {
    for (const look of made.values()) look.root.visible = false;
    for (const { sent, from, to, ms, flight, lasts, tall } of shots) {
      if (sent === undefined || to === null) continue;
      const look = lookOf(sent.what);
      if (look === null) continue;
      look.root.visible = true;
      look.show({ u: clamp(ms/Math.max(1, flight)), after: clamp((ms-flight)/Math.max(1, lasts-flight)), left: flight-ms, comes: flight, falls: sent.falls ?? flight, from, to, ground: sent.ground, tall });
    }
  } };
}
