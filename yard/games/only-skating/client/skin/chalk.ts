// The mark on the thing the spot's trick is done to: a ring somebody who skates here has chalked on it (or painted, where
// the thing is as white as chalk), laid on whatever surface stands there, in its own perspective and its own light. The
// page says how it stands (spot-play.ts `chalk`): as it was left; awake, gone over again in the game's own bright colour,
// while the line would do the trick; struck through as it is done, and then wiped off whole, with what fell and what did
// not; wiped across with a sleeve once it can't be, so that nobody takes it for one that waits. A place with nothing to be done to it has none.

import * as T from 'three';
import { chalked } from '../spot-play.ts';
import { PHONE_WIDE, type Sign } from '../spots.ts';
import { writing } from './lettering.ts';
import { soot } from './materials.ts';

/** How big the ring is, from its middle, in thousandths of the stage's height: on a phone the stage is a third as high. */
const RADIUS = { desk: 60, phone: 84 } as const;
/** How far past the ring the patch it is drawn on goes: its glow, and the ends of the stroke that strikes it. */
const PATCH = 1.6;
/** How far before or behind the thing it is on it still runs on over what is there, of its radius. */
const DEEP = .8;
/** The colour it wakes in: the page's own `--hot`, in the stage's light. */
const HOT = [1, .82, .2], WHITE = [.94, .92, .84], INK = [.1, .11, .15];
/** The light that falls on everything of the set (materials.ts), from the upper left. */
const KEY = new T.Vector3(-.74, 1, .36).normalize();
/** Seconds: to wake or go back to sleep; to be struck; how long it stays struck where the trick can be done again. */
const TIME = { wake: .22, strike: .16, struck: 1.2, rub: .4 } as const;

