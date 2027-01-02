import * as T from 'three';
import { VEILS } from '../../../../packages/shell/src/cinema/faint.ts';
import type { Pt } from './materials.ts';
import { sculpting, type Body, type Making, type Shape } from './sculpt.ts';
import { FIVE_AT, FIVE_PARTS, held, past, type Five } from './tricks.ts';

/**
 * The golden hand (the owner, 2026-12-22: "a divine golden hand reaches out and gives you a high five, okay, or that fist
 * bump thing"). An arm of solid gold as big as she is small: it comes out of a rent of light over the stage, meets her
 * hand at the top of her leap, and goes back. Everything here is in her rig's units (she stands 94 high), her place the
 * origin, and stands by how far the moment is along, 0 to 1, so a page with motion off shows the meeting itself.
 */

// ---- the body ------------------------------------------------------------------------------------------------------

/** The hand is modelled in centimetres, its wrist the origin, fingers up, palm to the front, thumb on the right. A fist is as big as her body. */
const CM = 5.6, FIST = 1.4;
type Finger = { readonly x: number; readonly y: number; readonly z: number; readonly spread: number; readonly long: Pt; readonly thick: readonly [number, number, number, number] };
const FINGERS: readonly Finger[] = [
  { x: 3.05, y: 9.1, z: .05, spread: .2, long: [4.5, 2.75, 2.1], thick: [1.13, 1, .88, .74] },
  { x: 1, y: 9.6, z: .2, spread: .04, long: [5.05, 3.2, 2.2], thick: [1.16, 1.02, .9, .76] },
  { x: -1.1, y: 9.2, z: .1, spread: -.13, long: [4.7, 3, 2.15], thick: [1.1, .97, .86, .72] },
  { x: -3, y: 8.2, z: -.15, spread: -.33, long: [3.65, 2.15, 1.95], thick: [.98, .86, .76, .64] },
];
/** The bones the skin bends by: the hand, then each finger's root and middle joint, then the thumb's two. */
const BONE = { hand: 0, root: (f: number) => 1+f*2, middle: (f: number) => 2+f*2, thumb: 9, tip: 10, fore: 11 } as const;

const add = (a: Pt, b: Pt, k = 1): Pt => [a[0]+b[0]*k, a[1]+b[1]*k, a[2]+b[2]*k];
/** The way a finger points once it has bent `flex` toward the palm, spread by `spread`. */
const way = (spread: number, flex: number): Pt => [Math.sin(spread)*Math.cos(flex), Math.cos(spread)*Math.cos(flex), Math.sin(flex)];

