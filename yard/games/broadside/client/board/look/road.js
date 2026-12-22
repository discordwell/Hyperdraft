// road.js: the board. A thin film of road hung over a deep world, and everything that is painted on it in light.
import * as T from 'three'
import { Geo, U, GLSL, HUE, withSoft, col, rng, clamp, smooth, lerp, area, inset, rect, round, ring, many, unit, lampMat } from './kit.js'
import { house, village, laundry, tree, tyre } from './ships.js'

export const ROAD = {
  dawn: { lit: '#c6aede', dim: '#6a5cb8', edge: '#efe6ff', film: 0.80 },
  noon: { lit: '#6da0ea', dim: '#2450ae', edge: '#e6f4ff', film: 0.86 },
  sunset: { lit: '#b98cc0', dim: '#5b3f9a', edge: '#ffe9c8', film: 0.88 },
  studio: { lit: '#cbbdea', dim: '#8674cc', edge: '#ffffff', film: 1.0 },
}
const films = {}
/** the road's own material: takes the sun, the long shadows and the flashes of guns; the deep world shows through a little */
export function filmMat(act) {
  if (films[act]) return films[act]
  const R = ROAD[act], l = T.UniformsUtils.clone(T.UniformsLib.lights)
  return films[act] = new T.ShaderMaterial({
    lights: true, transparent: true, uniforms: { ...l, ...U, receiveShadow: { value: true }, uLit: { value: col(R.lit) }, uDim: { value: col(R.dim) }, uFilm: { value: R.film } },
    vertexShader: `attribute float aSide; varying vec3 vW, vN; varying float vS; #include <common>
      #include <shadowmap_pars_vertex>
      void main(){ vec3 transformedNormal = normalMatrix*normal; vN = normalize(mat3(modelMatrix)*normal); vS = aSide; vec4 worldPosition = modelMatrix*vec4(position,1.0); vW = worldPosition.xyz; gl_Position = projectionMatrix*viewMatrix*worldPosition;
      #include <shadowmap_vertex>
      }`.replace(/; #include/g, ';\n#include'),
    fragmentShader: withSoft(`varying vec3 vW, vN; varying float vS; uniform vec3 uLit, uDim; uniform float uFilm;
      #include <common>
      #include <packing>
      #include <bsdfs>
      #include <lights_pars_begin>
      #include <shadowmap_pars_fragment>
      #include <shadowmask_pars_fragment>
      ${GLSL.head}
      void main(){
        float sh = vS > 0.5 ? 0.0 : getShadowMask(); vec2 p = vW.xz; vec4 n = texture2D(uNoise, p*0.021), m = texture2D(uNoise, p*0.23), s = texture2D(uNoise, p*1.1);
        vec3 V = normalize(cameraPosition - vW); vec3 c = mix(uDim, uLit, sh);
        c *= 0.93 + 0.16*n.r + 0.09*(m.g-0.5) + 0.12*(s.a-0.5);
        c = mix(c, c*vec3(0.80,0.76,0.92), smoothstep(0.56,0.62,n.b)*0.35);
        float fr = pow(1.0-max(V.y,0.0), 3.0); c = mix(c, uHazeC, fr*(0.25+0.35*sh)*(0.85+0.3*n.g));
        c += uLit*flashes(vW, vec3(0.0,1.0,0.0))*0.8;
        if(vS > 0.5) c = mix(uDim*0.75, uLit, 0.25+0.5*max(0.0, vN.z*0.6+0.2))*(1.0-0.5*smoothstep(0.0,-0.9,vW.y));
        gl_FragColor = vec4(haze(c, vW), vS > 0.5 ? 0.96 : mix(0.97, uFilm, sh));
      }`),
  })
}
/** road surface from flat polygons [[x, z], ...]; holes: polygons cut out of the first. thick: how deep the slab's edge is */
export function film(act, polys, { thick = 0.7, y = 0 } = {}) {
  const P = [], N = [], S = []
  for (const q of polys) {
    const { out, holes = [] } = Array.isArray(q) ? { out: q } : q, V2 = (o) => o.map((p) => new T.Vector2(p[0], p[1])), all = [out, ...holes].flat()
    for (const t of T.ShapeUtils.triangulateShape(V2(out), holes.map(V2))) { const [a, b, c] = t.map((i) => all[i]), f = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0; for (const k of f ? [a, c, b] : [a, b, c]) { P.push(k[0], y, k[1]); N.push(0, 1, 0); S.push(0) } }
    if (thick) for (const o of [out, ...holes]) { const s = (area(o) > 0 ? 1 : -1) * (o === out ? 1 : -1); o.forEach((a, i) => { const b = o[(i + 1) % o.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [(b[1] - a[1]) / l * s, 0, -(b[0] - a[0]) / l * s], v = [[a[0], y, a[1]], [b[0], y, b[1]], [b[0], y - thick, b[1]], [a[0], y - thick, a[1]]]; for (const k of s > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { P.push(...v[k]); N.push(...n); S.push(1) } }) }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('aSide', new T.Float32BufferAttribute(S, 1))
  const m = new T.Mesh(g, filmMat(act)); m.receiveShadow = true; m.renderOrder = -50; m.name = 'road'; return m
}

// ---------------------------------------------------------------- paint: strokes and shapes of light that lie on the road
// Yours are solid, with round ends and chevrons, in mint. Theirs are teeth (the give-way triangles) and hatching, in red.
export const PAINT = { white: '#f6f2ff', you: '#8dffd0', youDeep: '#1fd694', them: '#ff3b5f', themSoft: '#ff8a9c', sun: '#ffe07a', cold: '#bfe0ff' }
const STYLE = { solid: 0, dash: 1, chevron: 2, teeth: 3, hatch: 4, bar: 5, wash: 6, glow: 7, bite: 8, trail: 9, beam: 10, ink: 11 }
let paintM, overM
const over = () => { if (!overM) { overM = paint().clone(); overM.uniforms = U; overM.depthTest = false } return overM }
const paint = () => paintM ??= new T.ShaderMaterial({
  transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, side: T.DoubleSide, uniforms: U,
  vertexShader: 'attribute vec2 aUV; attribute vec4 aDim; attribute vec4 aCol; varying vec2 vU; varying vec4 vD, vC; varying vec3 vW; void main(){ vU = aUV; vD = aDim; vC = aCol; vec4 w = modelMatrix*vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
  fragmentShader: `varying vec2 vU; varying vec4 vD, vC; varying vec3 vW; ${GLSL.head}
    // vD: half width, length, style, period
    void main(){
      float w = vD.x, L = vD.y, p = vD.w; int st = int(vD.z + 0.5); float u = vU.x, v = vU.y, fw = max(fwidth(v), 1e-4)*0.75, core = 0.0, halo = 0.0, d;
      float ends = u < 0.0 ? length(vec2(u, v)) - w : u > L ? length(vec2(u-L, v)) - w : abs(v) - w;
      if(st == 11){ core = 1.0 - smoothstep(-fw, fw, ends); }
      else if(st == 0){ d = ends; core = 1.0 - smoothstep(-fw, fw, d); halo = exp(-max(d,0.0)*5.0); }
      else if(st == 1){ float n = max(1.0, floor(L/p + 0.5)), q = L/n, c = (fract(u/q)-0.5)*q, h = q*0.29; d = length(vec2(max(abs(c)-h, 0.0), max(abs(v)-w*0.2,0.0))) - w*0.8; if(u<0.0||u>L) d = 1.0; core = 1.0 - smoothstep(-fw, fw, d); halo = exp(-max(d,0.0)*5.0); }
      else if(st == 2){ float s = (u + abs(v)*0.75 - uTime*1.6)/p, f = abs(fract(s)-0.5)*p; d = max(f - p*0.17, abs(v)-w); core = (1.0 - smoothstep(-fw, fw, d))*smoothstep(0.0, 0.6, u)*(1.0-smoothstep(L-0.6, L, u)); halo = 0.0; }
      else if(st == 3){ float n = max(1.0, floor(L/p + 0.5)), q = L/n, f = fract(u/q)*q; d = max(abs(v) - w*(1.0 - (f-q*0.12)/(q*0.74)), max(q*0.12-f, f-q*0.86)); if(u<0.0||u>L) d = 1.0; d *= 0.8; core = 1.0 - smoothstep(-fw, fw, d); halo = exp(-max(d,0.0)*5.0)*0.8; }
      else if(st == 4){ float s = (vU.x + vU.y)*0.7071/p, f = (abs(fract(s - uTime*0.12)-0.5) - 0.22)*p; core = (1.0 - smoothstep(-fw, fw, f))*0.85; halo = 0.35; }
      else if(st == 5){ d = ends; core = 1.0 - smoothstep(-fw, fw, d); float far = 1.0 - 0.72*smoothstep(0.15, 1.0, u/L); core *= far; halo = exp(-max(d,0.0)*5.0)*0.7*far; }
      else if(st == 6){ core = 1.0; }
      else if(st == 7){ float r = length(vU); core = 0.0; halo = pow(max(0.0, 1.0-r), 2.2)*2.4; }
      else if(st == 9){ float n = texture2D(uNoise, vec2(u*0.05, v*0.9+vD.y)).g; d = abs(v)-w*(0.75+0.5*n); core = (1.0 - smoothstep(-fw*2.0, fw*2.0, d))*smoothstep(0.0, 0.9, clamp(u/L,0.0,1.0))*step(0.0,u)*step(u,L)*(0.55+0.6*n); halo = exp(-max(d,0.0)*4.0)*smoothstep(0.0,1.0,clamp(u/L,0.0,1.0))*0.8; }
      else if(st == 10){ float q = clamp(u/L, 0.0, 1.0), sp = mix(0.30, 1.0, q)*w; float a = exp(-pow(abs(v)/sp, 2.0)*2.6)*pow(1.0-q, 1.5)*smoothstep(-0.02, 0.05, u/L); core = 0.0; halo = a*3.2; }
      else { float f = fract(u/p)*p; float saw = abs(f/p-0.5)*2.0; d = max(-v, v - w*2.0*saw); if(u<0.0||u>L) d = 1.0; core = 1.0 - smoothstep(-fw, fw, d*0.8); halo = exp(-abs(d)*5.0)*0.5; }
      float k = vC.a, cover = st == 11 ? 1.0 : st == 6 || st == 2 ? 0.55 : 0.86; float shade = st >= 6 && st != 8 ? 0.0 : halo*(1.0-core)*0.34*min(1.0, k);
      vec3 c = vC.rgb*(core + halo*(1.0-core)*0.30)*k; float a = core*cover*min(1.0, k) + shade;
      c += uShade*0.35*shade; c = mix(c, uHazeC*a, 1.0 - exp(-max(0.0, distance(vW, cameraPosition)-uHaze.x)*uHaze.y)); gl_FragColor = vec4(c, a);
    }`,
})
/** a sheet of paint ({ over: true }: hulls cannot hide it, for numbers). Add strokes and shapes, then done(). clear() and draw again when the plan changes: it is a few hundred corners */
export class Paint extends T.Mesh {
  constructor(o = {}) { super(new T.BufferGeometry(), o.over ? over() : paint()); this.renderOrder = o.order ?? (o.over ? 30 : -30); this.frustumCulled = false; this.y = o.y ?? 0.03; this.clear() }
  clear() { this.P = []; this.UV = []; this.D = []; this.C = []; this.I = []; return this }
  #v(x, z, u, v, d, c, k) { this.P.push(x, this.y, z); this.UV.push(u, v); this.D.push(...d); this.C.push(c.r, c.g, c.b, k); return this.P.length / 3 - 1 }
  /** pts [[x, z], ...]; o: w half width, style, color, k strength, period, shut */
  stroke(pts, { w = 0.1, style = 'solid', color = PAINT.white, k = 1, period = 1, shut = false, side = 0 } = {}) {
    if (shut) pts = [...pts, pts[0], pts[1]]
    const c = col(color), n = pts.length, len = [0], m = STYLE[style] === 2 ? 0 : 0.45; for (let i = 1; i < n; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
    const N = shut ? n - 1 : n, L = len[N - 1]; if (STYLE[style] === 1 || STYLE[style] === 3) period = L / Math.max(1, Math.floor(L / period + 1e-3)) // a whole number of dashes, settled here: on the card 49.99 and 50.01 would differ from pixel to pixel
    const d = [w, shut ? 1e5 : L, STYLE[style], period]; if (L < 1e-4) return this
    const ext = shut || STYLE[style] === 2 ? 0 : w + m, H = STYLE[style] === 8 ? w * 2 + m : w + m; let prev
    for (let i = 0; i < N; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[i], e = pts[Math.min(n - 1, i + 1)], pa = shut && i === 0 ? pts[N - 2] : a, d1 = nrm(b[0] - pa[0], b[1] - pa[1]), d2 = nrm(e[0] - b[0], e[1] - b[1]), t = i === 0 && !shut ? d2 : i === N - 1 && !shut ? d1 : nrm(d1[0] + d2[0], d1[1] + d2[1]), q = Math.min(1.8, 1 / Math.max(0.3, t[0] * d2[0] + t[1] * d2[1] || 1)), nx = -t[1] * q, nz = t[0] * q
      const s = i === 0 ? -ext : i === N - 1 ? ext : 0, x = b[0] + t[0] * s, z = b[1] + t[1] * s, u = len[i] + s, lo = STYLE[style] === 8 ? -m : -H
      const v0 = this.#v(x + nx * lo, z + nz * lo, u, lo, d, c, k), v1 = this.#v(x + nx * H, z + nz * H, u, H, d, c, k); if (i) this.I.push(prev[0], prev[1], v0, v0, prev[1], v1); prev = [v0, v1]
    }
    return this
  }
  /** a filled polygon. style wash or hatch */
  fill(poly, { style = 'wash', color = PAINT.white, k = 0.3, period = 0.9 } = {}) {
    const c = col(color), id = poly.map((p) => this.#v(p[0], p[1], p[0], p[1], [1, 1, STYLE[style], period], c, k)); for (const t of T.ShapeUtils.triangulateShape(poly.map((p) => new T.Vector2(p[0], p[1])), [])) this.I.push(...t.map((i) => id[i])); return this
  }
  /** a crisp shape with a glowing edge: arrows, bursts */
  shape(poly, { color = PAINT.white, k = 1, edge = 0.05 } = {}) { this.fill(poly, { color, k: k * 1.6 }); return this.stroke(poly, { color, k, w: edge, shut: true }) }
  glow(x, z, r, { color = PAINT.white, k = 1 } = {}) { const c = col(color), d = [1, 1, 7, 1], q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => this.#v(x + a * r, z + b * r, a, b, d, c, k)); this.I.push(q[0], q[1], q[2], q[0], q[2], q[3]); return this }
  ring(x, z, r, o = {}) { const n = Math.max(18, Math.round(r * 14)); return this.stroke(Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * 6.28318) * r, z + Math.sin(i / n * 6.28318) * r]), { shut: true, ...o }) }
  done() {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.P, 3)); g.setAttribute('aUV', new T.Float32BufferAttribute(this.UV, 2)); g.setAttribute('aDim', new T.Float32BufferAttribute(this.D, 4)); g.setAttribute('aCol', new T.Float32BufferAttribute(this.C, 4)); g.setIndex(this.I); this.geometry.dispose(); this.geometry = g; return this
  }
  /** the pool two headlamps throw on the road ahead: a light, so it needs no lamp in the scene */
  beam(x, z, a, { from = 0, len = 9, wide = 3.4, color = '#fff2d2', k = 0.5 } = {}) { const c = col(color), q = put([[from, -wide], [from + len, -wide], [from + len, wide], [from, wide]], x, z, a), uv = [[0, -wide], [len, -wide], [len, wide], [0, wide]], id = q.map((p, i) => this.#v(p[0], p[1], uv[i][0], uv[i][1], [wide, len, 10, 1], c, k)); this.I.push(id[0], id[1], id[2], id[0], id[2], id[3]); return this }
  /** what a hard turn leaves behind: two bands of light, brightest where the ship is now */
  marks(pts, { body = 1.2, color = '#ffe4f2', k = 0.9, w = 0.26 } = {}) { for (const s of [-1, 1]) this.stroke(offset(pts, s * body), { style: 'trail', w, color, k }); return this }
  // ---- road furniture
  /** an arrow on the road: 'ahead' | 'left' | 'right' */
  arrow(x, z, a, kind = 'ahead', { s = 1, ...o } = {}) {
    const f = kind === 'right' ? 1 : -1, A = kind === 'ahead' ? [[-2.2, -0.16], [0.6, -0.16], [0.6, -0.55], [2.2, 0], [0.6, 0.55], [0.6, 0.16], [-2.2, 0.16]] : [[-2.2, -0.16], [0.7, -0.16], [0.7, 0.8], [1.15, 0.8], [0.52, 2.1], [-0.12, 0.8], [0.34, 0.8], [0.34, 0.18], [-2.2, 0.18]].map((p) => [p[0], p[1] * f])
    return this.shape(put(A.map((p) => [p[0] * s, p[1] * s]), x, z, a), { edge: 0.02, k: 0.8, ...o })
  }
  /** a crossing: n bars across a road of width w */
  crossing(x, z, a, { wide = 12, deep = 3, bar = 0.42, gap = 1.15, ...o } = {}) { const n = Math.floor(wide / gap); for (let i = 0; i < n; i++) { const q = (i - (n - 1) / 2) * gap; this.stroke(put([[-deep / 2, q], [deep / 2, q]], x, z, a), { w: bar * 0.7, k: 0.7, ...o }) } return this }
  /** a number in road letters, stretched away from the reader as real ones are, so that it reads upright at the camera's tilt */
  number(n, x, z, { h = 1.6, turn = 0, stretch = 1.45, w = 0.17, color = PAINT.white, k = 1.25 } = {}) {
    const s = String(n), sc = h / 6, adv = 5.1 * sc; [...s].forEach((c, i) => { const ox = (i - (s.length - 1) / 2) * adv; for (const line of glyph(c)) { const shut = line.shut; for (const part of shut ? [line] : corners(line)) this.stroke(put(part.map((p) => [ox + (p[0] - 2) * sc, (p[1] - 3) * sc * stretch]), x, z, turn), { w: h * w * 0.5, color, k, shut, style: 'ink' }) } }); return this
  }
  // ---- the plan of a turn
  /** where a ship will go. who: 'you' | 'them'; body: half its width, painted as the lane it will fill */
  course(pts, who = 'you', { body = 1.7, k = 1, grip = who === 'you' } = {}) {
    const e = pts[pts.length - 1], you = who === 'you', L = offset(pts, -body), R = offset(pts, body)
    this.fill([...L, ...R.slice().reverse()], { color: you ? PAINT.youDeep : PAINT.them, k: 0.20 * k })
    if (you) { for (const q of [L, R]) this.stroke(q, { w: 0.07, color: PAINT.you, k: 0.75 * k }); this.stroke(pts, { w: body * 0.42, style: 'chevron', period: 1.5, color: PAINT.you, k: 1.0 * k }) }
    else { this.stroke(pts, { w: Math.min(0.62, body * 0.42), style: 'teeth', period: 1.25, color: PAINT.them, k: 1.15 * k }); for (const q of [L, R]) this.stroke(q, { w: 0.05, style: 'dash', period: 0.8, color: PAINT.themSoft, k: 0.8 * k }) }
    if (grip) { this.glow(e[0], e[1], 1.6, { color: PAINT.you, k: 0.7 * k }); this.fill(ring(0.62, 28, e[0], e[1]), { color: '#ffffff', k: 0.35 * k }); this.fill(ring(0.34, 20, e[0], e[1]), { color: '#ffffff', k: 1.3 * k }) }
    return this
  }
  /** where a ship will be: its own outline, like a parking bay painted to fit. Yours: a full line and bay corners. Theirs: dashes and hatching */
  ghost(outline, x, z, a, who = 'you', { k = 1, bay = true } = {}) {
    const you = who === 'you'; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9
    for (const o of outline) { const q = put(o, x, z, a); if (you) { this.fill(q, { color: PAINT.youDeep, k: 0.34 * k }); this.stroke(q, { w: 0.1, color: PAINT.you, k: 1.05 * k, shut: true }) } else { this.fill(q, { style: 'hatch', color: PAINT.them, k: 0.55 * k, period: 1.0 }); q.forEach((a, i) => { const b = q[(i + 1) % q.length]; if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 0.5) this.stroke([a, b], { w: 0.09, style: 'dash', period: 0.8, color: PAINT.them, k: 1.15 * k }) }) } for (const p of o) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]) } }
    if (you && bay) { const m = 0.65, c = 1.3; for (const [sx, sz, X, Z] of [[1, 1, x1 + m, z1 + m], [1, -1, x1 + m, z0 - m], [-1, 1, x0 - m, z1 + m], [-1, -1, x0 - m, z0 - m]]) this.stroke(put([[X - sx * c, Z], [X, Z], [X, Z - sz * c]], x, z, a), { w: 0.1, color: PAINT.white, k: 0.9 * k }) }
    return this
  }
  /** what one side sweeps: a zebra crossing laid out from the hull, one bar for each gun. heat 0..1: how near it is to firing.
   *  stops: for bar i, where it meets a hull (a distance), or nothing */
  sweep(ship, x, z, a, side, who = 'you', { reach = 9, heat = 0.4, stops = [], k = 1 } = {}) {
    const you = who === 'you', s = side === 'left' ? -1 : 1, G = ship.guns.filter((g) => g.side === side), hw = G.length > 1 ? Math.abs(G[0].p.x - G[1].p.x) : 1
    G.forEach((g, i) => {
      const from = Math.abs(g.p.z) + 0.95, to = stops[i] ?? from + reach, e = put([[g.p.x, s * from], [g.p.x, s * Math.max(from + 0.2, to)]], x, z, a), K = k * (0.45 + 0.85 * heat)
      if (you) this.stroke(e, { w: hw * 0.27, style: 'bar', color: heat > 0.7 ? '#e9ffe0' : PAINT.you, k: K }); else this.stroke(e, { w: hw * 0.30, style: 'teeth', period: hw * 1.25, color: PAINT.them, k: K })
    })
    if (G.length) { const xs = G.map((g) => g.p.x), lo = Math.min(...xs) - hw * 0.6, hi = Math.max(...xs) + hw * 0.6, z0 = s * (Math.abs(G[0].p.z) + 0.7), z1 = s * (Math.abs(G[0].p.z) + 0.95 + reach), P = put([[lo, z0], [lo, z1], [hi, z1], [hi, z0]], x, z, a); this.fill(P, { color: you ? PAINT.youDeep : PAINT.them, k: 0.15 * k }); if (you) { this.stroke(P.slice(0, 2), { w: 0.06, color: PAINT.you, k: 0.8 * k }); this.stroke(P.slice(2), { w: 0.06, color: PAINT.you, k: 0.8 * k }) } else for (const q of [P.slice(0, 2), P.slice(2).reverse()]) this.stroke(q, { w: 0.06, style: 'dash', period: 0.7, color: PAINT.them, k: 0.9 * k }) }
    return this
  }
  /** a hit to come: yours is a burst, theirs is a warning triangle; the number is what it will cost */
  hit(n, x, z, who = 'you', { s = 1, turn = 0, k = 1 } = {}) {
    const st = 1.42, you = who === 'you'; let o
    if (you) o = Array.from({ length: 24 }, (_, i) => { const t = i / 24 * 6.28318, r = i % 2 ? 1.28 : 1.85; return [Math.cos(t) * r * s, Math.sin(t) * r * s * st] })
    else o = [[0, -2.3], [2.15, 1.25], [1.8, 1.7], [-1.8, 1.7], [-2.15, 1.25]].map((p) => [p[0] * s, p[1] * s * st])
    this.fill(put(o, x, z, turn), { color: you ? '#ffd23c' : '#fff4f4', k: 1.9 * k }); this.stroke(put(o, x, z, turn), { color: you ? '#fff6cf' : PAINT.them, w: (you ? 0.07 : 0.2) * s, k: 1.2 * k, shut: true })
    return this.number(n, x, z + (you ? 0 : 0.28 * s * st), { h: (you ? 1.5 : 1.25) * s, stretch: st, turn, color: '#3b2358', k: 1, w: 0.2 })
  }
  /** a place that will hurt: hatching inside a jaw of teeth */
  danger(poly, { k = 1 } = {}) { const o = area(poly) > 0 ? poly : poly.slice().reverse(); this.fill(o, { style: 'hatch', color: PAINT.them, k: 0.62 * k, period: 1.5 }); this.stroke(o, { w: 0.11, color: PAINT.them, k: 1.15 * k, shut: true }); return this.stroke(o, { w: 0.34, style: 'bite', period: 0.95, color: PAINT.them, k: 1.1 * k, shut: true }) }
}
const nrm = (x, z) => { const l = Math.hypot(x, z) || 1; return [x / l, z / l] }
/** from a ship's own frame to the board */
export const put = (o, x, z, a) => { const c = Math.cos(a), s = Math.sin(a); return o.map((p) => [x + p[0] * c - p[1] * s, z + p[0] * s + p[1] * c]) }
export const offset = (pts, d) => pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], t = nrm(b[0] - a[0], b[1] - a[1]); return [p[0] - t[1] * d, p[1] + t[0] * d] })
/** a heavy ship's course: leaves along heading a0, ends at (x1, z1) along a1 */
export function curve(x0, z0, a0, x1, z1, a1, { n = 28, pull = 0.42 } = {}) { const D = Math.hypot(x1 - x0, z1 - z0) * pull, p = [[x0, z0], [x0 + Math.cos(a0) * D, z0 + Math.sin(a0) * D], [x1 - Math.cos(a1) * D, z1 - Math.sin(a1) * D], [x1, z1]]; return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map((k) => u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k]) }) }
/** where along a course a ship is at k 0..1, and how it heads */
export function along(pts, k) { const f = clamp(k) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), q = f - i, a = pts[i], b = pts[i + 1], p = pts[Math.max(0, i - 1)], e = pts[Math.min(pts.length - 1, i + 2)], h0 = Math.atan2(b[1] - p[1], b[0] - p[0]), h1 = Math.atan2(e[1] - a[1], e[0] - a[0]); let d = h1 - h0; d -= Math.round(d / 6.28318) * 6.28318; return { x: lerp(a[0], b[0], q), z: lerp(a[1], b[1], q), a: h0 + d * q } }
const STROKES = { 0: 'M2 0Q0 0 0 3Q0 6 2 6Q4 6 4 3Q4 0 2 0Z', 1: 'M.8 1.2L2.2 0L2.2 6', 2: 'M.2 1.4Q.4 0 2 0Q3.9 0 3.9 1.6Q3.9 2.8 2 4.2L.2 6L4 6', 3: 'M.2 1.1Q.6 0 2 0Q3.8 0 3.8 1.5Q3.8 2.9 1.8 2.9Q4 2.9 4 4.4Q4 6 2 6Q.4 6 0 4.8', 4: 'M3 6L3 0L0 4.2L4 4.2', 5: 'M3.7 0L.5 0L.3 2.7Q1 2.2 2 2.2Q4 2.2 4 4.1Q4 6 2 6Q.5 6 0 4.9', 6: 'M3.6 .9Q3.2 0 2 0Q0 0 0 3.4Q0 6 2 6Q4 6 4 4.2Q4 2.5 2 2.5Q.5 2.5 0 3.8', 7: 'M0 0L4 0L1.6 6', 8: 'M2 0Q.3 0 .3 1.5Q.3 2.8 2 2.8Q3.7 2.8 3.7 1.5Q3.7 0 2 0ZM2 2.8Q0 2.8 0 4.4Q0 6 2 6Q4 6 4 4.4Q4 2.8 2 2.8Z', 9: 'M.4 5.1Q.8 6 2 6Q4 6 4 2.6Q4 0 2 0Q0 0 0 1.8Q0 3.5 2 3.5Q3.5 3.5 4 2.2', F: 'M4 0L0 0L0 6M0 3L3.2 3' }
const corners = (l) => { const o = [[l[0]]]; for (let i = 1; i < l.length; i++) { o[o.length - 1].push(l[i]); if (i < l.length - 1) { const a = nrm(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]), b = nrm(l[i + 1][0] - l[i][0], l[i + 1][1] - l[i][1]); if (a[0] * b[0] + a[1] * b[1] < 0.6) o.push([l[i]]) } } return o }
const glyphs = {}
function glyph(c) {
  if (glyphs[c]) return glyphs[c]
  const out = [], t = (STROKES[c] ?? 'M0 3L4 3').match(/[MLQZ]|-?[\d.]+/g); let cur, i = 0, p
  while (i < t.length) { const k = t[i++]; if (k === 'M') { cur = [p = [+t[i++], +t[i++]]]; out.push(cur) } else if (k === 'L') cur.push(p = [+t[i++], +t[i++]]); else if (k === 'Q') { const q = [+t[i++], +t[i++]], e = [+t[i++], +t[i++]]; for (let j = 1; j <= 6; j++) { const s = j / 6, u = 1 - s; cur.push([0, 1].map((n) => u * u * p[n] + 2 * u * s * q[n] + s * s * e[n])) } p = e } else if (k === 'Z') { cur.shut = true; cur.pop() } }
  return glyphs[c] = out
}