const vertexShader = `
  attribute vec3 on; attribute float lamp; varying vec3 st; varying float light;
  void main(){ st=on; light=lamp; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const fragmentShader = `
  uniform sampler2D smog; uniform vec3 dye, hot, dirt; uniform float wake, strike, rub, time;
  varying vec3 st; varying float light;
  // One stroke from a to b, as wide as a stick of chalk held flat.
  float line(vec2 q, vec2 a, vec2 b, float far, float wide){ vec2 d=b-a; float t=dot(q-a,d)/dot(d,d); return step(0.,t)*step(t,far)*(1.-smoothstep(wide*.72,wide,abs(dot(q-a,normalize(vec2(-d.y,d.x)))+.035*sin(t*5.)))); }
  void main(){
    if(abs(st.z)>${DEEP.toFixed(1)}) discard;
    vec2 q=st.xy; float d=length(q);
    vec3 g=texture2D(smog,q*.31+.17).rgb-.5, f=texture2D(smog,q*1.3+.4).rgb-.5;
    // Round once and a little past where it began, the way a hand does it.
    float turn=fract((2.05-atan(q.y,q.x))/6.28318), ring=0., over=0., wide=.092+.022*wake;
    for(int i=0;i<2;i++){
      float s=turn+float(i); if(s>1.17) continue;
      float r=.93+.045*sin(s*6.28318*2.+.6)+.02*sin(s*19.)+(s-.55)*.13, w=wide*(.8+.45*sin(3.1*s+.2)*sin(3.1*s+.2))*(1.-smoothstep(1.02,1.17,s)*.6);
      float on=1.-smoothstep(w*.66,w,abs(d-r));
      ring=max(ring,on); over=max(over,on*step(s,wake*1.17));
    }
    // It takes on what stands proud and misses the pits.
    float tooth=smoothstep(-.2,.02,f.g+.7*g.b+.06+.1*wake), dust=(1.-smoothstep(0.,.34,abs(d-.95)))*(.5+g.r+f.b);
    float strokes=max(line(q,vec2(-1.32,-1.02),vec2(1.36,1.06),strike*1.02,.125),line(q,vec2(-1.22,1.1),vec2(1.28,-1.16),(strike-.45)/.53,.11));
    vec3 c=mix(dye,hot,over)*light;
    // Too late: a sleeve has gone across it, and what is left is its two ends and the dust of the rest, drawn out.
    float along=dot(q,vec2(.876,.482)), across=dot(q,vec2(-.482,.876))+.05*sin(along*3.+.8), sleeve=1.-smoothstep(.46,.68,abs(across)+.16*g.r);
    float streak=smoothstep(-.12,.3,texture2D(smog,vec2(along*.16+.3,across*1.5)).g-.5+.1)*(1.-smoothstep(.95,1.5,abs(along-.18)));
    float late=min(rub,1.), a=max(ring*(.18+.82*tooth)*(1.-late*mix(.4,1.,sleeve)),.42*late*sleeve*streak);
    // Awake it gives light of its own, and a brighter place runs round it.
    float run=pow(max(0.,cos(3.14159*(turn-time*.55))),24.);
    c+=over*wake*hot*(.18+.34*run);
    float halo=wake*(1.-strike*.6)*exp(-9.*abs(d-.95))*.42;
    float s=strokes*(.3+.7*tooth);
    c=mix(c,mix(hot,vec3(1.),.35)*max(light,.95),s); a=max(a*(1.-.45*strike),s*mix(1.,.2,min(rub,1.)));
    // The thing wiped with a sleeve first, so that it takes.
    float wiped=.34*(1.-smoothstep(1.02,1.3,d+g.g*.3))*smoothstep(.5,.8,d+g.r*.2)*max(0.,1.-rub);
    vec3 under=mix(dirt,dye*light,clamp(dust*.35,0.,1.)); float b=max(wiped,.12*clamp(dust,0.,1.)*max(0.,1.-rub));
    float all=a+b*(1.-a), left=1.-clamp(rub-1.,0.,1.); all*=left; a*=left; b*=left; halo*=left;
    if(all+halo<.012) discard;
    gl_FragColor=vec4((c*a+under*b*(1.-a))+hot*halo,all);
  }`;

type Solid = T.Mesh<T.BufferGeometry, T.ShaderMaterial | T.MeshBasicMaterial>;
/** What of the set can be chalked on: whatever has a surface of its own. */
function solids(root: T.Object3D): Solid[] {
  const all: Solid[] = [];
  root.traverseVisible((o) => { if (o instanceof T.Mesh) { const m = o.material as T.Material; if (!m.transparent && m.depthWrite) all.push(o); } });
  return all;
}
const EYE = new T.Vector3(0, 0, 5), cast = new T.Raycaster();
const seen = (all: Solid[], way: T.Vector3): T.Intersection<Solid> | undefined => { cast.set(EYE, way); return cast.intersectObjects<Solid>(all, false)[0]; };
/** Which way a thing's face at a hit looks, towards us. */
const facing = (hit: T.Intersection<Solid>, way: T.Vector3): T.Vector3 => { const n = hit.face!.normal.clone().transformDirection(hit.object.matrixWorld); return n.dot(way) > 0 ? n.negate() : n; };

/**
 * The plane the ring is drawn in, where its line says: on the thing that is seen there, square on to how it stands on the
 * whole under the ring, so that a fold or a step of it does not tilt the ring; null in the open.
 */
function lay(all: Solid[], { x, y, size = 1 }: Sign, wide: number) {
  const way = new T.Vector3((x-.5)*wide, .5-y, -1).normalize(), hit = seen(all, way);
  if (hit === undefined || !hit.face) return null;
  const R = (5-hit.point.z)*.001*size*(wide > PHONE_WIDE ? RADIUS.phone : RADIUS.desk), n = new T.Vector3(), ray = new T.Vector3(), found = [hit.point];
  for (const r of [.4, .75, 1]) for (let i = 0; i < 8; i++) {
    const a = Math.PI*(i/4+r); ray.set(hit.point.x+r*R*Math.cos(a), hit.point.y+r*R*Math.sin(a), hit.point.z).sub(EYE).normalize();
    const h = seen(all, ray); if (h?.face && Math.abs(h.point.z-hit.point.z) < R) { n.add(facing(h, ray)); found.push(h.point); }
  }
  if (n.lengthSq() === 0) n.copy(facing(hit, way)); n.normalize();
  // Never so flat to the eye that nobody would see it.
  for (let i = 0; i < 6 && -n.dot(way) < .5; i++) n.addScaledVector(way, -.22).normalize();
  const at = hit.point.clone().addScaledVector(way, found.reduce((sum, p) => sum+ray.copy(p).sub(hit.point).dot(n), 0)/found.length/way.dot(n));
  const right = new T.Vector3(0, 1, 0).cross(n).normalize(), up = n.clone().cross(right);
  return { hit, at, n, right, up, R };
}

/** How far off its plane a thing may bend under the ring, of its radius, and how flat to it a face must be, to be the thing it is about; and how steeply that may go away from us as a whole. */
const SAME = .5, FLAT = .3, STEEP = 1.6;
/** How the ring would lie there: how much of it on the one thing it is about, of 1; behind any of `before` (whoever stands there); over words. */
export type Laid = { readonly on: number; readonly hid: number; readonly over: number };
export function laid(root: T.Object3D, at: Sign, wide: number, before: readonly T.Object3D[] = [], N = 24): Laid {
  const l = lay(solids(root), at, wide); if (l === null) return { on: 0, hid: 0, over: 0 };
  const near = new T.Sphere(l.at, l.R*1.4), ball = new T.Sphere();
  const reach = (all: Solid[]): Solid[] => all.filter((m) => { if (m.geometry.boundingSphere === null) m.geometry.computeBoundingSphere(); ball.copy(m.geometry.boundingSphere!).applyMatrix4(m.matrixWorld); return new T.Ray(EYE, near.center.clone().sub(EYE).normalize()).distanceToPoint(ball.center) < ball.radius+near.radius; });
  const things = reach(solids(root)), figures = before.flatMap((b) => solids(b)), flat = (p: T.Vector3): T.Vector2 => new T.Vector2((p.x-EYE.x)/(EYE.z-p.z), (p.y-EYE.y)/(EYE.z-p.z));
  const words = writing(root).map((w) => w.map(flat)).map((w) => [Math.min(...w.map((p) => p.x)), Math.max(...w.map((p) => p.x)), Math.min(...w.map((p) => p.y)), Math.max(...w.map((p) => p.y))] as const);
  const way = new T.Vector3(), point = new T.Vector3(), hits: { at: T.Vector3; square: boolean }[] = []; let hid = 0, over = 0, all = 0;
  // Its line's inner and outer edge.
  for (const r of [.82, 1.06]) for (let i = 0; i < N; i++, all++) {
    const a = 2*Math.PI*(i+.5*Number(r > 1))/N; way.copy(l.at).addScaledVector(l.right, r*l.R*Math.cos(a)).addScaledVector(l.up, r*l.R*Math.sin(a)).sub(EYE).normalize();
    const h = seen(things, way); if (h?.face) { point.copy(h.point).sub(l.at).divideScalar(l.R); hits.push({ at: new T.Vector3(point.dot(l.right), point.dot(l.up), point.dot(l.n)), square: facing(h, way).dot(l.n) > FLAT }); }
    if (figures.length > 0 && seen(figures, way) !== undefined) hid++;
    const x = -way.x/way.z, y = -way.y/way.z; if (words.some((w) => x > w[0] && x < w[1] && y > w[2] && y < w[3])) over++;
  }
  const [a, b, c] = slope(hits.map((h) => h.at)), on = (a: number, b: number, c: number): number => hits.filter(({ at, square }) => square && Math.abs(at.z-a*at.x-b*at.y-c) < SAME).length/all;
  return { on: Math.max(on(0, 0, 0), Math.hypot(a, b) < STEEP ? on(a, b, c) : 0), hid: hid/all, over: over/all };
}
/** The even slope through some points, as z = ax+by+c: a stair is one thing, whose steps go away from us under the ring. */
function slope(points: readonly T.Vector3[]): readonly [number, number, number] {
  const m = new T.Matrix3(), to = new T.Vector3(); let [xx, xy, yy, x, y, n] = [0, 0, 0, 0, 0, 0];
  for (const p of points) { xx += p.x*p.x; xy += p.x*p.y; yy += p.y*p.y; x += p.x; y += p.y; n++; to.add(new T.Vector3(p.x*p.z, p.y*p.z, p.z)); }
  m.set(xx, xy, x, xy, yy, y, x, y, n); if (Math.abs(m.determinant()) < 1e-6) return [0, 0, 0];
  to.applyMatrix3(m.invert()); return [to.x, to.y, to.z];
}

/** Lays the mark on a spot's set where its line says (`sign`), and keeps it as the page says it stands. */
export function chalkOn(root: T.Group, sign: (wide: number) => Sign | null) {
  const stands = { wake: { value: 0 }, strike: { value: 0 }, rub: { value: 0 }, time: { value: 0 } }, dye = { value: new T.Vector3(...WHITE) }, dirt = { value: new T.Vector3(...INK) };
  const paint = new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
    blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
    uniforms: { ...stands, smog: { value: soot() }, dye, dirt, hot: { value: new T.Vector3(...HOT) } }, vertexShader, fragmentShader,
  });
  // One piece on each thing it runs over, so that each takes its own with it when it moves.
  let marks: T.Mesh<T.BufferGeometry, T.ShaderMaterial>[] = [];
  let struck: object | null = chalked.struck, at = Number.NEGATIVE_INFINITY, before = 0;
  return {
    /** Finds the surface again: a stage of another shape has the thing elsewhere. */
    fit(wide: number): void {
      for (const m of marks) { m.removeFromParent(); m.geometry.dispose(); }
      marks = []; root.updateWorldMatrix(true, true);
      const on = sign(wide); if (on === null) return;
      const all = solids(root), l = lay(all, on, wide); if (l === null) return;
      const { hit, at: middle, n, right, up, R } = l;
      // Pale as chalk itself: whoever marked it had a pen.
      const tone = hit.object.geometry.getAttribute('pigment') as T.BufferAttribute | undefined, a = hit.face!.a;
      const pale = on.pen === true || tone !== undefined && .3*tone.getX(a)+.59*tone.getY(a)+.11*tone.getZ(a) > .55;
      dye.value.set(...(pale ? INK : WHITE) as [number, number, number]); dirt.value.set(...(pale ? WHITE : INK) as [number, number, number]);
      // Where the ring lies whole on one thing it goes with that alone: what is under a pot keeps none of it as the pot falls.
      const way = new T.Vector3(), whole = Array.from({ length: 24 }, (_, i) => { const a = Math.PI*i/12; return seen(all, way.copy(middle).addScaledVector(right, .94*R*Math.cos(a)).addScaledVector(up, .94*R*Math.sin(a)).sub(EYE).normalize())?.object; }).filter((o) => o === hit.object).length >= 22;
      const p = [new T.Vector3(), new T.Vector3(), new T.Vector3()], q = [new T.Vector3(), new T.Vector3(), new T.Vector3()], flat = new T.Vector3(), edge = new T.Vector3(), ball = new T.Sphere();
      for (const thing of whole ? [hit.object] : all) {
        const { geometry: g } = thing; if (g.boundingSphere === null) g.computeBoundingSphere();
        ball.copy(g.boundingSphere!).applyMatrix4(thing.matrixWorld); if (ball.center.distanceTo(middle) > ball.radius+R*3) continue;
        const pos = g.getAttribute('position') as T.BufferAttribute, idx = g.getIndex(), count = idx?.count ?? pos.count, at3: number[] = [], st: number[] = [], lamp: number[] = [];
        for (let i = 0; i < count; i += 3) {
          for (let j = 0; j < 3; j++) { p[j]!.fromBufferAttribute(pos, idx ? idx.getX(i+j) : i+j); q[j]!.copy(p[j]!).applyMatrix4(thing.matrixWorld).sub(middle); q[j]!.set(q[j]!.dot(right)/R, q[j]!.dot(up)/R, q[j]!.dot(n)/R); }
          if ((['x', 'y', 'z'] as const).some((k) => Math.min(q[0]![k], q[1]![k], q[2]![k]) > PATCH || Math.max(q[0]![k], q[1]![k], q[2]![k]) < -PATCH)) continue;
          flat.copy(q[1]!).sub(q[0]!).cross(edge.copy(q[2]!).sub(q[0]!)).normalize(); if (Math.abs(flat.z) < .12) continue; if (flat.z < 0) flat.negate();
          const lit = .64+.4*Math.max(0, right.clone().multiplyScalar(flat.x).addScaledVector(up, flat.y).addScaledVector(n, flat.z).dot(KEY));
          for (let j = 0; j < 3; j++) { at3.push(...p[j]!.toArray()); st.push(...q[j]!.toArray()); lamp.push(lit); }
        }
        if (at3.length === 0) continue;
        const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(at3, 3)); geo.setAttribute('on', new T.Float32BufferAttribute(st, 3)); geo.setAttribute('lamp', new T.Float32BufferAttribute(lamp, 1));
        const m = new T.Mesh(geo, paint); m.name = 'chalk'; m.renderOrder = 5; m.frustumCulled = false; thing.add(m); marks.push(m);
      }
    },
    animate(time: number): void {
      const dt = Math.min(.1, Math.max(0, time-before)), still = time === 0; before = time;
      const { state } = chalked;
      if (chalked.struck !== struck) { struck = chalked.struck; at = struck === null ? Number.NEGATIVE_INFINITY : time; }
      const to = (u: T.IUniform<number>, end: number, long: number): void => { u.value = still ? end : u.value+Math.sign(end-u.value)*Math.min(Math.abs(end-u.value), dt/long); };
      const since = time-at, hit = struck !== null && (state === 'done' || since < TIME.struck);
      to(stands.wake, state === 'lit' || (hit && since < TIME.struck) ? 1 : 0, TIME.wake); to(stands.strike, hit ? 1 : 0, hit ? TIME.strike : TIME.rub);
      to(stands.rub, state === 'gone' ? 1 : state === 'done' && since > TIME.struck ? 2 : 0, TIME.rub); stands.time.value = time;
      for (const m of marks) m.visible = state !== 'off' && stands.rub.value < 2;
    },
  };
}
