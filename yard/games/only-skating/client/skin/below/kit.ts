import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { soot, type Pt } from '../materials.ts';

/**
 * What the people of the undercity are made of (the owner, 2026-12-22: "a creepy-ass robed alien humanoid that's made of
 * fucking worms"): wet skin and rotten cloth over sculpted bodies (../sculpt.ts), and worms that never stop moving. A
 * figure stands on the ground at the origin and faces the skater, to the left (-x); 100 units is a tall person's height.
 * The light is a horror film's: the city's cold key from the upper left, its rose from behind on the right, and the
 * undercity's own sick green from the floor.
 */

/** One instant of a figure. `attack` and `hit` go 0 to 1 and back; `dying` runs 0 to 1 once and stays there. */
export type Moment = { readonly time: number; readonly attack: number; readonly hit: number; readonly dying: number };
export type Figure = { readonly root: T.Group; pose(m: Moment): void };

/** Smoothly from 0 to 1 as `x` goes from `a` to `b`. */
export const ease = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x-a)/(b-a))); return t*t*(3-2*t); };
export const lerp = (a: number, b: number, t: number): number => a+(b-a)*t;
/** A thing made once and drawn by every figure that needs it: two of a foe share their geometry. */
export function once<V>(make: () => V): () => V { let made: { v: V } | null = null; return () => (made ??= { v: make() }).v; }

export const GEL = { rose: 'vec3(1.,.24,.56)', green: 'vec3(.5,1.,.3)', key: 'vec3(.74,.88,1.)' } as const;

/** The light on every skin and cloth here. `Q` is the point at rest, `open` 1 in the open and 0 deep in a fold. */
export const LIGHT = `
  uniform sampler2D grit;
  vec3 lightOf(vec3 dye,vec3 deep,float wet,float open,vec3 N,vec3 Q,float high){
    vec3 n=normalize(N);
    vec3 g=texture2D(grit,Q.xy*.011+Q.z*vec2(-.0049,.0042)).rgb-.5;
    vec3 f=texture2D(grit,Q.xy*.05+Q.z*vec2(.021,-.017)+.3).rgb-.5;
    vec3 b=normalize(n+(g*.5+f*.42)*mix(.7,.3,wet));
    float key=max(0.,dot(b,normalize(vec3(-.66,.9,.5))));
    float wrap=max(0.,dot(b,normalize(vec3(-.5,.5,.7)))*.6+.4);
    vec3 skin=dye*(.86+g.g*.9+f.b*.5);
    skin=mix(deep*(.75+g.r),skin,smoothstep(.08,.78,open));
    vec3 col=skin*(vec3(.16,.17,.21)+${GEL.key}*(key*.92+wrap*.2));
    // Light that has been through the flesh comes out red where it is thin.
    col+=dye*deep*wet*1.3*pow(1.-abs(n.z),2.)*open;
    // From the floor, and strongest near it.
    float low=1.-smoothstep(4.,78.,high);
    col+=${GEL.green}*(.05+.62*low)*max(0.,dot(b,normalize(vec3(-.3,-.86,.3))))*(.16+dye*.6)*(.3+.7*open);
    // From behind, on the right.
    float edge=1.-smoothstep(.1,.62,abs(n.z));
    float back=smoothstep(.05,.8,dot(n,normalize(vec3(.86,.2,-.42))));
    col=mix(col,${GEL.rose}*1.05,min(.95,edge*back*(.95+f.g)*(.4+.6*open)));
    float left=pow(max(0.,dot(n,normalize(vec3(-.86,.42,-.2)))),3.);
    col+=vec3(.2,.36,.42)*left*open;
    // Wet: a small hard glint and a long soft one, broken by the grit.
    vec3 h=normalize(vec3(-.36,.62,.72));
    float d=max(0.,dot(b,h));
    col+=(vec3(.9,1.,1.)*pow(d,70.)*1.1+vec3(.55,.68,.74)*pow(d,14.)*.34)*wet*(.4+.6*open);
    float slit=max(0.,dot(b,normalize(vec3(.42,-.1,.88))));
    col+=${GEL.green}*pow(slit,40.)*.3*wet*low;
    float l=dot(col,vec3(.21,.72,.07));
    col=mix(vec3(l),col,1.16);
    return col;
  }`;