// ---------------------------------------------------------------- things that stand on the board, as big as the ships
const V = (x, y, z) => new T.Vector3(x, y, z), stand = (m, i, x, z, a = 0, s = 1, tip = 0) => m.setMatrixAt(i, new T.Matrix4().compose(V(x, 0, z), new T.Quaternion().setFromEuler(new T.Euler(0, -a, tip, 'YXZ')), V(s, s, s)))
const RED = [[0.36, 0.02, 0.05], [9, 0.4, 0.7]], AMBER = [[0.5, 0.26, 0.03], [8, 4.8, 0.7]], GREEN = [[0.03, 0.26, 0.14], [0.7, 7.5, 3.2]], WARM = [[0.7, 0.6, 0.5], [5, 3.9, 2.6]]
/** lamps on furniture: list = [{ p, r, dir, c: pair, k }] */
function bulbs(list) { const m = new T.InstancedMesh(unit('dome'), lampMat(), list.length), c = new T.Color(); m.frustumCulled = false; list.forEach((l, i) => { m.setMatrixAt(i, new T.Matrix4().compose(V(...l.p), new T.Quaternion().setFromUnitVectors(V(1, 0, 0), V(...(l.dir ?? [0, 1, 0])).normalize()), V(l.r, l.r, l.r))) }); m.set = (i, k) => { const [a, b] = list[i].c; m.setColorAt(i, c.setRGB(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k))); m.instanceColor.needsUpdate = true }; list.forEach((l, i) => m.set(i, l.k ?? 1)); return m }
let coneGeo
/** traffic cones as tall as a tower block, with somebody living in them and a red lamp on top. Touch one and it goes off.
 *  list = [{ x, z, a, tip (fallen over), lit }] */
