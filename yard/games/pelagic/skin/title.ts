// Maren on the title page, alive in her water: one canvas under the page, drawn by the game's own 3D library.
//
// She is one smooth body (her mantle, head, brows and the roots of her arms run into each other), eight arms, the web
// between them, her suckers and two eyes. An arm is a line drawn by hand in `ARMS`; every frame it is bent along its length by slow
// waves that run out to its tip, each arm in its own time (`Limbs.swim`), so nothing in her is a loop that can be seen.
// The water behind her is soft everywhere, so it is painted small and stretched.
import * as T from 'three'
import { p, outline, sequence } from './palette.ts'
import type { Colour } from '../mechanics/types.ts'

type At = readonly [x: number, y: number]
type V3 = readonly [x: number, y: number, z: number]
const { sin, cos, PI, min, max, hypot, floor, exp } = Math
const TAU = 2 * PI
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const step = (a: number, b: number, v: number) => T.MathUtils.smoothstep(v, a, b)
/** A colour as it is painted, with no conversion on the way. */
const dye = (hex: string) => new T.Color(hex).convertLinearToSRGB()

// ---- her body ------------------------------------------------------------------------------------------------------------

const CROWN: V3 = [.1, -.85, .05]
/** How her mantle lies from her head: up, back and to the left. */
const LEAN = new T.Vector3(-.52, .82, -.24).normalize()

/**
 * Her arms in order round her crown, from her right side by the front to her left and her back. `line` is the way an arm
 * lies, and from its end the arm rolls up: `roll` is how long that is, how many times round, and which way (1 is
 * against the clock). `side` is the side of the line her suckers sit on, `face` how far they turn to us along the
 * arm, in radians, and `r` its thickness where it starts.
 */
type Arm = { readonly line: readonly V3[]; readonly roll: readonly [length: number, turns: number, way: 1 | -1]; readonly side: 1 | -1; readonly face: number; readonly r: number }
const ARMS: readonly Arm[] = [
  { side: 1, face: .55, r: .42, roll: [3.3, 1.5, 1], line: [[.7, -.8, .25], [1.85, -1.5, .55], [2.85, -1.5, .6], [3.5, -.8, .55]] },
  { side: 1, face: .75, r: .45, roll: [2.7, 1.05, 1], line: [[.5, -1.0, .5], [1.2, -2.25, 1.0], [1.7, -3.2, 1.1], [2.5, -3.75, 1.1]] },
  { side: 1, face: .8, r: .47, roll: [2.7, 1.2, 1], line: [[.1, -1.1, .6], [.2, -2.3, 1.3], [-.15, -3.2, 1.5], [-.05, -3.8, 1.5]] },
  { side: -1, face: .6, r: .45, roll: [3.0, 1.3, -1], line: [[-.3, -1.0, .5], [-1.0, -2.2, 1.0], [-1.9, -3.2, 1.15], [-3.1, -3.75, 1.05]] },
  { side: 1, face: .4, r: .42, roll: [2.7, 1.0, 1], line: [[-.55, -.8, .3], [-1.75, -1.5, .6], [-2.95, -1.5, .7], [-3.95, -1.15, .6]] },
  { side: -1, face: .3, r: .38, roll: [2.9, 1.3, -1], line: [[-.5, -.7, -.1], [-1.9, -.75, -.5], [-3.2, -.1, -.6], [-4.0, .9, -.5]] },
  { side: 1, face: -.3, r: .35, roll: [2.2, 1.1, 1], line: [[0, -.9, -.4], [-.4, -2.2, -1.0], [-1.3, -3.1, -1.3], [-1.7, -4.0, -1.3]] },
  { side: -1, face: -.1, r: .36, roll: [2.4, .8, -1], line: [[.5, -.8, -.25], [1.6, -1.6, -.9], [2.65, -1.95, -1.2], [3.6, -1.7, -1.2]] },
]

type Lump = { readonly at: V3; readonly r: V3; readonly turn: T.Matrix3 }
const lump = (at: V3, r: V3, up = new T.Vector3(0, 1, 0)): Lump =>
  ({ at, r, turn: new T.Matrix3().setFromMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(up, new T.Vector3(0, 1, 0)))) })

const EYES = [
  { at: [.62, .52, .84], out: [.34, .1, .93], r: .56 },
  { at: [1.26, .66, -.06], out: [.9, .16, .4], r: .5 },
] as const

/** Her body at rest as a distance: the lumps it is made of, each melting into the next. */
function flesh() {
  const lumps = [
    lump([-1.18, 1.72, -.5], [1.42, 1.78, 1.36], LEAN),
    lump([.2, .12, .02], [1.12, .92, .98]),
    lump([.12, -.72, .05], [1.08, .52, .92]),
    ...EYES.map(e => lump([e.at[0] - e.out[0] * .1, e.at[1] + .02, e.at[2] - e.out[2] * .1], [e.r * 1.1, e.r * 1.14, e.r * 1.04])),
  ]
  const roots = ARMS.map(({ line, r }) => {
    const a = new T.Vector3(...line[0]!), b = new T.Vector3(...line[1]!).sub(a)
    return { a, b, r, ll: b.lengthSq() }
  })
  const q = new T.Vector3()
  const melt = (a: number, b: number, k: number) => { const h = max(k - Math.abs(a - b), 0) / k; return min(a, b) - h * h * k * .25 }
  return (x: number, y: number, z: number) => {
    let d = 1e9
    for (const [i, { at, r, turn }] of lumps.entries()) {
      q.set(x - at[0], y - at[1], z - at[2]).applyMatrix3(turn)
      const k = hypot(q.x / r[0], q.y / r[1], q.z / r[2])
      d = melt(d, k * (k - 1) / hypot(q.x / r[0] ** 2, q.y / r[1] ** 2, q.z / r[2] ** 2), i > 2 ? .34 : .75)
    }
    for (const { a, b, r, ll } of roots) {
      q.set(x - a.x, y - a.y, z - a.z)
      const t = min(1, max(0, q.dot(b) / ll))
      d = melt(d, hypot(q.x - b.x * t, q.y - b.y * t, q.z - b.z * t) - r * mix(1.05, .34, t), .42)
    }
    return d
  }
}

/** Which way the flesh faces at a place. */
function facing(far: ReturnType<typeof flesh>, x: number, y: number, z: number, to: T.Vector3) {
  const e = .012
  return to.set(far(x + e, y, z) - far(x - e, y, z), far(x, y + e, z) - far(x, y - e, z), far(x, y, z + e) - far(x, y, z - e)).normalize()
}

