// weather.js: what tells how large she is on the board. All of it is slow, and of a size everybody knows: clouds a kilometer wide that lie among her pipes and draw their shadows over her and the ice (look.js: cloud);
// a lit train of three hundred and fifty meters that needs most of a turn from her stern to her bow; steam that stands where it was when she has gone on, and hangs over the row where a side has fired.
// Whatever is painted on the cells and whoever stands there wins over it: the clouds stay inside her own outline, and steam is as far away as the ice behind it and is drawn before anything painted.
import * as T from 'three'
import { DECK, DOMES, STREET } from './body.js'
import { clamp, GLSL, HALF, ICE, lerp, rng, smooth, U } from './look.js'
import { without } from '../board/without.js'

export const WIND = [-0.30, -0.13] // units a second: six meters
export const calm = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// ---------------------------------------------------------------- clouds that lie between her pipes: a few sheets of air one over the other, torn by the same noise that makes the shadows
/** lies: where, on the ship it lies on: how far aft and ahead and to a side, how low and how high, and in the words of the card how wide she is, where some of it always stays, and what shines on its belly */
const HERE = { x: [-168, 156], z: 58, y: [15, 46], wide: 'wide(vL.x)', stays: '0.17*exp(-pow((vL.x + 112.0)/50.0, 2.0))', under: 'house(vL.xz)', more: '' }
export function bank(sheets, lies = {}) {
  const { x: [a, b], z, y, wide, stays, under, more } = { ...HERE, ...lies }, g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([a, 0, -z, b, 0, -z, b, 0, z, a, 0, z], 3)); g.setIndex([0, 2, 1, 0, 3, 2]); g.setAttribute('k', new T.InstancedBufferAttribute(new Float32Array(Array.from({ length: sheets }, (_, i) => (i + 0.5) / sheets)), 1)); g.instanceCount = sheets
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { ...U, ...lies.uniforms }, defines: { SHEETS: sheets.toFixed(1) }, transparent: true, depthWrite: false, toneMapped: false, side: T.DoubleSide,
    vertexShader: `attribute float k; varying float vK; varying vec3 vL, vW; void main(){ vK = k; vL = vec3(position.x, mix(${y[0].toFixed(1)}, ${y[1].toFixed(1)}, k), position.z); vec4 w = modelMatrix*vec4(vL, 1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: /* glsl */`varying float vK; varying vec3 vL, vW; ${GLSL} ${more}
      float thick(vec2 p){ p -= uDrift.xy; return texture2D(uSoft, p/560.0 + 0.21).r*0.58 + texture2D(uSoft, p/230.0 + 0.6).g*0.42; } // finer than what throws the shadows: she is among them
      void main(){ vec2 at = vW.xz + vK*vec2(7.0, 10.0); float torn = mix(uTorn.y, uTorn.x, smoothstep(-34.0, 34.0, vL.z)), fine = texture2D(uSoft, (vW.xz - uDrift.xy*1.7)/64.0 + vK*0.07).g - 0.5;
        float edge = smoothstep(1.0, 20.0, ${wide} - abs(vL.z))*smoothstep(0.0, 26.0, min(vL.x - ${a.toFixed(1)}, ${b.toFixed(1)} - vL.x)), stays = ${stays}, n = thick(at) + stays + fine*0.24, d = smoothstep(0.0, 0.20, n - mix(0.56, 0.82, vK) - 0.55*torn)*edge; if(d < 0.004) discard;
        float lee = thick(at + normalize(uSun.xz)*13.0) + stays, sunlit = clamp(0.34 + (n - lee)*2.4, 0.0, 1.0)*mix(0.35, 1.0, vK);
        vec3 c = mix(vec3(0.19, 0.25, 0.50), vec3(0.98, 0.80, 0.76), sunlit) + vec3(1.0, 0.56, 0.24)*0.16*(1.0 - vK)*${under}; // the evening on its back, her streets under its belly
        gl_FragColor = vec4(finish(c), (1.0 - pow(1.0 - 0.80*d, 3.0/SHEETS))*(1.0 - uClose)); }` }))
  m.renderOrder = 1.5; m.frustumCulled = false; return m
}

// ---------------------------------------------------------------- steam
/** Puffs that know only where and when they were let go: the card works out the rest. */
export class Steam extends T.Mesh {
  constructor(n) {
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const a = {}; for (const k of ['aP', 'aV', 'aS']) { a[k] = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); g.setAttribute(k, a[k]) } for (let i = 0; i < n; i++) a.aP.setW(i, -1e6); g.instanceCount = n
    super(g, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, toneMapped: false,
      // aP: where and when; aV: the way it is pushed, and how long it lasts; aS: how large at first and at last, how thick, and which one it is
      vertexShader: /* glsl */`attribute vec4 aP, aV, aS; varying vec2 v; varying float vA, vS; uniform float uAir1; uniform vec2 uWind; void main(){ float age = uAir1 - aP.w, q = age/aV.w; v = position.xy; vS = aS.w; vA = q < 0.0 || q >= 1.0 ? 0.0 : aS.z*smoothstep(0.0, 0.10, q)*pow(1.0 - q, 1.4);
        vec3 p = aP.xyz + aV.xyz*(1.0 - exp(-age*0.16))/0.16 + vec3(uWind.x, 0.42, uWind.y)*age; vec4 e = viewMatrix*vec4(p, 1.0); e.xy += position.xy*mix(aS.x, aS.y, sqrt(max(q, 0.0))); gl_Position = projectionMatrix*e;
        vec3 w = (inverse(viewMatrix)*e).xyz, r = w - cameraPosition; vec4 far = projectionMatrix*viewMatrix*vec4(cameraPosition + r*((${(ICE + 0.6).toFixed(1)} - cameraPosition.y)/min(r.y, -1.0)), 1.0); gl_Position.z = far.z/far.w*gl_Position.w; if(vA <= 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`, // as far off as the ice behind it: whatever stands on the board stands before it
      fragmentShader: /* glsl */`varying vec2 v; varying float vA, vS; ${GLSL} void main(){ float r = length(v); if(r > 1.0) discard; float n = texture2D(uSoft, v*0.045 + vec2(vS, vS*7.3)).r*0.6 + texture2D(uSoft, v*0.15 + vec2(vS*3.1, vS)).g*0.4, a = smoothstep(0.0, 0.75, (1.0 - r)*1.25 - n*0.62)*vA; vec3 c = mix(vec3(0.22, 0.28, 0.50), vec3(1.0, 0.76, 0.62)*0.85, clamp(0.42 + 0.42*dot(v, vec2(-0.55, 0.84)) + (n - 0.5)*0.4, 0.0, 1.0)); gl_FragColor = vec4(finish(c), a*(1.0 - uClose)); }` }))
    this.a = a; this.n = n; this.i = 0; this.renderOrder = -15; this.frustumCulled = false
  }
  puff(p, v, life, from, to, k, t) { const i = this.i = (this.i + 1) % this.n; this.a.aP.setXYZW(i, p[0], p[1], p[2], t); this.a.aV.setXYZW(i, v[0], v[1], v[2], life); this.a.aS.setXYZW(i, from, to, k, (i * 0.618) % 1); for (const q in this.a) this.a[q].needsUpdate = true }
}

/** Snow that is thrown up behind bow and stern while she swings: a bank of it lies along the way they have come */
export function wake(steam, at, noise, p, rate, dt, t, long, side) {
  const v = Math.abs(rate); if (v < 0.12 || p.dawn) { p.drift = 0; return } p.drift = (p.drift ?? 0) + dt * v * 15; const s = Math.sign(rate)
  for (; p.drift > 1; p.drift--) for (const e of [1, -1]) { const u = e * long * (0.62 + 0.40 * noise()), z = -e * s * side * (0.7 + 0.5 * noise()), a = at(p, u, 2, z), b = at(p, u, 2, z + e * s * 10); steam.puff(a, [(b[0] - a[0]) * 0.5 * v, 0.5 + noise() * 0.6, (b[2] - a[2]) * 0.5 * v], 16 + noise() * 12, 7, 26 + noise() * 12, 0.42 * Math.min(1, v * 1.4), t + noise() * 0.2) }
}

// ---------------------------------------------------------------- the line: along her avenue, and round whatever lies in the middle of it
const FROM = -112, TO = 142, HALTS = [DOMES[0].x, DOMES[1].x, DOMES[2].x], REST = 5, FAST = 5.4, EASE = 9
/** a line with halts, given as how far along it they lie: when a train leaves each of them, and how long it needs for the whole */
export function timetable(stops) { const T0 = []; let t = 0; for (let i = 0; i + 1 < stops.length; i++) { const d = stops[i + 1] - stops[i], len = d / FAST + EASE * 0.5; T0.push({ t, len, a: stops[i], d }); t += len + REST } return { T0, all: t } }
/** how far from the middle of the avenue the rails lie at x */
const aside = (x) => { let z = 2.1; for (const d of DOMES) { const R = d.r * 1.17, u = Math.abs(x - d.x) / R; if (u < 1) z = Math.max(z, R * Math.sqrt(1 - u * u)) } return z }
/** the rails of one side as points a third of a unit apart, how far along each lies, and when the head of a train is there */
const LINE = (() => {
  const P = []; let s = 0, was = null; for (let x = FROM; x <= TO; x += 0.05) { const z = aside(x), d = was ? Math.hypot(x - was[0], z - was[1]) : 0; s += d; was = [x, z]; if (!P.length || s - P.at(-1)[2] > 0.33) P.push([x, z, s]) }
  const long = P.at(-1)[2]; return { P, long, ...timetable([0, ...HALTS.map((x) => P.find((p) => p[0] >= x)[2]), long]) }
})()
export const LONG = 17.5, CARS = 14 // three hundred and fifty meters
/** how far the head of a train has come on a line, t seconds after it left the first stop */
export const head = ({ T0 }, t) => { const l = T0.findLast((l) => t >= l.t) ?? T0[0], q = clamp((t - l.t) / l.len), e = 0.26, v = 1 / (1 - e), k = q < e ? v * q * q / (2 * e) : q > 1 - e ? 1 - v * (1 - q) ** 2 / (2 * e) : v * (q - e / 2); return l.a + l.d * k }
const rail = (s) => { const P = LINE.P, i = clamp(s / 0.33, 0, P.length - 1.001), a = Math.min(P.length - 2, Math.floor(i)); return [lerp(P[a][0], P[a + 1][0], i - a), lerp(P[a][1], P[a + 1][1], i - a)] }

// ---------------------------------------------------------------- all of it
/** On a phone there is only the train: a cloud is a stain there, and steam a row of beads */
export function weather({ phone = false } = {}) {
  const steam = phone || without('breath') ? null : new Steam(260), over = phone || without('weather') ? null : bank(8), noise = rng(77); let t = 400, last = null, due = [], roll = 0; const was = new T.Vector2() // the evening is under way already
  U.uDrift.value.z = over ? 1 : 0; U.uWind.value.set(...WIND)
  const V = new T.Vector3(), at = (p, x, y, z) => { p.sway.localToWorld(V.set(x, y, z)); return [V.x, V.y, V.z] }
  /** the mouths that steam: three tall pipes on her port side, none like another */
  const THICK = [1, 0.62, 0.40], mouths = (p) => p.chimneys ??= [-138, -14, 92].map((x) => p.body.pipes.filter((q) => q.main && q.s === -1 && Math.abs(q.x - x) < 26).sort((a, b) => b.H - a.H)[0]).filter(Boolean)
  const breathe = (p, q, when, k = 1) => steam.puff(at(p, q.x, DECK + q.H, q.z), [(noise() - 0.5) * 0.10, 0.75 + noise() * 0.15, (noise() - 0.5) * 0.10], 80, 1.0, 9 + noise() * 4, 0.27 * k, when)
  return { steam, over,
    /** s seconds later, for whoever looks at it */
    later(s) { t += s; U.uTorn.value.multiplyScalar(Math.exp(-s / 13)) },
    /** she swings, so much in a second: the snow her bow and her stern throw up stays where it was */
    swing: (p, rate, dt) => { if (steam && !calm) wake(steam, at, noise, p, rate, dt, t, HALF, 40) },
    /** one picture of her, dt seconds after the last. hush: how far the evening holds its breath */
    tick(p, dt, light, hush) {
      if (over && over.parent !== p.sway) p.sway.add(over)
      for (const o of [steam, over]) if (o) o.visible = U.uClose.value < 1 // from close by the sheets are seen from the edge and the puffs are walls: they come while the eye rises
      const every = 1.9, { x, z } = p.position; if (Math.hypot(x - was.x, z - was.y) > 60 + 150 * dt) last = null; was.set(x, z) // somebody took a move back: she never was where her steam stands
      if (steam && last !== p) { last = p; steam.a.aP.array.fill(-1e6); const m = mouths(p); m.forEach((q, i) => { for (let a = i * 0.7; a < 80; a += every * (1 + 0.15 * i)) breathe(p, q, t - a, THICK[i]) }); due = m.map(() => t + every * noise()) }
      if (!calm) t += dt; U.uAir1.value = t; U.uDrift.value.x = WIND[0] * t; U.uDrift.value.y = WIND[1] * t
      const torn = U.uTorn.value, new1 = p.fired.filter((e) => e?.t0 && !e.hung && (e.hung = true)); if (!calm) for (const e of new1) { const s = e.s || Math.sign(e.x) || 1, o = at(p, 0, 0, 0), q = e.end ? at(p, e.end, 0, 0) : at(p, 0, 0, s), out = [q[0] - o[0], q[2] - o[2]] /* the way the gun looks */
        if (steam) for (let i = 0; i < 4; i++) { const v = 2.5 + noise() * 6.5, u = (i - 1.5) * 12 + (noise() - 0.5) * 9, r = 4 + noise() * 12; steam.puff(e.end ? at(p, e.end * (HALF + r), 2, u) : at(p, e.x + u, 2, s * (64 + r)), [out[0] * v, 0.4 + noise() * 0.5, out[1] * v], 75 + noise() * 35, 9, 30 + noise() * 14, 0.60, t + noise() * 1.6) }
        if (s > 0) roll |= 1; else roll |= 2 }
      for (const [i, bit] of [['x', 1], ['y', 2]]) { const on = roll & bit; torn[i] = on ? Math.min(1, torn[i] + dt * 1.1) : torn[i] * Math.exp(-dt / 13); if (on && torn[i] >= 1) roll &= ~bit } // a side tears the cloud over it, and it closes again in its own time
      if (steam && !calm) mouths(p).forEach((q, i) => { while (due[i] <= t) { breathe(p, q, due[i], THICK[i] * (1 - 0.7 * hush)); due[i] += every * (0.85 + noise() * 0.3) } })
      if (without('train') || p.dawn || p.close) return
      const round = LINE.all + 24, lamp = (1 - 0.72 * hush), show = (s, off) => { const q = calm ? LINE.T0[1].t + 0.5 : (t + off) % round; if (q > LINE.all) return; const h = head(LINE, q), k0 = p.house[s > 0 ? 0 : 1] * lamp; if (k0 < 0.02) return
        for (let i = 0; i < CARS; i++) { const u = h - i * LONG / CARS, w = u - LONG / CARS * 0.80; if (w < 0) break; const f = s > 0 ? u : LINE.long - u, g = s > 0 ? w : LINE.long - w, [x0, z0] = rail(f), [x1, z1] = rail(g); light.streak(V3(p, x1, z1 * s), V3(p, x0, z0 * s), i ? 0.95 : 1.15, '#c8ffee', 1.0 * k0, 1); if (!i) { light.glow(V3(p, x0, z0 * s), 5.5, '#d8fff4', 0.9 * k0, { halo: 0.9, core: 0.6 }) } } }
      const V3 = (p, x, z) => p.sway.localToWorld(new T.Vector3(x, STREET + 2.7, z)); show(1, 0); if (!phone) show(-1, round * 0.46)
    } }
}
