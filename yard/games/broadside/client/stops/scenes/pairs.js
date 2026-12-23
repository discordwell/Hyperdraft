// The second halves: somebody you met on the last road, and how it went for them.
import * as T from 'three'
import { GLSL, Geo, U, inset, lerp, many, rect, ring, rng, round, smooth } from '../../board/look/kit.js'
import * as S from '../../board/look/ships.js'
import { ball, someone } from '../cast.js'
import { coast, freeway } from '../ground.js'
import { cliff, film } from '../../board/look/road.js'

const flat = { d: 0, r: 0.8 }, WHITE = '#fffaf0', LEMON = '#ffd52e'
/** Everything that stands still, as one mesh. */
const still = (k, f, bake = { maxEdge: 0.9 }) => { const g = new Geo(); f(g); return k.add(many(g.bake(bake), 1)) }

/** Ships one behind the other along a path: a line that waits. The first stands at its start and looks back along it. */
function queue(path, kinds, colours, gap = 0.7) {
  const LONG = { van: 5.6, saloon: 6.8, tug: 4.4, barge: 8.8 }, list = []; let i = 1, used = 0, from = 0
  const at = (d) => { while (i < path.length - 1 && used + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]) < d) { used += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); i++ } const [a, b] = [path[i - 1], path[i]], q = (d - used) / Math.hypot(b[0] - a[0], b[1] - a[1]); return [lerp(a[0], b[0], q), lerp(a[1], b[1], q)] }
  kinds.forEach((kind, n) => { const L = LONG[kind], bow = at(from + 0.15 * L), stern = at(from + 0.85 * L); list.push({ kind, x: (bow[0] + stern[0]) / 2, z: (bow[1] + stern[1]) / 2, a: Math.atan2(bow[1] - stern[1], bow[0] - stern[0]), c: colours[n % colours.length], head: 0.3, brake: 0.8 }); from += L + gap })
  return S.fleet(list)
}
const bend = (pts, n = 14) => new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z))).getPoints(pts.length * n).map((p) => [p.x, p.z])

/** A necktie that was bought for somebody bigger. */
const tie = (c) => (g, at) => g.with(c, flat, () => g.at(0, at.shoulder - 0.02, 0.19, [-0.12, 0, 0], () => { g.box(0, -0.06, 0, 0.13, 0.1, 0.07, { bev: 0.02 }); for (const f of [[[-0.035, -0.06], [0.035, -0.06], [0.08, -0.46], [-0.08, -0.46]], [[-0.08, -0.46], [0.08, -0.46], [0, -0.56]]]) g.face(f.map(([x, y]) => [x, y, 0.03]), [0, 0, 1]) }))

/** One lemon, lying on its side. */
const lemon = (g, x, y, z, r, a = 0) => g.with(LEMON, { d: 0, r: 0.5, g: 0.2, t: -1 }, () => g.at(x, y, z, [0, a, Math.PI / 2], () => g.lathe([[0, -r * 1.45], [r * 0.28, -r * 1.25], [r * 0.8, -r * 0.75], [r, 0], [r * 0.8, r * 0.75], [r * 0.28, r * 1.25], [0, r * 1.45]], 10)))

/** A tugboat that has grown up: yellow, with lamps for eyes, as when it was small. Bow towards +X. look: where the eyes look */
function tug(g, look) {
  const r = rng(17), D = 1.8, YELLOW = '#ffcf2e', CORAL = '#ff6a5c', half = [[4.8, 0], [4.55, 1.15], [3.6, 2.0], [1.9, 2.4], [-2.8, 2.4], [-4.1, 1.9], [-4.6, 0.95]], plan = [...half, ...half.slice(1).reverse().map(([x, z]) => [x, -z])], rub = { c: '#5a4a86', r: 0.8, d: 0 }
  g.with('#43305f', { r: 0.6, d: 0 }, () => g.prism(plan.map(([x, z]) => [x * 0.86, z * 0.84]), 0.06, 0.6, { bev: 0, bb: 0.18 })); g.with(YELLOW, { r: 0.35, d: 0.3, g: 0.22, t: -1 }, () => g.prism(plan.map(([x, z]) => [x * 0.93, z * 0.93]), 0.5, D, { bev: 0, bb: 0.3, topOut: plan, top: { c: '#ffe3c4' } }))
  g.with(rub, () => { plan.forEach((p, i) => { const q = plan[(i + 1) % plan.length]; g.bar([p[0], D + 0.06, p[1]], [q[0], D + 0.06, q[1]], 0.24, 7); ball(g, p[0], D + 0.06, p[1], 0.24, 6) }); for (const s of [-1, 1]) for (const x of [-2.4, -0.8, 0.8]) g.at(x, 1.1, s * 2.36, [Math.PI / 2, 0, 0], () => g.lathe([[0.26, -0.14], [0.5, -0.14], [0.58, 0], [0.5, 0.14], [0.26, 0.14], [0.26, -0.14]], 14)) })
  for (const s of [-1, 1]) g.windows([-3.0, 0.62, s * 2.31], [4.8, 0, 0], [0, 0.2, 0], [0, 0, s], 30, 1, { rand: r, size: [0.08, 0.1] })
  g.with('#fff6e4', { r: 0.45, d: 0.2 }, () => { g.prism(round(-2.9, 1.5, -1.6, 1.6, 0.4, 2), D, D + 1.1, { bev: 0.1 }); g.prism(round(-1.1, 1.3, -1.3, 1.3, 0.35, 2), D + 1.1, D + 2.6, { bev: 0.06 }) }); g.lights(-2.6, 1.3, -1.6, 1.6, D + 0.2, 3, r, { rowH: 0.24, gap: 0.2, size: [0.09, 0.12] }); g.with(CORAL, { r: 0.4, d: 0 }, () => g.prism(round(-1.5, 1.75, -1.6, 1.6, 0.4, 2), D + 2.6, D + 2.95, { bev: 0.12, bb: 0.06 }))
  g.with({ c: '#8fc4ff', r: 0.06, m: 0.3, g: 0.4, d: 0 }, () => { for (const s of [-1, 1]) for (const x of [-0.5, 0.65]) g.box(x, D + 1.4, s * 1.31, 0.85, 0.85, 0.05, { bev: 0 }); for (const x of [-1.1, 1.31]) g.box(x, D + 1.4, 0, 0.05, 0.85, 1.9, { bev: 0 }) }); g.ink('#ffffff'); S.funnel(g, -2.05, D + 1.0, 0, 0.64, 2.9, { rake: 0.12, c: CORAL, band: '#fff6e4' })
  g.with('#b7a4ea', flat, () => { g.box(-3.6, D, 0, 0.4, 0.8, 0.4); g.bar([-3.6, D + 0.6, -0.6], [-3.6, D + 0.6, 0.6], 0.13, 6) }); S.crowd(g, 12, -4.0, -3.1, -1.3, 1.3, D, r); g.sides((s) => S.tyre(g, -4.3, 0.95, s * 0.95, 0.7, 0.8, { seg: 16 }))
  const l = Math.hypot(...look), [x, y, z] = look.map((q) => q / l); for (const s of [-1, 1]) { g.with({ c: '#ffffff', r: 0.2, g: 0.35, d: 0 }, () => ball(g, 3.1, D + 1.05, s * 1.0, 0.9, 16)); g.with('#2b1a4a', { r: 0.1, d: 0 }, () => ball(g, 3.1 + x * 0.52, D + 1.05 + y * 0.52, s * 1.0 + z * 0.52, 0.5, 12)); g.with('#ffffff', { r: 0.2, g: 1, d: 0 }, () => ball(g, 3.1 + x * 0.93, D + 1.32 + y * 0.93, s * 1.0 + z * 0.86 + 0.12, 0.13, 6)) }
  return g
}

/** A mug as big as a gasometer, full, on its saucer. a: where the handle points */
function mug(g, x, y, z, c, a) {
  g.at(x, y, z, a, () => {
    g.with(c, { r: 0.25, d: 0 }, () => g.lathe([[0.5, 0], [1.05, 0.1], [1.2, 0.2], [1.1, 0.2], [0.5, 0.1]], 22)); g.with('#ffffff', { r: 0.25, d: 0 }, () => { g.lathe([[0.5, 0.1], [0.72, 0.22], [0.8, 0.6], [0.8, 1.42], [0.76, 1.46], [0.7, 1.42], [0.7, 1.2]], 22); g.with(c, { r: 0.25, d: 0 }, () => g.lathe([[0.81, 0.62], [0.81, 0.95]], 22)); for (let i = 0; i < 6; i++) { const p = (q) => [0.74 + Math.sin(q) * 0.42, 0.78 - Math.cos(q) * 0.36, 0]; g.bar(p(i * 0.5236), p((i + 1) * 0.5236), 0.09, 6) } })
    g.with('#7d4a32', { r: 0.2, d: 0 }, () => g.lathe([[0, 1.3], [0.71, 1.3]], 20)); g.with('#d08a56', { r: 0.3, d: 0 }, () => g.lathe([[0.55, 1.305], [0.7, 1.305]], 20))
  })
}
/** The Hitchhiker's bag, as on the first road: teal, yellow straps, and somebody looking out where the zip is open. */
function duffel(c = '#22b3a4', band = '#ffc31f') {
  const g = new Geo(), R = 0.62, mid = 0.74, open = (x) => 0.44 * Math.sqrt(Math.max(0, 1 - (x / 0.6) ** 2)), skin = (x, a, r) => [x, R + Math.cos(a) * r, Math.sin(a) * r]
  g.with(c, { r: 0.85, d: 0 }, () => g.at(0, R, 0, [0, 0, Math.PI / 2], () => g.lathe([[0, -1.3], [0.4, -1.26], [0.57, -1.08], [R, -0.85], [R, 0.85], [0.57, 1.08], [0.4, 1.26], [0, 1.3]], 24)))
  g.with(band, { r: 0.7, d: 0 }, () => { for (const x of [-0.78, 0.78]) g.at(x, R, 0, [0, 0, Math.PI / 2], () => g.lathe([[R, -0.09], [R + 0.03, -0.08], [R + 0.03, 0.08], [R, 0.09]], 24)); const p = (i) => [-0.78 + 0.26 * i, 1.2 + Math.sin(i / 6 * Math.PI) * 0.42, -0.1]; for (let i = 0; i < 6; i++) g.bar(p(i), p(i + 1), 0.06, 6) })
  g.with('#3a1f5c', { r: 1, d: 0 }, () => { for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) { const x = -0.6 + i * 0.1, A = (x, q) => skin(x, mid + open(x) * (q / 1.5 - 1), R + 0.012); g.face([A(x, j), A(x + 0.1, j), A(x + 0.1, j + 1), A(x, j + 1)], [0, 0.7, 0.7]) } })
  g.with('#fff4e2', { r: 0.4, d: 0 }, () => { for (let i = 0; i <= 14; i++) for (const s of [-1, 1]) { const x = -0.7 + i * 0.1, a = mid + s * (open(x) + 0.03), [, y, z] = skin(x, a, R + 0.015); g.at(x, y, z, [a, 0, 0], () => g.box(0, 0, 0, 0.06, 0.03, 0.06, { bev: 0 })) } })
  for (const s of [-1, 1]) g.at(...skin(s * 0.18, mid, R), [mid - 0.5, 0, 0], () => { g.with({ c: '#fff26a', g: 1.1, r: 0.3, d: 0 }, () => ball(g, 0, 0, 0, 0.15, 12)); g.with('#2b1a4a', { r: 0.2, d: 0 }, () => g.scale(0.55, 1, 1, () => ball(g, 0, 0.09, 0.06, 0.09, 10))) })
  return many(g.bake({ ao: false }), 1)
}
const wriggle = (bag, t) => { const k = Math.max(0, Math.sin(t * 1.3)); bag.rotation.set(Math.sin(t * 17) * 0.07 * k, 0.2 + Math.sin(t * 13) * 0.08 * k, 0); bag.scale.set(1 + Math.sin(t * 19) * 0.04 * k, 1 - Math.sin(t * 19) * 0.07 * k, 1) }

