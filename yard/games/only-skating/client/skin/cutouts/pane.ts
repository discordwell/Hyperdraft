// One painted person on the stage: a pane that shows one pose of theirs at a time (sheets.ts, cut by art/painted/cut.py).
// A pose is painted; what moves between two of them is moved here: it leans and gives over its feet, is squashed and
// stretched, turned about a point of its own, and turned over. 1 is the height the person stands at, the origin their foot.

import * as T from 'three';
import { painted } from '../painted.ts';
import type { Cut, Sheet } from './sheets.ts';

const vertexShader = `
  uniform vec4 box, uvs; uniform vec2 lean, pivot, size; uniform float turn, flip;
  varying vec2 st; varying float high;
  void main(){
    vec2 p=box.xy+vec2(position.x+.5,position.y)*box.zw;
    high=p.y;
    st=uvs.xy+vec2(position.x+.5,1.-position.y)*uvs.zw;
    // It leans from its feet up, the more the higher.
    float k=clamp(p.y,0.,1.4);
    p.x+=lean.x*k*k; p.y-=lean.y*k;
    p*=size;
    vec2 q=p-pivot; float c=cos(turn), s=sin(turn);
    p=pivot+vec2(c*q.x-s*q.y,s*q.x+c*q.y);
    p.x*=flip;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,0.,1.);
  }`;
const fragmentShader = `
  uniform sampler2D map; uniform float light, seen, dark, grounded; uniform vec3 tone;
  varying vec2 st; varying float high;
  void main(){
    vec4 l=texture2D(map,st);
    if(l.a<.01) discard;
    // What stands on the ground is darkest where it touches it.
    float foot=mix(1.,mix(.52,1.,smoothstep(-.01,.13,high)),grounded);
    // Whoever is behind the row is in its shade, and never a cut-out in black.
    gl_FragColor=vec4(l.rgb*tone*mix(.42,1.,clamp(light,0.,1.))*foot*(1.-dark),l.a*seen);
  }`;

/** How a pose is held just now, beside what is painted of it. */
export type Held = {
  /** How far its top is over to the right of its feet, and how far down it gives with that, in its heights. */
  readonly over?: number; readonly gives?: number;
  /** Wider and higher than it is painted. */
  readonly wide?: number; readonly high?: number;
  /** Turned about a point of its own, radians, against the clock. */
  readonly turn?: number; readonly about?: readonly [number, number];
  readonly flip?: boolean;
  readonly at?: readonly [number, number];
};

export function pane(url: string, sheet: Sheet, tone: readonly [number, number, number] = [1, 1, 1]) {
  // One unit high from the foot up, whatever pose is shown: the stage measures a figure by it.
  const geometry = new T.PlaneGeometry(1, 1, 1, 12).translate(0, .5, 0);
  const u = {
    map: painted(url), box: { value: new T.Vector4(0, 0, 1, 1) }, uvs: { value: new T.Vector4(0, 0, 1, 1) }, lean: { value: new T.Vector2() }, pivot: { value: new T.Vector2() },
    size: { value: new T.Vector2(1, 1) }, turn: { value: 0 }, flip: { value: 1 }, light: { value: 1 }, seen: { value: 1 }, dark: { value: 0 }, grounded: { value: 1 }, tone: { value: new T.Vector3(...tone) },
  };
  const material = new T.ShaderMaterial({ uniforms: u, vertexShader, fragmentShader, transparent: true, depthWrite: false, side: T.DoubleSide });
  const mesh = new T.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.onBeforeRender = () => { u.seen.value = material.opacity; };
  const cuts = sheet.cuts as Readonly<Record<string, Cut>>;
  let now = '';
  return {
    mesh, uniforms: u, has: (pose: string): boolean => pose in cuts,
    get pose() { return now; },
    /** Shows a pose, held so. */
    show(pose: string, h: Held = {}): void {
      if (pose !== now) {
        const [x, y, w, tall, fx, fy] = cuts[pose]!, { wide, high, unit } = sheet;
        u.box.value.set(-fx/unit, (fy-tall)/unit, w/unit, tall/unit);
        // Pictures are read from their upper edge down (three.js turns them over as it loads them).
        u.uvs.value.set(x/wide, 1-y/high, w/wide, -tall/high);
        now = pose;
      }
      u.lean.value.set(h.over ?? 0, h.gives ?? 0);
      u.size.value.set(h.wide ?? 1, h.high ?? 1);
      u.turn.value = h.turn ?? 0; u.pivot.value.set(...(h.about ?? [0, 0]));
      u.flip.value = h.flip ? -1 : 1;
      mesh.position.set(h.at?.[0] ?? 0, h.at?.[1] ?? 0, mesh.position.z);
    },
    /** Where a point of the pose shown is, from its foot, in heights: `at` in shares of its cut, from its upper left. */
    point(at: readonly [number, number]): readonly [number, number] {
      const [, , w, tall, fx, fy] = cuts[now]!;
      return [(at[0]*w-fx)/sheet.unit*u.flip.value, (fy-at[1]*tall)/sheet.unit];
    },
  };
}
export type Pane = ReturnType<typeof pane>;
