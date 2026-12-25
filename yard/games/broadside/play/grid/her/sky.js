// sky.js: where she is: open space, and nothing under her. Nearly black, a few stars, a planet at one side.
// The planet is the one of the act (../pieces/worlds.js), dark: a bright line under the board would read as a course. It is as far away as things are: it does not go by when she goes. When she swings it comes round, and by that one sees that it is she who swings.
// NOTHING ELSE LIES HERE. A rock that is seen is a rock that is there (../pieces/ridges.js): until 24 December 2026 dark ones drifted far below the board and two near the hand, and two of three strangers could not tell them from rubble. What goes by when she goes is the net and the dust of ../board/open.js.
import * as T from 'three'
import { INK, vec } from '../pieces/palette.js'
import { hang, seat, world } from '../pieces/worlds.js'
import { U } from './look.js'

const far = () => { const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ toneMapped: false, depthTest: false, depthWrite: false, uniforms: U, vertexShader: 'varying vec2 v; void main(){ v = position.xy; gl_Position = vec4(position.xy, 1.0, 1.0); }',
  fragmentShader: /* glsl */`varying vec2 v; uniform vec4 uEye; float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
    void main(){ float px = abs(dFdy(v.y)), wide = px/abs(dFdx(v.x)); vec2 s = vec2(v.x*wide, -v.y); // from the middle of the picture, right and down; half as high as it is: 1
      float a = uEye.z, c = cos(a), n = sin(a); vec2 w = vec2(s.x*c - s.y*n, s.x*n + s.y*c) + uEye.xy*0.00006; vec3 col = ${vec(INK.space)}; // w: the same, as it lies in the world
      vec2 q = w*9.0, i = floor(q); float h = hash(i), r = (h > 0.93 ? 1.5 : 0.95)*max(px*450.0, 1.0)/450.0*9.0; vec2 o = fract(q) - 0.5 - 0.7*(vec2(hash(i + 3.1), hash(i + 9.7)) - 0.5); col = mix(col, ${vec(INK.star)}, step(0.62, h)*(h > 0.93 ? 1.0 : 0.5)*smoothstep(r + px*5.0, r - px*5.0, length(o)));
      gl_FragColor = vec4(col, 1.0); }` })); m.renderOrder = -90; m.frustumCulled = false; return m }

/** world(act): the sky of that act, whose world lies in it (../pieces/worlds.js). */
export function makeSky() {
  const g = new T.Group(), all = far(), worlds = []; let now = null; g.name = 'sky'; g.add(all)
  g.world = (act) => { if (now) now.w.visible = false; if (!worlds[act]) { const q = worlds[act] = world(act, 1); q.dark = 1; q.act = act; q.w.renderOrder = -85; q.w.traverse((m) => { m.renderOrder = -85 }); g.add(q.w) } now = worlds[act]; now.w.visible = true }
  all.onBeforeRender = (R, scene, cam) => { if (!now) return; const disc = seat(now.act, cam.aspect, U.uEye.value.z); cam.lies = cam.disc?.(disc) ?? disc; now.dark = cam.lies.dark ?? 1; hang(now, cam, cam.lies) } // the first thing that is drawn: it lies where this camera has that corner. disc: a camera that has it elsewhere on the page (../board/title.js, ../board/flight.js)
  g.world(0); return g
}
