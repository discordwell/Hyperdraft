// The carts Lord Alabaster has the Deep End filled in from, and their sand on its way down: those along its edge (spots/pool.ts),
// the one that hangs over her as he fights there with it (spots/deep.ts), and the one he has let down over her elsewhere (crosses.ts).

import * as T from 'three';
import { box, egg, loft, plate, rod, soot } from './materials.ts';
import { P } from './palette.ts';

export const SAND = 0xc2a467;

/** What stands over the edge of a full one, in its body. */
export const heaped = (body: T.Object3D): T.Mesh => loft(body, SAND, [[70, 82, 42], [88, 60, 34], [104, 30, 20], [110, 6, 6]], .9, .05, 0, 9);

/** A tip cart on its four wheels, its body's hinge at the group's zero: `over` is how far it has gone. */
export function cart(p: T.Object3D, over: number, full: boolean): T.Group {
  const body = new T.Group();
  for (const s of [-1, 1]) for (const d of [-1, 1]) { rod(p, P.iron, [s*46, -46, d*36-5], [s*46, -46, d*36+5], 21, 21); rod(p, P.scrap, [s*46, -46, d*36+5], [s*46, -46, d*36+9], 8); }
  box(p, P.scrap, 0, -28, 0, 150, 13, 60); for (const s of [-1, 1]) plate(p, P.iron, [[s*10-20, -24], [s*10+20, -24], [s*10+6, 6], [s*10-6, 6]], s*30-3, 6, 0);
  p.add(body); body.rotation.z = over;
  for (const d of [-1, 1]) plate(body, P.scar, [[-24, -2], [24, -2], [88, 74], [-88, 74]], d*44-3, 6, 1); plate(body, P.scrap, [[-24, -2], [24, -2], [88, 74], [-88, 74]], -40, 80, 0);
  box(body, P.iron, 0, 76, 0, 188, 9, 100); for (const s of [-1, 1]) { box(body, P.iron, s*52, 38, 48, 7, 84, 4, 0, -s*.68); for (let i = 0; i<3; i++) egg(body, P.nickel, s*(34+i*20), 18+i*22, 50, 3.6); }
  if (full) heaped(body);
  return body;
}

/** The same on the chains it hangs by, its wheels in their hooks: `whole` is all of it that goes over, and the chains stay. */
export function hanging(rig: T.Object3D, whole: T.Object3D): void {
  cart(whole, 0, false);
  for (const s of [-1, 1]) for (const d of [-34, 34]) rod(rig, P.iron, [s*70, -22, d], [s*46, 460, d], 3);
  for (const s of [-1, 1]) box(rig, P.iron, s*76, -30, 0, 12, 12, 96);
}

/** Sand on its way down, falling straight and spreading as it goes: `from` and `to` are how far down its tail and its head are, 0 to 1; `lean` is how far to the right of where it lands it comes from. */
export function falling(w: number, h: number, clock: T.IUniform<number>, lean = -34): T.Mesh<T.PlaneGeometry, T.ShaderMaterial> {
  return new T.Mesh(new T.PlaneGeometry(w, h, 1, 8), new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { time: clock, smog: { value: soot() }, from: { value: -1 }, to: { value: 2 }, lean: { value: lean } },
    vertexShader: `uniform float lean; varying vec2 st; void main(){ st=uv; vec3 p=position; p.x=p.x*(.5+.62*(1.-uv.y))+lean*uv.y*uv.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
    fragmentShader: 'uniform sampler2D smog; uniform float time,from,to; varying vec2 st; void main(){ float a=texture2D(smog,vec2(st.x*.9,st.y*.16+time*.62)).r, b=texture2D(smog,vec2(st.x*2.3+.3,st.y*.3+time*.9)).g; float edge=smoothstep(0.,.26,st.x)*smoothstep(1.,.74,st.x), down=1.-st.y+(a-.5)*.22+(b-.5)*.16+.62*(st.x-.5)*(st.x-.5); vec3 c=mix(vec3(.42,.33,.19),vec3(.86,.72,.45),smoothstep(.3,.74,a*.6+b*.4)); gl_FragColor=vec4(c,edge*smoothstep(.22,.5,a*.5+b*.35+edge*.22)*smoothstep(0.,.1,st.y)*smoothstep(from,from+.08,down)*(1.-smoothstep(to-.11,to,down))*.94); }',
  }));
}
