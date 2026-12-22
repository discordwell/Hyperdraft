// hulls.js: the ships that sail against her, and the few that sail for her. What they are made of, seen from the table: a hull is twenty points long there,
// so each is one outline, one light and what it leaves behind it on the ice. Bow to +x, port -z, one unit twenty metres, the ice at y = 0.
// THEIRS IS COLD, HERS IS WARM. Every lamp of a stranger is white, mint, blue or violet; gold belongs to her and to her tug; the red of a warning belongs to nobody.
import * as T from 'three'
import { Quads } from './light.js'
import { shape } from './shape.js'

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
export const rnd = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5; return s - Math.floor(s) }
const both = (o) => [...o, ...o.slice().reverse().map(([x, z]) => [x, -z])], PI = Math.PI

/** the lamps and the drives. `ice`: what a ship's own lamps give to the ice round it */
export const COLD = { lamp: '#e2f3ff', drive: '#58b4ff', ice: '#6fb2ff' }, WARM = { lamp: '#ffe0ae', drive: '#ffab52', ice: '#ffd8a4' }
const MINT = { lamp: '#d6fff0', drive: '#4be0c0', ice: '#62dcc0' }, VIOLET = { lamp: '#eae4ff', drive: '#9a8cff', ice: '#9d92ff' }

