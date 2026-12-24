import * as T from 'three';
import { fineCloth, rgb, type XY } from './materials.ts';
import { P, random } from './palette.ts';

// The gods' cracks in her: the net the god of spins spreads over one arm of hers, and the same one in the stone of the god
// of grinds, so that whoever holds both is one thing that spreads over her.
//
// The owner's side, 24 December 2026 (ADDENDUM-424), for the story, the cards and the fight alike: "A cut lengthwise on an
// arm reads as somebody who has hurt herself. Instead fine cracks, as in stone or old glaze, spread over hand, arm, shoulder
// and knee alike, branching, with the violet light in them, and never one line along the arm." It holds through later changes.

/** The net is drawn once, for a limb laid open: so far round and so far along, in the units she is drawn in (she is 94 of them high). Round it, it joins itself. */
export const LAID = { round: 25, along: 56 } as const;
/** How far apart the middles of two islands lie; how many of the ways between them are not cracked through, and how many have a fork that ends in an island; how wide the thinnest crack and the widest are, as shares of `WIDE`. */
const NET = { apart: 2.6, open: .08, forks: .14, thin: .38, most: 1 } as const;
/** The widest crack, from its middle to its edge, in units; and as wide as one may come out, broken as it is. */
const WIDE = .2, WIDEST = WIDE*1.2;
/** In stone the islands are larger: so much of the net lies on as much of it as all of it on a limb. */
export const STONE = .8;
/** Points of the drawn net to a unit, and the farthest from a crack that is still told, in units. */
export const FINE = 10;
const FAR = 1.1;
/** What the drawn net says less than this of is in a crack. */
export const OPEN = WIDEST/FAR*255;
/**
 * The two pieces of the net that are stone on her (crust.ts), over her elbow and on her knee: where the middle of each lies
 * and how far it goes, round the limb and along it. An island whose middle lies in one is stone and the next is cloth, so
 * the stone ends where chips have broken off it along its cracks; `RAGGED`: how much sooner or later than the others some do.
 */
export const PIECES = { elbow: { at: [9.6, 39.4], far: [6.4, 6.6] }, knee: { at: [2.4, 19.7], far: [8, 6.8] } } as const satisfies Record<string, { readonly at: XY; readonly far: XY }>;
const RAGGED = .3;
/** How far out from the middle of a piece a place on the net is, 1 at its end. */
export const outOf = ({ at, far }: { readonly at: XY; readonly far: XY }, p: XY): number => Math.hypot(across(at, p)/far[0], (p[1]-at[1])/far[1]);

/** How far a line of cracks that goes the way the limb goes may go on, in units; how much it turns from that way at the most, across for one along; and how near one begins to where another ends that is seen as going on in it. */
const LINE = 4.6, TURNS = .7, NEAR = .8;

/** A crack from one place to another, as wide as `wide` says of the widest. */
type Crack = { readonly a: XY; readonly b: XY; readonly wide: number };
/** A corner of an island, and whose island lies beyond its edge from there on. */
type Corner = { readonly at: XY; readonly by: number };
/** The edge between two islands, from its end nearer to the knuckles on, their middles, and whether one of them is stone and one cloth. */
type Edge = { readonly a: XY; readonly b: XY; readonly of: readonly [XY, XY]; readonly rim: boolean };
/** The islands' edges, and those islands that are stone, each by its corners. */
type Net = { readonly edges: readonly Edge[]; readonly stone: readonly (readonly XY[])[] };

const mix = (a: XY, b: XY, k: number): XY => [a[0]+(b[0]-a[0])*k, a[1]+(b[1]-a[1])*k];
/** How far across from one to the other, the short way round the limb. */
const across = (a: XY, b: XY) => { const x = Math.abs(b[0]-a[0])%LAID.round; return Math.min(x, LAID.round-x); };
const apart = (a: XY, b: XY) => Math.hypot(b[0]-a[0], b[1]-a[1]);

/** Islands that lie round points thrown at random, no two too near: the edges are where two of the points are equally far. */
function islands(r: () => number): Net {
  const middles: XY[] = [], all: Edge[] = [], stone: XY[][] = [], { round, along } = LAID;
  for (let i = 0; i < 5000; i++) {
    const p: XY = [r()*round, r()*along];
    if (middles.every(q => Math.hypot(across(p, q), p[1]-q[1]) > NET.apart*(.62+.5*((q[0]*7.3+q[1]*3.1)%1)))) middles.push(p);
  }
  const isStone = middles.map((p, i) => Object.values(PIECES).some(piece => outOf(piece, p) < 1+RAGGED*((i*.618)%1-.5)));
  // Each one three times over, since the net joins itself round the limb.
  const every = middles.flatMap((p, i) => [-round, 0, round].map(by => ({ i, at: [p[0]+by, p[1]] as XY })));
  middles.forEach((p, i) => {
    let island: Corner[] = ([[-9, -9], [9, -9], [9, 9], [-9, 9]] as const).map(([x, y]) => ({ at: [p[0]+x, p[1]+y], by: -1 }));
    every.forEach((q, j) => {
      if (apart(p, q.at) === 0 || apart(p, q.at) > 18) return;
      const half = mix(p, q.at, .5), beyond = (c: XY) => (c[0]-half[0])*(q.at[0]-p[0])+(c[1]-half[1])*(q.at[1]-p[1]);
      island = island.flatMap((c, k) => {
        const next = island[(k+1)%island.length]!.at, s = beyond(c.at), t = beyond(next), meets = mix(c.at, next, s/(s-t));
        if (s <= 0) return t > 0 ? [c, { at: meets, by: j }] : [c];
        return t <= 0 ? [{ at: meets, by: c.by }] : [];
      });
    });
    if (isStone[i]) stone.push(island.map(c => c.at));
    island.forEach((c, k) => {
      const q = every[c.by], a = c.at, b = island[(k+1)%island.length]!.at;
      if (q && (q.i > i || (q.i === i && q.at[0] > p[0]))) all.push({ ...(a[1] < b[1] ? { a, b } : { a: b, b: a }), of: [p, q.at], rim: isStone[i] !== isStone[q.i] });
    });
  });
  return { edges: all, stone };
}