/** Her body's skin: every way out from the middle of her head, as far as the flesh goes. */
function bodySkin(far: ReturnType<typeof flesh>) {
  const rows = 72, cols = 92
  const at: number[] = [], normal: number[] = [], index: number[] = []
  const turn = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), LEAN), v = new T.Vector3()
  for (let i = 0; i <= rows; i++) for (let j = 0; j <= cols; j++) {
    const a = PI * i / rows, b = TAU * j / cols
    v.set(sin(a) * cos(b), cos(a), sin(a) * sin(b)).applyQuaternion(turn)
    const from: V3 = [-.05, .15, -.05]
    let t = 5
    for (let n = 0; n < 48; n++) {
      const d = far(from[0] + v.x * t, from[1] + v.y * t, from[2] + v.z * t)
      if (d < .002) break
      t -= d * .92
    }
    const [x, y, z] = [from[0] + v.x * t, from[1] + v.y * t, from[2] + v.z * t]
    at.push(x, y, z)
    facing(far, x, y, z, v)
    normal.push(v.x, v.y, v.z)
    if (i && j) {
      const m = at.length / 3 - 1, up = m - cols - 1
      index.push(up - 1, up, m, up - 1, m, m - 1)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(at, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(normal, 3))
  g.setIndex(index)
  return g
}

// ---- her arms ------------------------------------------------------------------------------------------------------------

/** Rings along an arm, closer together toward the tip, where it curls tightest. */
const RINGS = 84, SIDES = 20, CLOSER = 1.35
const along = (k: number) => 1 - (1 - k / RINGS) ** CLOSER
const thick = (u: number) => .1 * (1 - u) + .9 * (1 - u) ** 1.12

class Limbs {
  /** By arm, three rows of a picture: each ring's middle and radius, the arm's way there, and where its suckers face. */
  readonly rings = new T.DataTexture(new Float32Array((RINGS + 1) * ARMS.length * 12), RINGS + 1, ARMS.length * 3, T.RGBAFormat, T.FloatType)
  readonly lengths: number[] = []
  readonly #rest: { readonly way: Float32Array; readonly curl: Float32Array }[] = []
  constructor() {
    for (const { line, roll: [long, turns, dir] } of ARMS) {
      const curve = new T.CatmullRomCurve3(line.map(v => new T.Vector3(...v)))
      curve.arcLengthDivisions = 300
      const straight = curve.getLength(), length = straight + long
      this.lengths.push(length)
      const way = new Float32Array((RINGS + 1) * 3), curl = new Float32Array(RINGS + 1)
      const end = curve.getTangentAt(1), from = Math.atan2(end.y, end.x)
      for (let k = 0; k <= RINGS; k++) {
        const s = along(k) * length
        const t = curve.getTangentAt(min(1, s / straight))
        if (s > straight) {
          // Tighter and tighter toward the tip, and a little toward us, so that a roll lies over itself.
          const v = (s - straight) / long
          curl[k] = dir * turns * TAU * (.42 * v + .58 * v ** 2.3)
          t.set(cos(from + curl[k]!), sin(from + curl[k]!), mix(end.z, .16, min(1, v * 3)))
        }
        t.toArray(way, k * 3)
      }
      this.#rest.push({ way, curl })
    }
  }
  /**
   * Bends every arm for this moment. `lag` is how much further her body is turned now than so many seconds ago, for her
   * arms follow it late; `stroke` how far her arms are drawn together, so many seconds ago.
   */
  swim(t: number, lag: (late: number) => number, stroke: (late: number) => number) {
    const data = this.rings.image.data as Float32Array, row = (RINGS + 1) * 4
    for (const [i, arm] of ARMS.entries()) {
      const { way, curl } = this.#rest[i]!, length = this.lengths[i]!
      const own = i * 2.399, pace = .82 + .055 * ((i * 5) % 8)
      let [x, y, z] = arm.line[0]!
      const wind = .17 * sin(.43 * pace * t + own * 1.7) + .1 * sin(.71 * pace * t + own * 2.9)
      const lift = .07 * sin(.5 * pace * t + own)
      const hang = arm.line.at(-1)![0], inward = -Math.sign(hang) * min(1, Math.abs(hang) / 2.4)
      for (let k = 0; k <= RINGS; k++) {
        const u = along(k), a = k * 3, pull = stroke(.75 * u)
        const bend = lift * u + pull * (1.2 * inward * step(.12, .56, u) - (hang > 2 ? 0 : .1) * curl[k]!) +
          .2 * u ** 1.2 * sin(TAU * u * .8 - .92 * pace * t + own) +
          .32 * u ** 2 * sin(TAU * u * 1.5 - 1.37 * pace * t + own * 2.3) +
          wind * curl[k]! + 1.5 * u * lag(1.5 * u)
        const tip = .2 * u * sin(TAU * u * .6 - .63 * pace * t + own * 3.1)
        const c = cos(bend), s = sin(bend)
        let tx = way[a]! * c - way[a + 1]! * s, ty = way[a]! * s + way[a + 1]! * c, tz = way[a + 2]! + tip
        const n = 1 / hypot(tx, ty, tz)
        tx *= n; ty *= n; tz *= n
        if (k) {
          const d = (u - along(k - 1)) * length
          x += tx * d; y += ty * d; z += tz * d
        }
        // Across the arm on the page, and across it toward us: her suckers lie between the two.
        const flat = 1 / max(.05, hypot(tx, ty)), turn = mix(-1.15, arm.face, step(.06, .46, u)) + .25 * u * sin(TAU * u * .5 - .6 * pace * t + own)
        const [cx, cy] = [-ty * flat * arm.side * cos(turn), tx * flat * arm.side * cos(turn)]
        const [fx, fy, fz] = [-tz * tx * flat, -tz * ty * flat, (1 - tz * tz) * flat]
        const at = i * 3 * row + k * 4
        data[at] = x; data[at + 1] = y; data[at + 2] = z; data[at + 3] = arm.r * thick(u)
        data[at + row] = tx; data[at + row + 1] = ty; data[at + row + 2] = tz; data[at + row + 3] = u * length
        data[at + 2 * row] = cx + fx * sin(turn); data[at + 2 * row + 1] = cy + fy * sin(turn); data[at + 2 * row + 2] = fz * sin(turn)
      }
    }
    this.rings.needsUpdate = true
  }
}

/** The rings of an arm that lie in her body or just out of it: there the arm takes the light as her body does, so no seam shows. */
const ROOT = 26
function roots(limbs: Limbs, far: ReturnType<typeof flesh>) {
  const data = new Float32Array((SIDES + 1) * ROOT * ARMS.length * 4), v = new T.Vector3()
  const rings = limbs.rings.image.data as Float32Array, row = (RINGS + 1) * 4
  let at = 0
  for (let i = 0; i < ARMS.length; i++) for (let k = 0; k < ROOT; k++) {
    const m = i * 3 * row + k * 4
    const [mid, way, cup] = [m, m + row, m + 2 * row].map(o => new T.Vector3(rings[o], rings[o + 1], rings[o + 2])) as [T.Vector3, T.Vector3, T.Vector3]
    const across = new T.Vector3().crossVectors(way, cup)
    for (let j = 0; j <= SIDES; j++) {
      const a = TAU * j / SIDES
      v.copy(mid).addScaledVector(cup, cos(a) * rings[m + 3]!).addScaledVector(across, sin(a) * rings[m + 3]!)
      facing(far, v.x, v.y, v.z, v).toArray(data, at)
      at += 4
    }
  }
  const t = new T.DataTexture(data, SIDES + 1, ROOT * ARMS.length, T.RGBAFormat, T.FloatType)
  t.needsUpdate = true
  return t
}

function armSkin() {
  const g = new T.InstancedBufferGeometry(), ring: number[] = [], index: number[] = []
  for (let k = 0; k <= RINGS; k++) for (let j = 0; j <= SIDES; j++) {
    ring.push(k, TAU * j / SIDES, j)
    if (k && j) {
      const m = k * (SIDES + 1) + j, back = m - SIDES - 1
      index.push(back - 1, back, m - 1, back, m, m - 1)
    }
  }
  g.setAttribute('position', new T.Float32BufferAttribute(ring, 3))
  g.setIndex(index)
  g.instanceCount = ARMS.length
  return g
}

const WEB = { rows: 14, cols: 12 }
function webSkin() {
  const g = new T.InstancedBufferGeometry(), at: number[] = [], index: number[] = []
  for (let i = 0; i <= WEB.rows; i++) for (let j = 0; j <= WEB.cols; j++) {
    at.push(j / WEB.cols, i / WEB.rows, 0)
    if (i && j) {
      const m = i * (WEB.cols + 1) + j, back = m - WEB.cols - 1
      index.push(back - 1, back, m - 1, back, m, m - 1)
    }
  }
  g.setAttribute('position', new T.Float32BufferAttribute(at, 3))
  g.setIndex(index)
  g.instanceCount = ARMS.length
  return g
}

/** Two rows of cups down every arm, each as wide as the arm lets it be. */
function cups(lengths: readonly number[]) {
  const cup = new T.LatheGeometry([[.86, -.6], [1.06, 0], [.98, .3], [.76, .36], [.52, .12], [.3, -.1], [.02, -.14]].map(([x, y]) => new T.Vector2(x, y)), 12)
  const g = new T.InstancedBufferGeometry()
  g.setAttribute('position', cup.getAttribute('position'))
  g.setAttribute('normal', cup.getAttribute('normal'))
  g.setIndex(cup.index)
  const seat: number[] = []
  for (const [i, { r }] of ARMS.entries()) {
    const length = lengths[i]!
    for (const side of [-1, 1]) {
      for (let u = side < 0 ? .13 : .155; u < .985;) {
        const size = r * thick(u) * .36 * step(.16, .42, u)
        if (size > .012) seat.push(i, RINGS * (1 - (1 - u) ** (1 / CLOSER)), side, size)
        u += max(.006, size * 2.5 / length)
      }
    }
  }
  g.setAttribute('seat', new T.InstancedBufferAttribute(new Float32Array(seat), 4))
  g.instanceCount = seat.length / 4
  return g
}

// ---- how her skin takes the light -----------------------------------------------------------------------------------------

/** The colours an ink turns her, and her spots with it: the four of the card Change Colour (scenes/hers.ts). */
const TURNS: Readonly<Record<Colour, readonly [skin: string, spots: string]>> = {
  glow: ['#84cb48', '#2f7a3c'], heat: ['#ffc93a', '#d9781e'], drift: ['#a48be6', '#4c338f'],
}
/** How many turns of colour run through her at once: he may leave and come back before the last has gone. */
const PULSES = 3

const shared = `
  uniform float time;
  uniform vec3 hue[${PULSES}], mark[${PULSES}];
  uniform vec2 pulse[${PULSES}];
  uniform mediump sampler2D rings;
  uniform vec2 pixel;
  uniform float breath;
  varying vec3 N, at, skinAt;
  varying vec4 turned;
  varying vec3 spotted;
  varying float shade, belly, front, marked;
  // The dim place under her, between her arms.
  float under(vec3 v){ return mix(.5, 1., smoothstep(.45, 2.3, length(v-vec3(.1,-1.75,-.15)))); }
  vec4 ring(int arm, int row, float k){
    int a = int(floor(k)), b = min(a+1, ${RINGS});
    return mix(texelFetch(rings, ivec2(a, arm*3+row), 0), texelFetch(rings, ivec2(b, arm*3+row), 0), fract(k));
  }
  // How far a place on an arm is from her eyes: straight across her body, then along the arm.
  float off(vec3 v, float along){ return mix(length(v-vec3(.6,.5,.8)), 1.3+along, smoothstep(.8, 2.4, along)); }
  // How far the colour that runs out from her eyes has come to a place so far from them.
  void colour(float d){
    turned = vec4(0.); spotted = vec3(0.); front = 0.;
    for (int i=0; i<${PULSES}; i++) {
      float on = smoothstep(0., 1.1, pulse[i].x-d), off = smoothstep(0., 1.6, pulse[i].y-d);
      float k = on*(1.-off);
      turned = mix(turned, vec4(hue[i], 1.), k);
      spotted = mix(spotted, mark[i], k);
      front = max(front, 4.*on*(1.-on)*(1.-off));
    }
  }
  float lined = 1.;
  void place(vec3 world, vec3 n){
    vec4 view = viewMatrix*vec4(world, 1.);
    gl_Position = projectionMatrix*view;
    #ifdef LINE
      gl_Position.xy += normalize(n.xy+1e-5)*pixel*lined*gl_Position.w;
      gl_Position.z += .0006*gl_Position.w;
    #endif
    at = world; N = n;
  }`

const bodyVertex = `${shared}
  uniform mat3 pose;
  void main(){
    float back = smoothstep(-.1, 2.4, dot(position-vec3(-.35,.75,-.2), vec3(${LEAN.x},${LEAN.y},${LEAN.z})));
    vec3 v = position, n = normal;
    // Her mantle fills and empties; her head hardly moves.
    vec3 axis = vec3(${LEAN.x},${LEAN.y},${LEAN.z}), mid = vec3(-1.18,1.72,-.5), side = v-mid;
    vec3 long_ = axis*dot(side, axis);
    v += back*breath*(.07*(side-long_) - .035*long_);
    vec3 world = (modelMatrix*vec4(v, 1.)).xyz;
    skinAt = position;
    colour(off(position, 0.));
    belly = 0.;
    marked = 1.-smoothstep(-.55, -1.05, position.y);
    shade = under(position);
    place(world, normalize(mat3(modelMatrix)*n));
  }`

const armVertex = `${shared}
  uniform mediump sampler2D roots;
  void main(){
    int arm = gl_InstanceID;
    vec4 c = ring(arm, 0, position.x), w = ring(arm, 1, position.x);
    vec3 o = normalize(ring(arm, 2, position.x).xyz), t = normalize(w.xyz), b = cross(t, o);
    float s = sin(position.y), k = cos(position.y);
    // The side her suckers sit on is flatter than the back.
    vec3 n = normalize(o*k*1.12+b*s);
    int r = int(position.x);
    if (r < ${ROOT}) n = normalize(mix(texelFetch(roots, ivec2(int(position.z), arm*${ROOT}+r), 0).xyz, n, smoothstep(.75, 1.7, w.w)));
    vec3 out_ = o*k*(k > 0. ? .82 : 1.)+b*s;
    vec3 v = c.xyz + out_*c.w;
    vec3 world = (modelMatrix*vec4(v, 1.)).xyz;
    vec3 wn = mat3(modelMatrix)*n;
    skinAt = vec3(k*.42, s*.42, w.w/max(.16, pow(c.w/.4, .55))) + vec3(float(arm)*3.7, 0., float(arm)*5.1);
    colour(off(v, w.w));
    belly = smoothstep(-.1, .75, k)*smoothstep(1., 2.2, w.w);
    marked = smoothstep(.9, 1.7, w.w);
    // Her body has its own line here, and near a tip a whole one would be all there is to see.
    lined = smoothstep(.8, 1.5, w.w)*mix(.45, 1., smoothstep(.02, .1, c.w));
    shade = under(v);
    place(world, wn);
  }`

const webVertex = `${shared}
  uniform float lengths[${ARMS.length}];
  vec3 spine(int arm, float s){
    float u = clamp(s/lengths[arm], 0., 1.);
    return ring(arm, 0, float(${RINGS})*(1.-pow(1.-u, ${(1 / CLOSER).toFixed(5)}))).xyz;
  }
  vec3 web(vec2 q, int a, int b){
    float mid = 4.*q.x*(1.-q.x);
    float s = .25+q.y*(2.25-1.05*mid);
    vec3 v = mix(spine(a, s), spine(b, s), q.x);
    vec3 out_ = v-vec3(${CROWN.join()}); out_.y *= .25;
    return v + normalize(out_)*mid*q.y*(.08*breath-.16+.05*sin(time*1.1+float(a)*2.+q.y*3.));
  }
  void main(){
    int a = gl_InstanceID, b = (a+1)%${ARMS.length};
    vec2 q = position.xy;
    vec3 v = web(q, a, b);
    vec2 e = vec2(q.x > .5 ? -.04 : .04, q.y > .5 ? -.05 : .05);
    vec3 n = normalize(cross(web(q+vec2(e.x,0.), a, b)-v, web(q+vec2(0.,e.y), a, b)-v))*sign(e.x*e.y);
    skinAt = vec3(q.x*1.2, q.y*1.4, float(a)*7.);
    colour(off(v, 0.));
    belly = .25*q.y; marked = q.y;
    shade = under(v);
    place((modelMatrix*vec4(v, 1.)).xyz, normalize(mat3(modelMatrix)*n));
  }`

const cupVertex = `${shared}
  attribute vec4 seat;
  varying float well;
  void main(){
    int arm = int(seat.x);
    vec4 c = ring(arm, 0, seat.y), w = ring(arm, 1, seat.y);
    vec3 o = normalize(ring(arm, 2, seat.y).xyz), t = normalize(w.xyz), b = cross(t, o);
    vec3 up = normalize(o+b*seat.z*.52), x = normalize(cross(up, t)), y = cross(x, up);
    float r = seat.w;
    vec3 v = c.xyz + (o*.82*.89+b*seat.z*.46)*c.w + (x*position.x+y*position.z+up*(position.y+.34))*r;
    skinAt = vec3(0.);
    colour(off(v, w.w));
    well = length(position.xz);
    belly = 1.; marked = 0.; shade = under(v);
    place((modelMatrix*vec4(v, 1.)).xyz, normalize(mat3(modelMatrix)*(x*normal.x+y*normal.z+up*normal.y)));
  }`

const light = `
  uniform float time;
  uniform vec3 back, pale, deep, water;
  varying vec3 N, at, skinAt;
  varying vec4 turned;
  varying vec3 spotted;
  varying float shade, belly, front, marked;
  // One spot in each cell of the skin, none reaching out of its own: they are her colour cells, and swell as a colour passes.
  float spots(vec3 q, float size){
    q = mat3(.36,.48,-.8, -.8,.6,0., .48,.64,.6)*q+.4*sin(q.yzx*1.9);
    vec3 c = floor(q), r = fract(sin(vec3(dot(c, vec3(41.7,17.3,29.1)), dot(c, vec3(31.1,59.1,11.9)), dot(c, vec3(12.3,37.7,71.3))))*274.4);
    float d = length(fract(q)-.32-.36*r), k = size*(.35+.65*r.y);
    return 1.-smoothstep(k*.62, k, d);
  }
  // The light the waves gather, as it lies on what is under them.
  float net(vec2 q){
    vec2 i = q; float c = 1.;
    for (int n=0; n<3; n++) {
      float t = time*.42*(1.-3.5/float(n+1));
      i = q+vec2(cos(t-i.x)+sin(t+i.y), sin(t-i.y)+cos(t+i.x));
      c += 1./length(vec2(q.x/(sin(i.x+t)*200.), q.y/(cos(i.y+t)*200.)));
    }
    c = 1.17-pow(c/3., 1.4);
    return clamp(pow(abs(c), 8.), 0., 1.);
  }
  vec3 dyed(float amount){
    // Darker clouds on her back, slow and wide.
    float cloud = .5+.5*sin(skinAt.x*1.7+1.3*sin(skinAt.y*1.9)+.8*sin(skinAt.z*1.3));
    vec3 c = mix(mix(back, back*vec3(.8,.66,.8), .7*cloud*marked), pale, belly);
    vec3 m = deep;
    c = mix(c, mix(turned.rgb, mix(turned.rgb, vec3(1.), .45), belly), turned.a*(1.-.35*belly));
    m = mix(m, spotted, turned.a);
    float swell = 1.+.5*front;
    float big = spots(skinAt*2.35, .46*swell), small_ = spots(skinAt*5.3+7., .4*swell);
    c = mix(c, m, amount*marked*(1.-belly*.9)*max(big*.62, small_*.42));
    return mix(c, vec3(1.,.99,.86), front*.34);
  }
  vec3 lit(vec3 c, vec3 n, float gloss){
    vec3 l = normalize(vec3(-.36,.85,.4));
    float nl = dot(n, l), face = clamp(.5+.5*nl, 0., 1.);
    float edge = pow(1.-clamp(n.z, 0., 1.), 2.8);
    vec3 v = c*mix(vec3(.36,.36,.54), vec3(1.2,1.17,1.05), face*face*(3.-2.*face))*mix(vec3(.5,.48,.66), vec3(1.), shade);
    // Light that has gone in and comes out again, warm, where the day ends on her.
    v += c*vec3(.3,.07,.1)*smoothstep(-.55, .1, nl)*(1.-smoothstep(.1, .7, nl))*.5;
    v += vec3(.03,.1,.085)*smoothstep(.25, 1., -n.y)*shade;
    v += vec3(.26,.27,.13)*net(at.xz*2.1+vec2(at.y*1.1, -at.y*.7))*smoothstep(.15, .9, nl)*shade;
    float s = max(0., dot(n, normalize(l+vec3(0.,0.,1.))));
    v += gloss*(.09*pow(s, 9.)+.5*pow(s, 110.))*shade;
    v = mix(v, mix(vec3(.36,.44,.62), vec3(.93,.97,.7), smoothstep(-.25, .6, n.y)), edge*mix(.22, .84, smoothstep(-.4,.7,n.y))*mix(.3,1.,shade));
    v += .026*vec3(sin(n.y*5.+n.x*3.), sin(n.y*5.+n.x*3.+2.1), sin(n.y*5.+n.x*3.+4.2))*shade;
    // Nothing on her burns out.
    vec3 over = max(v-.72, 0.);
    return min(v, .72)+.28*(1.-exp(-over/.28));
  }
  // Water between us and what is far, and all of it while she comes out of the deep.
  vec4 seen(vec3 v){ return vec4(mix(v, water, .5*smoothstep(-.3, -2.6, at.z)), 1.); }`

const skinFragment = `${light}
  void main(){
    vec3 n = normalize(N);
    gl_FragColor = seen(lit(dyed(1.), n, .55));
  }`
const webFragment = `${light}
  uniform vec3 ink;
  void main(){
    vec3 n = normalize(N); n *= gl_FrontFacing ? 1. : -1.;
    if (n.z < 0.) n = -n;
    float down = belly*4., px = fwidth(down);
    vec3 c = lit(dyed(.8), n, .35)*mix(.62, 1., down);
    // Thin enough for the light to come through, most of all along its hem.
    c += mix(vec3(.26,.09,.12), turned.rgb*.25, turned.a)*down*down*.5;
    c = mix(c, ink, smoothstep(1.-px*3.2, 1.-px*2.2, down));
    gl_FragColor = seen(c);
  }`
const cupFragment = `${light}
  varying float well;
  void main(){
    vec3 c = mix(vec3(.95,.8,.85), mix(turned.rgb, vec3(1.), .55), turned.a*.8);
    c = mix(mix(deep*1.15, spotted, turned.a), c, smoothstep(.3, .74, well));
    gl_FragColor = seen(lit(c, normalize(N), .3));
  }`
const lineFragment = `
  uniform vec3 ink, water;
  varying vec3 at;
  void main(){ gl_FragColor = vec4(mix(ink, water, .45*smoothstep(-.3, -2.6, at.z)), 1.); }`

const eyeVertex = `${shared}
  varying vec3 ball;
  void main(){
    ball = position;
    skinAt = position*.5; belly = .1; marked = 1.; shade = 1.;
    colour(0.);
    place((modelMatrix*vec4(position, 1.)).xyz, normalize(mat3(modelMatrix)*normal));
  }`
// A gold ball with a dark bar across it that stays level, under two lids that meet at its corners.
const eyeFragment = `${light}
  varying vec3 ball;
  uniform vec3 look, ink;
  uniform vec2 lids;
  uniform float wide;
  void main(){
    vec3 q = normalize(ball), n = normalize(N);
    float px = length(fwidth(q));
    float turnUp = atan(q.y, max(q.z, 1e-3)), gap = sqrt(max(0., 1.-pow(abs(q.x)/.88, 3.2)));
    float shut = max(max(turnUp-lids.x*gap, -lids.y*gap-turnUp)*mix(.5, .92, gap), (abs(q.x)-.87)*.9);
    vec3 right = normalize(cross(vec3(0.,1.,0.), look)), above = cross(look, right);
    vec2 e = vec2(dot(q, right), dot(q, above));
    float r = length(e), a = atan(e.y, e.x);
    vec3 c = mix(vec3(.86,.74,.62), vec3(.62,.42,.5), smoothstep(.74, 1., r));
    float fibre = .5+.5*sin(a*46.+3.*sin(a*7.))*sin(a*19.+1.7);
    vec3 gold = mix(vec3(.98,.86,.42), vec3(.83,.6,.2), smoothstep(.2, .74, r));
    gold = mix(gold, vec3(1.,.96,.66), fibre*.34*smoothstep(.16,.4,r));
    gold = mix(gold, vec3(.42,.24,.2), smoothstep(.6, .8, r)*.75);
    c = mix(gold, c, smoothstep(.79-px, .79+px, r));
    c = mix(c, vec3(.2,.1,.19), smoothstep(.055+px, .055, abs(r-.79))*.8);
    vec2 bar = vec2(e.x, e.y+.05-.16*e.x*e.x);
    float slot = length(vec2(max(abs(bar.x)-.44, 0.), bar.y))-mix(.1, .27, wide)*(1.-.28*smoothstep(.0,.5,abs(bar.x)));
    c = mix(vec3(.09,.05,.12), c, smoothstep(-px, px*1.5, slot));
    c *= mix(.5, 1., smoothstep(.0, .46, lids.x*gap-turnUp));
    vec3 l = normalize(vec3(-.36,.85,.4));
    c *= .82+.26*clamp(dot(n, l)*.5+.5, 0., 1.);
    // The bright water above her, in the wet of her eye.
    vec3 g1 = normalize(vec3(-.12,.27,.95)), g2 = normalize(vec3(.36,-.34,.86));
    float g = smoothstep(.983-px*.3, .983+px*.3, dot(n, g1));
    c = mix(c, vec3(.99,1.,.94), g*.96);
    c += vec3(.5,.62,.5)*smoothstep(.9965-px*.1, .9965+px*.1, dot(n, g2))*.8;
    c += vec3(.12,.16,.12)*pow(max(0., 1.-n.z), 2.);
    vec3 lid = lit(dyed(.7), n, .5);
    c = mix(c, ink, smoothstep(-.075-px, -.075+px, shut));
    c = mix(c, lid, smoothstep(.0-px, .0+px, shut));
    gl_FragColor = seen(c);
  }`

// ---- her water -----------------------------------------------------------------------------------------------------------

const waterFragment = `
  uniform vec2 size, sun, her;
  uniform float time, shine;
  uniform vec3 glow;
  varying vec2 page;
  float waves(float a){ return .5+.25*sin(a*17.+time*.11)+.25*sin(a*41.-time*.17+1.3*sin(a*9.+time*.07)); }
  void main(){
    float wide = size.x/size.y;
    vec2 q = vec2(page.x*wide, 1.-page.y), s = vec2(sun.x*wide, sun.y), h = vec2(her.x*wide, her.y);
    float y = q.y;
    vec3 c = mix(vec3(.29,.55,.4), vec3(.17,.44,.37), smoothstep(0., .36, y));
    c = mix(c, vec3(.09,.29,.28), smoothstep(.3, .72, y));
    c = mix(c, vec3(.1,.13,.22), smoothstep(.62, 1.05, y));
    float d = length((q-s)*vec2(.6,1.));
    c += vec3(.6,.46,.22)*exp(-d*2.7);
    vec2 to = q-s+vec2(0.,.42);
    float a = to.x/to.y;
    float ray = pow(waves(a), 2.2)*smoothstep(1.15, .2, abs(a))*exp(-y*1.35);
    c += vec3(.44,.4,.2)*ray*.52;
    c += vec3(.2,.27,.11)*exp(-dot(q-h, (q-h)*vec2(1.5,2.4))*2.);
    c += glow*shine*exp(-dot(q-h, q-h)*3.2)*.17;
    c = mix(c, c*vec3(.66,.74,.78), smoothstep(her.x+.12, her.x+.44, page.x)*.6);
    gl_FragColor = vec4(c, 1.);
  }`
const flatVertex = 'varying vec2 page; void main(){ page = position.xy*.5+.5; gl_Position = vec4(position.xy, 1., 1.); }'
const stretchFragment = `
  uniform sampler2D small_;
  varying vec2 page;
  void main(){
    // A grain finer than a shade, so a slow change of colour shows no steps.
    float g = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233)))*43758.5453)-.5;
    gl_FragColor = vec4(texture2D(small_, page).rgb+g/200., 1.);
  }`

const snowVertex = `
  attribute vec4 flake;
  uniform float time, ratio;
  uniform vec2 room;
  varying float soft, bright;
  void main(){
    float near = flake.z, z = mix(-5., 5., near);
    float k = mix(1.35, .72, near);
    vec2 v = vec2((flake.x-.5)*room.x*k, 0.);
    float fall = fract(flake.y+time*(.008+.014*near)*(.7+.6*fract(flake.w*7.)));
    v.y = (.5-fall)*room.y*k*1.08;
    v.x += .28*sin(time*.31+flake.w*40.)+.12*sin(time*.73+flake.w*90.);
    vec4 view = viewMatrix*vec4(v, z, 1.);
    gl_Position = projectionMatrix*view;
    soft = smoothstep(.72, 1., near);
    bright = mix(.34, .85, near)*(1.-.62*soft)*smoothstep(0., .06, fall)*smoothstep(1., .9, fall);
    gl_PointSize = ratio*(mix(2.4, 5.6, near)*(.6+.7*fract(flake.w*13.))+soft*13.);
  }`
const snowFragment = `
  varying float soft, bright;
  void main(){
    float r = length(gl_PointCoord-.5)*2.;
    gl_FragColor = vec4(.95,.95,.84, bright*(1.-smoothstep(mix(.35,.0,soft), 1., r)));
  }`

/** The whale's bones, far down: his spine lies along the foot of the page, his ribs stand from it, and his long jaw rests before them. */
function bones() {
  const bone = (line: readonly At[], from: number, to: number) => {
    const curve = new T.CatmullRomCurve3(line.map(([x, y]) => new T.Vector3(x, y, 0)))
    const left: T.Vector2[] = [], right: T.Vector2[] = []
    for (let i = 0; i <= 20; i++) {
      const at = curve.getPoint(i / 20), way = curve.getTangent(i / 20), r = mix(from, to, i / 20)
      left.push(new T.Vector2(at.x - way.y * r, at.y + way.x * r))
      right.push(new T.Vector2(at.x + way.y * r, at.y - way.x * r))
    }
    return new T.ShapeGeometry(new T.Shape([...left, ...right.reverse()]))
  }
  const g = [
    bone([[-.7, .3], [.6, .42], [2.6, .46], [4.8, .3], [7.4, .02]], .11, .03),
    bone([[-.7, .32], [-1.5, .62], [-2.6, .52], [-4.4, .1]], .2, .03),
    bone([[-.8, .16], [-2, .1], [-3.2, .02], [-4.3, .02]], .09, .03),
  ]
  for (let i = 0; i < 9; i++) {
    const h = 1.55 * sin(.62 + i * .24), x = .1 + i * .52
    g.push(bone([[x, .42], [x - .2 * h, .42 + .36 * h], [x - .13 * h, .42 + .76 * h], [x + .14 * h, .42 + h], [x + .4 * h, .42 + 1.02 * h]], .08, .025))
  }
  return g
}

// ---- what she does --------------------------------------------------------------------------------------------------------

/** Where her eye rests, one after another, and when she blinks: seconds, and a look across and up. She mostly looks at us. */
function moods() {
  const r = sequence(20261222)
  const looks: { readonly at: number; readonly x: number; readonly y: number }[] = [{ at: 0, x: .1, y: .02 }]
  const spots = [[.08, 0], [.5, .06], [-.42, -.16], [.34, -.3], [.05, .02], [-.3, .22], [.46, .24], [0, -.05]] as const
  let t = 2.6
  for (let i = 0; i < 48; i++) {
    const [x, y] = spots[floor(r() * spots.length)]!
    looks.push({ at: t, x: x + .1 * (r() - .5), y: y + .08 * (r() - .5) })
    t += 1.3 + 3.4 * r() ** 1.6
  }
  const blinks: number[] = []
  for (let b = 5.4; b < t - 3; b += 6.5 + 7 * r()) blinks.push(b)
  // Now and then she draws her arms in and lets go, and it lifts her; then she sinks again.
  const strokes: number[] = []
  for (let s = 7.6; s < t - 11; s += 12 + 8 * r()) strokes.push(s)
  return { looks, blinks, strokes, round: t }
}

/** How shut her lids are, so long after a blink began: down in a sixth of a second, up in twice that. */
const blinkAt = (s: number) => s < 0 || s > .56 ? 0 : s < .17 ? step(0, .17, s) : 1 - step(.21, .56, s)

const drawnIn = (s: number) => step(0, 1.15, s) * (1 - step(1.15, 3.9, s))
const lifted = (s: number) => step(.45, 2.3, s) * (1 - step(2.3, 9.5, s))

export type Room = { readonly w: number; readonly h: number; readonly ratio: number; /** Where her head is on the page and how much of it she fills, as parts of it. */ readonly x: number; readonly y: number; readonly tall: number }
export type Scene = {
  /** Draws the moment `t`, in seconds since she came. */
  draw(t: number): void
  size(room: Room): void
  /** She looks at this place on the page (in its own px) till she is given another, or goes back to looking about. */
  heed(at: { readonly x: number; readonly y: number } | null): void
  /** Turns her this colour from her eyes outward, or lets her own come back. */
  turn(to: Colour | null, t: number): void
  destroy(): void
}

/** How fast a colour runs through her, in her own heads a second. */
const RUN = 8.5

/** `alone`: her by herself, with no water round her. */
export function meet(canvas: HTMLCanvasElement, still: boolean, alone = false): Scene {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' })
  renderer.autoClear = false
  if (alone) renderer.setClearAlpha(0)
  const camera = new T.PerspectiveCamera()
  camera.position.z = 18
  const limbs = new Limbs()
  const V = () => new T.Vector3(), of = <V,>(value: V) => ({ value })
  const uniforms = {
    time: of(0), breath: of(0), pixel: of(new T.Vector2()), rings: of(limbs.rings), lengths: of(limbs.lengths),
    hue: of(Array.from({ length: PULSES }, V)), mark: of(Array.from({ length: PULSES }, V)), pulse: of(Array.from({ length: PULSES }, () => new T.Vector2(-9, -9))),
    back: of(dye('#a4608a')), pale: of(dye('#c98aa8')), deep: of(dye('#5c2a53')), water: of(dye('#2a6d5e')), ink: of(dye(outline.blue)),
  }
  const material = (vertexShader: string, fragmentShader: string, more: Partial<T.ShaderMaterialParameters> = {}) =>
    new T.ShaderMaterial({ vertexShader, fragmentShader, ...more, uniforms: { ...uniforms, ...more.uniforms } })

  // Her.
  const scene = new T.Scene(), her = new T.Group()
  scene.add(her)
  const add = (g: T.BufferGeometry, m: T.Material, to: T.Object3D = her) => {
    const mesh = new T.Mesh(g, m)
    mesh.frustumCulled = false
    to.add(mesh)
    return mesh
  }
  /** The dark line round her: the same shape a little larger, seen from inside. */
  const line = { side: T.BackSide, defines: { LINE: 1 } } as const
  const shape = flesh()
  limbs.swim(0, () => 0, () => 0)
  const body = bodySkin(shape), arms = armSkin(), seams = roots(limbs, shape)
  for (const [g, vertex] of [[body, bodyVertex], [arms, armVertex]] as const) {
    const own = { roots: of(seams) }
    add(g, material(vertex, skinFragment, { uniforms: own }))
    add(g, material(vertex, lineFragment, { ...line, uniforms: own }))
  }
  add(webSkin(), material(webVertex, webFragment, { side: T.DoubleSide }))
  add(cups(limbs.lengths), material(cupVertex, cupFragment))
  const ball = new T.SphereGeometry(1, 40, 28)
  const eyes = EYES.map(({ at, out, r }) => {
    const own = { look: of(new T.Vector3(0, 0, 1)), lids: of(new T.Vector2(.7, .7)), wide: of(.3) }
    for (const skin of [material(eyeVertex, eyeFragment, { uniforms: own }), material(eyeVertex, lineFragment, line)]) {
      const eye = add(ball, skin)
      eye.position.set(at[0], at[1], at[2])
      eye.scale.setScalar(r)
      eye.lookAt(at[0] + out[0], at[1] + out[1], at[2] + out[2])
    }
    return own
  })

  // The snow, which is food: some behind her, a little before her.
  const flakes = new T.BufferGeometry(), r = sequence(77), seeds: number[] = []
  for (let i = 0; i < 70; i++) seeds.push(r(), r(), i < 58 ? r() * .8 : .84 + .16 * r(), r())
  flakes.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(70 * 3), 3))
  flakes.setAttribute('flake', new T.Float32BufferAttribute(seeds, 4))
  const snowing = { ratio: of(1), room: of(new T.Vector2()) }
  const snow = new T.Points(flakes, material(snowVertex, snowFragment, { transparent: true, depthWrite: false, uniforms: snowing }))
  snow.frustumCulled = false
  snow.visible = !alone
  scene.add(snow)

  // Her water, and the bones in it.
  const small = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false, samples: 4 })
  const page = new T.PlaneGeometry(2, 2)
  const sea = { size: of(new T.Vector2(1, 1)), sun: of(new T.Vector2(.36, -.1)), her: of(new T.Vector2(.36, .5)), shine: of(0), glow: of(new T.Vector3()) }
  const far = new T.Scene(), wide = new T.OrthographicCamera(0, 1, 1, 0, -10, 10)
  add(page, material(flatVertex, waterFragment, { depthTest: false, depthWrite: false, uniforms: sea }), far).renderOrder = -1
  const wreck = new T.Group()
  far.add(wreck)
  for (const g of bones()) add(g, new T.MeshBasicMaterial({ color: dye('#1f434b'), depthTest: false }), wreck)
  const back = new T.Scene()
  add(page, material(flatVertex, stretchFragment, { depthTest: false, depthWrite: false, uniforms: { small_: of(small.texture) } }), back)

  const life = moods()
  const pulses = uniforms.pulse.value.map(() => ({ from: -99, until: Infinity }))
  let now = 0, last = PULSES - 1, notice = 0, room: Room | null = null
  /** What she is given to look at, and where her eye is on its way there. */
  let heeded: { readonly x: number; readonly y: number } | null = null
  const gaze = new T.Vector2()

  return {
    size(to) {
      const { w, h, ratio, x, y, tall } = room = to
      renderer.setPixelRatio(ratio)
      renderer.setSize(w, h, false)
      const high = 8.6 / tall, e = camera.projectionMatrix.elements
      camera.fov = 2 * Math.atan(high / 2 / 18) * 180 / PI
      camera.aspect = w / h
      camera.near = 6
      camera.far = 40
      camera.updateProjectionMatrix()
      e[8] = 1 - 2 * x
      e[9] = 2 * y - 1
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
      uniforms.pixel.value.set(2 / w, 2 / h).multiplyScalar(max(1.5, h / 934 * 2.3))
      snowing.ratio.value = ratio * max(.7, h / 934)
      snowing.room.value.set(high * w / h * 1.7, high * 1.7)
      small.setSize(Math.ceil(w / 3), Math.ceil(h / 3))
      sea.size.value.set(w, h)
      sea.sun.value.x = x - .03
      sea.her.value.set(x, y)
      wide.right = w / h
      wide.updateProjectionMatrix()
      wreck.position.set(w / h * .74, .03, 0)
      wreck.scale.setScalar(.1)
    },
    heed(at) { heeded = at },
    turn(to, t) {
      if (to === null) {
        pulses[last]!.until = min(pulses[last]!.until, still ? t : t + .25)
        return
      }
      last = (last + 1) % PULSES
      const [skin, spots] = TURNS[to]
      const c = dye(skin), m = dye(spots)
      uniforms.hue.value[last]!.set(c.r, c.g, c.b)
      uniforms.mark.value[last]!.set(m.r, m.g, m.b)
      // The one before gives way under it, and is gone from sight once this has passed.
      for (const [i, one] of pulses.entries()) if (i !== last && one.until === Infinity) one.until = still ? t : t + .35
      pulses[last] = { from: t, until: Infinity }
    },
    draw(t) {
      const dt = min(.1, max(0, t - now))
      now = t
      const swell = (s: number) => .055 * sin(.47 * s) + .03 * sin(.83 * s + 1.1)
      const clock = t % life.round
      const stroke = (late: number) => still ? 0 : life.strokes.reduce((most, s) => max(most, drawnIn(clock - late - s)), 0)
      const lift = still ? 0 : life.strokes.reduce((most, s) => max(most, lifted(clock - s)), 0)
      const breath = sin(1.38 * t - .5 * cos(1.38 * t)) * (1 - .6 * stroke(0)) - 1.3 * stroke(0)
      uniforms.time.value = t
      uniforms.breath.value = breath
      limbs.swim(t, late => swell(t) - swell(t - late), stroke)
      her.position.set(.12 * sin(.31 * t), .1 * sin(.62 * t + .8) - .04 * breath + .34 * lift, 0)
      her.rotation.set(0, .07 * sin(.29 * t + 2), swell(t))

      // Her eye goes from one thing to the next at once and rests there. What his pointer is on she looks at.
      let k = life.looks.length - 1
      while (life.looks[k]!.at > clock) k--
      const to = life.looks[k]!, from = life.looks[k === 0 ? life.looks.length - 1 : k - 1]!
      const go = step(0, .15, clock - to.at)
      const soon = still ? 1 : 1 - exp(-dt * 11)
      if (heeded && room) {
        // The page's controls all lie far off on one side of her, so what sets one from another is made plainer than it is.
        const x = min(.4, max(.1, .9 * (heeded.x - room.x * room.w) / room.h - .43)), y = max(-.2, min(.1, -.5 * (heeded.y - room.y * room.h) / room.h))
        gaze.lerp(new T.Vector2(x, y), notice < .05 ? 1 : soon)
      }
      notice = mix(notice, heeded ? 1 : 0, soon)
      const drift = .012 * sin(t * 2.1)
      const lookX = mix(mix(from.x, to.x, go), gaze.x, notice) + drift, lookY = mix(mix(from.y, to.y, go), gaze.y, notice) + drift * .6
      const shut = still ? 0 : life.blinks.reduce((most, b) => max(most, blinkAt(clock - b)), 0)
      for (const { look, lids, wide } of eyes) {
        look.value.set(lookX * .62, lookY * .62, 1).normalize()
        const open = .72 + .08 * notice + .3 * lookY + .02 * breath
        lids.value.set(mix(open, -.3, shut), mix(.74, .32, shut))
        wide.value = .42 + .5 * notice + .05 * sin(t * .6)
      }

      for (const [i, one] of pulses.entries()) uniforms.pulse.value[i]!.set(still ? (one.from > -99 ? 99 : -9) : (t - one.from) * RUN * (one.from < 0 ? 0 : 1) - .01, one.until === Infinity ? -9 : still ? (t >= one.until ? 99 : -9) : (t - one.until) * RUN * .8)
      const [on, off] = uniforms.pulse.value[last]!.toArray()
      sea.shine.value = step(0, 6, on!) * (1 - step(0, 8, off!))
      sea.glow.value.copy(uniforms.hue.value[last]!)

      if (!alone) {
        renderer.setRenderTarget(small)
        renderer.render(far, wide)
        renderer.setRenderTarget(null)
      }
      renderer.clear(alone)
      if (!alone) renderer.render(back, wide)
      renderer.render(scene, camera)
    },
    destroy() {
      for (const s of [scene, far, back]) s.traverse(node => {
        if (!(node instanceof T.Mesh || node instanceof T.Points)) return
        node.geometry.dispose()
        node.material.dispose()
      })
      limbs.rings.dispose()
      seams.dispose()
      small.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