// ---------------------------------------------------------------- the shapes. hue(colour, how much it shines by itself)
const hue = (g, c, shine = 0) => { g.K = { c: new T.Color(c), r: 0, m: 0, g: shine, d: 0, t: 0 }; return g }
const hull = (g, o, top, { paint = '#8fb2d6', deck = '#d9e8f6', low = -1.2 } = {}) => { hue(g, paint, 0.1).prism(both(o), low, top, { bev: 0.5 }); hue(g, deck, 0.2).prism(both(o.map(([x, z]) => [x * 0.93, Math.max(0, z - 0.75)])), top, top + 0.25, { bev: 0 }) }
const SHAPES = {
  /** the bar of a toll gate, swung out across the way, and a small boat that carries it */
  toll(g) {
    hull(g, [[-8.5, 2.2], [-7.6, 3.1], [2.5, 3.1], [8, 0.9]], 2, { paint: '#4a78ad' }); hue(g, '#f4faff', 0.5).box(-4, 2, 0, 4.4, 3.4, 4)
    for (let i = 0; i < 7; i++) hue(g, i % 2 ? '#28538c' : '#f2faff', i % 2 ? 0.1 : 1.5).box(3.4, 4.4, (i - 3) * 3.9, 2, 1.1, 3.9, { bev: 0 }); hue(g, '#c9dcf0', 0.3).box(3.4, 1.8, 0, 2.6, 3, 2.6)
  },
  /** a racing boat: one long knife, and a small float out on each side of it to keep it upright */
  chaser(g) {
    hull(g, [[-12, 1.5], [-10.5, 2.1], [2, 1.9], [13.5, 0.15]], 2.3, { paint: '#5fc4b0', deck: '#e8fff8' }); hue(g, '#f4fffb', 0.7).prism(both([[-7, 1.1], [-5.6, 1.5], [-0.6, 1.2], [2, 0.3]]), 2.3, 4.6, { bev: 0.4, taper: 0.3 })
    g.sides((s) => { hue(g, '#e4fff6', 0.4).prism([[-6, 6.9], [-5, 7.8], [2, 7.7], [5, 7], [1, 6.6]].map(([x, z]) => [x, z * s]), -0.6, 1.5, { bev: 0.3 }); for (const x of [-4, 0.6]) hue(g, '#bdeee0', 0.25).prism([[x - 1.3, 1.4], [x - 0.5, 7.2], [x + 0.5, 7.2], [x + 0.6, 1.4]].map(([u, z]) => [u, z * s]), 1.2, 1.9, { bev: 0.1 }) })
  },
  /** a long flat load with a house at the end of it */
  freighter(g) {
    hull(g, [[-15, 3.8], [-13.6, 4.8], [11, 4.8], [14.6, 2.6]], 1.6, { paint: '#37587f', deck: '#56779c' }); const T1 = ['#6fa6dc', '#e6f1fb', '#3f79b4', '#7fd0cf', '#b9cfe6', '#4d62b8', '#dcecf8']
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const n = i * 3 + j, h = 2.2 + 1.5 * Math.floor(rnd(n, 3) * 3); hue(g, T1[Math.floor(rnd(n, 1) * T1.length)], 0.32).box(-6.2 + i * 4, 1.6, (j - 1) * 3, 3.5, h, 2.6, { bev: 0.2 }) }
    hue(g, '#f4faff', 0.55).box(-11.6, 1.6, 0, 3.4, 7.4, 8.6, { bev: 0.3 }); hue(g, '#e2f3ff', 2.4).box(-9.8, 6.4, 0, 0.5, 1.3, 7.6, { bev: 0 })
  },
  /** a bow like the back of a spoon, wide in the shoulders, and a round place for a helicopter at the stern */
  icebreaker(g) {
    hull(g, [[-12, 4], [-10.6, 5.7], [1, 6.9], [7.5, 5.6], [11, 3], [12.4, 0.6]], 3, { paint: '#2c5fa8', deck: '#b8cfe6' }); hue(g, '#f6fbff', 1.1).prism(both([[8.4, 4.3], [10.6, 2.8], [12, 0.5]]), 3, 3.7, { bev: 0.2 })
    hue(g, '#f2f8ff', 0.4).box(-0.6, 3, 0, 5.6, 4, 9, { bev: 0.4 }).box(-0.2, 7, 0, 3.4, 2.4, 6, { bev: 0.3 }); hue(g, '#2a4c7c', 0).at(-7.6, 3.25, 0, 0, () => g.lathe([[3.6, 0], [3.6, 0.3], [0, 0.3]], 20)); hue(g, '#eaf5ff', 1.2).at(-7.6, 3.6, 0, 0, () => g.lathe([[3.3, 0], [2.5, 0.05]], 20))
  },
  /** a harbour's fire boat: two water cannons, and they are always open */
  fireboat(g) {
    hull(g, [[-9, 2.9], [-8, 3.8], [3.5, 3.8], [9, 1]], 2.2, { paint: '#2f8fb0', deck: '#d8f3fb' }); hue(g, '#f4fdff', 0.5).box(-3.6, 2.2, 0, 5, 3.6, 4.6, { bev: 0.3 }); hue(g, '#d8f3fb', 0.4).box(-3.6, 5.8, 0, 1.2, 4, 1.2)
    g.sides((s) => hue(g, '#e8fbff', 1).box(4, 2.2, s * 2.3, 2, 2.2, 1.4))
  },
  /** two hulls and what they carry between them */
  torpedoboat(g) {
    g.sides((s) => { hue(g, '#5f63b8', 0.12).prism([[-11, 3.9], [-11, 6.8], [6, 6.8], [11.5, 5.4], [6, 3.9]].map(([x, z]) => [x, z * s]), -1, 2.2, { bev: 0.4 }); hue(g, '#dcdcff', 0.28).prism([[-10.4, 4.5], [-10.4, 6.2], [5.6, 6.2], [9.6, 5.4], [5.6, 4.5]].map(([x, z]) => [x, z * s]), 2.2, 2.5, { bev: 0 }) })
    hue(g, '#f2f0ff', 0.4).box(-7.4, 0.6, 0, 4, 4, 9, { bev: 0.3 }); hue(g, '#7f7fd0', 0.1).box(2.4, 0.4, 0, 1.6, 0.8, 9)
  },
  slug: (g) => hue(g, '#f2ffff', 1.3).spun(0, 0, 0, [[0.4, -5], [0.95, -4.2], [0.95, 2.6], [0.6, 4.2], [0.05, 5]], 10),
  minelayer(g) { hull(g, [[-12.5, 4.4], [-11.6, 4.9], [5, 4.3], [12, 0.9]], 1.8, { paint: '#5a6fb0', deck: '#3c4f86' }); hue(g, '#f1f4ff', 0.45).box(5, 1.8, 0, 3.6, 4, 6, { bev: 0.3 }); for (let i = 0; i < 4; i++) g.sides((s) => { hue(g, '#dfe4ff', 0.5).ball(-10 + i * 3.6, 2.9, s * 2.2, 1.35, 10, 6) }) },
  mine(g) { hue(g, '#aab4ee', 0.25).ball(0, 0.6, 0, 1.9, 12, 7); for (let i = 0; i < 6; i++) { const a = i * PI / 3; hue(g, '#dfe4ff', 0.3).pipe([[Math.cos(a) * 1.7, 1, Math.sin(a) * 1.7], [Math.cos(a) * 3, 1.3, Math.sin(a) * 3]], 0.42, 0.3, 5) } },
  torpedo(g) { hue(g, '#cfeeff', 0.5).spun(0, 0, 0, [[0.5, -5.4], [1.25, -4.4], [1.25, 1.8]], 12); hue(g, '#ffffff', 2.6).spun(0, 0, 0, [[1.25, 1.8], [1.05, 3.6], [0.1, 5.2]], 12); g.sides((s) => hue(g, '#8fd0ff', 0.4).box(-4.4, -0.1, s * 1.8, 1.8, 0.3, 1.5)) },
  /** hers: short, thick, all engine, and a great fender at its bow */
  tug(g) { hull(g, [[-6, 2.5], [-5, 3.5], [3, 3.5], [5.8, 2.1]], 1.8, { paint: '#7a3a2a', deck: '#c99a5c' }); hue(g, '#fff2da', 0.7).box(0.6, 1.8, 0, 3.6, 3.2, 4, { bev: 0.3 }); hue(g, '#c8863a', 0.4).box(-2.8, 1.8, 0, 1.8, 3.8, 1.8); hue(g, '#2a1c18', 0).prism(both([[5, 2.9], [7, 1.9], [7.4, 0]]), 0, 2.4, { bev: 0.3 }) },
  /** a raft with a ramp at each end and the wheel in the middle that its chain runs over: it has no bow */
  ferry(g) {
    hue(g, '#3a6ea8', 0.1).prism([[-13, -7], [13, -7], [13, 7], [-13, 7]], -1, 1.8, { bev: 0.5 }); hue(g, '#d3e6f7', 0.25).box(0, 1.8, 0, 24.6, 0.3, 12.6, { bev: 0 }); hue(g, '#2f5a90', 0).box(0, 2.1, 0, 25, 0.2, 3, { bev: 0 })
    for (const e of [-1, 1]) { hue(g, '#f4faff', 0.9).prism([[13, -5.2], [17.5, -4], [17.5, 4], [13, 5.2]].map(([x, z]) => [x * e, z]), 0.4, 1.6, { bev: 0.2 }); g.sides((s) => hue(g, '#8fb9e2', 0.3).box(e * 7, 2.1, s * 4.4, 7, 2.4, 2.6, { bev: 0.2 })) }
    g.sides((s) => hue(g, '#f4faff', 0.6).box(0, 2.1, s * 5, 3, 7, 2.2, { bev: 0.2 })); hue(g, '#f4faff', 0.6).box(0, 8, 0, 2.4, 1.6, 12, { bev: 0.2 })
  },
  /** a floating dock that lies where it lies: two walls, a lit slot between them, and boats inside */
  depot(g) {
    g.sides((s) => { hue(g, '#37679c', 0.1).box(0, -1, s * 9.6, 40, 8, 5.4, { bev: 0.6 }); hue(g, '#d9e8f6', 0.25).box(0, 7, s * 9.6, 38.4, 0.4, 4.2, { bev: 0 }); for (let i = 0; i < 4; i++) hue(g, i % 2 ? '#7fb2e4' : '#f4faff', 0.4).box(-14 + i * 9, 7.4, s * 9.6, 5, 1.6 + (i % 3), 3, { bev: 0.2 }) })
    hue(g, '#28538c', 0.1).box(-2, -1, 0, 35, 1.4, 15, { bev: 0 }); hue(g, '#9fd0ff', 1.6).box(-2, 0.4, 0, 33, 0.15, 11, { bev: 0 }); hue(g, '#f4faff', 0.55).box(-17, 0, 0, 5, 9.5, 24, { bev: 0.5 }).box(-17, 9.5, 0, 3, 4, 9, { bev: 0.3 })
    for (const x of [-8, 2, 11]) hue(g, '#1f3d66', 0).prism(both([[x - 3.6, 1.6], [x + 1, 1.9], [x + 4, 0.2]]), 0.6, 2.6, { bev: 0.3 }); g.sides((s) => hue(g, '#e6f2ff', 0.5).box(15, 7.4, s * 6.4, 1.4, 1.4, 11, { bev: 0.1 }))
  },
  /** hers: three that go together, each most of all what it carries */
  bombers(g) { for (const [x, z] of [[5, 0], [-4, -7], [-4, 7]]) { hue(g, '#e0b070', 0.4).prism(both([[-4, 1.2], [-2.6, 2.8], [1.4, 2.4], [4, 0.4]]).map(([a, b]) => [a + x, b + z]), 0, 1.7, { bev: 0.3 }); hue(g, '#fff0d4', 1.1).ball(x - 0.4, 2.2, z, 1.7, 10, 6) } },
  /** an old ship frozen in: the frame of her house, a hatch or two, snow */
  hulk(g) { hull(g, [[-15, 3.6], [-13.6, 4.6], [9, 4.6], [15.5, 0.6]], 3, { paint: '#59606c', deck: '#7d8794' }); hue(g, '#6e7682', 0).box(-9.5, 3, 0, 5, 4.4, 6.6, { bev: 0.2 }).box(-9.8, 7.4, 0, 2.4, 3, 2.4); for (const x of [-2.6, 2.4, 7.2]) hue(g, '#2b3038', 0).box(x, 3.2, 0, 3.4, 0.4, 5, { bev: 0 }) },
}