/** Those of them that make no line along the limb: one that would go on in such a line for too long is left out. */
function unlined(all: readonly Edge[]): readonly Edge[] {
  const lines: { readonly from: number; readonly to: XY }[] = [];
  return [...all].sort((p, q) => p.a[1]-q.a[1]).filter(({ a, b }) => {
    if (across(a, b) > TURNS*(b[1]-a[1])) return true;
    const from = Math.min(a[1], ...lines.filter(({ to }) => Math.hypot(across(to, a), to[1]-a[1]) < NEAR).map(line => line.from));
    if (b[1]-from > LINE) return false;
    lines.push({ from, to: b });
    return true;
  });
}

/** All the cracks, each of a few short broken steps, and here and there a fork that ends in an island. */
function cracks(edges: readonly Edge[], r: () => number): Crack[] {
  const all: Crack[] = [];
  function crack(a: XY, b: XY, wide: number): readonly XY[] {
    const long = apart(a, b), n = Math.max(2, Math.round(long/.9)), steps: XY[] = [a];
    for (let i = 1; i < n; i++) {
      const [x, y] = mix(a, b, (i+.5*(r()-.5))/n), off = (r()-.5)*.13*Math.min(3, long)/long;
      steps.push([x-(b[1]-a[1])*off, y+(b[0]-a[0])*off]);
    }
    steps.push(b);
    steps.slice(1).forEach((to, i) => all.push({ a: steps[i]!, b: to, wide: wide*(.8+.4*r()) }));
    return steps;
  }
  for (const { a, b, of } of unlined(edges.filter(() => r() >= NET.open))) {
    const steps = crack(a, b, NET.thin+(NET.most-NET.thin)*r()**1.6);
    if (r() < NET.forks) {
      const root = steps[1+Math.floor(r()*(steps.length-2))]!;
      crack(root, mix(root, of[r() < .5 ? 0 : 1], .3+.35*r()), NET.thin);
    }
  }
  return all;
}

let drawn: T.DataTexture | undefined;
/**
 * The net, drawn, two numbers a point: how far it is from the nearest crack, 255 for `FAR`, and from one that is thinner than
 * the widest so much farther; and how far from where the stone ends, more than the middle of 255 on the stone and less off it.
 */
export function crackNet(): T.DataTexture {
  if (drawn) return drawn;
  const w = LAID.round*FINE, h = LAID.along*FINE, r = random(86), { edges, stone } = islands(r);
  const near = (all: readonly Crack[]): Float32Array => {
    const far = new Float32Array(w*h).fill(FAR);
    for (const { a, b, wide } of all) {
      const dx = b[0]-a[0], dy = b[1]-a[1], long = dx*dx+dy*dy;
      const low = (k: 0 | 1) => Math.floor((Math.min(a[k], b[k])-FAR)*FINE), high = (k: 0 | 1) => (Math.max(a[k], b[k])+FAR)*FINE;
      for (let y = Math.max(0, low(1)); y < Math.min(h, high(1)); y++) for (let x = low(0); x < high(0); x++) {
        const px = (x+.5)/FINE-a[0], py = (y+.5)/FINE-a[1], k = T.MathUtils.clamp((px*dx+py*dy)/long, 0, 1), i = y*w+(x%w+w)%w;
        far[i] = Math.min(far[i]!, Math.hypot(px-k*dx, py-k*dy)+WIDEST-WIDE*wide);
      }
    }
    return far;
  };
  const far = near(cracks(edges, r)), end = near(edges.filter(edge => edge.rim).map(({ a, b }) => ({ a, b, wide: WIDEST/WIDE }))), on = new Uint8Array(w*h);
  for (const corners of stone) {
    const low = (k: 0 | 1) => Math.floor(Math.min(...corners.map(c => c[k]))*FINE), high = (k: 0 | 1) => Math.max(...corners.map(c => c[k]))*FINE;
    for (let y = Math.max(0, low(1)); y < Math.min(h, high(1)); y++) for (let x = low(0); x < high(0); x++) {
      const p: XY = [(x+.5)/FINE, (y+.5)/FINE];
      if (corners.every((a, i) => { const b = corners[(i+1)%corners.length]!; return (b[0]-a[0])*(p[1]-a[1]) >= (b[1]-a[1])*(p[0]-a[0]); })) on[y*w+(x%w+w)%w] = 1;
    }
  }
  const net = new Uint8Array(2*w*h);
  for (let i = 0; i < w*h; i++) {
    net[2*i] = Math.round(far[i]!/FAR*255);
    net[2*i+1] = Math.round((1+(on[i] ? 1 : -1)*Math.min(1, end[i]!/FAR))*127.5);
  }
  drawn = new T.DataTexture(net, w, h, T.RGFormat);
  drawn.wrapS = T.RepeatWrapping;
  drawn.wrapT = T.MirroredRepeatWrapping;
  drawn.minFilter = drawn.magFilter = T.LinearFilter;
  drawn.unpackAlignment = 1;
  drawn.needsUpdate = true;
  return drawn;
}

