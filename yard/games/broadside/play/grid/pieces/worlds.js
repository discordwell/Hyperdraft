// worlds.js: what she goes toward, another one in each act. It lies at the right of the map (../board/chart.js), and it is the same one, the same side of it, that lies behind the fights of that act (../her/sky.js), only darker, for a board lies before it there.
// A sphere looks the same from anywhere as long as it takes up the same disc of the picture. So its place is said by that disc, and between the map and the fight it goes from one to the other: { x, y, r }, x and y from -1 to 1 as the page is wide and high (y up), r in halves of its height.
import * as T from 'three'
import { U } from '../her/look.js'
import { INK, vec } from './palette.js'

export const flat = (name, vertexShader, fragmentShader, more = {}) => { const m = new T.ShaderMaterial({ toneMapped: false, uniforms: { ...U, ...more.uniforms }, vertexShader, fragmentShader, ...more.with }); m.name = name; return m }
/** Empty space and its stars, behind everything. */
export const stars = () => { const m = new T.Mesh(new T.PlaneGeometry(2, 2), flat('stars', 'void main(){ gl_Position = vec4(position.xy, 1.0, 1.0); }', `uniform float uDots; float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
  void main(){ vec2 q = gl_FragCoord.xy/(uDots*46.0), i = floor(q); float h = hash(i), r = h > 0.93 ? 1.5 : 0.9; vec2 o = (fract(q) - 0.5 - 0.7*(vec2(hash(i + 3.1), hash(i + 9.7)) - 0.5))*46.0; gl_FragColor = vec4(mix(${vec(INK.space)}, ${vec(INK.star)}, step(0.60, h)*(h > 0.93 ? 0.95 : 0.45)*smoothstep(r + 0.5, r - 0.5, length(o))), 1.0); }`, { uniforms: { uDots: { value: 1 } }, with: { depthTest: false, depthWrite: false } })); m.renderOrder = -90; m.frustumCulled = false; return m }
