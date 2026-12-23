// ring.js: the ice she lies in, whichever ship she is. It is a ring round a great planet, wide as a world and thinner than she is tall: plates of it as large as counties, cracks between them that a small ship can thread, and long pale and dusty bands that say which way the ring goes round.
// And the lane. Where she has been the ice is gone, clean and black, as wide as she is, with broken edges: nobody else leaves one. It lies astern of her and never ahead.
// Both are cheap to look at. The plates are painted once, into a picture that repeats; the lane is a small picture of how far every place is from where she has been, and only what is new is added to it.
import * as T from 'three'
import { calm } from './weight.js'

const WIDE = 1536, MID = [900, 4200], NEAR = 900, STEP = 1.5, ROW = 4096 // the square of plates; the middle of the ring, its first band and the width of one number
const HALF = 60, FAR = 160, N = 512, SEEN = 4096, LONG = 3400, STERN = 112, BOW = 92 // half as wide as she is; how far from the lane the picture still knows it; its size, and how much of the board it shows; how long a lane she comes with; the middle of her stern; and how far her bow clears it when she swings
const row = (() => { // how bright the ring is on each round of it
  const fr = (x) => x - Math.floor(x), h = (i, w) => fr(Math.sin(i * 12.9 + w) * 437.5), lane = (r, w) => { const i = Math.floor(r / w), e = 1 - Math.min(0.5, 4 / w), t = Math.min(1, Math.max(0, (fr(r / w) - e) / (1 - e))), k = t * t * (3 - 2 * t); return h(i, w) * (1 - k) + h(i + 1, w) * k - 0.5 }
  const d = new Uint8Array(ROW * 4); for (let i = 0; i < ROW; i++) { const r = NEAR + (i + 0.5) * STEP, a = 0.5 + 0.10 * Math.sin(r * 0.0105 + 0.9) + lane(r, 211) * 0.34 + lane(r + 60, 83) * 0.26 + lane(r + 9, 29) * 0.16 + lane(r, 11) * 0.10, dust = 0.5 + lane(r + 30, 157) * 0.7 + lane(r, 61) * 0.4; d.set([a, dust, 0, 1].map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255)), i * 4) }
  const t = new T.DataTexture(d, ROW, 1); t.minFilter = T.LinearFilter; t.magFilter = T.LinearFilter; t.needsUpdate = true; return t
})()
/** what the shader of an ice needs: spread it into its uniforms. uLaneAt: the middle of the lane's picture, one over its width, how far astern the newest lane has come. uLaneOf: where she is, how far the old lane has shut, and 0 where there is none to be seen. uLaneUp: 1 where the lane is a rule and must lie on the cells of the board as one sees them, although the ice is lower than the board. uPress: how far out from her side the ice is broken by her weight, to starboard and to port */
export const RING = { uPlates: { value: null }, uBands: { value: row }, uLane: { value: null }, uLaneAt: { value: new T.Vector4(0, 0, 1 / SEEN, 1e5) }, uLaneOf: { value: new T.Vector4(0, 0, 1, 1) }, uLaneUp: { value: 0 }, uPress: { value: new T.Vector2(92, 92) } }
/** ringed(w, moat): what the ice at w gives back of the light (rgb) and how far it is open there (a). moat: how far inside the water round her hull it lies, in units, below 0 for outside. sag: how far her weight presses it down there, 0 to 1: it is broken small, water stands in the cracks, and some of the pieces lie under it */
export const RINGED = /* glsl */`
  uniform sampler2D uPlates, uBands, uLane; uniform vec4 uLaneAt, uLaneOf; uniform float uLaneUp; uniform vec2 uPress;
  vec4 ringed(vec3 w, float moat, float sag){ vec2 p = w.xz, s = p + (cameraPosition.xz - p)*uLaneUp*w.y/(w.y - cameraPosition.y);
    vec4 f = texture2D(uPlates, p/${WIDE}.0), b = texture2D(uBands, vec2((length(p - vec2(${MID.map((v) => v.toFixed(1))})) - ${NEAR}.0)/${(STEP * ROW).toFixed(1)}, 0.5));
    vec2 l = (s - uLaneAt.xy)*uLaneAt.z; vec4 d = abs(l.x) > 0.49 || abs(l.y) > 0.49 ? vec4(${FAR}.0) : texture2D(uLane, l + 0.5)*${FAR}.0; float off = length(s - uLaneOf.xy), jag = (f.g - 0.5)*34.0 + (f.a - 0.5)*7.0; // whole plates break away, or stay
    float now = min(${HALF}.0 - d.x, uLaneAt.w - off) + jag, old = ${HALF}.0 - d.y - uLaneOf.z*96.0 + jag, e = max(mix(-99.0, max(now, old), uLaneOf.w), moat + jag*0.35), open = smoothstep(-0.9, 0.9, e);
    float few = mix(0.90, 0.60, smoothstep(140.0, 1500.0, off)) - 0.34*smoothstep(26.0, 2.0, e) - 0.5*uLaneOf.z*step(now, old), bit = smoothstep(few, few + 0.05, f.a)*open; // what drifts in it: along its edges, and more of it the longer ago she went by
    float heap = smoothstep(-15.0, -1.0, e)*(1.0 - open)*smoothstep(0.30, 0.75, f.a)*step(-40.0, max(now, old)); // what she has pushed up beside it
    vec3 c = mix(vec3(0.120, 0.206, 0.330), vec3(0.262, 0.318, 0.384), clamp(f.g*1.2 - 0.30 + 0.9*(b.r - 0.5), 0.0, 1.0))*mix(vec3(0.93, 0.98, 1.06), vec3(1.05, 1.0, 0.94), smoothstep(0.2, 0.9, b.g))*(0.92 + 0.85*(b.r - 0.5)); c = mix(c, vec3(0.018, 0.036, 0.074), f.r*0.86) + vec3(0.26, 0.29, 0.32)*f.b + vec3(0.22, 0.25, 0.28)*heap;
    float under = smoothstep(-9.0, 7.0, ${HALF}.0 - d.a + 0.55*jag + 22.0*(f.a - 0.5))*uLaneOf.w; sag = max(sag, 0.84*under + 0.52*smoothstep(-46.0, 0.0, ${HALF}.0 - d.a)*(1.0 - under)*uLaneOf.w); // where she comes down next: it breaks before she is there, most of all near her, and cracks run on from it
    vec2 gx = dFdx(p)/${WIDE}.0, gy = dFdy(p)/${WIDE}.0; for(int once = sag*uLaneOf.w > 0.0 ? 1 : 0; once > 0; once--){ // beside her in pieces of two hundred meters, further out in larger ones, and the last cracks run on alone
      vec4 g = textureGrad(uPlates, p*0.47/${WIDE}.0 + 0.31, gx*0.47, gy*0.47); float k = sag + 0.26*(g.g - 0.5) + 0.12*(f.g - 0.5), fine = smoothstep(0.66, 0.78, k), some = smoothstep(0.10, 0.66, k), thin = mix(0.006, 0.050, some*some);
      c *= 1.0 + fine*0.50*(f.a - 0.55) + some*(0.34*(g.a - 0.5) - 0.20*sag); c = mix(c, vec3(0.012, 0.026, 0.060), max(some*(1.0 - smoothstep(thin, thin*2.4, g.a)), fine*max(0.92*(1.0 - smoothstep(0.02, 0.10, f.a)), 0.66*step(f.a, 1.1*k - 0.68)))); }
    c *= 1.0 - mix(0.60, 0.34, smoothstep(170.0, 330.0, off))*under; float shut = smoothstep(-0.9, 0.9, ${HALF}.0 - d.z + jag)*uLaneOf.w; c = mix(c, vec3(0.052, 0.088, 0.146)*(0.8 + 0.4*f.g) + vec3(0.10, 0.12, 0.14)*smoothstep(0.80, 0.86, f.a), shut) + vec3(0.13, 0.15, 0.17)*smoothstep(-12.0, -1.0, ${HALF}.0 - d.z + jag)*(1.0 - shut)*f.a*uLaneOf.w; // one that has shut: young ice, dark and flat, with what drifted in it frozen in
    return vec4(mix(c, vec3(0.20, 0.24, 0.31)*(0.7 + 0.5*f.a), bit), open*(1.0 - bit)); }`