/** What a material of one's own that has the cracks in it is told. In stone their light falls on less of it and they are finer in a fight, so that it stays grey there and nobody takes it for the net of the god of spins. */
export const crackUniforms = (stone: boolean) => ({
  net: { value: crackNet() }, violet: { value: rgb(P.violet) }, arc: { value: rgb(P.arc) }, ink: { value: rgb(P.fissure) },
  bold: { value: fineCloth() ? 0 : stone ? -.08 : .07 }, shine: { value: stone ? .05 : fineCloth() ? .36 : .24 }, glaze: { value: stone ? 0 : .1 }
});
/** And what it calls. `cracked`: what is seen of the cracks, and how much of what is under them it hides; `where` on the net, and half a point of the page there (`point`), both in units; `much`: how far it is cracked there, 0 to 1. */
export const CRACKED = `
  uniform sampler2D net;
  uniform vec3 violet, arc, ink;
  uniform float bold, shine, glaze;
  // How far from the nearest crack, in units.
  float inCrack(vec2 where){ return texture2D(net,where/vec2(${LAID.round}.,${LAID.along}.)).r*${FAR}; }
  // How far in from where the stone ends, in units; less than nothing off it.
  float onStone(vec2 where){ return (texture2D(net,where/vec2(${LAID.round}.,${LAID.along}.)).g-.5)*${(2*FAR).toFixed(1)}; }
  // How much of a point of the page a line covers, so far off and so wide: its light and its dark edges may all lie in one.
  float covers(float d,float wide,float point){
    return max(0.,min(wide,d+point)-max(-wide,d-point))/(2.*point);
  }
  vec4 cracked(vec2 where,float point,float much){
    float d=inCrack(where);
    point=clamp(point,.012,.6);
    float wide=${WIDEST}*much+bold*smoothstep(.1,.5,much);
    // The glaze between them is paler than the cloth.
    float glow=shine*much*exp(-3.*d*d), pale=glaze*much;
    vec4 c=vec4(mix(violet*vec3(.80,.62,1.),vec3(.62,.62,.76),pale/(pale+glow+.001)),1.-(1.-glow)*(1.-pale));
    // A gap, dark at its broken edges, with the light deep in it.
    c=mix(c,vec4(ink,1.),.85*covers(d,wide*1.25+.03*much,point));
    c=mix(c,vec4(violet,1.),covers(d,wide*.8,point));
    return mix(c,vec4(arc,1.),.7*covers(d,wide*.3,point));
  }`;

/** Cracks over a limb: `limb` says of each corner how far along it lies from the knuckles, and how far across and out from its middle, in units. They run out before `ends`, some sooner than others. */
export function limbCracks(ends: number): T.ShaderMaterial {
  return new T.ShaderMaterial({
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    uniforms: { ...crackUniforms(false), ends: { value: ends } },
    vertexShader: `
      attribute vec3 limb;
      varying vec3 on;
      varying float seen;
      #include <skinning_pars_vertex>
      void main(){
        on=limb;
        vec3 transformed=position, objectNormal=normal;
        #include <skinbase_vertex>
        #include <skinnormal_vertex>
        #include <skinning_vertex>
        seen=normalize(normalMatrix*objectNormal).z;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.);
      }`,
    fragmentShader: `
      varying vec3 on;
      varying float seen;
      uniform float ends;
      ${CRACKED}
      void main(){
        vec2 where=vec2(atan(on.z,on.y)*${LAID.round/2/Math.PI},on.x);
        float ragged=3.*sin(where.x*.75+1.)+2.*sin(where.x*1.76+where.y*.4);
        float much=1.-smoothstep(ends-11.,ends,on.x+ragged);
        much*=.78+.22*sin(where.x*.5+where.y*.21+.6);
        // Where the arm turns away its cracks would run into one bright edge.
        much*=smoothstep(.05,.5,seen);
        gl_FragColor=cracked(where,.5*max(length(dFdx(on)),length(dFdy(on))),much);
        if(gl_FragColor.a<.01) discard;
      }`
  });
}