/** How large a unit of a hull is on the board: a Toll Boat is then 400 metres long, a Freighter 700, and she is 6900. */
export const SIZE = 1.2
/** What each is: how long and how wide in units of its own, whose light it carries, its lamps [x, y, z, size, blink], its drives [x, z, size], how long its wake is and how wide it opens. */
export const BOATS = {
  toll: { long: 17, wide: 27, light: COLD, lamps: [[3.4, 6, -13.6, 3.4], [3.4, 6, 13.6, 3.4], [-4, 6, 0, 2.4]], jets: [[-9, 0, 1.7]], wake: [34, 9] },
  chaser: { long: 26, wide: 15, light: MINT, lamps: [[12.6, 2.4, 0, 2.6], [-4, 5, 0, 2.2]], jets: [[-12.6, 0, 2.4]], wake: [84, 8] },
  freighter: { long: 30, wide: 10, light: COLD, lamps: [[-11.6, 9.6, 0, 3.4], [13.8, 3, 0, 2.6]], jets: [[-15.6, -2.4, 1.7], [-15.6, 2.4, 1.7]], wake: [42, 13] },
  icebreaker: { long: 24, wide: 14, light: COLD, lamps: [[-0.4, 10, -2.4, 2.8], [-0.4, 10, 2.4, 2.8], [11, 4.4, 0, 3]], jets: [], wake: [62, 7], breaks: true },
  fireboat: { long: 18, wide: 8, light: { lamp: '#e0fbff', drive: '#58d4ff', ice: '#6cc8ea' }, lamps: [[-3.6, 10, 0, 3]], jets: [[-9.6, 0, 1.7]], wake: [30, 8], water: true },
  torpedoboat: { long: 23, wide: 14, light: VIOLET, lamps: [[-7.4, 5, -3.6, 2.4], [-7.4, 5, 3.6, 2.4]], jets: [[-11.6, -5.4, 1.6], [-11.6, 5.4, 1.6]], wake: [34, 11] },
  minelayer: { long: 25, wide: 10, light: VIOLET, lamps: [[5, 6.6, 0, 3]], jets: [[-13, 0, 1.6]], wake: [30, 9] },
  mine: { long: 6, wide: 6, light: VIOLET, lamps: [[0, 3, 0, 3.4, 2.2]], jets: [], wake: null, still: true },
  torpedo: { long: 10, wide: 3, light: { lamp: '#ffffff', drive: '#8fe0ff', ice: '#6fc0f0' }, lamps: [[4.6, 0.6, 0, 3.6]], jets: [[-5.6, 0, 1.9]], wake: [86, 3] },
  tug: { long: 13, wide: 7, light: WARM, lamps: [[0.6, 5.6, 0, 3.6]], jets: [[-6.6, 0, 1.7]], wake: [22, 7] },
  ferry: { long: 35, wide: 15, light: COLD, lamps: [[0, 10, -5, 3], [0, 10, 5, 3], [17, 2.4, 0, 2.4], [-17, 2.4, 0, 2.4]], jets: [], wake: null, chain: 120 },
  depot: { long: 42, wide: 26, light: COLD, lamps: [[-17, 14.6, 0, 3.6], [19, 8, -9.6, 3], [19, 8, 9.6, 3], [15, 9.4, 0, 2.6]], jets: [], wake: null },
  bombers: { long: 18, wide: 19, light: WARM, lamps: [[9, 1.4, 0, 2.2]], jets: [[1, 0, 1.4], [-8, -7, 1.4], [-8, 7, 1.4]], wake: [26, 10] },
  hulk: { long: 31, wide: 9, light: COLD, lamps: [], jets: [], wake: null, still: true, dead: true },
}