const heart = (g, r, c = '#ff3f6c') => g.with(c, flat, () => { const p = Array.from({ length: 25 }, (_, i) => { const a = i / 24 * 6.2832; return [Math.sin(a) ** 3 * r, (0.8125 * Math.cos(a) - 0.3125 * Math.cos(2 * a) - 0.125 * Math.cos(3 * a) - 0.0625 * Math.cos(4 * a)) * r] }); for (let i = 0; i < 24; i++) g.face([[0, 0, 0], [...p[i], 0], [...p[i + 1], 0]], [0, 0, 1]) })
/** Sal's thumb: she never gets it quite clean. */
const thumb = (g, x, y, z) => g.with('#3a2458', flat, () => { for (let i = 1; i <= 4; i++) { const e = Array.from({ length: 15 }, (_, j) => { const a = -0.6 + j / 14 * (i === 4 ? 6.28 : 5.0); return [x + Math.cos(a) * 0.075 * i, y + Math.sin(a) * 0.1 * i, z] }); for (let j = 0; j < 14; j++) g.bar(e[j], e[j + 1], 0.02, 3) } })

/** Sal's tow truck: a cab, a flat back, and a crane that has pulled everybody out of something. Bow towards +X. */
export function towTruck(g) {
  const r = rng(23), hull = { c: '#f0702c', r: 0.36 }, plan = round(-4.2, 3.9, -1.6, 1.6, 0.45, 3)
  g.ink('#43305f').prism(plan.map(([x, z]) => [x * 0.95, z * 0.9]), 0.06, 0.5, { bb: 0.14, bev: 0 }); g.with(hull, () => { g.prism(plan, 0.4, 1.4, { bev: 0.1, bb: 0.1, top: { c: '#ffd9a8', r: 0.7 }, edge: { c: '#ffffff', d: 0 } }); g.prism(round(0.6, 3.6, -1.45, 1.45, 0.35, 3), 1.4, 3.1, { bev: 0.16, topOut: round(0.7, 3.0, -1.3, 1.3, 0.3, 3) }) })
  g.with({ c: '#8fc4ff', r: 0.06, m: 0.3, g: 0.5, d: 0 }, () => { g.at(3.36, 2.0, 0, [0, 0, 0.33], () => g.box(0, 0, 0, 0.08, 0.8, 2.3, { bev: 0 })); for (const s of [-1, 1]) g.box(1.9, 2.05, s * 1.4, 1.5, 0.6, 0.08, { bev: 0 }) })
  for (const s of [-1, 1]) { g.windows([-3.8, 0.6, s * 1.606], [7.2, 0, 0], [0, 0.55, 0], [0, 0, s], 44, 3, { rand: r }); for (let i = 0; i < 9; i++) g.with(i % 2 ? '#ffffff' : '#2b2450', flat, () => g.box(-3.6 + i * 0.45, 1.42, s * 1.45, 0.45, 0.2, 0.14, { bev: 0 })) }
  g.with({ c: '#ffb52e', g: 4, d: 0 }, () => { for (const z of [-0.7, 0.7]) g.box(1.8, 3.12, z, 0.5, 0.32, 0.6) }); g.with({ c: '#fff2c8', g: 3, d: 0 }, () => { for (const z of [-1, 1]) g.at(3.9, 0.95, z, [0, 0, -1.5708], () => g.lathe([[0.3, 0], [0.2, 0.14], [0, 0.18]], 12)) }); g.with('#f1f4fb', { m: 0.9, r: 0.15, d: 0 }, () => g.box(4.0, 0.35, 0, 0.35, 0.42, 3.4, { bev: 0.12, bb: 0.1 }))
  g.with('#ffc31f', { r: 0.4, d: 0 }, () => { g.box(-1.2, 1.4, 0, 1.5, 0.6, 1.8); for (const s of [-1, 1]) { g.bar([-0.8, 1.9, s * 0.7], [-4.4, 5.2, s * 0.16], 0.17, 6); g.bar([-2.4, 1.4, s * 0.8], [-2.6, 3.5, s * 0.42], 0.12, 6) } for (let i = 1; i < 5; i++) { const q = i / 5; g.bar([-0.8 - 3.6 * q, 1.9 + 3.3 * q, -0.7 + 0.54 * q], [-0.8 - 3.6 * q, 1.9 + 3.3 * q, 0.7 - 0.54 * q], 0.08, 5) } })
  g.with('#6b57a0', { m: 0.5, r: 0.35, d: 0 }, () => { g.bar([-4.4, 5.2, 0], [-4.4, 3.4, 0], 0.05, 5); for (let i = 0; i < 9; i++) { const p = (q) => [-4.4 + Math.sin(q) * 0.42, 2.98 + Math.cos(q) * 0.42, 0]; g.bar(p(i * 0.5), p((i + 1) * 0.5), 0.1, 6) } }); g.ink('#ffffff'); g.sides((s) => S.tyre(g, -4.0, 0.8, s * 0.75, 0.55, 0.75, { seg: 16 }))
}

// The sea at the height of the road: violet at your feet, gold further out, and the sun's road across it. Where it meets
// the sand (at z = uShore) it has a white edge that comes and goes.
const WATER = `varying vec3 vW; uniform float uShore, uGold; ${GLSL.head}
  void main(){ vec3 d = vW - cameraPosition; float far = length(d.xz); vec2 S = normalize(uSunDir.xz), D = d.xz/far, q = vec2(dot(vW.xz, vec2(-S.y, S.x)), dot(vW.xz, S)); float f = smoothstep(24.0, 190.0, far);
    float swell = texture2D(uNoise, q*vec2(0.006, 0.014) + uTime*vec2(0.001, 0.004)).r, a = texture2D(uNoise, q*vec2(0.022, 0.075) + uTime*vec2(-0.004, 0.012)).g, b = texture2D(uNoise, q*vec2(0.06, 0.21) - uTime*vec2(0.006, 0.02)).b, w = mix(a*0.45 + b*0.55, texture2D(uNoise, q*vec2(0.0035, 0.03) + uTime*vec2(0.0, 0.004)).g*0.6 + a*0.4, f);
    vec3 c = mix(vec3(0.24, 0.22, 0.62), vec3(0.72, 0.32, 0.60), smoothstep(0.0, 0.45, f + (swell-0.5)*0.25)); c = mix(c, vec3(1.0, 0.50, 0.30), smoothstep(0.25, 0.9, f)); c *= 0.80 + 0.42*w;
    float path = pow(max(0.0, dot(D, S)), mix(26.0, 14.0, uGold)); c = mix(c, vec3(1.0, 0.58, 0.16), path*(0.25 + 0.6*f)*(0.5 + 0.5*uGold)); float e = mix(0.68, 0.45, path*(0.55 + 0.45*f)); c += vec3(1.0, 0.74, 0.34)*smoothstep(e, e + 0.05, w)*(path*0.95 + 0.10 + 0.12*uGold*f);
    c = mix(c, vec3(1.0, 0.84, 0.44), smoothstep(0.9, 1.9, f + path*0.8)*0.75);
    float s = uShore + sin(vW.x*0.21)*0.7 + sin(vW.x*0.53 + 1.0)*0.3 - vW.z, r = 0.45*sin(uTime*0.9 + vW.x*0.12), n = texture2D(uNoise, vW.xz*0.13).r - 0.5; float foam = (1.0 - smoothstep(0.35, 0.6, abs(s - 0.5 - r + n))) + 0.65*(1.0 - smoothstep(0.08, 0.22, abs(s - 2.4 - r*0.6 + n*1.6))); c = mix(c, vec3(0.62, 0.80, 0.90), 0.6*(1.0 - smoothstep(0.0, 4.5, s))); c = mix(c, vec3(1.0, 0.95, 0.90), clamp(foam, 0.0, 1.0));
    gl_FragColor = vec4(c, 1.0); }`