/** A finger's joints, from its root to its tip, its three joints bent by `flex`. */
function chain(f: Finger, flex: Pt, spread = f.spread): Pt[] {
  const out: Pt[] = [[f.x, f.y, f.z]];
  let bent = 0;
  for (let i = 0; i < 3; i++) { bent += flex[i]!; out.push(add(out[i]!, way(spread, bent), f.long[i]!)); }
  return out;
}
function fingerBody(f: Finger, i: number, joints: readonly Pt[], pads: boolean): Body {
  const [r0, r1, r2, r3] = f.thick, bones = [BONE.root(i), BONE.middle(i), BONE.middle(i)];
  const seg = [[r0, r1], [r1, r2], [r2, r3]].map(([a, b], s): Shape => ({ a: joints[s]!, b: joints[s+1]!, ra: a!, rb: b!*.94, bone: bones[s]! }));
  if (!pads) return { k: .5, of: seg };
  // The soft of each joint's length on the palm's side, and the knuckle's swell behind it.
  const soft = joints.slice(0, 3).map((p, s): Shape => {
    const q = joints[s+1]!, r = f.thick[s]!;
    return { at: [(p[0]+q[0])/2, p[1]*.42+q[1]*.58, (p[2]+q[2])/2+r*.34], r: [r*.84, (q[1]-p[1])*.37, r*.72], bone: bones[s]!, turn: [0, 0, -f.spread] };
  });
  return { k: .42, of: [...seg, ...soft, { at: add(joints[1]!, [0, 0, -.3]), r: [r1*1, r1*1.04, r1*.9], bone: bones[0]! }] };
}
const palmBody = (): readonly Shape[] => [
  ...FINGERS.map((f): Shape => ({ a: [f.x*.56, .4, 0], b: [f.x*.98, f.y-.2, f.z], ra: 1.42, rb: f.thick[0]*1.14 })),
  // The heel of the hand, the swell under the thumb, the pads under the fingers.
  { at: [-2.05, 3.3, .75], r: [1.5, 3.1, 1.35], turn: [0, 0, .1] }, { at: [2.1, 2.9, .95], r: [1.75, 2.75, 1.55], turn: [0, 0, -.42] },
  { at: [3, 8.3, .8], r: [1, 1, .72] }, { at: [1, 8.7, .9], r: [1, 1, .72] }, { at: [-1.05, 8.4, .85], r: [1, 1, .72] }, { at: [-2.85, 7.4, .65], r: [.95, 1.05, .72] },
];
/** The palm's own lines, each as points on it. */
const LINES: readonly (readonly Pt[])[] = [
  [[3.9, 6.4, 0], [2.4, 6.5, 0], [1.1, 5.2, 0], [.75, 3.2, 0], [1.1, 1.2, 0]],
  [[3.7, 6.7, 0], [1.6, 6.3, 0], [-.7, 5.3, 0], [-2.6, 4.2, 0]],
  [[2.1, 7.75, 0], [.9, 7.35, 0], [-1.2, 6.8, 0], [-3.6, 6.45, 0]],
];
const near = (px: number, py: number, line: readonly Pt[]): number => {
  let best = Infinity;
  for (let i = 1; i < line.length; i++) {
    const [ax, ay] = line[i-1]!, [bx, by] = line[i]!, dx = bx-ax, dy = by-ay;
    const t = Math.min(1, Math.max(0, ((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy)));
    best = Math.min(best, Math.hypot(px-ax-dx*t, py-ay-dy*t));
  }
  return best;
};
const bump = (x: number, w: number) => Math.exp(-(x*x)/(w*w));

/** The wrist, from inside the hand to under the bracer, the way the arm goes from it. */
const wristBody = (fore: T.Quaternion): readonly Shape[] => [-1, 1].map((s): Shape => {
  const at = (x: number, y: number): Pt => new T.Vector3(x, y, -.1).applyQuaternion(fore).toArray();
  return { a: at(s*1.2, .2), b: at(s*1.45, -7), ra: 1.72, rb: 2.05, bone: BONE.fore };
});

function openHand(fore: T.Quaternion): Making<T.BufferGeometry> {
  const joints = FINGERS.map(f => chain(f, [.1, .1, .07]));
  const thumb: readonly Pt[] = [[2.1, 1.7, .7], [4.7, 4.9, 1.7], [6.75, 7.5, 2.05], [7.9, 9.9, 1.95]];
  const thumbBody: Body = { k: .6, of: [
    { a: thumb[0]!, b: thumb[1]!, ra: 1.55, rb: 1.36, bone: BONE.thumb }, { a: thumb[1]!, b: thumb[2]!, ra: 1.32, rb: 1.12, bone: BONE.thumb },
    { a: thumb[2]!, b: thumb[3]!, ra: 1.14, rb: .8, bone: BONE.tip }, { at: [7.35, 8.8, 2.35], r: [.95, 1.35, .75], turn: [0, 0, -.44], bone: BONE.tip },
  ] };
  const creases = FINGERS.flatMap((f, i) => [1, 2].map(j => ({ at: joints[i]![j]!, up: way(f.spread, .2), r: f.thick[j]! })).concat([{ at: add(joints[i]![0]!, way(f.spread, 0), 1.25), up: way(f.spread, 0), r: f.thick[0] }]));
  return sculpting(
    { k: 1.5, of: [{ k: 1.6, of: palmBody() }, { k: 1, of: wristBody(fore) }, { k: .12, of: FINGERS.map((f, i) => fingerBody(f, i, joints[i]!, true)) }, thumbBody] },
    { cell: .2, shade: 1.1, blend: .8, carve: (x, y, z) => {
      let c = 0;
      if (z > .2 && y > .5 && y < 8.4 && x > -4 && x < 4.4) for (const l of LINES) c += .17*bump(near(x, y, l), .24);
      for (const s of creases) {
        const dx = x-s.at[0], dy = y-s.at[1], dz = z-s.at[2];
        if (dx*dx+dy*dy+dz*dz > 3.4) continue;
        const along = dx*s.up[0]+dy*s.up[1]+dz*s.up[2];
        c += .12*bump(along, .15)*Math.max(0, dz/s.r);
      }
      return c;
    } });
}

function fistHand(): Making<T.BufferGeometry> {
  const joints = FINGERS.map((f, i) => chain({ ...f, x: f.x*.93, long: [f.long[0]*.97, f.long[1], f.long[2]] }, [1.42, 1.72, 1.05], [.05, .01, -.04, -.09][i]!));
  const thumb: readonly Pt[] = [[2.5, 2.2, 1.2], [4.5, 5.2, 3], [3.7, 7.1, 5.35], [1.35, 7.35, 6.15]];
  const thumbBody: Body = { k: .5, of: [
    { a: thumb[0]!, b: thumb[1]!, ra: 1.6, rb: 1.36 }, { a: thumb[1]!, b: thumb[2]!, ra: 1.32, rb: 1.16 }, { a: thumb[2]!, b: thumb[3]!, ra: 1.17, rb: .86 },
    { at: [2.2, 7.3, 6.35], r: [1.35, .95, .75], turn: [0, .3, 0] },
  ] };
  // The knuckles stand up in a row, a hollow between each two.
  const knuckles = joints.map((j, i): Shape => ({ at: add(j[0]!, [0, .35, -.25]), r: [FINGERS[i]!.thick[0]*1.02, 1.02, 1.1] }));
  return sculpting(
    { k: 1.1, of: [{ k: 1.3, of: palmBody().slice(0, 6) }, { k: 1, of: wristBody(new T.Quaternion()) }, { k: .1, of: joints.map((j, i) => ({ k: .35, of: [fingerBody(FINGERS[i]!, i, j, false), knuckles[i]!] })) }, thumbBody] },
    { cell: .2, shade: 1.2 });
}

/** The forearm from the wrist to where the light takes it, its muscles under the skin. */
const LONG = 46;
/** Where along it the light takes the arm: gold up to the first, gone after the second. */
const LIT = [LONG*.42, LONG*.72] as const;
const forearm = (): Making<T.BufferGeometry> => sculpting({ k: 2.4, of: [
  { a: [-1.2, -1.5, -.1], b: [-1.9, -LONG, -.2], ra: 1.9, rb: 4.1 }, { a: [1.2, -1.5, -.1], b: [2.1, -LONG, .1], ra: 1.95, rb: 4.3 },
  { a: [2.3, -8, .5], b: [3.3, -26, .6], ra: 1.5, rb: 2.9 }, { a: [-2, -9, .7], b: [-3, -24, .9], ra: 1.4, rb: 2.7 }, { a: [.3, -6, 1.2], b: [.2, -25, 1.9], ra: 1, rb: 2.4 },
] }, { cell: .55, shade: 3 });

/** The bracer: rope at each end, a broad band between them with a row of wheels on it, as on her board. */
function bracer(): T.BufferGeometry {
  const rows: (readonly [number, number])[] = [];
  const rope = (y: number, r: number, out: number) => { for (let i = 0; i <= 8; i++) { const t = Math.PI*i/8; rows.push([y-r*Math.cos(t), out+r*1.05*Math.sin(t)]); } };
  rows.push([0, -.3]); rope(.75, .62, .1); rows.push([1.5, .12]); rope(2.05, .4, .2);
  rows.push([2.7, .24], [2.9, .5], [3.3, .62], [8.3, .8], [8.7, .7], [8.9, .42]);
  rope(9.45, .4, .32); rows.push([10, .24]); rope(10.75, .7, .25); rows.push([11.6, -.3]);
  const around = 120, pos: number[] = [], idx: number[] = [], ao: number[] = [];
  rows.forEach(([y, out], j) => {
    for (let i = 0; i <= around; i++) {
      const a = i/around*Math.PI*2, isRope = (y < 1.4 || y > 10.05) && out > .1;
      const twist = isRope ? .15*Math.sin(a*17+y*4) : 0;
      const band = y > 3.2 && y < 8.4 ? .1*Math.max(0, Math.cos(a*24))*Math.sin((y-3.3)/5*Math.PI) : 0;
      const w = 3.42+y*.075+out+twist-band, d = 2.46+y*.085+out+twist-band;
      pos.push(Math.sin(a)*w, -y, Math.cos(a)*d);
      ao.push(isRope ? .62+.38*Math.max(0, Math.sin(a*17+y*4)*.5+.5) : out < .3 ? .45 : 1);
      if (j && i) { const c = j*(around+1)+i, b = c-around-1; idx.push(b-1, b, c-1, b, c, c-1); }
    }
  });
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('ao', new T.Float32BufferAttribute(ao, 1));
  geo.setIndex(idx); geo.computeVertexNormals();
  return geo;
}

type Bodies = { readonly bent: T.BufferGeometry; readonly open: T.BufferGeometry; readonly fist: T.BufferGeometry; readonly arm: T.BufferGeometry; readonly cuff: T.BufferGeometry; readonly wheel: T.BufferGeometry; readonly coin: T.BufferGeometry };
function* making(): Making<Bodies> {
  return { bent: yield* openHand(WAYS.golden_five.fore), open: yield* openHand(WAYS.fist_bump.fore), fist: yield* fistHand(), arm: yield* forearm(), cuff: bracer(), wheel: solid(new T.TorusGeometry(.78, .34, 10, 26)), coin: solid(new T.CylinderGeometry(1, 1, .28, 22)) };
}
let bodies: Bodies | null = null, work: Making<Bodies> | null = null;
/** So long a frame of the stage gives to it, ms. */
const A_FRAME = 4;
/**
 * Sculpted once a page, whatever number of fights it draws, `ms` of it now; null until it is done. Regression (a phone's processor,
 * 2027-01-02): made all at once as she was first put on a stage, it stood the title still for four and a half seconds just as one
 * would have pressed REGULAR, and nobody sees it before a line of five tricks.
 */
function sculptsOn(ms: number): Bodies | null {
  const till = performance.now()+ms;
  while (bodies === null) {
    const it = (work ??= making()).next();
    if (it.done) { bodies = it.value; work = null; } else if (performance.now() >= till) return null;
  }
  return bodies;
}
function solid(g: T.BufferGeometry) {
  g.setAttribute('ao', new T.BufferAttribute(new Float32Array(g.getAttribute('position').count).fill(1), 1));
  return g;
}

// ---- gold ----------------------------------------------------------------------------------------------------------

/**
 * Polished gold: it has no colour of its own but what it reflects, so the room it stands in is in the shader: a blaze
 * overhead, a dark floor, two tall lamps, the war's rose far behind. `light` 1 is solid light (the far end of the arm, and
 * the whole hand as it comes); `ends` is where the arm goes into it, in the mesh's own length.
 */
const gold = (ends: readonly [number, number] | null = null) => new T.ShaderMaterial({
  uniforms: { light: { value: 0 }, ends: { value: new T.Vector2(...(ends ?? [1e6, 1e6+1])) }, time: { value: 0 } },
  vertexShader: `
    #include <common>
    #include <skinning_pars_vertex>
    attribute float ao;
    varying vec3 N,Q;
    varying float open;
    void main(){
      #include <beginnormal_vertex>
      #include <skinbase_vertex>
      #include <skinnormal_vertex>
      #include <begin_vertex>
      #include <skinning_vertex>
      vec4 at=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        at=instanceMatrix*at; objectNormal=mat3(instanceMatrix)*objectNormal;
      #endif
      N=normalMatrix*objectNormal; Q=position; open=ao;
      gl_Position=projectionMatrix*modelViewMatrix*at;
    }`,
  fragmentShader: `
    uniform float light,time;
    uniform vec2 ends;
    varying vec3 N,Q;
    varying float open;
    float band(float x,float at,float w){return smoothstep(at-w,at-w*.45,x)*(1.-smoothstep(at+w*.45,at+w,x));}
    vec3 room(vec3 r){
      // Floor to blaze, by how far up the ray goes.
      float up=r.y*.5+.5;
      vec3 c=mix(vec3(.13,.045,.01),vec3(.46,.2,.035),smoothstep(.04,.36,up));
      c=mix(c,vec3(.86,.5,.1),smoothstep(.34,.56,up));
      c=mix(c,vec3(.99,.74,.27),smoothstep(.58,.84,up));
      c=mix(c,vec3(1.,.93,.68),smoothstep(.88,1.,up));
      // The horizon's dark line, which is what makes metal metal.
      c*=1.-.5*band(up,.47,.085);
      float side=atan(r.x,r.z);
      c+=vec3(1.,.86,.55)*.55*band(side,-.98,.27)*smoothstep(.18,.4,up);
      c+=vec3(1.,.9,.66)*.34*band(side,.72,.13)*smoothstep(.2,.5,up);
      c+=vec3(1.,.2,.46)*.5*band(side,2.3,.6)*smoothstep(.2,.5,up)*(1.-smoothstep(.6,.86,up));
      return c;
    }
    void main(){
      if(-Q.y>ends.y) discard;
      vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
      // Worked by hand: shallow hammer marks, too soft to see but in the way they bend the light.
      vec3 h=vec3(sin(Q.y*2.3+1.7*sin(Q.x*1.9)),sin(Q.x*2.7+1.3*sin(Q.z*2.1)),sin(Q.z*2.9+1.9*sin(Q.y*1.6)))*.022;
      n=normalize(n+h);
      vec3 r=reflect(vec3(0.,0.,-1.),n);
      vec3 col=room(r);
      float face=max(0.,n.z);
      // Light that has gone from gold to gold is redder and deeper.
      vec3 deep=col*vec3(.62,.3,.12)*.8;
      col=mix(deep,col,smoothstep(.12,.92,open));
      // Its own body colour holds the shape where it reflects the dark.
      col+=vec3(.2,.095,.012)*(.35+.65*max(0.,dot(n,normalize(vec3(-.35,.8,.5)))))*open;
      col+=vec3(1.,.72,.3)*pow(1.-face,3.)*.5;
      float glint=pow(max(0.,dot(n,normalize(vec3(-.32,.62,.72)))),64.);
      col+=vec3(1.,.97,.86)*glint*.8;
      float into=max(light,smoothstep(ends.x,ends.y,-Q.y));
      col=mix(col,vec3(1.,.93,.7),into);
      gl_FragColor=vec4(min(col,vec3(1.)),1.);
    }`,
});

// ---- the light it comes with -----------------------------------------------------------------------------------------

const shine = (fragment: string, more: Record<string, T.IUniform> = {}) => new T.ShaderMaterial({
  uniforms: { on: { value: 0 }, time: { value: 0 }, ...more }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
  vertexShader: 'varying vec2 U; void main(){ U=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform float on,time; varying vec2 U; ${fragment}`,
});
/** The rent in the sky: a burning heart, and shafts that turn slowly out of it. */
const blaze = () => shine(`
  void main(){
    vec2 p=U*2.-1.; float r=length(p), a=atan(p.y,p.x);
    float rays=.5+.5*sin(a*9.+time*.7)*sin(a*5.-time*.43+1.3);
    rays=mix(rays,.5+.5*sin(a*23.-time*.9),.35);
    float heart=exp(-r*r*44.)*1.4+exp(-r*8.)*.55;
    float shafts=rays*exp(-r*2.6)*(1.-smoothstep(.62,1.,r));
    vec3 c=vec3(1.,.93,.7)*heart+vec3(1.,.72,.28)*shafts*.9;
    gl_FragColor=vec4(c*on*(1.-smoothstep(.86,1.,r)),1.);
  }`);
/** What goes out from where the two hands meet: a ring, and a star of short strokes. */
const clap = () => shine(`
  uniform float t;
  void main(){
    vec2 p=U*2.-1.; float r=length(p), a=atan(p.y,p.x);
    float at=.16+.78*(1.-pow(1.-t,3.));
    float ring=exp(-pow((r-at)/(.018+.05*t),2.))*(1.-t);
    float spokes=pow(.5+.5*cos(a*14.+sin(a*3.)*1.4),26.);
    float reach=.2+.75*(1.-pow(1.-t,2.6));
    float star=spokes*smoothstep(reach*.42,reach*.6,r)*(1.-smoothstep(reach*.8,reach,r))*(1.-t);
    float flash=exp(-r*r*(60.+120.*t))*pow(1.-t,2.)*1.1;
    vec3 c=vec3(1.,.82,.42)*ring*1.2+vec3(1.,.95,.76)*star*1.25+vec3(1.,.96,.84)*flash;
    gl_FragColor=vec4(c*on,1.);
  }`, { t: { value: 0 } });

const ONE = new T.PlaneGeometry(2, 2);

// ---- the moment ----------------------------------------------------------------------------------------------------

/** How the arm stands for each, by the ways its parts point in the world (right, up, toward the watcher). */
type Way = { readonly hand: T.Quaternion; readonly fore: T.Quaternion; /** Where on the hand hers meets it, in the hand's centimetres. */ readonly meets: Pt };
/** The turn that points a part's length along `y` and its palm side as near `z` as that lets it. */
function facing(y: Pt, z: Pt): T.Quaternion {
  const up = new T.Vector3(...y).normalize(), front = new T.Vector3(...z);
  front.addScaledVector(up, -front.dot(up)).normalize();
  return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3().crossVectors(up, front), up, front));
}
function wayOf(fingers: Pt, palm: Pt, elbow: Pt, under: Pt, meets: Pt): Way {
  const hand = facing(fingers, palm), fore = facing([-elbow[0], -elbow[1], -elbow[2]], under);
  return { hand, fore: hand.clone().invert().multiply(fore), meets };
}
const WAYS: Readonly<Record<Five, Way>> = {
  // The arm held straight out to her from the light, the hand bent up a little at the wrist and open over her, its palm to
  // her and to the watcher: she slaps it from below, and all five fingers are seen.
  golden_five: wayOf([-.96, .27, .06], [-.12, -.55, .83], [.94, .34, -.12], [-.1, -.6, .8], [-.2, 6.3, 1.7]),
  // Straight at her along the arm, its back and its knuckles to the watcher.
  fist_bump: wayOf([-.9, -.36, .22], [.12, -.62, -.72], [.9, .38, -.18], [.12, -.62, -.72], [.2, 11, 2]),
};
/** The way it comes from and goes back to, along its own arm, in her units. */
const FROM = 190;

