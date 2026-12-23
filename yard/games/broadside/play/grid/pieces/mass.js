// mass.js: the dark mass of act 3: a dead core three spaces wide that stands on the board and pulls. Near black, all flat faces, with a hard end to its light side and no rim: it is seen by what it hides, by the shadow it throws, and by what goes round it.
// The planet behind the board is blue, smooth and has bands; this is coal, cut in planes, and turns. (The lead, 2026-12-23: "nobody takes one for the other".)
import * as T from 'three'
import { SUN } from './hulls.js'
import { INK, vec } from './palette.js'
import { rock } from './rock.js'

const WIDE = 1.42, TURNS = 0.05 // how far it reaches from its middle, in spaces; and how fast it turns, in a second
/** What it has caught: dust in thin tracks that bend round it, [how far out in spaces, where it begins, how long, how wide], and small stones: [how far out, where, how large, how high]. The nearer the faster: that is its pull */
const TRACKS = [[1.75, 0.2, 1.5, 2.2], [1.86, 2.9, 2.1, 3.4], [2.10, 5.0, 1.2, 2.0], [2.24, 1.1, 1.9, 4.2], [2.52, 3.7, 1.4, 2.4], [2.70, 5.7, 1.7, 3.6], [3.02, 2.2, 1.1, 2.6], [3.22, 4.4, 1.5, 4.4], [3.60, 0.6, 0.9, 2.4], [3.74, 3.3, 0.8, 3.0]]
const STONES = [[1.62, 0.4, 5.4, 9], [1.66, 1.5, 3.1, -6], [1.72, 2.6, 6.8, 2], [1.80, 3.3, 3.6, 14], [1.90, 4.4, 4.6, -10], [1.74, 5.2, 2.8, 5], [2.05, 0.9, 5.2, -14], [2.16, 2.1, 3.0, 8], [2.30, 3.9, 6.0, -4], [2.62, 5.6, 3.4, -12], [2.86, 1.8, 4.2, -8], [3.10, 4.9, 3.0, -16]]
const LOW = -26, fast = (r) => 0.34 / r ** 1.5 // the tracks lie under the board: whoever goes there goes over them

const DARK = /* glsl */`uniform vec3 uSun; uniform float uR; bool dark(vec3 p){ float d = dot(p, uSun); return d < 0.0 && length(p - uSun*d) < uR; }` // p from its middle: whether that lies in its shadow
let all = null
function build() {
  const uni = { uSun: SUN, uT: { value: 0 }, uR: { value: 1 }, uS: { value: 1 } }, g = new T.Group(); g.name = 'mass'
  const ball = new T.Mesh(rock(11, { cuts: 44, long: 1, high: 1, wide: 1, rough: 0.10 }), new T.ShaderMaterial({ toneMapped: false, uniforms: uni, vertexShader: 'varying vec3 vN; void main(){ vN = mat3(modelMatrix)*normal; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.0); }',
    fragmentShader: `varying vec3 vN; uniform vec3 uSun; void main(){ float l = dot(normalize(vN), uSun); gl_FragColor = vec4(l > 0.82 ? ${vec(INK.coal)} : l > 0.50 ? ${vec(INK.coalToo)} : l > 0.12 ? ${vec(INK.coalToo)}*0.62 : ${vec(INK.space)}*0.45, 1.0); }` })); ball.castShadow = true
  const P = [], A = [], ix = []; for (const [r, a, long, w] of TRACKS) for (let i = 0, n = 40; i <= n; i++) { const t = i / n, thin = Math.sin(Math.PI * t ** 0.7); for (const s of [-1, 1]) { P.push(r, s * w * thin * 0.5, 0); A.push(a + long * t, fast(r)) } if (i < n) { const k = P.length / 3 - 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2) } }
  const band = new T.BufferGeometry(); band.setAttribute('position', new T.Float32BufferAttribute(P, 3)); band.setAttribute('aWay', new T.Float32BufferAttribute(A, 2)); band.setIndex(ix)
  const dust = new T.Mesh(band, new T.ShaderMaterial({ toneMapped: false, side: T.DoubleSide, uniforms: uni, vertexShader: `attribute vec2 aWay; varying vec3 vP; uniform float uT, uS; void main(){ float a = aWay.x + aWay.y*uT, r = position.x*uS + position.y; vP = vec3(cos(a)*r, ${LOW.toFixed(1)}, sin(a)*r); gl_Position = projectionMatrix*modelViewMatrix*vec4(vP, 1.0); }`,
    fragmentShader: `varying vec3 vP; ${DARK} void main(){ if(dark(vP)) discard; gl_FragColor = vec4(${vec(INK.track)}, 1.0); }` })); dust.frustumCulled = false
  const stones = new T.InstancedMesh(rock(4, { cuts: 12 }), new T.ShaderMaterial({ toneMapped: false, uniforms: uni, vertexShader: 'varying vec3 vN, vP; void main(){ vN = mat3(instanceMatrix)*normal; vec4 p = instanceMatrix*vec4(position, 1.0); vP = p.xyz; gl_Position = projectionMatrix*modelViewMatrix*p; }',
    fragmentShader: `varying vec3 vN, vP; ${DARK} void main(){ float l = dark(vP) ? -1.0 : dot(normalize(vN), uSun); gl_FragColor = vec4(${vec(INK.rock)}*(l > 0.6 ? 0.80 : l > 0.1 ? 0.46 : 0.16), 1.0); }` }), STONES.length); stones.frustumCulled = false
  g.add(dust, ball, stones); return Object.assign(g, { ball, stones, uni })
}
/** at: [x, z] of its middle, or null for none; size: how long a space is */
export function stand(space, at, size) {
  if (!at) { if (all) all.visible = false; return }
  all ??= build(); if (all.parent !== space.scene) space.scene.add(all)
  all.visible = true; all.position.set(at[0], 0, at[1]); all.ball.scale.setScalar(size * WIDE); all.uni.uS.value = size; all.uni.uR.value = size * WIDE * 0.97
}
const M = new T.Matrix4(), P = new T.Vector3(), Q = new T.Quaternion(), E = new T.Euler(), K = new T.Vector3()
/** One picture. still: nothing turns */
export function frame(clock, still = false) {
  if (!all?.visible) return; const t = still ? 0 : clock, S = all.uni.uS.value; all.uni.uT.value = t; all.ball.rotation.set(0.35, t * TURNS, 0.12)
  STONES.forEach(([r, a, s, y], i) => { const w = a + fast(r) * t; all.stones.setMatrixAt(i, M.compose(P.set(Math.cos(w) * r * S, y, Math.sin(w) * r * S), Q.setFromEuler(E.set(i + t * 0.21, i * 2 + t * 0.13, 0)), K.setScalar(s))) }); all.stones.instanceMatrix.needsUpdate = true
}
