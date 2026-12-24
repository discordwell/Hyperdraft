import * as T from 'three';
import { soot } from './materials.ts';
import { painted } from './painted.ts';

/**
 * A figure made of paintings of one man, all of one size and on one ground. Every painting is a sheet laid over his
 * joints and goes where they go, so each can lean, breathe and reach a little out of the way it was painted; halfway from
 * one to the next, both stand as one man and the one is laid over the other. The stage's lens never goes round a figure
 * (the shell's scene.tsx), so what is seen is the painting. All places are in the paintings' own pixels, down from the top left corner.
 */
export type At = readonly [across: number, down: number];
export type Joints<J extends string> = Readonly<Record<J, At>>;
/** A part of him between two joints, `thick` to each side. `over`: how far over the others it lies, as an arm does over his body. `arm`: which of his arms it is of, `apart` where the rest of him has no part in it. */
export type Limb<J extends string> = { readonly name: string; readonly from: J; readonly to: J; readonly thick: number; readonly over?: number; readonly arm?: 0 | 1; readonly apart?: true };
/** What hangs off him in one painting only, and the limb it goes with. */
export type Loose = { readonly from: At; readonly to: At; readonly thick: number; readonly on: string };
/** A place he has been hit: where, and how far it goes. */
export type Mark = readonly [across: number, down: number, wide: number];
export type Painting<J extends string> = {
  readonly url: string; readonly joints: Joints<J>; readonly loose?: readonly Loose[];
  /** Where a blow of hers has told on him, the first of them first. */
  readonly marks: readonly Mark[];
  /** What of him was painted bleeding, which it is not before he is hurt. */
  readonly bleeds?: Mark;
  /** Round each of his two arms, where it is painted over the rest of him: it is cut out, and moves over him. */
  readonly arms?: readonly [readonly At[], readonly At[]];
  /** Another painting of him, that shows what those arms were painted over; it stands in their shade. `near`: how much nearer to the middle of each limb it is taken from, so that no edge of him shows; an edge there is, is left off. */
  readonly behind?: Painting<J> & { readonly near?: number };
};
/** `sole`: where the ground is, `middle`: what of him is over his place. */
export type Frame = { readonly wide: number; readonly high: number; readonly sole: number; readonly middle: number };

/** How wide a square of a sheet is. */
const CELL = 20;
/** How far beside a limb there may still be paint, in its thickness. */
const PAINT = 1.62;
const MARKS = 6;
/** How wide the lit edge of him is painted. */
const EDGE = 14;
/** How much of an upper arm stays with the rest of him where the arm is cut out. */
const KEEPS = .4;
/** How much of the way one painting may be behind the next and still be seen whole, and where it is gone. */
const WHOLE = .96, GONE = .7;

function from(p: At, a: At, b: At): number {
  const [x, y] = [b[0]-a[0], b[1]-a[1]], t = Math.min(1, Math.max(0, ((p[0]-a[0])*x+(p[1]-a[1])*y)/(x*x+y*y || 1)));
  return Math.hypot(p[0]-a[0]-x*t, p[1]-a[1]-y*t);
}

/** Puts a part of him where its two joints are. */
function put(part: T.Object3D, a: At, z: At, f: Frame): void {
  part.position.set(a[0]-f.middle, f.sole-a[1], 0);
  part.quaternion.setFromAxisAngle(AXIS, Math.atan2(a[1]-z[1], z[0]-a[0]));
  part.scale.set(Math.max(1, Math.hypot(z[0]-a[0], z[1]-a[1]))/100, 1, 1);
}
const AXIS = new T.Vector3(0, 0, 1);
/** What takes a place on each limb of a painting to its place on the limb. */
const bound = <J extends string>(p: Painting<J>, limbs: readonly Limb<J>[], f: Frame): T.Matrix4[] => limbs.map((l) => {
  const b = new T.Object3D(); put(b, p.joints[l.from], p.joints[l.to], f); b.updateMatrix(); return b.matrix.clone().invert();
});