export type Skin = {
  /** Its colour in the open and in its folds. */
  readonly dye: number; readonly deep: number;
  /** 0 dry cloth, 1 something that has never been dry. */
  readonly wet: number;
  /** Drawn onto the colour before the light: GLSL that may change `dye`, `wet` and `open`, given `Q`, `N` and `time`. */
  readonly mark?: string;
  /** Moves a point at rest: GLSL that may change `p` (and `n`), given `time` and the uniforms `a` (attack), `h` (hit) and `dead`. */
  readonly bend?: string;
  readonly uniforms?: Record<string, T.IUniform>;
  /** Declares those uniforms, in GLSL. */
  readonly head?: string;
};
const tone = (hex: number) => new T.Color(hex).convertLinearToSRGB();
const shared = () => ({ time: { value: 0 }, a: { value: 0 }, h: { value: 0 }, dead: { value: 0 }, grit: { value: soot() } });
const HEAD = 'uniform float time,a,h,dead;';

/** The paint of a sculpted body: `ao` comes with the geometry (sculpt.ts). */
export function flesh(s: Skin): T.ShaderMaterial {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { ...shared(), dyeOf: { value: tone(s.dye) }, deepOf: { value: tone(s.deep) }, ...s.uniforms },
    vertexShader: `${HEAD}
    attribute float ao; varying vec3 N,Q; varying float open,high;
    vec3 bent(vec3 p){ ${s.bend ?? ''} return p; }
    void main(){
      Q=position; open=ao;
      vec3 p=bent(position), n=normal;
      #ifdef BENDS
        // The skin's own way out, bent with it.
        vec3 u=normalize(abs(n.y)<.9?cross(n,vec3(0.,1.,0.)):cross(n,vec3(1.,0.,0.))), v=cross(n,u);
        n=normalize(cross(bent(position+u*.35)-p,bent(position+v*.35)-p));
      #endif
      N=normalMatrix*n;
      vec4 at=modelMatrix*vec4(p,1.);
      high=p.y;
      gl_Position=projectionMatrix*viewMatrix*at;
    }`,
    defines: s.bend ? { BENDS: 1 } : {},
    fragmentShader: `${HEAD}${s.head ?? ''}
    uniform vec3 dyeOf,deepOf; varying vec3 N,Q; varying float open,high;
    ${LIGHT}
    void main(){
      vec3 dye=dyeOf,deep=deepOf,n=N*(gl_FrontFacing?1.:-1.); float wet=${s.wet.toFixed(3)},ao=open*(gl_FrontFacing?1.:.35); vec3 lamp=vec3(0.);
      ${s.mark ?? ''}
      gl_FragColor=vec4(lightOf(dye,deep,wet,ao,n,Q,high)+lamp,1.);
    }`,
  });
}

/** A plain shape made ready for a skin here: it is in the open everywhere. */
export const inOpen = (g: T.BufferGeometry): T.BufferGeometry => {
  g.setAttribute('ao', new T.Float32BufferAttribute(new Float32Array(g.getAttribute('position').count).fill(1), 1));
  return g;
};
export const block = (w: number, h: number, d: number, round: number) => once(() => inOpen(new RoundedBoxGeometry(w, h, d, 3, round)));

/**
 * An eyeball: a ball one unit big that looks along +z, its iris painted on it, so an eye looks about by being turned.
 * It keeps a little light of its own, for the white of an eye is the first thing seen in the dark.
 */
