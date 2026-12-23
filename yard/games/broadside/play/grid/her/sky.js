// sky.js: where she is: open space, and nothing under her. Black, a few stars, a planet at one side, and far below the board single rocks, wide apart.
// The planet is as far away as things are: it does not go by when she goes. When she swings it comes round, and by that one sees that it is she who swings. The rocks do go by, slowly.
// On the board itself there is a rock only where the rules say so (../pieces/ridges.js). So these are smaller, deep down and dark: nobody takes one for the other.
import * as T from 'three'
import { FLAT, INK, vec } from '../pieces/palette.js'
import { rock } from '../pieces/rock.js'
import { rng, U } from './look.js'

const PLANET = -0.52 // which way it lies: an angle in the world, 0 the way the board's first row runs
const far = () => { const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ toneMapped: false, depthTest: false, depthWrite: false, uniforms: U, vertexShader: 'varying vec2 v; void main(){ v = position.xy; gl_Position = vec4(position.xy, 1.0, 1.0); }',
  fragmentShader: /* glsl */`varying vec2 v; uniform vec4 uEye; float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
    void main(){ float px = abs(dFdy(v.y)), wide = px/abs(dFdx(v.x)); vec2 s = vec2(v.x*wide, -v.y); // from the middle of the picture, right and down; half as high as it is: 1
      float a = uEye.z, c = cos(a), n = sin(a); vec2 w = vec2(s.x*c - s.y*n, s.x*n + s.y*c) + uEye.xy*0.00006; vec3 col = ${vec(INK.space)}; // w: the same, as it lies in the world
      vec2 q = w*9.0, i = floor(q); float h = hash(i), r = (h > 0.93 ? 1.5 : 0.95)*max(px*450.0, 1.0)/450.0*9.0; vec2 o = fract(q) - 0.5 - 0.7*(vec2(hash(i + 3.1), hash(i + 9.7)) - 0.5); col = mix(col, ${vec(INK.star)}, step(0.62, h)*(h > 0.93 ? 1.0 : 0.5)*smoothstep(r + px*5.0, r - px*5.0, length(o)));
      float t = ${PLANET} - a, R = 1.05; vec2 d = vec2(cos(t), sin(t)); float rim = min(wide/max(abs(d.x), 1e-3), 1.0/max(abs(d.y), 1e-3)); // the corner it lies in, whichever way she lies
      vec2 b = s - d*(rim*0.66 + R); float ball = length(b) - R, day = length(b - vec2(0.080, 0.052)) - R, lat = dot(b, vec2(0.34, 0.94)) + 0.10*b.x*b.x; // the sun stands behind the left shoulder
      vec3 land = mix(${vec(INK.night)}, ${vec(INK.dusk)}, max(step(abs(lat + 0.30), 0.13), max(step(abs(lat - 0.16), 0.045), step(abs(lat - 0.42), 0.09)))); land = mix(${vec(INK.day)}, land, smoothstep(px, -px, day)); col = mix(col, land, smoothstep(px, -px, ball));
      gl_FragColor = vec4(col, 1.0); }` })); m.renderOrder = -90; m.frustumCulled = false; return m }

const BOX = [2600, 900, 2600], DEEP = 260, COUNT = 58 // units: they stand in a box that is always under the eye; how far below the board it begins; how many
const rocks = () => { const g = new T.Group(), r = rng(29), stuff = new T.ShaderMaterial({ toneMapped: false, uniforms: U,
  vertexShader: /* glsl */`attribute vec4 at, how; uniform vec4 uEye; uniform float uT; varying vec3 vP; varying vec4 vI;
    vec3 turned(vec3 p, vec3 k, float a){ float c = cos(a), s = sin(a); return p*c + cross(k, p)*s + k*dot(k, p)*(1.0 - c); }
    void main(){ vec3 box = vec3(${BOX.map((v) => v.toFixed(1)).join(', ')}), mid = vec3(uEye.x, 0.0, uEye.y), o = mod(at.xyz*box - mid, box) - box*0.5; o.y = -${DEEP.toFixed(1)} - at.y*box.y; vI = vec4(how.w, at.y, 0.0, 0.0);
      vec4 w = vec4(vec3(mid.x, 0.0, mid.z) + o + turned(position*at.w, normalize(how.xyz - 0.5), how.w*40.0 + uT*0.035*(how.x - 0.5)), 1.0); vP = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: /* glsl */`varying vec3 vP; varying vec4 vI; uniform vec3 uSun; ${FLAT}
    void main(){ vec3 N = normalize(cross(dFdx(vP), dFdy(vP))); if(dot(N, cameraPosition - vP) < 0.0) N = -N; float l = dot(N, uSun); vec3 c = vI.x > 0.45 ? ${vec(INK.rock)} : ${vec(INK.ice)}; c *= l > 0.72 ? 1.0 : l > 0.15 ? 0.62 : 0.26; gl_FragColor = vec4(mix(c, ${vec(INK.space)}, mix(0.52, 0.80, vI.y)), 1.0); }` })
  for (const [k, seed] of [3, 8, 21].entries()) { const o = rock(seed), n = Math.ceil((COUNT - k) / 3), b = new T.InstancedBufferGeometry(); b.setAttribute('position', o.attributes.position); b.setAttribute('at', new T.InstancedBufferAttribute(new Float32Array(Array.from({ length: n }, () => [r(), r(), r(), 7 + 46 * r() ** 3.2]).flat()), 4)); b.setAttribute('how', new T.InstancedBufferAttribute(new Float32Array(Array.from({ length: n * 4 }, () => r())), 4)); b.instanceCount = n; const m = new T.Mesh(b, stuff); m.frustumCulled = false; m.renderOrder = -80; g.add(m) } return g }
export const makeSky = () => { const g = new T.Group(); g.name = 'sky'; g.add(far(), rocks()); return g }