/** Where a painting's arms are, a quarter of its size. */
const LESS = 4, nobody = (): T.DataTexture => { const t = new T.DataTexture(new Uint8Array(2), 1, 1, T.RGFormat); t.needsUpdate = true; return t; };
function armsOf<J extends string>(p: Painting<J>, f: Frame): T.DataTexture {
  if (p.arms === undefined) return nobody();
  const [w, h] = [f.wide/LESS, f.high/LESS], on = new Uint8Array(w*h*2);
  for (const [n, round] of p.arms.entries()) for (let j = 0; j<h; j++) {
    // Up from the bottom, as a picture lies on the graphics card.
    const y = f.high-(j+.5)*LESS, crosses = round.flatMap((a, i) => { const b = round[(i+1)%round.length]!; return (a[1] > y) === (b[1] > y) ? [] : [a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1])]; }).sort((a, b) => a-b);
    for (let k = 0; k+1 < crosses.length; k += 2) for (let i = Math.max(0, Math.round(crosses[k]!/LESS)); i < Math.min(w, Math.round(crosses[k+1]!/LESS)); i++) on[(j*w+i)*2+n] = 255;
  }
  const t = new T.DataTexture(on, w, h, T.RGFormat);
  t.minFilter = t.magFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true;
  return t;
}