// ---------------------------------------------------------------- what a hull is drawn with
const SUN = { value: new T.Vector3(0, 1, 0) }
export const sunAt = (v) => SUN.value.copy(v)
const V = (rim) => `varying vec3 vN, vP, vC; varying float vS, vY; void main(){ vec3 p = position, n = normal; ${rim ? 'vec2 o = n.xz; p.xz += o/max(length(o), 0.35)*0.85; p.y -= 1.4;' : ''} vP = p; vS = ${rim ? '0.0' : 'aMat.z*8.0'}; vC = color;
  #ifdef USE_INSTANCING
    p = (instanceMatrix*vec4(p, 1.0)).xyz; n = mat3(instanceMatrix)*n;
  #endif
  #ifdef USE_INSTANCING_COLOR
    vC *= instanceColor;
  #endif
  vN = normalize(mat3(modelMatrix)*n); vec4 w = modelMatrix*vec4(p, 1.0); vY = w.y; gl_Position = projectionMatrix*viewMatrix*w; }`
const F = `varying vec3 vN, vP, vC; varying float vS, vY; uniform vec3 uSun, uWarm, uTo; uniform float uDark, uCut, uGone, uSnow, uRim, uFloor; uniform vec2 uFrom;
  float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
  void main(){ if(vY < uFloor || uCut*vP.x < -abs(uCut)*(0.9*sin(vP.z*2.1) + 0.6*sin(vP.y*3.0) + 1.6)) discard; // under the ice, or on the other side of the break
    vec3 edge = vec3(0.0);
    if(uGone > 0.0){ float g = dot(vP.xz, uFrom)/18.0*0.5 + 0.5 + (hash(floor(vP.xz*0.9)) - 0.5)*0.5, k = uGone*1.7 - 0.35; if(g < k) discard; edge = vec3(1.0, 0.80, 0.48)*3.0*smoothstep(0.22, 0.0, g - k); }
    vec3 N = normalize(vN), al = mix(vC, vec3(0.80, 0.87, 0.95), uSnow*smoothstep(0.35, 0.8, N.y)*0.6); float l = max(dot(N, uSun), 0.0);
    vec3 c = al*(vec3(1.0, 0.90, 0.80)*1.05*l + vec3(0.17, 0.23, 0.34)*(0.7 + 0.3*N.y)) + al*vS*(1.0 - uDark)*0.62; c += (al*0.8 + 0.25)*uWarm*(0.45 + 0.55*max(dot(N, uTo), 0.0)) + edge;
    c *= uRim; c = 1.0 - exp(-c*1.35); gl_FragColor = vec4(pow(max(c, 0.0), vec3(1.0/2.2)), 1.0); }`