export const ballOf = once(() => inOpen(new T.SphereGeometry(1, 26, 18)));
/** An eyelid is half a shell over it, turned back when the eye is open: two of them shut it. */
export const lidOf = once(() => inOpen(new T.SphereGeometry(1.09, 22, 9, 0, Math.PI*2, 0, Math.PI/2)));
export const lidSkin = once(() => flesh({ dye: 0xa4505a, deep: 0x3a0f1c, wet: .9, mark: `dye*=.72+.5*texture2D(grit,Q.xy*.4+Q.z*.2).r;` }));
export function eyeSkin(iris: number): T.ShaderMaterial {
  return flesh({ dye: 0xf4ecdc, deep: 0xc98f86, wet: .9, uniforms: { irisOf: { value: tone(iris) } }, mark: `
    vec3 q=normalize(Q); float r=acos(clamp(q.z,-1.,1.)),turn=atan(q.y,q.x);
    float thread=smoothstep(.045,.0,abs(texture2D(grit,vec2(turn*.31,r*.22)).r-.5))*smoothstep(.62,1.15,r);
    dye=mix(dye,vec3(.7,.07,.09),thread*.75);
    dye=mix(dye,vec3(.62,.2,.2),.55*smoothstep(1.05,1.6,r));
    float ray=.55+.9*texture2D(grit,vec2(turn*.9,r*.16)).g;
    vec3 ring=irisOf*ray*(.45+1.1*smoothstep(.24,.5,r));
    dye=mix(ring,dye,smoothstep(.6,.65,r));
    dye*=mix(.18,1.,smoothstep(.015,.085,abs(r-.62)));
    dye*=smoothstep(.23,.27,r);
    lamp=dye*.3;` , head: 'uniform vec3 irisOf;' });
}

/** One worm: the curve it lies along at rest, and the one it crawls to as its owner dies. */
export type Worm = {
  readonly path: readonly [Pt, Pt, Pt, Pt]; readonly to?: readonly [Pt, Pt, Pt, Pt];
  /** Its half thickness, how far it wriggles, how fast, and its own place in time. */
  readonly r: number; readonly wriggle: number; readonly speed: number; readonly phase: number;
  /** 0 to 1 between the two dyes. */
  readonly tint: number;
  /** When in the dying it lets go, 0 to 1. */
  readonly after?: number;
};

/**
 * Worms, all in one mesh, each alive in the shader: they ripple along themselves, and as `dead` goes to 1 each lets go of
 * where it lay and crawls to where it is going. `ground` is how high the ground is in the mesh's own space.
 */