export type GoldenHand = {
  readonly root: T.Group;
  /** Stands the moment at `at` of its length, 0 to 1; `time` only turns the light. Null puts it all away. */
  show(five: Five | null, at: number, time: number): void;
};

export function goldenHand(): GoldenHand {
  const root = new T.Group();
  root.name = 'golden-hand';
  // Not hers to be measured by: it is out of sight till it is asked for, or warmed.
  root.visible = false;
  let stands: GoldenHand['show'] | null = null;
  return { root, show(five, at, time) {
    if (stands) return stands(five, at, time);
    // A little with every picture, and the rest of it at once where the moment is there first.
    if (five === null && time <= 0) return;
    const b = sculptsOn(five === null ? A_FRAME : Infinity);
    if (b === null) return;
    stands = standing(root, b);
    if (five !== null) stands(five, at, time);
  } };
}
/** All of it under `root`, and how it is shown. */
function standing(root: T.Group, b: Bodies): GoldenHand['show'] {
  const hand = gold(), metal = gold(LIT), purse = gold();
  const arm = new T.Group();
  // An open hand bends at each finger's root and middle, the thumb's two, and the wrist.
  const rest: Pt[] = [[0, 0, 0], ...FINGERS.flatMap(f => { const c = chain(f, [.1, .1, .07]); return [c[0]!, c[1]!]; }), [2.1, 1.7, .7], [6.75, 7.5, 2.05], [0, 0, 0]];
  const parent = [-1, 0, 1, 0, 3, 0, 5, 0, 7, 0, 9, -1];
  const jointed = (body: T.BufferGeometry) => {
    const bones = rest.map(() => new T.Bone()), skin = new T.SkinnedMesh(body, hand);
    bones.forEach((bone, i) => {
      const p = parent[i]!;
      bone.position.set(...(p < 0 ? rest[i]! : add(rest[i]!, rest[p]!, -1)));
      (p < 0 ? skin : bones[p]!).add(bone);
    });
    skin.frustumCulled = false; skin.updateMatrixWorld(true); skin.bind(new T.Skeleton(bones));
    arm.add(skin);
    return { skin, bones };
  };
  const hands = { golden_five: jointed(b.bent), fist_bump: jointed(b.open) };
  const fist = new T.Mesh(b.fist, hand);
  arm.add(fist);
  const fore = new T.Group(); arm.add(fore);
  fore.add(new T.Mesh(b.arm, metal));
  const cuff = new T.Mesh(b.cuff, metal); cuff.position.set(0, -4.6, 0); fore.add(cuff);
  for (let i = 0; i < 9; i++) {
    const a = i/9*Math.PI*2+.2, wheel = new T.Mesh(b.wheel, metal);
    wheel.position.set(Math.sin(a)*4.75, -10.4, Math.cos(a)*3.78); wheel.rotation.y = Math.atan2(Math.sin(a)*3.78, Math.cos(a)*4.75);
    fore.add(wheel);
  }
  // What stands behind them goes dark, and they come before it: the hero and the hand are drawn nearer than the plane.
  const dim = new T.Mesh(ONE, new T.MeshBasicMaterial({ color: 0x0a0610, transparent: true, opacity: 0, depthWrite: false }));
  dim.scale.setScalar(1600); dim.position.z = -90; dim.renderOrder = -2; dim.userData[VEILS] = true;
  const sky = new T.Mesh(ONE, blaze()); 
  const ring = new T.Mesh(ONE, clap()); ring.position.z = 90;
  const coins = new T.InstancedMesh(b.coin, purse, COINS); coins.frustumCulled = false;
  root.add(dim, sky, arm, ring, coins);
  const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), at3 = new T.Vector3(), back = new T.Vector3(), size = new T.Vector3();
  let warmed = false;

  function bend(bones: readonly T.Bone[], curl: number, splay: number) {
    FINGERS.forEach((f, i) => {
      const lag = curl*(1+.12*i);
      bones[BONE.root(i)]!.rotation.set(lag*.8, 0, -f.spread*splay);
      bones[BONE.middle(i)]!.rotation.set(lag, 0, 0);
    });
    bones[BONE.thumb]!.rotation.set(curl*.25, -curl*.35, -.2*splay);
    bones[BONE.tip]!.rotation.set(curl*.3, 0, curl*.4);
  }

  function show(five: Five | null, at: number, time: number) {
    // Its first frame is drawn out of sight, so the gold is made ready before the moment wants it.
    root.visible = five !== null || !warmed;
    if (five === null) { root.position.set(0, warmed ? 0 : 1e5, 0); warmed = true; return; }
    warmed = true;
    root.position.set(0, 0, 0);
    const w = WAYS[five], { MEET, PART } = FIVE_PARTS, [mx, my, mz] = FIVE_AT[five];
    // It comes in fast, winds back a little, strikes, stands a moment with her hand on it, and goes back the way it came.
    const come = past(at, -.06, MEET-.2), strike = Math.min(1, Math.max(0, (at-(MEET-.09))/.09))**2, go = past(at, PART+.05, .97)**1.5;
    const away = 1.4*(1-come)+(five === 'golden_five' ? .26 : .3)*come*(1-strike)+1.7*go-.035*held(at, MEET, MEET+.015, MEET+.03, PART);
    const kick = held(at, MEET-.005, MEET+.02, MEET+.05, PART+.1);
    const cm = five === 'fist_bump' ? CM*FIST : CM;
    arm.scale.setScalar(cm);
    arm.quaternion.copy(w.hand);
    fore.quaternion.copy(w.fore);
    back.set(0, -1, 0).applyQuaternion(w.fore).applyQuaternion(w.hand);
    at3.set(...w.meets).multiplyScalar(cm).applyQuaternion(w.hand);
    arm.position.set(mx-at3.x, my-at3.y, mz-at3.z-6).addScaledVector(back, FROM*away);
    const bursts = five === 'fist_bump' && at > PART, { bones } = hands[five];
    fist.visible = five === 'fist_bump' && !bursts;
    hands.golden_five.skin.visible = five === 'golden_five'; hands.fist_bump.skin.visible = bursts;
    // Drawn back at the wrist, then flat to meet her, open wide; the fist, once bumped, goes off like a firework.
    bones[BONE.hand]!.rotation.x = five === 'golden_five' ? -.3*come*(1-strike)+.1*kick : 0;
    if (five === 'golden_five') bend(bones, .5*(1-come)+.1*come*(1-strike)-.14*kick+.85*past(at, PART+.12, .9), .55*come-.2*kick);
    else bend(bones, 1.25*(1-past(at, PART, PART+.09))+.18*Math.sin(at*95)*past(at, PART+.08, PART+.16), 1.1*past(at, PART, PART+.1));
    hand.uniforms['light']!.value = Math.max(1-past(at, .03, .17), .16*held(at, MEET-.01, MEET, MEET+.01, MEET+.05), bursts ? 1-past(at, PART, PART+.07) : 0, past(at, .84, .97));
    metal.uniforms['light']!.value = Math.max(1-past(at, .05, .2), past(at, .8, .95));
    const lit = held(at, 0, .1, .82, 1);
    dim.material.opacity = .66*held(at, 0, .09, .8, 1);
    // The rent hangs where the arm goes into it.
    at3.copy(arm.position).addScaledVector(back, LIT[1]*cm);
    sky.position.set(at3.x, at3.y, 70);
    sky.scale.setScalar(330*(.55+.45*lit)+60*kick);
    set(sky.material, lit*(1+.5*kick), time);
    ring.position.set(mx, my, 90); ring.scale.setScalar(150);
    const t = Math.min(1, Math.max(0, (at-MEET)/.34));
    set(ring.material, at >= MEET && t < 1 ? 1 : 0, time); ring.material.uniforms['t']!.value = t;
    // Her pay comes out of the clap.
    const fall = Math.max(0, at-MEET)/(1-MEET);
    for (let i = 0; i < COINS; i++) {
      const a = i*2.399, s = .55+.45*Math.sin(i*7.3), u = Math.min(1, fall*(1.05+.12*Math.sin(i*3.1)));
      at3.set(mx+Math.cos(a)*(18+96*s)*(1-(1-u)**2), my+(30+74*Math.abs(Math.sin(a)))*u*1.9-250*u*u, 40+18*Math.sin(i*5));
      q.setFromEuler(e.set(i+u*(9+i%5), i*2+u*13, i));
      size.setScalar(at > MEET ? 3.7*(1-past(fall, .82, 1)) : 0);
      coins.setMatrixAt(i, m.compose(at3, q, size));
    }
    coins.instanceMatrix.needsUpdate = true;
  }
  show(null, 0, 0);
  return show;
}
const COINS = 20;
const set = (m: T.ShaderMaterial, on: number, time: number) => { m.uniforms['on']!.value = on; m.uniforms['time']!.value = time; };