/** Under a board all of it is dark, and its lit side the most: what is left of its light. (The look hand has the last word on it.) */
const DARK = `uniform float uDark; vec3 dark(vec3 c){ return mix(c, mix(${vec(INK.space)}, c/(1.0 + 3.0*dot(c, vec3(0.3, 0.6, 0.1))), 0.96), uDark); }`
/** What she goes toward, another one in each act, so that one knows at a glance where she is. All of them are dark enough for a word to be read on them. */
const ball = (r, name, main, uDark) => { const m = new T.Mesh(new T.SphereGeometry(r, 160, 100), flat(name, 'varying vec3 vN, vE; void main(){ vN = normal; vec4 p = modelMatrix*vec4(position, 1.0); vE = cameraPosition - p.xyz; gl_Position = projectionMatrix*viewMatrix*p; }', `varying vec3 vN, vE; uniform vec3 uSun; ${DARK} void main(){ vec3 N = normalize(vN); ${main} gl_FragColor.rgb = dark(gl_FragColor.rgb); }`, { uniforms: { uDark } })); m.renderOrder = -60; m.frustumCulled = false; return m }
const WORLDS = [
  /** a planet with a broad sunlit side, and few bands */
  (r, dark) => ball(r, 'mass', `float d = dot(N, uSun), lat = dot(N, normalize(vec3(0.20, 0.34, 0.92))), w = fwidth(d), band = max(step(abs(lat + 0.22), 0.07), max(step(abs(lat - 0.08), 0.030), step(abs(lat - 0.30), 0.055)));
    vec3 land = mix(${vec(INK.night)}, ${vec(INK.dusk)}, band); gl_FragColor = vec4(mix(land, ${vec(INK.day)}*mix(1.0, 0.86, band), smoothstep(-w, w, d - 0.62)), 1.0);`, dark),
  /** the giant whose ring she goes through: cold, all of it narrow bands, and the sun only on its edge */
  (r, dark) => ball(r, 'giant', `float d = dot(N, uSun), lat = dot(N, normalize(vec3(-0.16, 0.95, 0.26))), q = lat*17.0, h = fract(sin(floor(q)*12.9898)*43758.5453), w = fwidth(d), e = dot(N, normalize(vE));
    vec3 c = ${vec(INK.ice)}*(0.10 + 0.20*h); c = mix(c, ${vec(INK.ice)}*(0.55 + 0.45*h), smoothstep(-w, w, d - 0.30)*smoothstep(0.42, 0.40, e)); gl_FragColor = vec4(c, 1.0);`, dark),
  /** a mass that gives no light: nothing but its rim, and what goes round it so close that it burns */
  (r, dark) => { const g = new T.Group(), hole = ball(r, 'hole', `float e = dot(N, normalize(vE)), w = fwidth(e); gl_FragColor = vec4(mix(${vec(INK.fire)}, ${vec(INK.space)}*0.4, smoothstep(0.17 - w, 0.17 + w, e)), 1.0);`, dark)
    const disc = new T.Mesh(new T.RingGeometry(r * 1.02, r * 1.62, 220, 1).rotateX(-Math.PI / 2), flat('disc', 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.0); }', `varying vec3 vP; ${DARK} void main(){ float q = (length(vP.xz)/${r.toFixed(1)} - 1.02)/0.60, n = q*26.0, h = fract(sin(floor(n)*78.233)*43758.5453), f = fract(n), w = fwidth(n), line = smoothstep(0.0, w, f)*smoothstep(0.30 + 0.5*h + w, 0.30 + 0.5*h, f); gl_FragColor = vec4(mix(${vec(INK.fire)}, ${vec(INK.foe)}, clamp(q*1.5, 0.0, 1.0)), line*(0.15 + 0.85*h)*pow(1.0 - q, 1.6)*0.8); gl_FragColor.rgb = dark(gl_FragColor.rgb); }`, { uniforms: { uDark: dark }, with: { transparent: true, depthWrite: false, side: T.DoubleSide } })); disc.renderOrder = -59; disc.frustumCulled = false; g.add(hole, disc); return g },
]
/** The world of an act, r large. dark: 0 as on the map, to 1 as behind a board. */
export function world(act, r) { const dark = { value: 0 }, w = WORLDS[Math.min(act, WORLDS.length - 1)](r, dark); return { w, r, get dark() { return dark.value }, set dark(k) { dark.value = k } } }

const SEATS = [[1.05, 0.56], [1.45, 0.62], [0.40, 0.50]], WAY = -0.52 // act by act: how large it is behind a board, and how far from the middle its near edge lies, of the way to the rim; which way that is: an angle in the world, 0 the way the board's first row runs
/** Where it lies behind the board of a fight. aspect: of the page; turn: which way is right in the picture. Whichever way she lies, it lies in the corner over there. */
export function seat(act, aspect, turn = 0) { const [r, edge] = SEATS[Math.min(act, SEATS.length - 1)], x = Math.cos(WAY - turn), y = Math.sin(WAY - turn), far = Math.min(aspect / Math.max(Math.abs(x), 1e-3), 1 / Math.max(Math.abs(y), 1e-3)) * edge + r; return { x: x * far / aspect, y: -y * far, r } }
const v = new T.Vector3()
/** The disc a world takes up as it stands. */
export function discOf({ w, r }, cam) { const p = cam.projectionMatrix.elements; v.copy(w.position).applyMatrix4(cam.matrixWorldInverse); return { x: v.x * p[0] / -v.z - p[8], y: v.y * p[5] / -v.z - p[9], r: r * w.scale.x * p[5] / -v.z } }
/** It takes up this disc, behind everything else. */
export function hang({ w, r }, cam, disc) { const p = cam.projectionMatrix.elements, far = cam.far * 0.5; w.position.set(far * (disc.x + p[8]) / p[0], far * (disc.y + p[9]) / p[5], -far).applyMatrix4(cam.matrixWorld); w.scale.setScalar(disc.r * far / p[5] / r); w.updateMatrixWorld(true) }