const flat = { depthTest: false, depthWrite: false, toneMapped: false }, full = 'varying vec2 v; void main(){ v = position.xy*0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }'
/** The plates. red: a crack. green: which plate it is, so how bright. blue: a ridge where two were pressed together. alpha: the small stuff, one value for each piece and none between them */
const PLATES = /* glsl */`varying vec2 v; uniform float px; const float W = ${WIDE}.0;
  vec2 h2(vec2 p){ vec3 q = fract(vec3(p.xyx)*vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz)*q.zy); }
  float pn(vec2 p, vec2 n){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f); return mix(mix(h2(mod(i, n)).x, h2(mod(i + vec2(1, 0), n)).x, f.x), mix(h2(mod(i + vec2(0, 1), n)).x, h2(mod(i + vec2(1, 1), n)).x, f.x), f.y); }
  /** pieces, n of them each way: how far the next crack is, in units, and two throws of chance for this piece */
  vec4 cut(vec2 p, vec2 n, float k){ vec2 s = W/n, g = p/s, i = floor(g), a = vec2(9e3), b = vec2(9e3), id = vec2(0.0), jd = vec2(0.0); float A = 1e9, B = 1e9;
    for(int y = -1; y <= 1; y++) for(int x = -1; x <= 1; x++){ vec2 c = i + vec2(x, y), h = h2(mod(c, n) + k), r = (c + 0.02 + 0.96*h - g)*s; float d = dot(r, r); if(d < A){ B = A; b = a; jd = id; A = d; a = r; id = h; } else if(d < B){ B = d; b = r; jd = h; } }
    return vec4(max(0.0, dot(0.5*(a + b), normalize(b - a))), fract(id*vec2(91.7, 57.3)), fract((id.x + jd.x)*31.7)); }
  float line(float d, float w){ return smoothstep(w + px*0.7, max(0.0, w - px*0.7), d)*min(1.0, w*2.0/px + 0.25); }
  void main(){ vec2 p = v*W, n8 = vec2(48.0), w1 = vec2(pn(p/32.0, n8), pn(p/32.0 + 19.0, n8)) - 0.5, w2 = vec2(pn(p/8.0, n8*4.0), pn(p/8.0 + 7.0, n8*4.0)) - 0.5, q = p + w1*15.0 + w2*3.4;
    float where = pn(p/192.0 + 3.0, vec2(8.0)), wild = pn(p/96.0 + 11.0, vec2(16.0));
    vec4 a = cut(q, vec2(5.0, 8.0), 0.0), b = cut(q + w1*10.0 + 40.0, vec2(11.0, 25.0), 71.0), c = cut(p + w2*4.0, vec2(40.0, 70.0), 143.0), d = cut(p + w2*2.0, vec2(150.0, 170.0), 211.0);
    float mid = smoothstep(0.30, 0.55, where), fine = smoothstep(0.36, 0.76, wild), small = pn(p/2.4 + w1*3.0, vec2(640.0)), r = max(line(a.x, mix(0.4, 2.9, a.w*a.w)), max(mid*line(b.x, mix(0.12, 1.0, b.w*b.w)), fine*line(c.x, 0.34)*0.55));
    float g = 0.5 + 0.52*(a.y - 0.5) + 0.40*(b.y - 0.5)*mid + 0.30*(c.y - 0.5)*fine + 0.12*w1.x + 0.10*w2.y + 0.16*(small - 0.5)*(0.35 + 0.65*wild), ridge = (smoothstep(8.0, 1.0, a.x + 6.0*w2.x + 4.0*(small - 0.5))*step(0.45, fract(a.w*7.3))*(0.10 + 0.90*d.y*d.y) + smoothstep(3.6, 0.6, b.x + 2.4*w2.y + 2.0*(small - 0.5))*mid*step(0.60, fract(b.w*5.1))*(0.2 + 0.5*d.y))*(1.0 - r) /* heaps of pieces along the crack, and not a pale brush stroke */ + 0.22*smoothstep(0.52, 0.80, pn(p/48.0 + w1*1.5 + 5.0, vec2(32.0)))*(0.5 + 0.5*pn(p/8.0 + 31.0, n8*4.0));
    gl_FragColor = vec4(r, clamp(g, 0.0, 1.0), clamp(ridge, 0.0, 1.0), d.y*smoothstep(0.7, 1.3, d.x)); }`