export function water(k, y, { shore = 1e4, gold = 0 } = {}) {
  const m = new T.Mesh(new T.PlaneGeometry(1600, 1600).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: { ...U, uShore: { value: shore }, uGold: { value: gold } }, vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }', fragmentShader: WATER }))
  m.position.y = y; m.frustumCulled = false; return k.add(m)
}
/** A skin from a grid of points; paint(i, j) gives the ink of each face. */
const sheetOf = (g, xs, zs, h, paint) => { for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < zs.length - 1; j++) { const P = (a, b) => [xs[a], h(xs[a], zs[b]), zs[b]], N = (x, z) => [h(x - 0.1, z) - h(x + 0.1, z), 0.2, h(x, z - 0.1) - h(x, z + 0.1)], [a, b, c, d] = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], n = [a, b, c, d].map((p) => N(p[0], p[2])); g.with(paint(xs[i], zs[j]), { r: 0.95, d: 0 }, () => { g.tri(a, b, c, n[0], n[1], n[2]); g.tri(a, c, d, n[0], n[2], n[3]) }) } }

/** What he took with him for fifteen minutes. */
const rucksack = (g, at) => { g.with('#1fae9a', flat, () => g.prism(round(-0.3, 0.3, -0.5, -0.16, 0.09, 3), at.shoulder - 0.44, at.shoulder + 0.16, { bev: 0.06, bb: 0.05 })); g.with('#ffc31f', flat, () => g.at(-0.4, at.shoulder + 0.25, -0.33, [0, 0, -Math.PI / 2], () => g.lathe([[0, 0], [0.11, 0], [0.11, 0.8], [0, 0.8]], 10))); g.with('#138a7a', flat, () => { for (const s of [-1, 1]) { g.bar([s * 0.13, at.shoulder + 0.03, 0.06], [s * 0.14, at.shoulder - 0.14, 0.165], 0.032, 4); g.bar([s * 0.14, at.shoulder - 0.14, 0.165], [s * 0.15, at.shoulder - 0.34, 0.1], 0.032, 4) } }) }
/** A sailing boat, a long way out. */
function sail(g, c) { g.with('#8d3f7a', flat, () => g.prism([[1.5, 0], [0.7, 0.45], [-1.2, 0.45], [-1.2, -0.45], [0.7, -0.45]], 0, 0.5, { bev: 0.05 })); g.with(c, flat, () => { for (const f of [-1, 1]) { g.face([[-0.1, 0.7, 0.02 * f], [-1.4, 0.8, 0.02 * f], [-0.1, 4.0, 0.02 * f]], [0, 0, f]); g.face([[0.1, 0.7, 0.02 * f], [1.3, 0.75, 0.02 * f], [0.1, 3.3, 0.02 * f]], [0, 0, f]) } }) }
/** One of her shoes, toe to +X: red, with a heel as high as a house. */
function pump(g) {
  const side = [[1.0, 0], [1.08, 0.12], [0.98, 0.26], [0.62, 0.42], [0.3, 0.52], [-0.2, 0.78], [-0.52, 1.14], [-0.66, 1.1], [-0.68, 0.8], [-0.6, 0], [-0.5, 0], [-0.4, 0.58], [-0.1, 0.42], [0.34, 0.06], [0.5, 0]]
  g.with('#ff2f55', { r: 0.2, d: 0 }, () => g.at(0, 0, 0, [Math.PI / 2, 0, 0], () => g.prism(side.map(([x, y]) => [x, -y]), -0.2, 0.2, { bev: 0.06, bb: 0.06, both: true })))
}
/** Gloria's ship without Gloria: she is part of the hull there, so her corners are folded away. */
function emptyGloria() {
  const s = S.gloria({ body: '#f3ffe4' }), p = s.body.geometry.attributes.position, a = p.array; s.parts.scarf.visible = false
  for (let i = 0; i < a.length; i += 9) { const x = (a[i] + a[i + 3] + a[i + 6]) / 3, y = (a[i + 1] + a[i + 4] + a[i + 7]) / 3, z = (a[i + 2] + a[i + 5] + a[i + 8]) / 3; if (x > -0.695 && x < 0.05 && y > 1.19 && y < 2.3 && z > 0.1 && z < 1.2 && (z < 0.88 || y > 1.74)) for (let j = 3; j < 9; j++) a[i + j] = a[i + j - 3] }
  p.needsUpdate = true; return s
}
const gingham = (g, w, d, n, m, c, y = 0) => { for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) g.with((i + j) % 2 ? '#ffffff' : c, { r: 0.9, d: 0 }, () => g.box(-w / 2 + (i + 0.5) * w / n, y, -d / 2 + (j + 0.5) * d / m, w / n, 0.05, d / m, { bev: 0 })) }

/** Jo's postcard, standing on its lower edge: a beach, a palm tree and the sun. */
function postcard(g, w, h) {
  const at = (c, x0, x1, y0, y1, z = 0.03) => g.with(c, flat, () => g.box((x0 + x1) / 2 * w, y0 * h, z, (x1 - x0) * w, (y1 - y0) * h, 0.02, { bev: 0 })), glow = { r: 0.8, d: 0, g: 0.25, t: -1 }
  g.with('#ffffff', glow, () => g.box(0, 0, 0, w, h, 0.05, { bev: 0 })); at('#6fd0f0', -0.45, 0.45, 0.5, 0.92); at('#2f8fd8', -0.45, 0.45, 0.3, 0.5); at('#ffe08a', -0.45, 0.45, 0.08, 0.3)
  g.with('#ff8a2c', glow, () => g.at(w * 0.2, h * 0.68, 0.045, [Math.PI / 2, 0, 0], () => g.lathe([[w * 0.1, 0], [w * 0.1, 0.02], [0, 0.02]], 16))); g.with('#2f9a5a', flat, () => { const X = -w * 0.17, Y = h * 0.66; g.bar([X - w * 0.05, h * 0.2, 0.07], [X, Y, 0.07], w * 0.024, 5); for (const a of [0.2, 1.0, 2.1, 2.9, -0.5, 3.7]) g.bar([X, Y, 0.07], [X + Math.cos(a) * w * 0.17, Y + Math.sin(a) * h * 0.16, 0.07], w * 0.024, 5) })
}
/** A present as big as a house: paper, a ribbon both ways, a bow. */
function present(g, x, y, z, w, h, d, c, band, a = 0) {
  g.at(x, y, z, a, () => { g.with(c, { r: 0.45, d: 0, g: 0.1, t: -1 }, () => { g.box(0, 0, 0, w, h * 0.8, d, { bev: 0.02 }); g.box(0, h * 0.76, 0, w * 1.06, h * 0.24, d * 1.06, { bev: 0.04 }) }); g.with(band, { r: 0.35, d: 0, g: 0.1, t: -1 }, () => { g.box(0, -0.01, 0, w * 1.09, h * 1.02, d * 0.18, { bev: 0 }); g.box(0, -0.01, 0, w * 0.18, h * 1.02, d * 1.09, { bev: 0 }); const q = Math.min(w, d) * 0.3; ball(g, 0, h + q * 0.3, 0, q * 0.34, 8); for (const s of [-1, 1]) g.at(s * q * 0.75, h + q * 0.4, 0, [0, 0.3, s * 0.35], () => g.scale(1.3, 0.75, 0.6, () => ball(g, 0, 0, 0, q * 0.62, 10))) }) })
}
/** One toaster of four, with the toast up. */
function toaster(g, x, y, z, a = 0, s = 1) {
  g.at(x, y, z, a, () => g.scale(s, s, s, () => { g.with('#f1f4fb', { r: 0.16, m: 0.75, d: 0, g: 0.08, t: -1 }, () => g.prism(round(-0.62, 0.62, -0.36, 0.36, 0.2, 4), 0.08, 0.86, { bev: 0.14, bb: 0.05 })); g.with('#ff5f8f', toy, () => { g.prism(round(-0.66, 0.66, -0.4, 0.4, 0.2, 4), 0, 0.14, { bev: 0.03 }); g.box(0.68, 0.45, 0, 0.16, 0.1, 0.26) }); for (const q of [-0.15, 0.15]) { g.with('#4a3b78', toy, () => g.box(0, 0.85, q, 0.86, 0.02, 0.15, { bev: 0 })); g.with('#ffc46a', { r: 0.9, d: 0, g: 0.2, t: -1 }, () => slab(g, [[-0.34, 0.6], [0.34, 0.6], [0.34, 1.1], [0.4, 1.2], [0.34, 1.32], [-0.34, 1.32], [-0.4, 1.2], [-0.34, 1.1]], q - 0.05, q + 0.05)); g.with('#b5702a', toy, () => slab(g, [[-0.36, 1.3], [0.36, 1.3], [0.33, 1.37], [-0.33, 1.37]], q - 0.055, q + 0.055, { bev: 0 })) } g.with('#ff4f7f', toy, () => g.at(0, 0.48, 0.37, () => slab(g, hearts(0.17), 0, 0.03, { bev: 0 }))) }))
}
/** A folding chair in striped cloth. */
function folding(g, c) {
  g.with('#ffffff', { ...flat, g: 0.12, t: -1 }, () => { for (const s of [-1, 1]) { g.bar([s * 0.75, 0, 0.7], [s * 0.75, 2.4, -0.8], 0.06, 5); g.bar([s * 0.75, 0, -0.75], [s * 0.75, 1.1, 0.7], 0.06, 5) } })
  for (let i = 0; i < 6; i++) g.with(i % 2 ? '#ffffff' : c, { r: 0.9, d: 0, g: 0.12, t: -1 }, () => { const x = -0.6 + i * 0.24; g.box(x, 1.0, 0.05, 0.24, 0.06, 1.3, { bev: 0 }); g.at(x, 1.05, -0.45, [-0.42, 0, 0], () => g.box(0, 0, 0, 0.24, 1.4, 0.06, { bev: 0 })) })
}
/** A white garden chair that looks at +Z. */
function chair(g) { g.with('#ffffff', flat, () => { g.box(0, 0.78, 0, 1.0, 0.1, 0.95); for (const x of [-0.42, 0.42]) for (const z of [-0.4, 0.4]) g.bar([x, 0, z], [x, 0.8, z], 0.05, 5); for (const x of [-0.42, -0.14, 0.14, 0.42]) g.bar([x, 0.85, -0.42], [x, 1.9, -0.55], 0.045, 5); g.bar([-0.48, 1.9, -0.55], [0.48, 1.9, -0.55], 0.07, 6) }); g.with('#ff9dbd', flat, () => g.box(0, 0.88, 0.02, 0.84, 0.1, 0.8, { bev: 0.04 })) }