export function cones(list) {
  if (!coneGeo) { const g = new Geo(), r = rng(5), c = { c: '#ff5a63', r: 0.5, d: 0.5 }, w = { c: '#fff8ee', r: 0.45, d: 0.4 }; g.ink('#c93650', { r: 0.6 }).prism(round(-0.95, 0.95, -0.95, 0.95, 0.25, 2), 0.05, 0.34, { bev: 0.08, bb: 0.04 }); const R = (y) => lerp(0.72, 0.15, (y - 0.3) / 2.5), y = [0.3, 0.95, 0.95, 1.4, 1.4, 1.85, 1.85, 2.2, 2.2, 2.8]; g.lathe([...y.map((q) => [R(q), q]), [0.19, 2.82], [0.17, 2.92], [0, 2.95]], 20, { inks: [c, c, w, c, c, c, w, c, c, c, c, c] })
    for (let k = 0; k < 9; k++) { const q = 0.5 + k * 0.2, n = Math.round(R(q) * 26); for (let i = 0; i < n; i++) { const t = i / n * 6.2832; g.at(Math.cos(t) * R(q), q, Math.sin(t) * R(q), [0, -t, 0.22], () => g.windows([0.01, 0, -0.05], [0, 0, 0.1], [0, 0.1, 0], [1, 0, 0], 1, 1, { rand: r, lit: 0.42 })) } } coneGeo = g.bake() }
  const G = new T.Group(), m = many(coneGeo, list.length); G.add(m); list.forEach((c, i) => stand(m, i, c.x, c.z, c.a ?? i, c.s ?? 1, c.tip ?? 0)); G.lamps = bulbs(list.map((c) => ({ p: [c.x, 2.98 * (c.s ?? 1), c.z], r: 0.17, c: RED, k: c.tip ? 0 : c.lit ?? 0.7 }))); G.add(G.lamps); return G
}
/** a traffic light on a mast. set('red' | 'amber' | 'green'). Its face leans back towards the camera */
export function trafficLight(x, z, { face = Math.PI / 2, show = 'red' } = {}) {
  const g = new Geo(), r = rng(9), G = new T.Group(); g.ink('#6b57a0', { r: 0.5 }).prism(round(-0.75, 0.75, -0.75, 0.75, 0.2, 2), 0.05, 0.6, { bev: 0.08 }); g.lights(-0.75, 0.75, -0.75, 0.75, 0.2, 2, r); g.ink('#57448c', { r: 0.4, m: 0.3 }).tube(0, 0.6, 0, 0.24, 2.6, { seg: 10, k: 0.8 }); g.with('#f4efff', { d: 0 }, () => { for (let i = 0; i < 12; i++) g.bar([-0.1, 0.8 + i * 0.2, 0.27], [0.1, 0.8 + i * 0.2, 0.27], 0.012, 3) })
  g.at(0, 3.15, 0, [0, 0, 0.62], () => { g.ink('#3f2f66', { r: 0.4 }).box(0, 0, 0, 0.62, 3.3, 1.35, { bev: 0.14, bb: 0.14 }); g.with('#fff4e2', { d: 0 }, () => g.box(0.02, -0.1, 0, 0.1, 3.5, 1.62, { bev: 0.03 })); for (let i = 0; i < 3; i++) g.at(0.3, 0.62 + i * 1.02, 0, [0, 0, -1.5708], () => g.with('#2c2050', { d: 0 }, () => g.lathe([[0.5, 0], [0.55, 0.5], [0.5, 0.5], [0.44, 0.02]], 18, { from: 1.0, to: 5.28 }))) })
  const body = many(g.bake(), 1); G.add(body); const P = (i) => V(0.34, 0.62 + i * 1.02, 0).applyAxisAngle(V(0, 0, 1), 0.62).add(V(0, 3.15, 0)), dir = V(1, 0, 0).applyAxisAngle(V(0, 0, 1), 0.62)
  const L = bulbs([[2, RED], [1, AMBER], [0, GREEN]].map(([i, c]) => ({ p: P(i).toArray(), r: 0.42, dir: dir.toArray(), c }))); G.add(L); G.position.set(x, 0, z); G.rotation.y = -face
  G.show = (s) => { ['red', 'amber', 'green'].forEach((n, i) => L.set(i, n === s ? 1 : 0)); G.now = s; return G }; return G.show(show)
}
/** street lamps along the kerb, each with its pool on the road (give it a Paint) */
export function streetLamps(list, sheet, { k = 0.5 } = {}) {
  const g = new Geo(); g.ink('#7d69b8', { d: 0, r: 0.4 }).lathe([[0.3, 0], [0.3, 0.3], [0.13, 0.4], [0.09, 3.6]], 8); g.bar([0, 3.55, 0], [1.3, 3.95, 0], 0.08, 6); g.box(1.55, 3.85, 0, 0.9, 0.16, 0.42, { bev: 0.05 })
  const G = new T.Group(), m = many(g.bake({ ao: false }), list.length); list.forEach((l, i) => { stand(m, i, l.x, l.z, l.a); sheet?.glow(l.x + Math.cos(l.a) * 2.2, l.z + Math.sin(l.a) * 2.2, 3.4, { color: '#ffe2bd', k: k }) }); G.add(m, bulbs(list.map((l) => ({ p: [l.x + Math.cos(l.a) * 1.55, 3.86, l.z + Math.sin(l.a) * 1.55], r: 0.2, dir: [0, -1, 0.15], c: WARM, k: k * 1.4 })))); return G
}
/** a piece of town floating beside the road: kerb, gardens, streets of tiny houses. The ships beside it are bigger than it is */
export function lot(poly, { seed = 3, y = 0.42, n = 150, grass = '#8fcf9a', pave = '#e9dcf6', gap = 0.62, big = 1 } = {}) {
  const g = new Geo(), r = rng(seed); if (area(poly) < 0) poly = poly.slice().reverse()
  g.ink('#7a66b4', { r: 0.8 }).prism(poly, -1.3, y, { bev: 0.1, bb: 0.5, top: { c: pave, r: 0.85 }, edge: { c: '#ffffff', d: 0 } }); const x0 = Math.min(...poly.map((p) => p[0])), x1 = Math.max(...poly.map((p) => p[0])), z0 = Math.min(...poly.map((p) => p[1])), z1 = Math.max(...poly.map((p) => p[1]))
  const inn = inset(poly, 0.75), hit = (x, z) => { let c = false; for (let i = 0, j = inn.length - 1; i < inn.length; j = i++) { const [a, b] = inn[i], [d, e] = inn[j]; if (b > z !== e > z && x < (d - a) * (z - b) / (e - b) + a) c = !c } return c }
  const B = 3.1; for (let i = Math.floor(x0 / B); i <= x1 / B; i++) for (let j = Math.floor(z0 / 2.3); j <= z1 / 2.3; j++) { const X0 = i * B + 0.18, X1 = X0 + B - 0.36, Z0 = j * 2.3 + 0.16, Z1 = Z0 + 1.98; if (![[X0, Z0], [X1, Z0], [X0, Z1], [X1, Z1]].every((p) => hit(...p))) continue
    g.with(mixg(grass, r), { d: 0, r: 0.95 }, () => g.prism(rect(X0, X1, Z0, Z1), y, y + 0.05, { bev: 0.02 })); const kind = r()
    if (kind < 0.12) for (let k = 0; k < 14; k++) tree(g, lerp(X0, X1, r()), y + 0.05, lerp(Z0, Z1, r()), r, 1.7, true)
    else if (kind < 0.24) { const h = 0.7 + r() * 1.6; g.with(['#ffe3ea', '#e6f3ff', '#fff0c8', '#eae2ff'][Math.floor(r() * 4)], { r: 0.6 }, () => g.box((X0 + X1) / 2, y + 0.05, (Z0 + Z1) / 2, 1.3, h, 1.0, { bev: 0.04 })); g.lights((X0 + X1) / 2 - 0.65, (X0 + X1) / 2 + 0.65, (Z0 + Z1) / 2 - 0.5, (Z0 + Z1) / 2 + 0.5, y + 0.12, Math.floor((h - 0.1) / 0.24), r, { rowH: 0.24, gap: 0.2, size: [0.08, 0.1] }) }
    else for (const z of [Z0 + 0.36, Z1 - 0.36]) for (let k = 0; k < 5; k++) { if (r() < 0.12) continue; if (r() < 0.2) tree(g, X0 + 0.32 + k * 0.51, y + 0.05, z, r, 1.5, true); else house(g, X0 + 0.32 + k * 0.51, y + 0.05, z, r, 1.35 * big, r() < 0.8 ? 0 : 1.5708, true) } }
  const m = many(g.bake({ maxEdge: 1.6, cell: 0.12 }), 1); m.name = 'lot'; return m
}
const mixg = (c, r) => col(c).clone().lerp(col(['#a8dca0', '#7cc49a', '#c9e39a', '#9ad0b4'][Math.floor(r() * 4)]), 0.6)
/** a roundabout: an island with a tyre for a monument; paint its ring with paintRoundabout */
export function roundabout(x, z, r = 4) {
  const g = new Geo(), q = rng(13); g.ink('#7a66b4').prism(ring(r, 40), -0.2, 0.42, { bev: 0.12, top: { c: '#8fcf9a', r: 0.95 }, edge: { c: '#ffffff', d: 0 } }); g.with('#4fa87c', { d: 0, r: 0.95 }, () => g.lathe([[r * 0.80, 0.42], [r * 0.82, 0.66], [r * 0.74, 0.66], [r * 0.72, 0.42]], 40)); for (let i = 0; i < 26; i++) { const t = i / 26 * 6.2832; if (i % 5 === 0) tree(g, Math.cos(t) * r * 0.58, 0.42, Math.sin(t) * r * 0.58, q, 2); else house(g, Math.cos(t) * r * 0.58, 0.42, Math.sin(t) * r * 0.58, q, 1.3, -t + 1.57) }
  g.ink('#e9dcf6').prism(ring(r * 0.36, 24), 0.42, 0.75, { bev: 0.08 }); g.at(0, 0.7 + r * 0.33, 0, [0, 0.6, 0], () => tyre(g, r * 0.14, 0, 0, r * 0.36, r * 0.3)); const m = many(g.bake(), 1); m.position.set(x, 0, z); return m
}
export function paintRoundabout(p, x, z, r, { lane = 5.5, ...o } = {}) { p.ring(x, z, r + 0.5, { w: 0.09, ...o }); p.ring(x, z, r + lane, { w: 0.08, style: 'dash', period: 1.6, ...o }); for (let i = 0; i < 4; i++) { const a = i * 1.5708 + 0.4, R = r + lane * 0.52; const arc = Array.from({ length: 12 }, (_, k) => { const t = a - k * 0.055; return [x + Math.cos(t) * R, z + Math.sin(t) * R] }); p.stroke(arc, { w: 0.13, ...o }); const e = arc[11], t = a - 0.605, d = [Math.sin(t), -Math.cos(t)], n = [Math.cos(t), Math.sin(t)]; p.shape([[e[0] + n[0] * 0.5, e[1] + n[1] * 0.5], [e[0] + d[0] * 1.3, e[1] + d[1] * 1.3], [e[0] - n[0] * 0.5, e[1] - n[1] * 0.5]], { edge: 0.02, ...o }) } return p }
/** a sign bridge over the lanes, exit green, arrows only */
export function gantry(x, z0, z1, { a = 0, boards = [['ahead', 0.3], ['right', 0.75]] } = {}) {
  const g = new Geo(), W = z1 - z0; for (const z of [0, W]) { g.ink('#7d8fd0', { r: 0.4, m: 0.3 }).prism(round(-0.5, 0.5, z - 0.5, z + 0.5, 0.15, 2), 0, 0.7, { bev: 0.08 }); g.box(0, 0.7, z, 0.42, 5.2, 0.42) } g.ink('#dfe6ff', { d: 0, r: 0.4 }); for (const y of [5.0, 5.8]) for (const s of [-0.3, 0.3]) g.bar([s, y, 0], [s, y, W], 0.07, 4); const n = Math.round(W / 1.1); for (let i = 0; i < n; i++) for (const s of [-0.3, 0.3]) g.bar([s, i % 2 ? 5 : 5.8, i * W / n], [s, i % 2 ? 5.8 : 5, (i + 1) * W / n], 0.04, 3)
  for (const [kind, q] of boards) g.at(-0.35, 4.75, q * W, [0, Math.PI, 0.5], () => { g.with('#ffffff', { d: 0 }, () => g.box(0, 0, 0, 0.16, 2.6, 4.3, { bev: 0.05 })); g.with(HUE.exit, { d: 0, r: 0.45 }, () => g.box(0.04, 0.12, 0, 0.12, 2.36, 4.06, { bev: 0.02 })); const A = kind === 'ahead' ? [[-0.16, 0.4], [-0.16, 1.4], [-0.55, 1.4], [0, 2.2], [0.55, 1.4], [0.16, 1.4], [0.16, 0.4]] : [[-0.9, 0.4], [-0.9, 0.75], [0.1, 1.55], [-0.2, 1.85], [1.0, 2.1], [0.85, 0.95], [0.5, 1.25], [-0.55, 0.4]]; g.with({ c: '#ffffff', g: 0.8, d: 0, t: -1 }, () => { for (const t of T.ShapeUtils.triangulateShape(A.map((p) => new T.Vector2(p[0], p[1])), [])) g.tri(...t.map((i) => [0.115, A[i][1], A[i][0]]), [1, 0, 0]) }) })
  const m = many(g.bake({ maxEdge: 0 }), 1); m.position.set(x, 0, z0); m.rotation.y = -a; return m
}
/** posts along an edge, red and white, and a rail between them */
export function guardRail(pts, { every = 1.5 } = {}) {
  const g = new Geo(); let c = 0; for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); g.with('#f4ecff', { d: 0, r: 0.35, m: 0.2 }, () => { g.bar([a[0], 0.62, a[1]], [b[0], 0.62, b[1]], 0.075, 4); g.bar([a[0], 0.42, a[1]], [b[0], 0.42, b[1]], 0.045, 3) }); for (; c < l; c += every) { const k = c / l, x = lerp(a[0], b[0], k), z = lerp(a[1], b[1], k); g.with('#ffffff', { d: 0 }, () => g.box(x, 0, z, 0.22, 0.75, 0.22, { bev: 0.04 })); g.with(HUE.stop, { d: 0, g: 0.5 }, () => g.box(x, 0.75, z, 0.24, 0.2, 0.24, { bev: 0.05 })) } c -= l }
  return many(g.bake({ maxEdge: 0 }), 1)
}
// smooth noise in three directions, for rock and hills
const hs = (x, y, z) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647 - 58); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296 }
export function noise3(x, y, z) { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), s = (t) => t * t * (3 - 2 * t), u = s(x - X), v = s(y - Y), w = s(z - Z), q = (a, b, c) => hs(X + a, Y + b, Z + c); return lerp(lerp(lerp(q(0, 0, 0), q(1, 0, 0), u), lerp(q(0, 1, 0), q(1, 1, 0), u), v), lerp(lerp(q(0, 0, 1), q(1, 0, 1), u), lerp(q(0, 1, 1), q(1, 1, 1), u), v), w) }
/** a skin from a grid of points, with creases kept sharp; paint(i, j, normal) gives each face its ink */
function skin(g, P, paint, crease = 0.6, hint = () => [0, 1, 0]) {
  const n = P.length - 1, m = P[0].length - 1, F = []; for (let i = 0; i < n; i++) { F.push([]); for (let j = 0; j < m; j++) { const a = V(...P[i][j]), b = V(...P[i + 1][j + 1]), c = V(...P[i + 1][j]), d = V(...P[i][j + 1]), q = b.sub(a).cross(d.sub(c)), h = hint(i, j); if (q.x * h[0] + q.y * h[1] + q.z * h[2] < 0) q.negate(); F[i].push(q.normalize()) } }
  const N = (i, j, a, b) => { const f = F[i][j], s = V(0, 0, 0); for (const [p, q] of [[a - 1, b - 1], [a - 1, b], [a, b - 1], [a, b]]) { const e = F[p]?.[q]; if (e && e.dot(f) > crease) s.add(e) } s.normalize(); return [s.x, s.y, s.z] }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const k = paint(i, j, F[i][j]), c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], p = c.map(([a, b]) => P[a][b]), q = c.map(([a, b]) => N(i, j, a, b)); g.ink(k, { r: 0.95, d: 0 }); g.tri(p[0], p[1], p[2], q[0], q[1], q[2]); g.tri(p[0], p[2], p[3], q[0], q[2], q[3]) }
}
const walk = (line, step) => { const o = [line[0]]; let c = step; for (let i = 1; i < line.length; i++) { const [a, b] = [line[i - 1], line[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (; c <= l; c += step) o.push([lerp(a[0], b[0], c / l), lerp(a[1], b[1], c / l)]); c -= l } return o }
/** a rock face that falls away from an edge of the road, in ledges and bands of colour. line: the edge; it falls to the left of the way the line runs, or right with side -1 */
export function cliff(line, { depth = 34, lean = 0.22, side = 1, bands = ['#f0b7a4', '#d98aa8', '#b56fb0', '#8d58a8', '#e59a9c'], grass = '#c9c27c', step = 1.15 } = {}) {
  const g = new Geo(), L = walk(line, step), rows = [0, 0.35, 0.8, 1.5, 2.3, 3.2, 4.3, 5.6, 7.2, 9.2, 11.6, 14.6, 18, 22, 27, depth], T0 = offset(L, side)
  const P = L.map((p, i) => { const n = [(T0[i][0] - p[0]), (T0[i][1] - p[1])]; return rows.map((y, j) => { const q = j === 0 ? 0 : 1, ledge = Math.floor(y * 0.42 + noise3(p[0] * 0.10, 0, p[1] * 0.10) * 2) * 0.55, big = (noise3(p[0] * 0.16, y * 0.10, p[1] * 0.16) - 0.4) * 3.4, col0 = (noise3(p[0] * 0.55, y * 0.05, p[1] * 0.55) - 0.5) * 1.5, d = q * (0.10 + y * lean + ledge * 0.5 + (big + col0) * smooth(0, 3, y)); return [p[0] + n[0] * d, -0.05 - y, p[1] + n[1] * d] }) })
  skin(g, P, (i, j, n) => { const y = rows[j], b = y * 0.55 + noise3(L[i][0] * 0.08, y * 0.3, L[i][1] * 0.08) * 1.6, c = col(bands[Math.floor(b) % bands.length]).clone(); c.lerp(col(bands[(Math.floor(b) + 1) % bands.length]), smooth(0.7, 1, b % 1)); if (n.y > 0.72 && y < 12) c.lerp(col(grass), 0.8); return c.multiplyScalar(0.86 + 0.28 * noise3(i * 0.9, j * 1.3, 4)) }, 0.55, (i) => [T0[i][0] - L[i][0], 0.4, T0[i][1] - L[i][1]])
  return many(g.bake({ maxEdge: 0, cell: 0.3 }), 1)
}
/** land inside a bend: a hill from edge to edge of half width half(x), from x0 to x1, with fields, groves, a white town at its head and a lighthouse */
export function headland(x0, x1, half, { high = 2.6, seed = 5, town = 0.7 } = {}) {
  const g = new Geo(), r = rng(seed), nx = Math.round((x1 - x0) / 0.9), nz = 18, xs = Array.from({ length: nx + 1 }, (_, i) => lerp(x0, x1, i / nx)), H = (x, v) => { const e = 1 - Math.pow(Math.abs(v), 2.4), hill = 0.45 + 0.9 * noise3(x * 0.11 + 7, 0, v * 1.3 + 3); return 0.06 + high * Math.pow(e, 0.7) * hill * smooth(0, 3.5, (x1 - x)) + (Math.abs(v) < 0.98 ? (noise3(x * 0.8, 3, v * 5) - 0.5) * 0.35 * e : 0) }
  const at = (x, v) => [x, H(x, v), v * half(x)], P = xs.map((x) => Array.from({ length: nz + 1 }, (_, j) => at(x, j / nz * 2 - 1))), grass = ['#a9bd78', '#cfc87c', '#8fb284']
  skin(g, P, (i, j, n) => { const q = noise3(i * 0.16, j * 0.22, 9), c = col(grass[0]).clone().lerp(col(grass[1]), smooth(0.35, 0.65, q)).lerp(col(grass[2]), smooth(0.4, 0.7, noise3(i * 0.3, j * 0.3, 21))), bi = Math.floor(i / 7), bj = Math.floor((j - 2) / 4), f = hs(bi, bj, 5); if (f < 0.34 && i % 7 < 6 && (j - 2) % 4 < 3 && j > 2 && j < nz - 3) c.copy(col(f < 0.2 ? '#9a78cc' : '#e6cf86')).multiplyScalar(i % 2 ? 1 : 0.78); if (n.y < 0.74) c.lerp(col('#d98aa8'), 0.75); if (j === 0 || j === nz - 1) c.lerp(col('#f3d3bd'), 0.7); return c }, 0.4)
  const tip = x1 - 6.2, put1 = (n, spread, k, f) => { for (let i = 0; i < n; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * spread, x = tip + Math.cos(a) * d * 1.3, z = Math.sin(a) * d * 0.9, v = z / half(Math.min(x1 - 0.5, x)); if (x < x1 - 1 && Math.abs(v) < 0.86) f(x, H(x, v) - 0.03, z) } }
  put1(Math.round(150 * town), 5.0, 1, (x, y, z) => house(g, x, y, z, r, 1.7, Math.round(r() * 3) * 0.6)); put1(60, 6.4, 1, (x, y, z) => tree(g, x, y, z, r, 2.4))
  for (let i = 0; i < 26; i++) { const x = lerp(x0, tip - 6, r()), v = (r() * 2 - 1) * 0.75; for (let k = 0; k < 7; k++) { const X = x + (r() - 0.5) * 3.5, W = clamp(v + (r() - 0.5) * 0.3, -0.85, 0.85); if (r() < 0.75) tree(g, X, H(X, W) - 0.05, W * half(X), r, 2.2 + r()); else house(g, X, H(X, W) - 0.03, W * half(X), r, 1.7, r() * 3) } }
  const lx = x1 - 3.4, ly = H(lx, 0) - 0.05; g.at(lx, ly, 0, () => { const w = { c: '#fff8f0', r: 0.6, d: 0.3 }, q = { c: '#e2304a', r: 0.5, d: 0.3 }, R = (y) => lerp(0.62, 0.36, y / 4.2); g.lathe([[0.95, 0], [0.95, 0.3], [R(0.3), 0.32], [R(1.3), 1.3], [R(1.3), 1.3], [R(2.3), 2.3], [R(2.3), 2.3], [R(3.3), 3.3], [R(3.3), 3.3], [R(4.1), 4.1], [0.56, 4.15], [0.56, 4.3], [0.3, 4.3], [0.3, 4.75], [0.42, 4.78], [0, 5.2]], 18, { inks: [w, w, w, w, q, q, w, w, q, q, w, w, { c: '#ffe9a8', g: 6, t: -1, d: 0 }, q, q] }); for (let k = 0; k < 11; k++) for (let i = 0; i < 9; i++) { const t = i / 9 * 6.2832 + k * 0.3; g.at(Math.cos(t) * R(0.5 + k * 0.33), 0.5 + k * 0.33, Math.sin(t) * R(0.5 + k * 0.33), -t, () => g.windows([0.015, 0, -0.05], [0, 0, 0.1], [0, 0.1, 0], [1, 0, 0], 1, 1, { rand: r, lit: 0.7 })) } })
  const m = many(g.bake({ maxEdge: 0, cell: 0.16 }), 1); m.lamp = V(lx, ly + 4.55, 0); return m
}