/** A sheet of one painting: squares wherever there is paint, each corner bound to those of the limbs `has` that it is nearest to. */
function sheetOf<J extends string>(p: Painting<J>, limbs: readonly Limb<J>[], f: Frame, layer: number): T.BufferGeometry {
  const cut = p.arms !== undefined, has = (l: Limb<J>): boolean => !cut || (layer === 0 ? !l.apart : l.arm === layer-1);
  // Of an arm that is cut out the rest of him keeps the shoulder.
  const ends = (l: Limb<J>): At => { const [a, b] = [p.joints[l.from], p.joints[l.to]]; return cut && layer === 0 && l.arm !== undefined ? [a[0]+(b[0]-a[0])*KEEPS, a[1]+(b[1]-a[1])*KEEPS] : b; };
  const parts = [...limbs.map((l, i) => ({ i, a: p.joints[l.from], b: ends(l), thick: l.thick, over: l.over ?? 1 })),
    ...(p.loose ?? []).map((l) => ({ i: limbs.findIndex((x) => x.name === l.on), a: l.from, b: l.to, thick: l.thick, over: 1 }))].filter((x) => has(limbs[x.i]!));
  const mine = bound(p, limbs, f), near = p.behind?.near ?? 1, theirs = p.behind === undefined ? null : bound(p.behind, limbs, f).map((m) => m.invert().scale(new T.Vector3(1, near, 1))), spot = new T.Vector3(), sum = new T.Vector3();
  const behind: number[] = [], place: number[] = [], uv: number[] = [], bones: number[] = [], weighs: number[] = [], faces: number[] = [], known = new Map<string, number>();
  const corner = (i: number, j: number): number => {
    const key = `${i} ${j}`, was = known.get(key);
    if (was !== undefined) return was;
    const at: At = [i*CELL, f.sole-j*CELL], by = new Map<number, number>();
    for (const l of parts) by.set(l.i, Math.max(by.get(l.i) ?? 0, 1/(.02+(from(at, l.a, l.b)/(l.thick*l.over))**2)**4));
    const four = [...by].sort((a, b) => b[1]-a[1]).slice(0, 4), all = four.reduce((n, [, w]) => n+w, 0);
    for (let k = 0; k<4; k++) { bones.push(four[k]?.[0] ?? 0); weighs.push((four[k]?.[1] ?? 0)/all); }
    place.push(at[0]-f.middle, j*CELL, 0); uv.push(at[0]/f.wide, 1-at[1]/f.high);
    // The same place of him in the painting behind.
    sum.set(0, 0, 0);
    const rest = [...by].filter(([k]) => limbs[k]!.arm === undefined), whole = rest.reduce((n, [, w]) => n+w, 0);
    if (theirs) for (const [k, w] of rest) sum.addScaledVector(spot.set(at[0]-f.middle, j*CELL, 0).applyMatrix4(mine[k]!).applyMatrix4(theirs[k]!), w/whole);
    behind.push((sum.x+f.middle)/f.wide, 1-(f.sole-sum.y)/f.high);
    known.set(key, known.size);
    return known.size-1;
  };
  for (let j = 0; j*CELL < f.sole; j++) for (let i = 0; i < f.wide/CELL; i++) {
    const mid: At = [(i+.5)*CELL, f.sole-(j+.5)*CELL];
    if (!parts.some((l) => from(mid, l.a, l.b) < l.thick*PAINT)) continue;
    const [a, b, c, d] = [corner(i, j), corner(i+1, j), corner(i+1, j+1), corner(i, j+1)];
    faces.push(a, b, c, a, c, d);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(place, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('uv1', new T.Float32BufferAttribute(behind, 2));
  g.setAttribute('skinIndex', new T.Uint16BufferAttribute(bones, 4)); g.setAttribute('skinWeight', new T.Float32BufferAttribute(weighs, 4));
  g.setIndex(faces);
  return g;
}

const VERTEX = `
  #include <common>
  #include <skinning_pars_vertex>
  varying vec2 st, by; varying float high;
  #ifndef USE_UV1
  attribute vec2 uv1;
  #endif
  void main(){
    st=uv; by=uv1;
    #include <begin_vertex>
    #include <skinbase_vertex>
    #include <skinning_vertex>
    high=transformed.y;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.);
  }`;
/** `arm`: 1 and 2 for what is in that arm of his, 0 for the rest of him, with what is behind them where they were. `lamp`: how much of the lamp over him is on him, from 0 to 1; `hurt`: how much of his health is gone. */
const FRAGMENT = `
  uniform sampler2D picture, arms, back, backArms, smog; uniform float arm, shy, light, shown, lamp, hurt; uniform vec2 frame; uniform vec3 marks[${MARKS}], bleeds;
  varying vec2 st, by; varying float high;
  void main(){
    vec4 l=texture2D(picture,st); vec2 cut=texture2D(arms,st).rg; float over=max(cut.x,cut.y);
    if(arm>.5) l.a*=smoothstep(0.,.5,arm>1.5?cut.y:cut.x);
    else if(over>0.){
      vec4 b=texture2D(back,by); cut=texture2D(backArms,by).rg; b.a*=1.-smoothstep(0.,.5,max(cut.x,cut.y)); b.rgb*=.66;
      if(shy>0.) b.a*=texture2D(back,by-vec2(shy,0.)).a*texture2D(back,by+vec2(shy,0.)).a;
      l=over>.5?b:mix(l,b,smoothstep(0.,.5,over)*b.a);
    }
    vec3 c=l.rgb; vec2 p=vec2(st.x,1.-st.y)*frame;
    if(bleeds.z>0.){
      float red=smoothstep(.02,.1,c.r-1.32*max(c.g,c.b))*(1.-smoothstep(bleeds.z*.85,bleeds.z,distance(p,bleeds.xy)));
      c=mix(c,dot(c,vec3(.3,.59,.11))*vec3(1.42,1.06,.88),red*(1.-smoothstep(.1,.4,hurt)));
    }
    float rough=texture2D(smog,st*3.1).g-.5;
    for(int i=0;i<${MARKS};i++){
      vec3 m=marks[i]; float on=clamp(hurt*7.4-float(i)-.5,0.,1.); if(on<=0.||m.z<=0.) continue;
      // A cut nearly across, sore all round it, and what runs down from it.
      vec2 q=(p-m.xy)/m.z; float lean=mod(float(i),2.)*.8-.35, off=q.y-lean*q.x+.2*q.x*q.x+rough*.12, drop=q.x-.2*lean+rough*.07;
      float sore=on*(1.-smoothstep(.1,1.2,length(q*vec2(.8,1.))+rough*1.2)), split=on*(1.-smoothstep(.02,.085,abs(off)))*(1.-smoothstep(.3,.62,abs(q.x)));
      float runs=on*step(0.,off)*max((1.-smoothstep(.015,.05,abs(drop)))*(1.-smoothstep(.5,1.1,q.y)),(1.-smoothstep(.01,.035,abs(drop-.21)))*(1.-smoothstep(.2,.6,q.y)));
      c=mix(c,c*vec3(.74,.46,.5),sore*.8); c=mix(c,vec3(.27,.04,.035),max(split,runs*.7)*.85);
    }
    // The light comes down on him: his head, his shoulders and his fists have the most of it.
    float falls=smoothstep(60.,760.,high);
    c*=mix(.86,1.05,lamp)+lamp*vec3(.4,.31,.17)*falls;
    gl_FragColor=vec4(c*light,l.a*shown);
  }`;

export function puppet<J extends string>(limbs: readonly Limb<J>[], paintings: readonly Painting<J>[], f: Frame) {
  const root = new T.Group(), all = { lamp: { value: 0 }, hurt: { value: 0 }, smog: { value: soot() }, frame: { value: new T.Vector2(f.wide, f.high) } };
  const sheets = paintings.map((p, n) => {
    const own = {
      shown: { value: 1 }, light: { value: 1 }, picture: painted(p.url), arms: { value: armsOf(p, f) },
      back: p.behind ? painted(p.behind.url) : { value: null }, backArms: { value: p.behind ? armsOf(p.behind, f) : null }, shy: { value: p.behind?.near === undefined ? 0 : EDGE/f.wide },
      marks: { value: Array.from({ length: MARKS }, (_, i) => new T.Vector3(...(p.marks[i] ?? [0, 0, 0]))) }, bleeds: { value: new T.Vector3(...(p.bleeds ?? [0, 0, 0])) },
    };
    const bones = limbs.map((l) => { const b = new T.Bone(); b.name = l.name; root.add(b); return b; }), skeleton = new T.Skeleton(bones, bound(p, limbs, f));
    // One that is on its way out of the fight is drawn part way to nothing (the shell's faint.ts).
    let there = 1;
    const layers = (p.arms ? [0, 1, 2] : [0]).map((arm) => {
      const m = new T.SkinnedMesh(sheetOf(p, limbs, f, arm), new T.ShaderMaterial({
        transparent: true, depthWrite: false, vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms: { ...all, ...own, arm: { value: arm } },
      }));
      m.bind(skeleton, new T.Matrix4()); m.frustumCulled = false; m.renderOrder = (n+arm*.3)*.001; m.name = p.url;
      m.onBeforeRender = () => { own.shown.value = there*m.material.opacity; m.material.uniformsNeedUpdate = true; };
      root.add(m);
      return m;
    });
    // Its place says how much of him is this painting, so that whatever moves his limbs from one pose to another goes over from painting to painting with them.
    const share = new T.Group(); root.add(share);
    return { share, lay: (at: Joints<J>): void => limbs.forEach((l, i) => put(bones[i]!, at[l.from], at[l.to], f)), show(of: number) { there = T.MathUtils.smoothstep(of, GONE, WHOLE); for (const m of layers) m.visible = there > 0; } };
  });
  root.updateMatrixWorld = function (force?: boolean) {
    const most = Math.max(...sheets.map((s) => s.share.position.x), 1e-6);
    for (const s of sheets) s.show(s.share.position.x/most);
    T.Group.prototype.updateMatrixWorld.call(this, force);
  };
  return { root, /** Lays a painting over those joints, as much of him as `share` of it. */ lay(painting: number, share: number, at: Joints<J>): void { const s = sheets[painting]!; s.share.position.setX(share); s.lay(at); }, lamp: all.lamp, hurt: all.hurt };
}