// ---------------------------------------------------------------- the newlyweds' ship, line for line the one in freeway.js: when that one can be called, this goes
const toy = { r: 0.55, d: 0 }, chrome = { c: '#f1f4fb', r: 0.12, m: 1, d: 0 }
const slab = (g, pts, z0, z1, o) => g.at(0, 0, 0, [Math.PI / 2, 0, 0], () => g.prism(pts.map(([x, y]) => [x, -y]), z0, z1, { bev: 0.03, ...o }))
const line = (g, pts, r, sides = 5) => { for (let i = 1; i < pts.length; i++) g.bar(pts[i - 1], pts[i], r, sides) }
const hearts = (r) => Array.from({ length: 26 }, (_, i) => { const a = i / 26 * Math.PI * 2; return [16 * Math.sin(a) ** 3 * r / 17, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * r / 17] })
export function weddingShip() {
  const g = new Geo(), r = rng(29), L = 4.3, D = 1.5, plan = [[L, -0.9], [L, 0.9], [L - 0.8, 1.55], [-3.9, 1.6], [-L, 1.2], [-L, -1.2], [-3.9, -1.6], [L - 0.8, -1.55]], pink = '#ff7fae'
  g.ink('#7a4fa0').prism(inset(plan, 0.2), 0.08, 0.5, { bb: 0.14, bev: 0 }); g.ink(WHITE, { r: 0.3, d: 0.3, g: 0.2, t: -1 }).prism(plan, 0.42, D, { bev: 0.14, bb: 0.1, top: { c: '#ffe6f0', r: 0.5 }, edge: { c: '#ffffff', d: 0 } }); g.with(pink, { r: 0.35, d: 0 }, () => { for (const s of [-1, 1]) g.bar([-3.9, 1.22, s * 1.6], [L - 0.8, 1.22, s * 1.56], 0.07, 5) })
  for (const s of [-1, 1]) g.windows([-3.6, 0.58, s * 1.6], [6.8, 0, 0], [0, 0.5, 0], [0, 0, s * 1], 30, 3, { rand: r, size: [0.09, 0.1] })
  g.ink(WHITE, { r: 0.4, d: 0.2, g: 0.2, t: -1 }).prism(rect(-3.1, 1.5, -1.36, 1.36), D - 0.02, 3.7, { bev: 0.16, topOut: rect(-2.9, 0.9, -1.22, 1.22), top: { c: '#ffc2d8' } }); g.with('#8fc4ff', { r: 0.06, m: 0.3, d: 0, g: 0.5 }, () => g.face([[1.47, 1.8, -1.15], [1.47, 1.8, 1.15], [1.0, 3.35, 1.05], [1.0, 3.35, -1.05]], [1, 0.4, 0]))
  for (const x of [-1.95, 0.05]) g.at(x, 1.72, 1.32, [-0.06, 0, 0], () => { g.with(pink, toy, () => g.box(0, 0, 0, 1.66, 1.62, 0.1, { bev: 0.04 })); g.with({ c: '#ffd98f', g: 0.35, d: 0, t: -1 }, () => g.box(0, 0.12, 0.04, 1.4, 1.36, 0.07, { bev: 0 })); g.with(WHITE, toy, () => g.box(0, -0.06, 0.12, 1.76, 0.16, 0.34)) })
  g.with(chrome.c, chrome, () => { g.box(L + 0.1, 0.44, 0, 0.3, 0.38, 2.7, { bev: 0.1, bb: 0.1 }); g.box(-L - 0.06, 0.44, 0, 0.22, 0.3, 2.6, { bev: 0.08, bb: 0.08 }) })
  g.with(pink, { r: 0.4, d: 0 }, () => { for (const s of [-1, 1]) g.bar([L - 0.1, D + 0.03, 0], [1.5, D + 0.1, s * 1.25], 0.1, 5); g.at(L - 0.75, D + 0.12, 0, () => { ball(g, 0, 0.3, 0, 0.26, 8); for (const s of [-1, 1]) g.at(0, 0.32, 0, [s * -0.3, 0, 0], () => { g.prism([[-0.16, 0], [0.16, 0], [0.3, s * 1.0], [-0.3, s * 1.0]], 0, 0.5, { bev: 0.12, bb: 0.12 }) }) }) })
  g.with(WHITE, toy, () => { g.bar([-1.5, 3.7, 0], [-1.5, 4.4, 0], 0.07, 5); g.bar([-0.5, 3.7, 0], [-0.5, 4.4, 0], 0.07, 5) }); g.with('#ff4f7f', { r: 0.35, d: 0, g: 0.25, t: -1 }, () => g.at(-1.55, 5.0, 0, [0, 0, 0.14], () => slab(g, hearts(1.0), -0.14, 0.14, { bev: 0.06 }))); g.with('#ffb3cd', { r: 0.35, d: 0, g: 0.25, t: -1 }, () => g.at(-0.35, 4.95, 0.12, [0, 0, -0.16], () => slab(g, hearts(0.86), -0.14, 0.14, { bev: 0.06 })))
  // flags from the roof to the stern, and streamers behind
  const gay = ['#ffc31f', '#5fc6e8', '#ff5f8f', '#7fd65a', '#ffffff'], flags = (a, b, m, sag) => { const at = (q) => [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q - Math.sin(q * Math.PI) * sag, a[2] + (b[2] - a[2]) * q]; g.with(WHITE, toy, () => line(g, Array.from({ length: 9 }, (_, i) => at(i / 8)), 0.02, 3)); for (let i = 0; i < m; i++) { const [x, y, z] = at((i + 0.5) / m); g.with(gay[i % 5], { r: 0.8, d: 0 }, () => g.at(x, y, z, () => slab(g, [[-0.17, 0], [0.17, 0], [0, -0.42]], -0.015, 0.015, { bev: 0 }))) } }
  g.with(WHITE, toy, () => { for (const s of [-1, 1]) g.bar([-4.1, D, s * 1.2], [-4.1, 3.4, s * 1.2], 0.045, 5); g.bar([L - 0.7, D, 1.3], [L - 0.7, 2.9, 1.3], 0.045, 5) }); flags([-2.8, 3.8, 1.15], [-4.1, 3.4, 1.2], 4, 0.2); flags([-2.8, 3.8, -1.15], [-4.1, 3.4, -1.2], 4, 0.2); flags([0.85, 3.8, 1.15], [L - 0.7, 2.9, 1.3], 7, 0.3)
  for (let i = 0; i < 6; i++) g.with(gay[i % 5], { r: 0.6, d: 0 }, () => line(g, Array.from({ length: 15 }, (_, j) => [-L - j * 0.2, 1.7 + 0.25 * (i % 3) + Math.sin(j * 0.85 + i * 1.3) * 0.2 - j * 0.035, -1.2 + i * 0.48 + Math.cos(j * 0.6 + i) * 0.12]), 0.055, 4))
  S.tyre(g, -4.0, 0.8, 0, 0.55, 0.6, { seg: 14 })
  const car = new T.Group(), body = many(g.bake({ maxEdge: 0.9 }), 1); car.add(body)
  const c = new Geo(); [[-1.3, 1.5, '#ff5f8f'], [-1.9, -0.7, '#5fc6e8'], [-2.6, 0.7, '#ffc31f'], [-3.3, -1.2, '#7fd65a'], [-3.5, 1.9, '#ff8a2c']].forEach(([x, z, ink], i) => { c.with(WHITE, toy, () => c.bar([0, 0.65, z * 0.4], [x, 0.45, z], 0.025, 4)); c.at(x, 0.42, z, [0, i * 0.7, Math.PI / 2 + 0.1], () => { c.with(chrome.c, { ...chrome, r: 0.25 }, () => c.lathe([[0, 0], [0.36, 0], [0.4, 0.06], [0.36, 0.12], [0.36, 0.98], [0.4, 1.04], [0.36, 1.1], [0.3, 1.06], [0, 1.06]], 14)); c.with(ink, toy, () => c.lathe([[0.375, 0.24], [0.375, 0.86]], 14)) }) })
  const cans = many(c.bake({ maxEdge: 0 }), 1); cans.position.set(-L, 0, 0); car.add(cans); return { car, cans }
}