const skin = (rim) => new T.ShaderMaterial({ toneMapped: false, vertexColors: true, transparent: false, uniforms: { uSun: SUN, uWarm: { value: new T.Color(0, 0, 0) }, uDark: { value: 0 }, uCut: { value: 0 }, uGone: { value: 0 }, uSnow: { value: 0 }, uRim: { value: rim ? 0.05 : 1 }, uFloor: { value: -4 }, uFrom: { value: new T.Vector2(1, 0) } /* over the hull, away from her */, uTo: { value: new T.Vector3(0, 1, 0) } /* in the world, towards her */ }, vertexShader: `attribute vec4 aMat; ${V(rim)}`, fragmentShader: F })
const geo = (name) => shape(`boat ${name}`, SHAPES[name], 5)
/** One ship: its hull twice, the second a little wider and black, so that it stands off the light it lies in. */
export function body(name) {
  const g = new T.Group(), a = new T.Mesh(geo(name), skin(false)), b = new T.Mesh(geo(name), skin(true)); a.renderOrder = 1; g.add(b, a); g.skins = [a.material, b.material]
  g.dress = (o) => { for (const m of g.skins) for (const k in o) { const u = m.uniforms[k]; if (u.value.isColor) u.value.setRGB(...o[k]); else if (u.value.isVector2 || u.value.isVector3) u.value.set(...o[k]); else u.value = o[k] } }; return g
}
/** What is left of a ship: plates, n at most. */
export function chips(n) { const m = new T.InstancedMesh(shape('boat chip', (g) => hue(g, '#ffffff', 0.12).prism([[0.6, -0.35], [0.4, 0.45], [-0.5, 0.3], [-0.6, -0.4]], -0.14, 0.14, { bev: 0.05, both: true })), skin(false), n); m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); m.frustumCulled = false; m.count = 0; return m }

