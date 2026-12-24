// sky.js: where she is: open space, and nothing under her. Black, a few stars, a planet at one side, single rocks far below the board, wide apart, and two far above it.
// The planet is the one of the act (../pieces/worlds.js), dark: a bright line under the board would read as a course. It is as far away as things are: it does not go by when she goes. When she swings it comes round, and by that one sees that it is she who swings. The rocks do go by, slowly.
// On the board itself there is a rock only where the rules say so (../pieces/ridges.js). So these are smaller, deep down and dark: nobody takes one for the other.
import * as T from 'three'
import { INK, vec } from '../pieces/palette.js'
import { rock } from '../pieces/rock.js'
import { hang, seat, world } from '../pieces/worlds.js'
import { rng, U } from './look.js'

const far = () => { const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ toneMapped: false, depthTest: false, depthWrite: false, uniforms: U, vertexShader: 'varying vec2 v; void main(){ v = position.xy; gl_Position = vec4(position.xy, 1.0, 1.0); }',
  fragmentShader: /* glsl */`varying vec2 v; uniform vec4 uEye; float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
    void main(){ float px = abs(dFdy(v.y)), wide = px/abs(dFdx(v.x)); vec2 s = vec2(v.x*wide, -v.y); // from the middle of the picture, right and down; half as high as it is: 1
      float a = uEye.z, c = cos(a), n = sin(a); vec2 w = vec2(s.x*c - s.y*n, s.x*n + s.y*c) + uEye.xy*0.00006; vec3 col = ${vec(INK.space)}; // w: the same, as it lies in the world
      vec2 q = w*9.0, i = floor(q); float h = hash(i), r = (h > 0.93 ? 1.5 : 0.95)*max(px*450.0, 1.0)/450.0*9.0; vec2 o = fract(q) - 0.5 - 0.7*(vec2(hash(i + 3.1), hash(i + 9.7)) - 0.5); col = mix(col, ${vec(INK.star)}, step(0.62, h)*(h > 0.93 ? 1.0 : 0.5)*smoothstep(r + px*5.0, r - px*5.0, length(o)));
      gl_FragColor = vec4(col, 1.0); }` })); m.renderOrder = -90; m.frustumCulled = false; return m }