const quad = new T.Mesh(new T.PlaneGeometry(2, 2)), set = new T.Scene().add(quad), eye = new T.Camera(); quad.frustumCulled = false
const paint = (R, to, what) => { const was = R.getRenderTarget(), auto = R.shadowMap.autoUpdate, clear = R.autoClear; R.shadowMap.autoUpdate = false; R.autoClear = false; R.setRenderTarget(to); what(); R.setRenderTarget(was); R.shadowMap.autoUpdate = auto; R.autoClear = clear }

/** Where she has been. A run straight ahead is one piece of it, and a swing is one for every few degrees: her stern half, from its middle to hers */
class Lane {
  constructor() { this.told = null; this.before = null; this.runs = []; this.old = []; this.due = []; this.all = true; this.goes = true; this.at = this.last = null; this.still = 0; this.t = 99; this.mid = [0, 0]; this.rt = null }
  /** goes: does she travel over this board, or stay in the middle of it while the ice goes by */
  begins(goes) { this.goes = goes; this.at = this.told = null; RING.uLaneUp.value = 0 }
  /** A toy in which open ice is a rule says which cells are open, by their middles and how wide one is. Then the picture is that rule: the lane she came with has shut before the fight, and only what the toy says and where she goes in it is black */
  tells(cells, S, under = []) { const key = `${cells.join()}|${under.join()}`; if (this.told?.key === key) return; this.told = { key, cells, S, under }; this.all = true; RING.uLaneUp.value = 1 }
  /** Called when she has been put where she is seen. turn: her heading */
  step(x, z, turn, dt) {
    const p = RING.uLaneOf.value, a = this.at, by = a ? Math.atan2(Math.sin(turn - a[2]), Math.cos(turn - a[2])) : 0, far = a ? Math.hypot(x - a[0], z - a[1]) : 0; p.x = x; p.y = z; const l = this.last, moves = l && (Math.hypot(x - l[0], z - l[1]) > 1e-3 || Math.abs(turn - l[2]) > 1e-5); this.last = [x, z, turn]
    if (!a) this.fresh(x, z, turn)
    else if (!this.goes) { // the lane of before stays where it is while she swings. When she lies still the ice shuts it, and a new one runs out astern of her
      this.still = moves ? 0 : this.still + dt; this.at = [x, z, turn]; if (far > 1) this.fresh(x, z, turn); else if (this.still > 0.12 && Math.abs(Math.atan2(Math.sin(turn - this.way), Math.cos(turn - this.way))) > 0.02) { this.old = [this.before, ...this.runs]; this.lay(x, z, turn); this.t = calm ? 99 : 0; this.all = true }
    } else if (moves && far < 3 && Math.abs(by) < 0.05) { /* a little at a time is not worth drawing */ } else if (far > 1e-3 || Math.abs(by) > 1e-5) {
      if (far > 260 || Math.abs(by) > 2.2) this.fresh(x, z, turn); else { const n = Math.max(1, Math.ceil(Math.abs(by) / 0.08)); for (let i = 1; i <= n; i++) this.add(a[0] + (x - a[0]) * i / n, a[1] + (z - a[1]) * i / n, a[2] + by * i / n, Math.abs(by) < 1e-4); this.at = [x, z, turn] }
    }
    this.t += dt; const { t } = this, k = Math.min(1, t / 6); RING.uLaneAt.value.w = t > 12 ? 1e5 : 150 + 90 * t + 60 * t * t; p.z = k * k * (3 - 2 * k)
  }
  lay(x, z, turn) { const c = Math.cos(turn), s = Math.sin(turn); this.way = turn; this.before = { a: [x - c * LONG, z - s * LONG], b: [x, z] }; this.runs = [{ a: [x - c * STERN, z - s * STERN], b: [x, z], turn }] }
  fresh(x, z, turn) { this.lay(x, z, turn); this.old = []; this.t = 99; this.still = 0; this.at = [x, z, turn]; this.mid = [x, z]; this.all = true }
  add(x, z, turn, straight) { const l = this.runs.at(-1); if (straight && Math.abs(l.turn - turn) < 1e-3) l.b = [x, z]; else this.runs.push({ a: [x - Math.cos(turn) * STERN, z - Math.sin(turn) * STERN], b: straight ? [x, z] : [x + Math.cos(turn) * BOW, z + Math.sin(turn) * BOW], turn }); this.due.push(this.runs.at(-1)); if (Math.hypot(x - this.mid[0], z - this.mid[1]) > 800) { this.mid = [x, z]; this.all = true } }
  /** what is new is drawn into its picture, or all of it. The nearest run wins, so nothing has to be drawn in order */
  draw(R) {
    if (!this.at || (!this.all && !this.due.length)) return; const l = this.all ? [[this.before, this.told ? 2 : 0], ...this.runs.map((r) => [r, 0]), ...this.old.map((r) => [r, 1]), ...(this.told?.cells ?? []).map((c) => [{ a: c, b: c }, 3]), ...(this.told?.under ?? []).map((c) => [{ a: c, b: c }, 4])] : [...new Set(this.due)].map((r) => [r, 0]), wipe = this.all, [X, Z] = this.mid; this.all = false; this.due = []
    if (!this.rt) { this.rt = new T.WebGLRenderTarget(N, N, { depthBuffer: false }); RING.uLane.value = this.rt.texture; const g = this.g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3])
      this.m = new T.Mesh(g, new T.ShaderMaterial({ ...flat, transparent: true, blending: T.CustomBlending, blendEquation: T.MinEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor, uniforms: { mid: { value: new T.Vector2() }, cell: { value: 50 } }, vertexShader: `attribute vec4 run; attribute float old; uniform vec2 mid; varying vec2 p; varying vec4 r; varying float o; void main(){ vec2 a = min(run.xy, run.zw) - ${FAR}.0, b = max(run.xy, run.zw) + ${FAR}.0; p = mix(a, b, position.xy*0.5 + 0.5); r = run; o = old; gl_Position = vec4((p - mid)*${(2 / SEEN).toFixed(9)}, 0.0, 1.0); }`,
        fragmentShader: `varying vec2 p; varying vec4 r; varying float o; uniform float cell; void main(){ vec2 d = r.zw - r.xy, q = p - r.xy, e = abs(q) - cell*0.5; float k = min(1.0, (o > 2.5 ? ${HALF}.0 + length(max(e, 0.0)) + min(max(e.x, e.y), 0.0) : length(q - d*clamp(dot(q, d)/max(dot(d, d), 1e-3), 0.0, 1.0)))/${FAR}.0); gl_FragColor = o > 3.5 ? vec4(1.0, 1.0, 1.0, k) : o < 0.5 || o > 2.5 ? vec4(k, 1.0, 1.0, 1.0) : o < 1.5 ? vec4(1.0, k, 1.0, 1.0) : vec4(1.0, 1.0, k, 1.0); }` })); this.m.frustumCulled = false; this.s = new T.Scene().add(this.m) }
    this.g.dispose(); this.g.setAttribute('run', new T.InstancedBufferAttribute(new Float32Array(l.flatMap(([r]) => [...r.a, ...r.b])), 4)); this.g.setAttribute('old', new T.InstancedBufferAttribute(new Float32Array(l.map(([, o]) => o)), 1)); this.g.instanceCount = l.length; this.m.material.uniforms.mid.value.set(X, Z); this.m.material.uniforms.cell.value = this.told?.S ?? 50
    const c = new T.Color(), a = R.getClearAlpha(); R.getClearColor(c); paint(R, this.rt, () => { if (wipe) { R.setClearColor(0xffffff, 1); R.clear() } R.render(this.s, eye) }); R.setClearColor(c, a); RING.uLaneAt.value.set(X, Z, 1 / SEEN, RING.uLaneAt.value.w)
  }
}
export const lane = new Lane()
/** Called by an ice before it is drawn. small: a phone */
export function ready(R, small) {
  if (!RING.uPlates.value) { const px = small ? 1024 : 2048, rt = new T.WebGLRenderTarget(px, px, { depthBuffer: false, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: Math.min(4, R.capabilities.getMaxAnisotropy()) }); quad.material = new T.ShaderMaterial({ ...flat, uniforms: { px: { value: WIDE / px } }, vertexShader: full, fragmentShader: PLATES }); paint(R, rt, () => R.render(set, eye)); quad.material.dispose(); RING.uPlates.value = rt.texture }
  lane.draw(R)
}