// ---------------------------------------------------------------- what lies on the ice under them and behind them
export const POOL = 0, WAKE = 1, LEAD = 2, PLOUGH = 3, FLOE = 4, SHADE = 5
/** Flat marks on the ice, put again at every picture. put([x, z, half length, half width], [angle, kind, more, seed], [r, g, b, strength]) */
export const ice = (n = 220) => new Quads(n, 'vec2 q = v*aA.zw; float c = cos(aB.x), s = sin(aB.x); vB = vec4(aB.yzw, aA.z/aA.w); gl_Position = projectionMatrix*viewMatrix*vec4(aA.x + q.x*c - q.y*s, 0.05, aA.y + q.x*s + q.y*c, 1.0);', `
  float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
  float soft(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  void main(){ int kind = int(vB.x + 0.5); float more = vB.y, seed = vB.z, u = 1.0 - (v.x*0.5 + 0.5), y = abs(v.y), r = length(v), a = 0.0, dark = 0.0; vec3 c = vC.rgb; // u: 0 at the ship, 1 where it was long ago
    vec2 p = vec2(v.x*vB.w, v.y)*3.0 + seed; float run = uTime*more;
    if(kind == ${POOL}) a = pow(max(0.0, 1.0 - r), 1.5)*0.95;
    else if(kind == ${WAKE}){ float open = 0.16 + 0.84*pow(u, 0.75), n = soft(vec2(u*vB.w*5.0 - run*2.6, v.y*4.0 + seed)), arm = exp(-pow((y - open*0.86)/(0.07 + 0.05*u), 2.0)), mid = exp(-pow(v.y/(0.14 + 0.20*u), 2.0))*pow(1.0 - u, 2.2); a = (arm*(0.55 + 1.1*n)*pow(1.0 - u, 1.1) + mid*(0.70 + 0.7*n))*smoothstep(0.0, 0.03, u); c = mix(c, vec3(0.85, 0.95, 1.0), 0.35*mid); }
    else if(kind == ${LEAD}){ float n = soft(vec2(u*vB.w*4.0 + seed, sign(v.y)*3.0 + seed))*0.34, e = y - (0.80 - n)*(1.0 - 0.25*u), end = smoothstep(1.0, 0.55, u); dark = smoothstep(0.06, -0.06, e)*end; a = exp(-abs(e)*11.0)*0.75*end; vec2 g = vec2(u*vB.w*7.0, v.y*3.4) + seed, i = floor(g), f = fract(g) - 0.5; float s = step(0.66, hash(i))*smoothstep(0.42, 0.26, max(abs(f.x + f.y*0.4), abs(f.y)))*dark; a += s*0.55*(1.0 - u); c = mix(c, vec3(0.80, 0.91, 1.0), 0.6); }
    else if(kind == ${PLOUGH}){ float w = atan(v.y, v.x), n = soft(vec2(w*7.0 + seed, r*5.0 - uTime*2.2*more)), arc = exp(-pow((r - 0.74 - 0.14*n)/0.13, 2.0))*smoothstep(1.75, 0.5, abs(w)); a = arc*(0.5 + 0.9*n); c = mix(c, vec3(0.92, 0.97, 1.0), 0.75); }
    else if(kind == ${FLOE}){ float w = atan(v.y, v.x), e = r - 0.72 - 0.22*(soft(vec2(w*2.2 + seed, seed)) - 0.5) - 0.08*soft(vec2(w*7.0, seed)); dark = smoothstep(0.05, -0.05, e); a = exp(-abs(e)*12.0)*0.5; vec2 g = v*3.6 + seed, i = floor(g), f = fract(g) - 0.5; a += step(0.72, hash(i))*smoothstep(0.40, 0.25, max(abs(f.x + f.y*0.5), abs(f.y)))*dark*0.35; }
    else { dark = smoothstep(1.0, 0.55, y)*(1.0 - u)*smoothstep(0.0, 0.1, u); }
    a *= vC.a; dark *= vC.a; if(a + dark < 0.004) discard; gl_FragColor = vec4(c*a + vec3(0.004, 0.012, 0.036)*dark, clamp(dark*0.86 + a*0.25, 0.0, 1.0)); }`, -6)