export function worms(list: readonly Worm[], { dye, other, deep, along = 22, around = 7, ground = 0 }: { dye: number; other: number; deep: number; along?: number; around?: number; ground?: number }): T.Mesh<T.BufferGeometry, T.ShaderMaterial> {
  const n = list.length*(along+1)*around, geo = new T.BufferGeometry();
  const put = (name: string, size: number, of: (w: Worm, i: number, j: number) => readonly number[]) => {
    const out = new Float32Array(n*size);
    let k = 0;
    for (const w of list) for (let i = 0; i <= along; i++) for (let j = 0; j < around; j++) { const v = of(w, i, j); for (let q = 0; q < size; q++) out[k++] = v[q]!; }
    geo.setAttribute(name, new T.BufferAttribute(out, size));
  };
  // Its place along itself and around, its thickness, its tint.
  put('position', 3, (w) => w.path[0]);
  put('where', 4, (w, i, j) => [i/along, j/around*Math.PI*2, w.r, w.tint]);
  put('life', 4, (w) => [w.wriggle, w.speed, w.phase, w.after ?? 0]);
  for (const c of [1, 2, 3] as const) put(`c${c}`, 3, (w) => w.path[c]);
  for (const c of [0, 1, 2, 3] as const) put(`d${c}`, 3, (w) => (w.to ?? w.path)[c]);
  const index = new Uint32Array(list.length*along*around*6);
  let k = 0;
  list.forEach((_, w) => { for (let i = 0; i < along; i++) for (let j = 0; j < around; j++) {
    const o = w*(along+1)*around, A = o+i*around+j, B = o+i*around+(j+1)%around;
    index.set([A, B, A+around, B, B+around, A+around], k); k += 6;
  } });
  geo.setIndex(new T.BufferAttribute(index, 1));
  const material = new T.ShaderMaterial({
    uniforms: { ...shared(), dyeOf: { value: tone(dye) }, otherOf: { value: tone(other) }, deepOf: { value: tone(deep) }, ground: { value: ground } },
    vertexShader: `${HEAD}
    uniform float ground; attribute vec4 where,life; attribute vec3 c1,c2,c3,d0,d1,d2,d3;
    varying vec3 N,Q; varying float s,tint,high,turn;
    vec3 on(vec3 p0,vec3 p1,vec3 p2,vec3 p3,float t){ float u=1.-t; return p0*u*u*u+p1*3.*u*u*t+p2*3.*u*t*t+p3*t*t*t; }
    vec3 middle(float t,float go){
      vec3 p=mix(on(position,c1,c2,c3,t),on(d0,d1,d2,d3,t),go);
      // Over the ground on its way, never through it.
      p.y+=sin(go*3.1416)*2.2*(1.+sin(life.z*3.));
      float w=life.x*(.35+.65*sin(3.1416*min(1.,t*1.15+.05)))*(1.+1.4*h+1.2*sin(go*3.1416));
      float run=time*life.y*(1.+2.5*h+1.6*sin(go*3.1416)),at=t*7.4-run+life.z;
      p+=w*vec3(sin(at),.75*sin(at*.83+1.7+life.z),cos(at*.91+.6));
      return p;
    }
    void main(){
      float t=where.x,go=smoothstep(life.w,min(1.,life.w+.45),dead);
      vec3 p=middle(t,go),T=normalize(middle(min(1.,t+.03),go)-middle(max(0.,t-.03),go)+1e-5);
      vec3 U=normalize(cross(T,abs(T.y)<.92?vec3(0.,1.,0.):vec3(1.,0.,0.))),V=cross(T,U);
      vec3 out_=cos(where.y)*U+sin(where.y)*V;
      float ends=pow(clamp(1.-pow(abs(t*2.-1.),7.),0.,1.),.5)*mix(1.,.72,smoothstep(.35,1.,t));
      float squeeze=1.+.13*sin(t*9.-time*life.y*1.3+life.z);
      float rings=1.+.05*sin(t*92.);
      p+=out_*where.z*ends*squeeze*rings;
      p.y=max(p.y,ground+where.z*.2);
      N=normalMatrix*normalize(out_+T*(t>.94?(t-.94)*14.:t<.06?-(.06-t)*14.:0.));
      Q=vec3(t*where.z*26.,where.y*where.z,life.z*31.); s=t; tint=where.w; high=p.y-ground; turn=where.y;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
    fragmentShader: `${HEAD}
    uniform vec3 dyeOf,otherOf,deepOf; varying vec3 N,Q; varying float s,tint,high,turn;
    ${LIGHT}
    void main(){
      float ring=smoothstep(-.75,.35,sin(s*92.)),band=smoothstep(.24,.28,s)*(1.-smoothstep(.36,.4,s));
      vec3 dye=mix(dyeOf,otherOf,tint);
      dye=mix(dye,dye*1.25+.06,band);
      // The dark thread of its gut shows through.
      dye*=1.-.3*smoothstep(.4,1.,cos(turn-1.2));
      gl_FragColor=vec4(lightOf(dye*(.86+.16*ring),deepOf,1.,.62+.38*ring,N,Q,high),1.);
    }`,
  });
  const m = new T.Mesh(geo, material);
  m.frustumCulled = false;
  return m;
}

/** Tells every skin of a figure the moment. */
export function tell(root: T.Object3D, m: Moment): void {
  root.traverse((o) => {
    if (!(o instanceof T.Mesh) || !(o.material instanceof T.ShaderMaterial)) return;
    const u = o.material.uniforms;
    if (!u['dead']) return;
    u['time']!.value = m.time; u['a']!.value = m.attack; u['h']!.value = m.hit; u['dead']!.value = m.dying;
  });
}

export const skinned = (parent: T.Object3D, geo: T.BufferGeometry, material: T.Material, x = 0, y = 0, z = 0): T.Mesh => {
  const m = new T.Mesh(geo, material);
  m.position.set(x, y, z); m.frustumCulled = false; parent.add(m);
  return m;
};

/** Points a limb built from the origin up along +y, `long` units, from one place to another. */
const UP = new T.Vector3(0, 1, 0), way = new T.Vector3();
export function reach(limb: T.Object3D, from: Pt, to: Pt, long: number, stretch = true): void {
  limb.position.set(...from);
  way.set(to[0]-from[0], to[1]-from[1], to[2]-from[2]);
  const l = way.length() || 1e-6;
  if (stretch) limb.scale.y = l/long;
  limb.quaternion.setFromUnitVectors(UP, way.divideScalar(l));
}