export const PAIRS = {
  lemonadeTwo: { act: 'noon', tall: 12, aim: [2.6, 4.2, -5], pitch: 0.3, yaw: -0.28, bubble: 'left', build(k) {
    freeway(k, { deep: 28, lanes: 1, top: '#e6ecfa' }); k.you(-8.6, 5, 0)
    const X = 5, Z = -8.4, F = 0.72, awning = (g, w, d, y, out, drop) => { for (const [a, n, m] of [[0, w, d], [Math.PI / 2, d, w], [-Math.PI / 2, d, w]]) g.at(0, y, 0, a, () => { const c = Math.round(n / 0.3); for (let i = 0; i < c; i++) g.with(i % 2 ? '#ffffff' : LEMON, flat, () => { const p = -n / 2 + i * n / c, q = p + n / c; g.face([[p, 0, m / 2], [q, 0, m / 2], [q, -drop, m / 2 + out], [p, -drop, m / 2 + out]], [0, 1, 0.6]); g.face([[p, -drop, m / 2 + out], [q, -drop, m / 2 + out], [q, -drop - 0.09, m / 2 + out], [p, -drop - 0.09, m / 2 + out]], [0, 0, 1]) }) }) }
    still(k, (g) => {
      const r = rng(4)
      // nine stands, one on the other, as somebody of nine would build them
      for (let i = 0; i < 9; i++) g.at(X + [0, 0.1, -0.08, 0.06, 0.14, -0.05, 0.08, -0.1, 0.05][i], 0.3 + i * F, Z, [0, -0.1 + [0, 0.03, -0.04, 0.02, 0.05, -0.03, -0.05, 0.04, 0][i], 0], () => {
        const w = 4.6 - i * 0.1, d = 3.8 - i * 0.08; g.with(i % 2 ? '#fff3cf' : '#ffe27a', { r: 0.7, d: 0 }, () => g.box(0, 0, 0, w, F, d, { bev: 0 })); g.lights(-w / 2 + 0.1, w / 2 - 0.1, -d / 2, d / 2, 0.08, 2, r, { rowH: 0.17, gap: 0.17, size: [0.09, 0.1], lit: 0.5 }); awning(g, w, d, F, 0.34, 0.2)
      })
      // on the roof, the pitcher
      g.at(X, 0.3 + 9 * F, Z, () => {
        g.with('#ffffff', flat, () => g.box(0, 0, 0, 3.9, 0.16, 3.2)); g.with({ c: '#ffe04a', r: 0.12, d: 0, g: 0.35 }, () => g.lathe([[1.0, 0.16], [1.08, 0.3], [1.2, 1.7], [0, 1.7]], 22)); g.with({ c: '#e4f5ff', r: 0.08, d: 0 }, () => { g.lathe([[1.24, 1.7], [1.3, 2.3], [1.36, 2.34], [1.24, 2.34], [1.16, 1.7]], 22); g.lathe([[1.14, 0.12], [1.14, 0.3], [1.02, 0.3]], 22); const H = [[1.2, 2.05, 0], [1.95, 1.95, 0], [2.05, 1.2, 0], [1.75, 0.6, 0], [1.1, 0.5, 0]]; for (let i = 0; i < 4; i++) g.bar(H[i], H[i + 1], 0.13, 8) })
        g.with({ c: '#f2fbff', r: 0.05, d: 0 }, () => { for (const [x, z, a] of [[-0.4, 0.4, 0.4], [0.45, 0.1, 0.9], [-0.1, -0.5, 0.2]]) g.at(x, 1.55, z, [0.2, a, 0.15], () => g.box(0, 0, 0, 0.55, 0.5, 0.55)) }); for (let i = 0; i < 7; i++) g.with(i % 2 ? '#ffffff' : '#ff4f79', flat, () => g.bar([-0.2 - i * 0.14, 1.2 + i * 0.34, 0.3], [-0.34 - i * 0.14, 1.54 + i * 0.34, 0.3], 0.1, 8))
        g.at(0.85, 2.4, 0.75, [Math.PI / 2 - 0.1, 0, 0.3], () => { g.with(LEMON, flat, () => g.lathe([[0.62, -0.08], [0.66, 0], [0.62, 0.08]], 20)); g.with('#fff7cf', flat, () => g.lathe([[0, -0.07], [0.62, -0.07], [0.62, 0.07], [0, 0.07]], 20)); g.with('#ffe25c', flat, () => { for (let i = 0; i < 8; i++) { const a = i * 0.785; for (const y of [0.075, -0.075]) g.face([[Math.cos(a + 0.08) * 0.1, y, Math.sin(a + 0.08) * 0.1], [Math.cos(a + 0.08) * 0.54, y, Math.sin(a + 0.08) * 0.54], [Math.cos(a + 0.7) * 0.54, y, Math.sin(a + 0.7) * 0.54]], [0, y, 0]) } }) })
      })
      // the drawing of a lemon came along, and now it is three floors high
      g.at(X - 0.15, 4.35, Z + 2.28, [Math.PI / 2 - 0.05, 0, -0.04], () => {
        const drawn = (q, w) => Array.from({ length: 40 }, (_, i) => { const a = i / 40 * 6.28318, c = Math.cos(a), nub = Math.pow(Math.abs(c), 14) * 0.42, j = w * Math.sin(i * 2.7); return [c * (1.62 + nub) * q + j, Math.sin(a) * 1.2 * q + j] })
        g.with('#ffffff', flat, () => g.prism(rect(-1.75, 1.75, -1.3, 1.3), -0.04, 0.04, { bev: 0.02 })); g.at(0, 0.02, 0.06, -0.32, () => { g.with('#ff9a1f', { ...flat, g: 0.3, t: -1 }, () => g.prism(drawn(0.75, 0.025), 0.03, 0.05, { bev: 0 })); g.with('#ffdf2e', { ...flat, g: 0.4, t: -1 }, () => g.prism(drawn(0.68, 0.015), 0.05, 0.07, { bev: 0 })) }); g.with('#3fb868', flat, () => g.at(0.95, 0.05, -0.85, 0.5, () => g.prism([[-0.38, 0], [-0.14, -0.2], [0.2, -0.19], [0.52, 0], [0.2, 0.18], [-0.14, 0.18]], 0, 0.03, { bev: 0 })))
      })
      // the counter, and the boxes they stand on
      g.with('#ffb35c', { r: 0.8, d: 0 }, () => { g.box(0.6, 0.3, -2.9, 1.4, 0.8, 1.1); g.box(2.5, 0.3, -2.7, 1.4, 0.8, 1.1) }); for (let i = 0; i < 9; i++) lemon(g, 3.9 + (i % 3) * 0.5 + r() * 0.1, 0.54 + Math.floor(i / 6) * 0.38, -3.0 + Math.floor((i % 6) / 3) * 0.5, 0.26, r() * 3)
    })
    k.add(queue(bend([[9.6, -4.4], [13, -4.8], [17.5, -8], [17, -14], [10, -17.6], [0, -17.2], [-6, -13.4], [-14, -11.6], [-30, -12], [-60, -12]]), ['van', 'saloon', 'tug', 'van', 'saloon', 'tug', 'barge', 'van', 'saloon', 'tug', 'van', 'barge', 'saloon'], ['#ff8fb4', '#5fc6e8', '#e2304a', '#ffffff', '#9b7fe0', '#2fae7c', '#ff9a4a']))
    const girl = k.add(someone({ coat: '#ff5f9a', skin: '#ffc7a2', hair: '#c9803c', bun: 1 }, 0.6, 1.1, -2.9, { a: 0.1, s: 1.35, seed: 4, pose: 'point', held: tie('#2c62dc') })), boy = k.add(someone({ coat: '#39a7b8', skin: '#9c5d40', hair: '#2f2340', mop: 1 }, 2.5, 1.1, -2.7, { a: -0.25, s: 1.35, seed: 6, pose: 'hips', held: tie('#e2304a') }))
    return { says: girl.mouth, tick(t) { girl.nod(t); boy.nod(t + 1) } }
  } },
  tugboatsTwo: { act: 'noon', tall: 11.5, aim: [8.5, 2.9, 0.9], pitch: 0.32, yaw: -0.98, bubble: 'right', build(k) {
    freeway(k, { deep: 13, lanes: 2 }); k.you(-9.6, 5.5, 0)
    // five of them have gone by. The last has stopped to look at you, as he did when he was small, and is holding out a rope with a lifebuoy on it
    const five = k.add(many(tug(new Geo(), [1, 0, 0]).bake({ maxEdge: 1.1 }), 5)), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), one = new T.Vector3(1, 1, 1), P = new T.Vector3(), X = (i) => 14.4 + i * 9.8
    const last = k.add(many(tug(new Geo(), [1, 0.18, 0.25]).bake({ maxEdge: 1.1 }), 1)); last.position.set(4.6, 0, 3.0); last.rotation.y = -2.72
    const c = '#ff8a3c', J = new Geo(), A = [2.6, 2.4, 1.6], B = [-1.6, 6.0, 1.4], rope = Array.from({ length: 9 }, (_, i) => { const q = i / 8; return [lerp(A[0], B[0], q), lerp(A[1], B[1], q) + Math.sin(q * Math.PI) * 0.8, lerp(A[2], B[2], q)] }); J.with('#b7a4ea', flat, () => J.bar([A[0], 1.8, A[2]], B, 0.13, 7)); J.with(c, flat, () => { for (let i = 0; i < 8; i++) J.bar(rope[i], rope[i + 1], 0.1, 6); ball(J, ...B, 0.2, 8) }); k.add(many(J.bake({ ao: false }), 1))
    const L = new Geo(); L.with(c, flat, () => L.bar([0, 0, 0], [0, -1.6, 0], 0.11, 7)); L.at(0, -2.75, 0, [Math.PI / 2, 0, 0], () => { for (let i = 0; i < 8; i++) L.with(i % 2 ? '#ffffff' : '#ff3f5f', { r: 0.4, d: 0 }, () => L.lathe(Array.from({ length: 9 }, (_, j) => [0.9 + Math.cos(j * 0.7854) * 0.32, Math.sin(j * 0.7854) * 0.32]), 4, { from: i * 0.7854 + 0.39, to: (i + 1) * 0.7854 + 0.39 })) }); const buoy = k.add(many(L.bake({ ao: false }), 1)); buoy.position.set(...B)
    const moose = k.add(someone('moose', 5.2, 0, 7.7, { a: -1.05, pose: [[0.44, 0.1, 0.1], [0.12, -0.36, 0.05]] }))
    return { says: moose.mouth, tick(t, fx) {
      for (let i = 0; i < 5; i++) five.setMatrixAt(i, M.compose(P.set(X(i), Math.sin(t * 1.9 + i) * 0.08, 3.1 + Math.sin(i * 1.7) * 0.4), Q.setFromEuler(E.set(Math.sin(t * 1.9 + i * 1.7) * 0.03, Math.sin(i * 2.1) * 0.07, 0)), one)); five.instanceMatrix.needsUpdate = true
      last.rotation.x = Math.sin(t * 1.5) * 0.03; buoy.rotation.set(0, -0.9, Math.sin(t * 1.7) * 0.2); moose.nod(t)
      for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { const q = (t * 0.3 + j / 4 + i * 0.13) % 1; fx.puff({ x: X(i) - 2.4 - q * 1.6, y: 5.9 + q * 3, z: 3.1 }, 0.35 + q * 0.8, '#ffffff', { alpha: 0.7 * (1 - q), age: q, hot: 0, seed: (i * 4 + j) / 20 }) }
    } }
  } },
  bagTwo: { act: 'noon', tall: 10, aim: [2.4, 2.9, -3.4], pitch: 0.34, yaw: -0.24, bubble: 'left', build(k) {
    freeway(k, { deep: 19, lanes: 2, top: '#a5dc96' }); k.you(-7.4, 2.9, 0)
    still(k, (g) => g.at(4.2, 0.3, -5.4, -0.16, () => {
      const wood = { c: '#ffab62', r: 0.75, d: 0 }
      g.with(wood, () => { for (let i = 0; i < 5; i++) g.box(0, 2.75, -1.6 + i * 0.8, 9, 0.24, 0.72, { bev: 0.05 }); for (const s of [-1, 1]) for (const z of [2.75, 3.4]) g.box(0, 1.45, s * z, 9, 0.2, 0.58, { bev: 0.05 }) })
      g.with('#e8834a', { r: 0.8, d: 0 }, () => { for (const x of [-3.1, 3.1]) { g.box(x, 1.2, 0, 0.3, 0.26, 7.2); g.box(x, 2.5, 0, 0.3, 0.26, 3.8); for (const s of [-1, 1]) g.at(x + 0.28, 0, s * 2.5, [s * -0.5, 0, 0], () => g.box(0, 0, 0, 0.26, 3.05, 0.42)) } })
      for (let i = 0; i < 10; i++) { for (let j = 0; j < 6; j++) g.with((i + j) % 2 ? '#ffffff' : '#ff4f6a', { r: 0.9, d: 0 }, () => g.box(-2.7 + i * 0.6, 2.98, -1.7 + j * 0.68, 0.6, 0.05, 0.68, { bev: 0 })); for (let j = 0; j < 2; j++) g.with((i + j) % 2 ? '#ff4f6a' : '#ffffff', { r: 0.9, d: 0 }, () => g.box(-2.7 + i * 0.6, 2.35 - j * 0.68, 2.04, 0.6, 0.68, 0.05, { bev: 0 })) }
      mug(g, -2.3, 3.03, 0.5, '#39c6ff', Math.PI - 0.5); mug(g, 2.7, 3.03, 0.7, '#ffc31f', 0.4)
      // the flask it came out of, as tall as a lighthouse
      g.at(3.5, 3.03, -1.1, () => { const c = [{ c: '#e2304a' }, { c: '#ffffff' }, { c: '#2c62dc' }]; g.with({ c: '#e2304a', r: 0.35, d: 0 }, () => g.lathe([[0.72, 0], [0.76, 0.1], [0.76, 0.7], [0.76, 0.7], [0.76, 0.9], [0.76, 0.9], [0.76, 1.9], [0.76, 1.9], [0.76, 2.1], [0.76, 2.1], [0.76, 2.6], [0.5, 2.9]], 20, { inks: [c[0], c[0], c[1], c[1], c[0], c[0], c[2], c[2], c[1], c[1], c[0]] })); g.with('#f1f4fb', { r: 0.15, m: 0.9, d: 0 }, () => g.lathe([[0.5, 2.9], [0.5, 3.15], [0, 3.15]], 18)) })
    }))
    const man = k.add(someone('hitch', 0.45, 2.08, -2.95, { a: -0.1, s: 2, sit: true, pose: [[0.3, 0.3, 0.12], [0.12, -0.3, 0.12]] })), bag = duffel(), other = k.add(duffel('#e8683c', '#ffe0a0')); other.position.set(4.35, 3.32, -4.9); other.rotation.y = 0.2; k.ship.add(bag); bag.position.set(3.2, 2.0, 0.1)
    return { says: man.mouth, tick(t, fx) { man.nod(t, 0.5); wriggle(bag, t); for (const [x, z] of [[2.0, -4.6], [7.0, -5.1]]) for (let i = 0; i < 5; i++) { const q = (t * 0.32 + i / 5) % 1; fx.puff({ x: x + Math.sin(t + i * 2 + q * 4) * 0.22, y: 4.9 + q * 2.6, z }, 0.28 + q * 0.5, '#ffffff', { alpha: 0.75 * (1 - q), age: q, hot: 0, seed: i / 5 }) } } }
  } },
  letter: { act: 'noon', tall: 9.6, aim: [2, 5.2, 0], pitch: 0.3, yaw: 0.12, bubble: 'up', build(k) {
    freeway(k, { deep: 12, lanes: 3 }); k.you(-5.6, 3, 0).scale.setScalar(1.7)
    still(k, (g) => { g.at(10.6, 0.3, -5.8, Math.PI + 0.35, () => towTruck(g)); g.with('#fbe9cf', flat, () => g.box(-2.9, 3.75, 5.7, 2.5, 0.85, 1.2, { bev: 0.08, bb: 0.1 })); g.with('#2ab586', flat, () => g.box(-2.9, 4.55, 5.72, 2.7, 0.2, 1.34, { bev: 0.05 })) })
    // one eye is open for once
    const eye = (g, at) => { g.with('#ffffff', flat, () => ball(g, -0.078, at.mouth + 0.01, 0.145, 0.068, 8)); g.with('#2b1a4a', flat, () => ball(g, -0.07, at.mouth + 0.005, 0.2, 0.03, 6)); g.with('#fbf8ff', flat, () => g.at(-0.08, at.mouth + 0.12, 0.16, [0, 0, 0.3], () => g.box(0, 0, 0, 0.13, 0.03, 0.04, { bev: 0 }))) }
    const pell = someone({ coat: '#7d9a5c', skin: '#ffc7a2', hair: '#fbf8ff', tall: 1.14, wide: 0.78, bald: 1, bow: '#e2304a', shut: 1 }, 0, 0, 0, { a: 0.95, s: 2.8, pose: [[0, 0.02, 0.56], [0, 0.02, 0.56]], held: eye }), out = new T.Group(); out.add(pell); out.position.set(-2.9, 3.55, 5.7); out.rotation.x = 0.08; k.add(out)
    const p = new Geo(); p.with('#fffaf0', flat, () => p.box(0, 0, 0, 1.9, 2.4, 0.05, { bev: 0 })); p.with('#5b78d8', flat, () => { for (let i = 0; i < 5; i++) p.box(-0.1 + (i % 2) * 0.08, 1.98 - i * 0.24, 0.03, 1.3 - (i % 3) * 0.2, 0.07, 0.02, { bev: 0 }) }); p.at(-0.4, 0.45, 0.05, [0, 0, 0.12], () => heart(p, 0.36)); thumb(p, 0.5, 0.5, 0.05)
    const sheet = k.add(many(p.bake({ ao: false }), 1)); sheet.position.set(-0.3, 4.7, 6.7); sheet.rotation.set(-0.05, -0.2, 0.05)
    const sal = k.add(someone('sal', 5.6, 0.3, -2.4, { a: -0.4, s: 1.9, pose: [[-0.1, 0.16, 0.2], [-0.1, 0.16, 0.2]] })), H = new Geo(); H.at(0, 0, 0.08, () => heart(H, 0.42)); H.at(0, 0, -0.02, [0, Math.PI, 0], () => heart(H, 0.42)); const love = k.add(many(H.bake({ ao: false }), 1))
    return { says: [-2.9, 7.0, 5.7], tick(t) { pell.nod(t, 0.5); sheet.rotation.z = 0.05 + Math.sin(t * 2.3) * 0.03; sal.nod(t, 1.4); love.position.set(5.6 + Math.sin(t * 1.6) * 0.15, 3.3 + Math.sin(t * 2.2) * 0.12, -2.4); love.rotation.y = Math.sin(t * 1.3) * 0.35 } }
  } },
  beach: { act: 'sunset', tall: 11, aim: [1.5, 2.2, -5.2], pitch: 0.32, yaw: -0.3, bubble: 'left', build(k) {
    k.add(film(k.act, [rect(-90, 90, 0, 12)])); for (const z of [0.45, 11.55]) k.road.stroke([[-90, z], [90, z]], { w: 0.1, k: 0.9 }); k.road.stroke([[-90, 6], [90, 6]], { w: 0.1, style: 'dash', period: 3.6, k: 0.8 }); k.you(-8.0, 5.2, 0)
    const shore = -11.5, h = (x, z) => z > -1 ? 0.3 : 0.3 - 1.0 * smooth(-1, shore - 3, z) + Math.sin(x * 0.5 + z * 0.8) * 0.05 * smooth(-1, -4, z); water(k, -0.42, { shore })
    still(k, (g) => {
      const xs = Array.from({ length: 81 }, (_, i) => -80 + i * 2), zs = Array.from({ length: 17 }, (_, i) => -0.05 - i); sheetOf(g, xs, zs, h, (x, z) => { const s = shore + Math.sin(x * 0.21) * 0.7 + Math.sin(x * 0.53 + 1) * 0.3; return z < s + 1.2 ? '#e3a88c' : z < s + 2.4 ? '#f3c694' : '#ffe0a0' }); g.with('#f6d79c', flat, () => g.face([[-80, 0.3, -0.05], [80, 0.3, -0.05], [80, -0.7, -0.05], [-80, -0.7, -0.05]], [0, 0, 1]))
      for (const [x, z, a] of [[-0.5, -11.7, 0.5], [0.9, -11.2, -0.1]]) g.at(x, h(x, z), z, a, () => pump(g))
      // a parasol, a towel and a ball
      g.at(11.4, -0.4, -10.4, [0.05, 0, -0.16], () => { g.with(WHITE, flat, () => g.bar([0, 0, 0], [0, 4.7, 0], 0.09, 7)); for (let i = 0; i < 12; i++) g.with(i % 2 ? '#ffffff' : '#ff5f7a', flat, () => g.lathe([[2.5, 3.5], [2.2, 4.0], [1.3, 4.5], [0, 4.7]], 2, { from: i * 0.5236, to: (i + 1) * 0.5236 })) }); g.at(9.4, -0.1, -9.4, 0.3, () => { for (let i = 0; i < 6; i++) g.with(i % 2 ? '#ffffff' : '#39b7c8', flat, () => g.box(-1.25 + i * 0.5, 0, 0, 0.5, 0.06, 1.5, { bev: 0 })) })
    }, { maxEdge: 0, cell: 0.14 })
    const glo = emptyGloria(), X = 5.6, Z = -4.7, A = Math.PI - 0.1; k.add(glo); glo.place(X, Z, A).position.y = 0.26; glo.lamps({ head: 0.2, left: 0, right: 0 })
    still(k, (g) => g.at(X, 0.26, Z, -A, () => g.at(3.7, 1.66, 0, () => {
      gingham(g, 3.6, 2.6, 9, 6, '#ff4f6a')
      g.at(-1.0, 0.05, -0.2, 0.25, () => { g.with('#e9a45c', { r: 0.9, d: 0 }, () => { g.prism(round(-0.62, 0.62, -0.42, 0.42, 0.12, 2), 0, 0.75, { bev: 0.04, taper: -0.06 }); g.at(0, 0.75, -0.44, [-0.9, 0, 0], () => g.prism(round(-0.66, 0.66, 0, 0.9, 0.12, 2), 0, 0.1, { bev: 0.03 })); for (let i = 0; i < 7; i++) { const p = (q) => [Math.cos(q) * 0.64, 0.7 + Math.sin(q) * 0.7, 0]; g.bar(p(i * 0.4488), p((i + 1) * 0.4488), 0.05, 5) } }); g.with('#ffffff', flat, () => g.box(0, 0.7, 0.1, 1.1, 0.12, 0.7)) })
      g.at(0.35, 0.05, -0.55, () => { g.with('#2fae7c', { r: 0.15, d: 0 }, () => g.lathe([[0.2, 0], [0.24, 0.1], [0.24, 0.85], [0.09, 1.15], [0.09, 1.45]], 12)); g.with('#ffd23f', { r: 0.3, m: 0.5, d: 0 }, () => g.lathe([[0.11, 1.3], [0.12, 1.62], [0, 1.66]], 10)); g.with('#ffffff', flat, () => g.lathe([[0.25, 0.3], [0.25, 0.65]], 12)) })
      g.at(0.75, 0.05, 0.45, () => { g.with('#ffffff', { r: 0.3, d: 0 }, () => g.lathe([[0.3, 0], [0.62, 0.08], [0.6, 0.12], [0, 0.1]], 18)); g.with('#ff9dbd', flat, () => g.lathe([[0.42, 0.1], [0.44, 0.45], [0.38, 0.52], [0, 0.55]], 16)); g.with('#fff4e2', flat, () => g.lathe([[0.445, 0.22], [0.445, 0.34]], 16)); g.with('#e2304a', { r: 0.2, d: 0 }, () => ball(g, 0, 0.63, 0, 0.12, 8)) })
      for (const z of [0.05, 0.75]) g.at(-0.2, 0.05, z, () => g.with('#dff4ff', { r: 0.05, d: 0 }, () => g.lathe([[0.16, 0], [0.03, 0.04], [0.03, 0.3], [0.15, 0.42], [0.14, 0.66]], 10)))
    })))
    const lady = k.add(someone('gloria', 2.2, -0.75, -13.4, { a: 2.75, s: 1.9, pose: 'hips' })), ticket = (g, at) => g.at(0, at.shoulder + 0.62, 0.1, [-0.1, 0, 0.12], () => { g.with('#ffd23f', { r: 0.8, d: 0, g: 0.35, t: -1 }, () => g.box(0, -0.26, 0, 0.5, 0.66, 0.02, { bev: 0 })); g.with('#b5702a', flat, () => { for (const [y, a, b] of [[0.26, -0.17, 0.17], [0.14, -0.17, 0.07], [0.03, -0.17, 0.14]]) g.box((a + b) / 2, y, 0.02, b - a, 0.04, 0.02, { bev: 0 }) }); g.with('#e8344c', flat, () => ball(g, 0.1, -0.12, 0.02, 0.07, 8)) })
    const moose = k.add(someone('moose', -3.4, 0.3, -2.2, { a: 0.3, pose: [[-0.02, 0.4, 0.06], [-0.02, 0.4, 0.06]], held: ticket }))
    return { says: moose.mouth, tick(t) { moose.nod(t, 2); lady.nod(t, 0.4) } }
  } },
  sea: { act: 'sunset', tall: 10.5, aim: [0.6, 3.9, 0.6], pitch: 0.26, yaw: -0.8, bubble: 'right', build(k) {
    // everything stands on a cape: u is to the right, v is away from you, towards the sun
    const c = Math.cos(0.8), s = Math.sin(0.8), at = (u, v) => [u * c + v * s, u * s - v * c], C = [3, -27], arc = (R, n = 56) => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(Math.PI * 1.02, -0.06, i / n); return at(C[0] + Math.cos(a) * R * 1.35, C[1] + Math.sin(a) * R) })
    water(k, -13, { gold: 1 })
    const edge = arc(32.5), g = new Geo(), r = rng(6); g.ink('#d98aa8', { r: 0.95, d: 0 }).prism([...edge], -0.9, 0.1, { bev: 0.1, top: { c: '#c9c884', r: 0.95, d: 0 }, edge: { c: '#f3e6b0', d: 0 } }); k.add(many(g.bake({ maxEdge: 1.4, cell: 0.16 }), 1), cliff(edge, { side: -1 }))
    k.add(film(k.act, [[...arc(29.5), ...arc(18).reverse()]], { y: 0.16, thick: 0 })); k.road.position.y = 0.16; for (const R of [29.1, 18.4]) k.road.stroke(arc(R), { w: 0.1, k: 0.9 }); k.road.stroke(arc(23.7), { w: 0.1, style: 'dash', period: 3.6, k: 0.8 })
    const far = new Geo(); for (const [u, v, q, c] of [[13, 74, 1, '#ff5f7a'], [-19, 96, 1.2, '#ffffff'], [27, 120, 1.3, '#ffffff'], [5, 150, 1.5, '#ff9a4a'], [-42, 130, 1.4, '#9b7fe0']]) { const [x, z] = at(u, v); far.at(x, -13, z, 0.5, () => far.scale(q * 1.5, q * 1.5, q * 1.5, () => sail(far, c))) } k.add(many(far.bake({ ao: false }), 1))
    const [x, z] = at(-4.2, -0.4); k.you(x, z, 0.8 - 0.05).position.y = 0.14
    const wes = k.add(someone('wes', 0, 0, 0, { a: -0.8, s: 1.9, pose: 'up', held: rucksack })); k.ship.updateMatrixWorld(true); const top = new T.Vector3(1.0, 5.32, 0).applyMatrix4(k.ship.matrixWorld); wes.position.copy(top)
    return { says: [top.x, top.y + 2.0, top.z], tick(t) { wes.rotation.z = Math.sin(t * 2.1) * 0.05 } }
  } },
  house: { act: 'sunset', tall: 11, aim: [2.2, 3.0, -4.1], pitch: 0.3, yaw: -0.3, bubble: 'left', build(k) {
    coast(k, { deep: 13, top: '#c4d083' }); k.you(-8.4, 5.2, 0)
    still(k, (g) => {
      const r = rng(3), wall = { r: 0.75, d: 0 }, white = { r: 0.75, d: 0, g: 0.34, t: -1 }
      g.at(6.4, 0.28, -7.4, -0.12, () => {
        // two white gables and a chimney; the door stands open and the lamp is lit
        const gable = (x, z, w, d, h, top) => g.at(x, 0, z, () => { g.with('#fff6ea', white, () => { g.box(0, 0, 0, w, h, d, { bev: 0 }); for (const s of [-1, 1]) g.tri([-w / 2, h, s * d / 2], [w / 2, h, s * d / 2], [0, top, s * d / 2], [0, 0, s]) }); for (const s of [-1, 1]) { const e = 0.45, X = s * (w / 2 + e), Y = h - e * (top - h) / (w / 2); g.with('#ff8a6b', { r: 0.75, d: 0, g: 0.12, t: -1 }, () => { g.face([[X, Y + 0.16, -d / 2 - 0.35], [X, Y + 0.16, d / 2 + 0.35], [0, top + 0.2, d / 2 + 0.35], [0, top + 0.2, -d / 2 - 0.35]], [s, 1, 0]); for (let i = 1; i < 8; i++) { const q = i / 8; g.bar([X * (1 - q), lerp(Y, top, q) + 0.19, -d / 2 - 0.35], [X * (1 - q), lerp(Y, top, q) + 0.19, d / 2 + 0.35], 0.045, 4) } }); g.with('#ffffff', wall, () => g.face([[X, Y - 0.06, d / 2 + 0.36], [X, Y + 0.17, d / 2 + 0.36], [0, top + 0.21, d / 2 + 0.36], [0, top - 0.08, d / 2 + 0.36]], [0, 0, 1])) } })
        gable(2.4, -0.6, 4.6, 4.6, 3.1, 5.2); gable(-1.4, 0, 4.4, 5.4, 3.7, 6.3)
        g.with('#fff6ea', white, () => g.box(3.6, 3.6, -1.2, 0.8, 2.6, 0.8)); g.with('#ff7d6b', wall, () => g.box(3.6, 6.2, -1.2, 1.0, 0.24, 1.0))
        g.with('#f0e2ff', wall, () => { g.box(-1.4, 0, 3.3, 2.6, 0.18, 1.3); g.box(-1.4, 0, 2.95, 2.2, 0.34, 0.7) }); g.with('#fff4e2', wall, () => g.box(-1.4, 0.3, 2.68, 1.9, 2.75, 0.12)); g.with({ c: '#ffcf7a', g: 1.5, d: 0 }, () => g.box(-1.4, 0.34, 2.72, 1.5, 2.45, 0.05, { bev: 0 })); g.with('#c9824a', flat, () => g.box(-1.4, 0.34, 2.76, 1.5, 0.05, 0.05, { bev: 0 }))
        g.at(-2.15, 0.34, 2.8, -2.0, () => { g.with('#2f8fd8', { r: 0.4, d: 0 }, () => { g.box(0.75, 0, 0, 1.5, 2.45, 0.12); for (const y of [0.2, 1.3]) for (const s of [-1, 1]) g.box(0.75, y, s * 0.06, 1.1, 0.9, 0.04) }); g.with('#ffd98a', { m: 0.8, r: 0.2, d: 0 }, () => { for (const s of [-1, 1]) ball(g, 1.32, 1.15, s * 0.14, 0.09, 8) }) })
        const pane = (x, y, z, w = 1.2, h = 1.4) => { g.with('#ffffff', wall, () => g.box(x, y, z, w + 0.24, h + 0.24, 0.1)); g.with({ c: '#ffd98f', g: 1.1, d: 0 }, () => { for (const s of [-1, 1]) for (const q of [0, 1]) g.box(x + s * w / 4, y + 0.12 + q * h / 2, z + 0.06, w / 2 - 0.08, h / 2 - 0.06, 0.03, { bev: 0 }) }); g.with('#2f8fd8', wall, () => { for (const s of [-1, 1]) g.box(x + s * (w / 2 + 0.46), y + 0.02, z, 0.55, h + 0.2, 0.12) }); g.with('#c97a4a', wall, () => g.box(x, y - 0.32, z + 0.18, w + 0.3, 0.32, 0.36)); for (let i = 0; i < 7; i++) g.with(['#ff5f8f', '#ffffff', '#ffc31f'][i % 3], flat, () => ball(g, x - w / 2 + i * w / 6, y + 0.08, z + 0.22, 0.13, 6)) }
        pane(2.9, 1.25, 1.72, 1.5, 1.3); g.at(-1.4, 4.4, 2.72, [Math.PI / 2, 0, 0], () => { g.with('#ffffff', wall, () => g.lathe([[0.62, 0], [0.62, 0.1], [0, 0.1]], 20)); g.with({ c: '#ffd98f', g: 1.1, d: 0 }, () => g.prism(Array.from({ length: 10 }, (_, i) => { const a = i * 0.6283 + 1.5708, q = i % 2 ? 0.2 : 0.46; return [Math.cos(a) * q, -Math.sin(a) * q] }), 0.1, 0.14, { bev: 0 })) })
      })
      // stones from the kerb to the step, and her roses
      for (let i = 0; i < 5; i++) g.with('#fff2dc', wall, () => g.prism(ring(0.55, 9, 5.9 - i * 0.12 + (i % 2) * 0.25, -0.9 - i * 0.75).map(([x, z]) => [x, z]), 0.24, 0.34, { bev: 0.04 }))
      for (const [x, z] of [[2.4, -4.6], [3.1, -4.3], [7.3, -4.7], [8.1, -5.2], [9.2, -5.3], [10.4, -5.3], [11.2, -5.9]]) g.at(x, 0.28, z, () => { g.with('#4fb878', flat, () => ball(g, 0, 0.42, 0, 0.55, 8)); for (let i = 0; i < 9; i++) { const a = i * 2.4, e = 0.2 + r() * 1.0; g.with(i % 3 ? '#ff5f8f' : '#ffffff', flat, () => ball(g, Math.cos(a) * Math.cos(e) * 0.55, 0.42 + Math.sin(e) * 0.55, Math.sin(a) * Math.cos(e) * 0.55, 0.13, 6)) } })
      // the table, laid for two; the good cups, and the post on the teapot
      g.at(0.6, 0.28, -2.7, () => {
        g.with('#fff6ee', { ...white, r: 0.85, g: 0.28 }, () => { g.lathe([[1.62, 0.52], [1.6, 1.2], [1.56, 1.26], [0, 1.26]], 26); for (let i = 0; i < 26; i++) { const a = i * 0.24166; g.bar([Math.cos(a) * 1.6, 1.2, Math.sin(a) * 1.6], [Math.cos(a) * 1.68, 0.5, Math.sin(a) * 1.68], 0.06, 4) } g.lathe([[0.6, 0], [0.2, 0.2], [0.16, 0.6]], 12) }); g.with('#ff9dbd', { r: 0.85, d: 0 }, () => g.lathe([[1.69, 0.5], [1.665, 0.66]], 26))
        g.at(-0.25, 1.27, -0.6, () => g.scale(1.35, 1.35, 1.35, () => { const pot = { r: 0.18, d: 0 }; g.with('#39b7c8', pot, () => { g.lathe([[0.3, 0], [0.52, 0.16], [0.6, 0.42], [0.5, 0.7], [0.26, 0.86], [0, 0.9]], 20); g.bar([0.5, 0.35, 0], [0.98, 0.82, 0], 0.12, 8); for (let i = 0; i < 6; i++) { const p = (q) => [-0.5 - Math.sin(q) * 0.36, 0.45 - Math.cos(q) * 0.3, 0]; g.bar(p(i * 0.5236), p((i + 1) * 0.5236), 0.07, 6) } }); g.with('#ffd23f', pot, () => ball(g, 0, 0.98, 0, 0.12, 8)); g.with('#ffffff', pot, () => g.lathe([[0.605, 0.36], [0.605, 0.5]], 20)) }))
        g.at(0.35, 1.28, 0.22, [-0.3, -0.12, 0], () => postcard(g, 1.55, 1.05))
        for (const [x, z] of [[-1.05, 0.7], [1.3, 0.85]]) g.at(x, 1.27, z, () => g.scale(1.3, 1.3, 1.3, () => { g.with('#ff9dbd', { r: 0.2, d: 0 }, () => g.lathe([[0.16, 0], [0.4, 0.05], [0.42, 0.08], [0, 0.05]], 16)); g.with('#ffffff', { r: 0.2, d: 0 }, () => g.lathe([[0.12, 0.07], [0.24, 0.16], [0.28, 0.42], [0.25, 0.42], [0.22, 0.32], [0, 0.32]], 14)); g.with('#ffd23f', { r: 0.2, m: 0.6, d: 0 }, () => { g.lathe([[0.285, 0.38], [0.285, 0.43]], 14); g.bar([0.26, 0.34, 0], [0.4, 0.28, 0], 0.035, 5); g.bar([0.4, 0.28, 0], [0.24, 0.16, 0], 0.035, 5) }) }))
        for (const [x, z, a] of [[-1.9, -1.6, 0.75], [2.4, -1.3, -0.9]]) g.at(x, 0, z, a, () => chair(g))
      })
    }, { maxEdge: 1.1, cell: 0.12 })
    const jo = k.add(someone('jo', -2.7, 0.28, -1.3, { a: 0.5, s: 1.9, pose: 'point' }))
    return { says: jo.mouth, tick(t, fx) { jo.nod(t); for (let i = 0; i < 6; i++) { const q = (t * 0.25 + i / 6) % 1; fx.puff({ x: 10.2 + q * 1.6, y: 6.9 + q * 3, z: -9.0 }, 0.3 + q * 0.8, '#fff6ea', { alpha: 0.7 * (1 - q), age: q, hot: 0, seed: i / 6 }) } } }
  } },
  newlywedsTwo: { act: 'sunset', tall: 10.5, aim: [2.6, 2.7, -3.6], pitch: 0.3, yaw: -0.24, bubble: 'up', build(k) {
    coast(k, { deep: 13, top: '#d8c98e' }); k.you(-9.8, 5.2, 0)
    const { car, cans } = weddingShip(); car.position.set(8.8, 0.28, -7.7); car.rotation.y = 0.16; k.add(car)
    still(k, (g) => {
      // a wall along the drop, to lean on and look
      g.with('#fff2e4', { r: 0.8, d: 0, g: 0.1, t: -1 }, () => { for (const y of [0.42, 1.12]) g.box(3, y, -11.2, 30, 0.2, 0.3, { bev: 0.04 }); for (let i = 0; i < 38; i++) g.at(-11.6 + i * 0.79, 0.28, -11.2, () => g.lathe([[0.1, 0.2], [0.17, 0.42], [0.08, 0.84]], 7)) })
      // what they got
      present(g, 11.1, 0.28, -3.0, 2.6, 2.0, 2.0, '#ff7fae', '#ffffff', -0.2); present(g, 13.7, 0.28, -3.7, 2.0, 2.9, 1.8, '#5fc6e8', '#ffc31f', 0.15); present(g, 8.7, 0.28, -3.5, 1.7, 1.5, 1.6, '#ffc31f', '#e8344c', 0.25); present(g, 10.8, 2.28, -3.1, 1.6, 1.3, 1.5, '#7fd65a', '#ffffff', 0.3); present(g, 9.4, 0.28, -1.4, 1.2, 0.8, 1.0, '#9b7fe0', '#ffc31f', -0.35); present(g, 12.7, 0.28, -1.5, 1.4, 1.1, 1.2, '#e8344c', '#ffffff', 0.2); present(g, 13.6, 3.18, -3.7, 1.2, 0.8, 1.1, '#ffffff', '#ff5f8f', -0.2); present(g, 15.8, 0.28, -2.2, 1.6, 1.3, 1.4, '#2fae7c', '#ffffff', -0.1)
      // the first four they opened
      toaster(g, 3.0, 0.28, -1.3, -0.1); toaster(g, 4.8, 0.28, -1.2, 0.08); toaster(g, 6.6, 0.28, -1.05, -0.05)
      for (const [x, z, a, c] of [[-2.1, -2.7, 0.3, '#ff8fb4'], [0.3, -3.1, 0.05, '#5fc6e8']]) g.at(x, 0.28, z, a, () => folding(g, c))
    })
    const bride = k.add(someone('bride', -2.08, 1.42, -2.6, { a: 0.3, s: 1.8, sit: true, pose: 'wave' })), groom = k.add(someone('groom', -4.6, 0.28, -4.2, { a: 0.1, s: 2.0, pose: [[0.02, -0.2, 0.3], [0.02, -0.2, 0.3]], held: (g, at) => toaster(g, 0, at.shoulder - 0.42, 0.36, 0, 0.34) }))
    return { says: groom.mouth, tick(t) { groom.nod(t); bride.rotation.z = Math.sin(t * 3) * 0.05; cans.rotation.y = Math.sin(t * 1.4) * 0.03 } }
  } },
}