const BOX = [4600, 2300, 4600], DEEP = 240, COUNT = 84 // units: they stand in a box that is always under the eye; how far below the board it begins; how many
/** They are blocks with height and lie at any depth: what is deep is small and dark and goes by slowly. The sun comes to them from the side, as to the planet, so that each has a lit half and a dark one. */
const TURN = `vec3 turned(vec3 p, vec3 k, float a){ float c = cos(a), s = sin(a); return p*c + cross(k, p)*s + k*dot(k, p)*(1.0 - c); }`
const FACE = `vec3 N = normalize(cross(dFdx(vP), dFdy(vP))); if(dot(N, cameraPosition - vP) < 0.0) N = -N; float l = dot(N, normalize(uSun*vec3(1.0, 0.16, 1.0)));`
const block = (seed) => rock(seed, { cuts: 26, long: 1.12, high: 1, wide: 0.92 })
const many = (o, n, at, how, stuff, order) => { const b = new T.InstancedBufferGeometry(); b.setAttribute('position', o.attributes.position); b.setAttribute('at', new T.InstancedBufferAttribute(new Float32Array(at), 4)); b.setAttribute('how', new T.InstancedBufferAttribute(new Float32Array(how), 4)); b.instanceCount = n; const m = new T.Mesh(b, stuff); m.frustumCulled = false; m.renderOrder = order; return m }
const rocks = () => { const g = new T.Group(), r = rng(29), stuff = new T.ShaderMaterial({ toneMapped: false, uniforms: U,
  vertexShader: /* glsl */`attribute vec4 at, how; uniform vec4 uEye; uniform float uT; varying vec3 vP; varying vec4 vI; ${TURN}
    void main(){ vec3 box = vec3(${BOX.map((v) => v.toFixed(1)).join(', ')}), mid = vec3(uEye.x, 0.0, uEye.y), o = mod(at.xyz*box - mid, box) - box*0.5; o.y = -${DEEP.toFixed(1)} - at.y*box.y; vI = vec4(how.w, at.y, 0.0, 0.0);
      vec4 w = vec4(vec3(mid.x, 0.0, mid.z) + o + turned(position*at.w, normalize(how.xyz - 0.5), how.w*40.0 + uT*0.035*(how.x - 0.5)), 1.0); vP = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: /* glsl */`varying vec3 vP; varying vec4 vI; uniform vec3 uSun;
    void main(){ ${FACE} vec3 c = vI.x > 0.45 ? ${vec(INK.rock)} : ${vec(INK.ice)}; c *= l > 0.62 ? 1.0 : l > 0.18 ? 0.66 : l > -0.25 ? 0.24 : 0.10; gl_FragColor = vec4(mix(c, ${vec(INK.space)}, mix(0.30, 0.86, sqrt(vI.y))), 1.0); }` })
  for (const [k, seed] of [3, 8, 21].entries()) { const n = Math.ceil((COUNT - k) / 3); g.add(many(block(seed), n, Array.from({ length: n }, () => { const deep = r(); return [r(), deep, r(), 9 + 62 * r() ** 2.6] }).flat(), Array.from({ length: n * 4 }, () => r()), stuff, -80)) } return g }
/** Two that lie high over the board, between it and whoever looks: large and dark, at the lower rim of the picture, under the hand, where nothing is played and nothing can be hidden. They go by faster than anything else. at: where along the rim, how low, how near (1: on the board), how large */
const close = () => many(block(14), 2, [2.10, -1.02, 0.58, 40, 0.90, -1.02, 0.46, 70], [0.2, 0.8, 0.4, 0.31, 0.7, 0.3, 0.9, 0.12], new T.ShaderMaterial({ toneMapped: false, depthTest: false, depthWrite: true, uniforms: { ...U, uLow: { value: 0 } },
  vertexShader: /* glsl */`attribute vec4 at, how; uniform vec4 uEye; uniform float uT, uLow; varying vec3 vP; ${TURN}
    void main(){ float c = cos(uEye.z), s = sin(uEye.z), D = length(cameraPosition - vec3(uEye.x, 0.0, uEye.y))*at.z, go = dot(uEye.xy, vec2(c, s))*projectionMatrix[0][0]/D, x = mod(at.x - go + 1.4, 2.8) - 1.4;
      vec4 v = vec4(D*(x + projectionMatrix[2][0])/projectionMatrix[0][0], D*(at.y - uLow + projectionMatrix[2][1])/projectionMatrix[1][1], -D, 1.0); vec3 p = turned(position*at.w, normalize(how.xyz - 0.5), how.w*40.0 + uT*0.02);
      v.xyz += (viewMatrix*vec4(p, 0.0)).xyz; vP = (inverse(viewMatrix)*v).xyz; gl_Position = projectionMatrix*v; }`,
  fragmentShader: /* glsl */`varying vec3 vP; uniform vec3 uSun; void main(){ ${FACE} gl_FragColor = vec4(mix(${vec(INK.space)}, ${vec(INK.rock)}, l > 0.55 ? 0.20 : l > 0.1 ? 0.11 : 0.045), 1.0); }` }), 30)
/** world(act): the sky of that act, whose world lies in it (../pieces/worlds.js). */
export function makeSky() {
  const g = new T.Group(), all = far(), rim = close(), worlds = []; let now = null; g.name = 'sky'; g.add(all, rocks(), rim)
  rim.onBeforeRender = (R, scene, cam) => { rim.material.uniforms.uLow.value = cam.low ?? 0; rim.material.uniformsNeedUpdate = true } // while the eye is on its way they are still under the page (../board/flight.js)
  g.world = (act) => { if (now) now.w.visible = false; if (!worlds[act]) { const q = worlds[act] = world(act, 1); q.dark = 1; q.act = act; q.w.renderOrder = -85; q.w.traverse((m) => { m.renderOrder = -85 }); g.add(q.w) } now = worlds[act]; now.w.visible = true }
  all.onBeforeRender = (R, scene, cam) => { if (!now) return; const disc = seat(now.act, cam.aspect, U.uEye.value.z); cam.lies = cam.disc?.(disc) ?? disc; now.dark = cam.lies.dark ?? 1; hang(now, cam, cam.lies) } // the first thing that is drawn: it lies where this camera has that corner. disc: a camera that has it elsewhere on the page (../board/title.js, ../board/flight.js)
  g.world(0); return g
}
