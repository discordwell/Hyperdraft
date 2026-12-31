// One painted person on the stage: a pane that shows one pose of theirs at a time (sheets.ts, cut by art/painted/cut.py).
// A pose is painted; what moves between two of them is moved here: it leans and gives over its feet, is squashed and
// stretched, turned about a point of its own, and turned over. 1 is the height the person stands at, the origin their foot.

import * as T from 'three';
import { painted } from '../painted.ts';
import type { Cut, Sheet } from './sheets.ts';

const vertexShader = `
  uniform vec4 box, uvs; uniform vec2 lean, pivot, size, reach; uniform vec3 zone; uniform float turn, flip;
  varying vec2 st, q0; varying float high;
  void main(){
    vec2 p=box.xy+vec2(position.x+.5,position.y)*box.zw;
    high=p.y; q0=p;
    // An arm that is as long as it is asked to be: drawn out between two lines, and what it holds goes along whole.
    if(p.y<zone.z) p+=reach*clamp((zone.x-p.x)/(zone.x-zone.y),0.,1.);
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
  uniform sampler2D map, cracks; uniform float light, seen, dark, grounded, cracked, flip, time, soft; uniform vec3 tone; uniform vec2 px; uniform vec4 over;
  varying vec2 st, q0; varying float high;
  void main(){
    vec4 l=texture2D(map,st,soft);
    if(l.a<.01) discard;
    // What stands on the ground is darkest where it touches it.
    float foot=mix(1.,mix(.52,1.,smoothstep(-.01,.13,high)),grounded);
    vec3 c=l.rgb*tone; float lum=dot(l.rgb,vec3(.3,.59,.11));
    if(cracked>.5){
      // On white stone alone: neither on steel nor on what is dark or coloured.
      float hue=max(l.r,max(l.g,l.b))-min(l.r,min(l.g,l.b)), stone=smoothstep(.36,.5,lum)*(1.-smoothstep(.16,.27,hue));
      vec2 k=(q0-over.xy)/over.zw; float line=texture2D(cracks,k).r, lip=texture2D(cracks,k+vec2(-.0035,.0035)).r;
      c=mix(c+.16*stone*max(0.,lip-line),vec3(.075,.068,.072),line*stone);
    }
    // One light for everybody who stands here: the fires in the barrels, to the left behind her. They catch whatever edge is turned to them, and are never still.
    float fire=.5+.24*sin(time*9.3)+.14*sin(time*21.1+1.7)+.12*sin(time*4.7+.6);
    float left=clamp(l.a-texture2D(map,st-vec2(px.x*flip,-px.y*.5)).a,0.,1.), right=clamp(l.a-texture2D(map,st+vec2(px.x*flip,0.)).a,0.,1.);
    c+=vec3(1.,.62,.34)*(left*(.2+.14*fire)+right*.06)*(.3+lum)+c*vec3(.06,.028,-.01)*(fire-.2)*smoothstep(.2,.7,lum);
    // Whoever is behind the row is in its shade, and never a cut-out in black.
    gl_FragColor=vec4(c*mix(.6,1.,clamp(light,0.,1.))*foot*(1.-dark),l.a*seen);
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
  const geometry = new T.PlaneGeometry(1, 1, 48, 12).translate(0, .5, 0);
  const u = {
    map: painted(url), box: { value: new T.Vector4(0, 0, 1, 1) }, uvs: { value: new T.Vector4(0, 0, 1, 1) }, lean: { value: new T.Vector2() }, zone: { value: new T.Vector3(-98, -99, 9) }, reach: { value: new T.Vector2() }, pivot: { value: new T.Vector2() },
    size: { value: new T.Vector2(1, 1) }, turn: { value: 0 }, flip: { value: 1 }, light: { value: 1 }, seen: { value: 1 }, dark: { value: 0 }, grounded: { value: 1 }, tone: { value: new T.Vector3(...tone) },
    time: { value: 0 }, /** How far out of focus it is, in halvings of its picture. */ soft: { value: 0 }, px: { value: new T.Vector2(3.2/sheet.wide, 3.2/sheet.high) }, cracks: { value: null as T.Texture | null }, cracked: { value: 0 }, over: { value: new T.Vector4(0, 0, 1, 1) },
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
      u.reach.value.set(0, 0);
      u.turn.value = h.turn ?? 0; u.pivot.value.set(...(h.about ?? [0, 0]));
      u.flip.value = h.flip ? -1 : 1;
      mesh.position.set(h.at?.[0] ?? 0, h.at?.[1] ?? 0, mesh.position.z);
    },
    /** Draws an arm of the pose shown just now longer: between two lines to the left of its foot it is drawn out, and what lies beyond them goes so far to the right and up; what is higher than `under` is another arm. */
    stretch([from, to, under]: readonly [number, number, number], by: readonly [number, number]): void { u.zone.value.set(-from, -to, under); u.reach.value.set(...by); },
    /** Where a point of the pose shown is, from its foot, in heights: `at` in shares of its cut, from its upper left. */
    point(at: readonly [number, number]): readonly [number, number] {
      const [, , w, tall, fx, fy] = cuts[now]!;
      return [(at[0]*w-fx)/sheet.unit*u.flip.value, (fy-at[1]*tall)/sheet.unit];
    },
  };
}
export type Pane = ReturnType<typeof pane>;
