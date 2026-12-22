// fx.js: what her guns, her engines and the ice under her throw about, in the units of the board. Everything in it is a plain function of when it began, so it lives on when the motion that made it is
// dropped. There are two layers: `air` over the board for what is short, and `low`, drawn before the paint of the cells, for what stands a while: the cells are never veiled for long.
import * as T from 'three'
import { rng } from '../../awe/opus/form.js'
import { U, HEAD, OUT, flash, dark } from './skin.js'
const SMOKE = 0, MIST = 1, FIRE = 2, STREAK = 3, CHIP = 4
class Layer extends T.Mesh {
  constructor(n, order) {
    const g = new T.InstancedBufferGeometry(), a = {}; g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); for (const k of ['iP', 'iV', 'iS', 'iC']) { a[k] = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); a[k].setUsage(T.DynamicDrawUsage); g.setAttribute(k, a[k]) } a.iP.array.fill(-1e6); g.instanceCount = n
    super(g, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
      vertexShader: `${HEAD} attribute vec4 iP, iV, iS, iC; varying vec2 v; varying vec4 vC, vX; varying vec3 vW, vR, vU;
        void main(){ float age = uTime - iP.w, a = age/iV.w, k = iS.z, s = iS.x; v = position.xy; vC = iC; if(age < 0.0 || a >= 1.0){ gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
          vec3 p = iP.xyz, R = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), Up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]), W; float r = iS.w*6.28;
          if(k < 1.5){ float d = k < 0.5 ? 1.7 : 1.05; p += iV.xyz*(1.0 - exp(-d*age))/d; p.xz += vec2(-1.6, 1.1)*age*(0.4 + iS.w); if(k > 0.5) p.y -= 2.6*age*age*step(0.0, iV.y - 20.0); p.y = max(p.y, -84.0); s = mix(iS.x, iS.y, 1.0 - exp(-age*(k < 0.5 ? 1.1 : 0.8))); r += age*0.16*(iS.w - 0.5); }
          else if(k < 2.5){ p += iV.xyz*age; s = iS.x*(0.6 + 0.4*a); } else if(k > 3.5){ p += iV.xyz*age; p.y -= 19.0*age*age; r += age*(iS.w - 0.5)*9.0/(0.5 + 0.5*iS.x); if(p.y < -84.0){ gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; } } else p += iV.xyz*age;
          float c = cos(r), q = sin(r); vec2 o = vec2(v.x*c - v.y*q, v.x*q + v.y*c); if(k > 2.5 && k < 3.5){ vec3 d = normalize(iV.xyz), n = normalize(cross(d, normalize(cameraPosition - p))); W = p + d*v.x*iS.x + n*v.y*iS.y; } else W = p + (R*o.x + Up*o.y)*s; if(k > 3.5){ float tu = cos(age*(1.2 + 5.0*fract(iS.w*7.3))/(0.4 + 0.6*iS.x) + iS.w*6.28); W = p + (R*c + Up*q)*v.x*s*(0.28 + 0.72*abs(tu)) + (Up*c - R*q)*v.y*s; vC.a = tu; }
          vR = R*c + Up*q; vU = -R*q + Up*c; vW = W; vX = vec4(k, a, iS.w, s); gl_Position = projectionMatrix*viewMatrix*vec4(W, 1.0); }`,
      fragmentShader: `${HEAD} varying vec2 v; varying vec4 vC, vX; varying vec3 vW, vR, vU;
        void main(){ float k = vX.x, a = vX.y, r = length(v); vec4 o; if(r > 1.0 && k < 2.5) discard;
          if(k > 1.5 && k < 2.5){ float core = 1.0 - smoothstep(0.12, 0.22, r*(1.0 + 1.8*a*a)), h = (exp(-r*r*5.0) - 0.0067)*0.55*(1.0 - a) + core*2.4; o = vec4(mix(vC.rgb, vec3(1.0, 0.96, 0.88), core)*h*vC.a*(1.0 - a*a*a), min(0.5, h*0.25)*(1.0 - a)); }
          else if(k > 3.5){ float z = vX.z, big = smoothstep(1.2, 2.0, vX.w); if(abs(v.x)*(0.8 + z*0.7) + abs(v.y)*(1.5 - z*0.6) > 1.0 || big*(v.x*(0.9 - 1.5*z) + v.y) > 0.42) discard; float cut = v.x*(z - 0.5)*2.2 + v.y - 0.30*z + 0.1, face = mix(1.0, (cut > 0.0) == (vC.a > 0.0) ? 1.15 : 0.34, big); o = vec4(mix(vC.rgb, vC.rgb*vec3(0.72, 0.84, 1.0), big)*face*(uSky*1.6 + uSunC*0.34*smoothstep(-70.0, 0.0, vW.y) + flashes(vW, vec3(0.0, 1.0, 0.0))*0.35), 1.0); }
          else if(k > 2.5){ float e = (1.0 - v.y*v.y)*smoothstep(-1.0, 0.5, v.x)*(1.0 - smoothstep(0.80, 1.0, v.x))*(1.0 - a); o = vec4(mix(vC.rgb, vec3(1.0, 0.95, 0.85), e*e)*e*vC.a, e*0.2); }
          else { vec2 q = v*vX.w*0.011 + vX.z*vec2(7.1, 3.7); vec4 n = texture2D(uNoise, q), n2 = texture2D(uNoise, q*3.1 + 0.3); float d = n.r*0.72 + n2.g*0.28, e = (1.0 - r) + (d - 0.5)*1.25, th = mix(0.02, 0.55, a*a), al = smoothstep(th, th + 0.85, e)*vC.a*smoothstep(0.0, 0.05, a)*(1.0 - smoothstep(0.45, 1.0, a))*smoothstep(1.5, 9.0, vX.w); if(al < 0.005) discard;
            vec3 N = normalize(vR*(v.x + (n2.r - 0.5)*0.7) + vU*(v.y + (n2.b - 0.5)*0.7) + cross(vR, vU)*sqrt(max(0.06, 1.0 - r*r))*0.8); float up = k > 0.5 ? smoothstep(-75.0, 5.0, vW.y) : 0.5; vec3 amb = mix(uLow, uSky, 0.5 + 0.5*N.y); amb = mix(amb, vec3(dot(amb, vec3(0.35, 0.40, 0.25))), 0.72); vec3 c = vC.rgb*(amb*1.0 + uSunC*smoothstep(-0.35, 0.9, dot(N, uSun))*0.34*up + flashes(vW, N)*0.20)*(0.55 + 0.8*d); o = vec4(c*al, al); }
          gl_FragColor = o; ${OUT} }` }))
    this.a = a; this.n = n; this.k = 0; this.frustumCulled = false; this.renderOrder = order
  }
  put(kind, t, p, v, life, s0, s1, c, alpha = 1, seed = Math.random()) { const j = this.k++ % this.n * 4, { iP, iV, iS, iC } = this.a; iP.array.set([p[0], p[1], p[2], t], j); iV.array.set([v[0], v[1], v[2], life], j); iS.array.set([s0, s1, kind, seed], j); iC.array.set([c[0], c[1], c[2], alpha], j); this.dirty = true }
  flush() { if (!this.dirty) return; this.dirty = false; for (const k in this.a) this.a[k].needsUpdate = true }
}
/** What is behind her gates: a flood of light, let out over the cells. A strip for a gate, that runs out along its lane, thins, cools from gold to rose to violet, and is torn to threads. */
export const RUN = 2.9 // how fast: it has come a part 1 - exp(-RUN * t) of its way after t seconds
class Flood extends T.Mesh {
  constructor(n) {
    const g = new T.InstancedBufferGeometry(), m = 26, P = [], I = []; for (let i = 0; i <= m; i++) for (let k = 0; k < 3; k++) { P.push(i / m, k - 1, 0); if (i && k) { const q = i * 3 + k; I.push(q - 4, q - 3, q, q - 4, q, q - 1) } } g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); const a = {}; for (const k of ['iA', 'iB', 'iC']) { a[k] = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); a[k].setUsage(T.DynamicDrawUsage); g.setAttribute(k, a[k]) } a.iA.array.fill(-1e6); g.instanceCount = n
    super(g, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
      vertexShader: `${HEAD} attribute vec4 iA, iB, iC; varying vec2 v; varying vec4 vK; void main(){ float t = uTime - iA.w; v = vec2(position.x, position.y); vK = vec4(t, iC.x, iC.y, iB.z); vec3 u = vec3(iB.x, 0.0, iB.y), s = vec3(-iB.y, 0.0, iB.x); float x = position.x*1.04, w = mix(iC.z, iB.w, smoothstep(0.0, 0.42, x)); vec3 p = iA.xyz + u*x*iB.z + s*position.y*w; p.y += -abs(position.y)*2.0 + 5.0*sin(x*7.0 + iC.y*6.0 - t*2.0)*x - 10.0*x; gl_Position = projectionMatrix*viewMatrix*vec4(p, 1.0); if(t < 0.0 || t > 3.4) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
      fragmentShader: `${HEAD} varying vec2 v; varying vec4 vK; void main(){ float t = vK.x, x = v.x*1.04, F = 1.0 - exp(-t*${RUN.toFixed(1)}), pour = 0.34 + 0.22*vK.y, T = t > pour ? 1.0 - exp(-(t - pour)*1.7) : -0.3; float len = vK.w;
        float n = texture2D(uNoise, vec2(v.y*0.13 + vK.z*3.1, x*len*0.0042 - t*0.62)).r, m = texture2D(uNoise, vec2(v.y*0.62 + vK.z*7.7, x*len*0.0040 - t*1.15)).g, k = texture2D(uNoise, vec2(v.y*1.7 + vK.z*5.1, x*len*0.011 - t*2.1)).b, thread = smoothstep(0.30, 0.80, m*0.7 + k*0.3), edge = abs(v.y) + (n - 0.5)*(0.8 + 0.9*x), f = F + (n - 0.5)*0.26*F;
        float body = smoothstep(T - 0.10, T + 0.34, x + (n - 0.5)*0.34)*(1.0 - smoothstep(f - 0.06, f, x))*(1.0 - smoothstep(0.45, 1.05, edge)), cool = exp(-t*0.85), head = exp(-pow((x - f + 0.015)/0.030, 2.0))*(1.0 - smoothstep(0.5, 1.0, edge))*cool*(1.0 - smoothstep(1.0, 1.9, t));
        float heat = body*vK.y*(0.10 + 1.15*thread)*(0.30 + 0.95*cool)*(1.0 - 0.40*x) + head*(0.25 + 0.75*thread); if(heat < 0.006) discard;
        vec3 c = mix(vec3(0.16, 0.07, 0.46), vec3(0.92, 0.13, 0.22), smoothstep(0.02, 0.17, heat)); c = mix(c, vec3(1.0, 0.34, 0.045), smoothstep(0.14, 0.38, heat)); c = mix(c, vec3(1.0, 0.64, 0.20), smoothstep(0.50, 1.15, heat)); gl_FragColor = vec4(c*(0.08 + heat*1.02)*smoothstep(0.0, 0.08, heat), min(0.70, heat*0.95)); ${OUT} }` }))
    this.a = a; this.n = n; this.k = 0; this.frustumCulled = false; this.renderOrder = 7
  }
  /** from p, along u, l far; w0 wide at the gate and w at the end */
  put(t, p, u, l, w0, w, power, seed) { const j = this.k++ % this.n * 4, { iA, iB, iC } = this.a; iA.array.set([p[0], p[1], p[2], t], j); iB.array.set([u[0], u[1], l, w], j); iC.array.set([power, seed, w0, 0], j); for (const k in this.a) this.a[k].needsUpdate = true }
}
/** Ice and steam that stand up at the foot of her wall where a gate has let go: higher than her rail, ragged at the top, gold from below for a moment; it falls back as slowly as something a mile high does */
const FALL = 3.3
class Spout extends T.Mesh {
  constructor(n) {
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const a = {}; for (const k of ['iA', 'iB']) { a[k] = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); a[k].setUsage(T.DynamicDrawUsage); g.setAttribute(k, a[k]) } a.iA.array.fill(-1e6); g.instanceCount = n
    super(g, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
      vertexShader: `${HEAD} attribute vec4 iA, iB; varying vec2 v; varying vec4 vK; varying float vY; void main(){ float t = uTime - iA.w; v = position.xy; vK = vec4(t, iB.z, iB.x, 0.0); vec3 p = iA.xyz, to = normalize(vec3(cameraPosition.x - p.x, 0.0, cameraPosition.z - p.z)); p += vec3(to.z, 0.0, -to.x)*position.x*iB.y; p.y += position.y*iB.x; p.xz += vec2(-0.12, 0.08)*position.y*iB.x*min(t, 3.0)*0.35; vY = p.y; gl_Position = projectionMatrix*viewMatrix*vec4(p, 1.0); if(t < 0.0 || t > ${FALL}) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
      fragmentShader: `${HEAD} varying vec2 v; varying vec4 vK; varying float vY; void main(){ float t = vK.x, q = t/${FALL}, top = pow(4.0*q*(1.0 - q)*(1.0 - 0.25*q) + 0.02, 0.62), sd = vK.y*7.0;
        float n = texture2D(uNoise, vec2(v.x*0.16 + sd, v.y*0.34 - top*0.30)).r, m = texture2D(uNoise, vec2(v.x*0.55 + sd*1.7, v.y*0.17 - top*0.36)).g, k = texture2D(uNoise, vec2(v.x*1.5 + sd*2.3, v.y*0.50 - top*0.70)).b, c = texture2D(uNoise, vec2(v.x*0.45 + sd*3.1, 0.37 + t*0.02)).g, d = texture2D(uNoise, vec2(v.x*1.3 + sd, v.y*2.1 - top*1.5)).r;
        float x = v.x + (n - 0.5)*0.55*v.y, fan = 0.20 + 0.62*v.y*v.y + 0.30*q, side = abs(x)/fan, thread = m*0.55 + k*0.45, crown = top*(1.05 - 0.55*min(1.0, side*side))*(0.55 + 0.75*c);
        float al = (1.0 - smoothstep(0.30, 1.05, side + (k - 0.5)*0.7))*(1.0 - smoothstep(crown - 0.42*(0.3 + v.y), crown, v.y + (k - 0.5)*0.34 + (d - 0.5)*0.20))*smoothstep(0.02, 0.20, v.y)*smoothstep(0.24 + 0.22*q + 0.08*v.y, 0.68, thread + 0.10)*(1.0 - smoothstep(0.40, 1.0, q))*0.86; if(al < 0.01) discard;
        float sun = smoothstep(-30.0, 40.0, vY); vec3 col = vec3(0.80, 0.86, 1.0)*(uSky*1.15 + uSunC*(0.05 + 0.22*sun)*(0.55 + 0.9*k)) + vec3(1.0, 0.50, 0.18)*1.1*exp(-t*2.2)*exp(-v.y*2.6)*(0.4 + m); gl_FragColor = vec4(col*al*0.92, al*0.92); ${OUT} }` }))
    this.a = a; this.n = n; this.k = 0; this.frustumCulled = false; this.renderOrder = 7
  }
  put(t, p, h, w, seed) { const j = this.k++ % this.n * 4, { iA, iB } = this.a; iA.array.set([p[0], p[1], p[2], t], j); iB.array.set([h, w, seed, 0], j); iA.needsUpdate = iB.needsUpdate = true }
}
const PALE = [[1, 0.95, 0.97], [0.86, 0.88, 1], [1, 0.90, 0.86]], GREY = [[0.70, 0.64, 0.72], [0.56, 0.55, 0.70], [0.84, 0.76, 0.76]]
export class Fx extends T.Group {
  constructor(small) { super(); this.air = new Layer(small ? 1800 : 3600, 8); this.low = new Layer(400, -14); this.flood = new Flood(96); this.spout = new Spout(64); this.lamp = new T.PointLight('#ffc48a', 0, 0, 2); this.lights = []; this.r = rng(77); this.few = small ? 0.5 : 1; this.add(this.air, this.low, this.flood, this.spout, this.lamp) }
  /** light that falls on her, on the ice and on the smoke for a moment */
  light(t, p, color, k, reach, life) { this.lights.push({ t, p, color, k, reach, life }) }
  /** a gate opens at p, and what it held runs out along u, l far over the cells: a flame at its mouth, the flood, the ice that is thrown up where the head of it passes, and smoke, some gates much and some little */
  gate(t, p, u, l, w = 13, power = 1) {
    const r = this.r, R = () => r() - 0.5, n = this.few, at = (x, y = 0, z = 0) => [p[0] + u[0] * x - u[1] * z, p[1] + y, p[2] + u[1] * x + u[0] * z], big = 0.35 + 1.3 * r() * r()
    this.flood.put(t, at(2), u, l, 5.4, w, power * (0.8 + 0.4 * r()), r()); this.air.put(FIRE, t, at(7), [u[0] * 16, 0, u[1] * 16], 0.42, 12 * power, 0, [1, 0.50, 0.16], 0.8); this.air.put(STREAK, t, at(20), [u[0] * 60, 0, u[1] * 60], 0.40, 24 * power, 4.0, [1, 0.55, 0.20], 1.2); this.light(t, at(17, 4), '#ff8c3a', 2.2 * power, 30, 0.95); this.light(t + 0.12, at(l * 0.45, -34), '#ff8a4a', 1.3 * power, 62, 1.5)
    for (let d = 14; d < l; d += 11 + r() * 8) { const t1 = t - Math.log(1 - Math.min(0.985, d / l * 0.97)) / RUN, k = (0.35 + 1.1 * r() * r()) * power, q = at(d, 0, R() * w * 1.6)
      if (r() < 0.8) this.air.put(MIST, t1 + r() * 0.08, [q[0], -30, q[2]], [u[0] * 14 + R() * 9, 34 + r() * 60 * k, u[1] * 14 + R() * 9], 1.0 + r() * 1.3, 2.5, (7 + r() * 9) * (0.6 + 0.5 * k), PALE[Math.floor(r() * 3)], 0.26)
      for (let i = 0; i < 7 * n; i++) this.air.put(CHIP, t1 + r() * 0.1, [q[0] + R() * 9, -58, q[2] + R() * 9], [u[0] * 18 + R() * 22, 40 + r() * 62 * k, u[1] * 18 + R() * 22], 4.6, 0.4 + r() ** 3 * 1.5, 0, PALE[Math.floor(r() * 3)]); if (r() < 0.4) this.low.put(MIST, t1 + 0.4, [q[0], -74, q[2]], [u[0] * 3, 0, u[1] * 3], 2.4 + r() * 1.6, 12, 30 + r() * 20, PALE[1], 0.11) }
    // at the foot of her wall the ice stands up as high as her rail: slabs as big as a town square, mist behind them, and some of it comes down on her
    const tall = 0.38 + 0.95 * r() ** 1.5, high = Math.sqrt(Math.min(1, power)) * (0.75 + 0.35 * tall), x0 = 15 + r() * 9; this.spout.put(t + 0.06, at(x0, -52 - p[1]), 122 * tall * Math.sqrt(Math.min(1, power)), 20 + 13 * tall, r())
    for (let i = 0; i < 9 * n; i++) { const vy = (66 + 38 * Math.sqrt(r())) * high, home = r() < 0.4, vx = home ? -(5 + r() * 6) : 1 + r() * 9, q = at(x0 + R() * 7, 0, R() * w * 0.8), size = 0.5 + 4.2 * r() ** 2.6, up = vy * vy - 4 * 19 * 78; this.air.put(CHIP, t + 0.08 + r() * 0.16, [q[0], -58, q[2]], [u[0] * vx + R() * 5, vy, u[1] * vx + R() * 5], 5.6, size, 0, PALE[Math.floor(r() * 3)])
      if (home && up > 0) { const h = (vy + Math.sqrt(up)) / 38; if (x0 + vx * h < -7) this.air.put(MIST, t + 0.16 + h, [q[0] + u[0] * vx * h, 20, q[2] + u[1] * vx * h], [0, 7, 0], 1.3, 1.5, 6 + size, PALE[0], 0.5) } }
    for (let i = 0; i < 4 * big * n; i++) { const v = 6 + r() * r() * 40; this.air.put(SMOKE, t + 0.5 + i * 0.10, at(3 + r() * 5, 2), [u[0] * v + R() * 9, 5 + r() * 8, u[1] * v + R() * 9], 1.5 + r() * 1.5, 3, 8 + r() * 9 * big, GREY[Math.floor(r() * 3)], 0.30) }
  }
  /** cold water on a hot wall */
  steam(t, p, u) { const r = this.r, R = () => r() - 0.5; for (let i = 0; i < 7 * this.few; i++) this.air.put(SMOKE, t + i * 0.22 + r() * 0.2, [p[0] + R() * 7, p[1] - r() * 16, p[2] + R() * 7], [u[0] * (4 + r() * 8) + R() * 5, 9 + r() * 9, u[1] * (4 + r() * 8) + R() * 5], 2.4 + r() * 2, 3, 9 + r() * 7, PALE[Math.floor(r() * 3)], 0.24) }
  /** a shot from outside gets through: fire on her, and smoke that goes on for a while */
  wound(t, p, big = 1) { const r = this.r, R = () => r() - 0.5; this.air.put(FIRE, t, p, [0, 4, 0], 0.7, 30 * big, 0, [1, 0.42, 0.20], 2.4); this.light(t, [p[0], p[1] + 8, p[2]], '#ff7038', 4.5, 42, 1.0); for (let i = 0; i < 14; i++) this.air.put(CHIP, t, p, [R() * 60, 14 + r() * 40, R() * 60], 2.4, 0.5 + r() * 1.3, 0, [1, 0.7, 0.45]); for (let i = 0; i < 9; i++) this.air.put(SMOKE, t + i * 0.16, [p[0] + R() * 8, p[1], p[2] + R() * 8], [R() * 9, 14 + r() * 14, R() * 9], 1.8 + r() * 1.6, 3, 9 + r() * 8, [0.34, 0.27, 0.32], 0.7) }
  /** puts the lights of this moment where the surfaces find them */
  tick(t) {
    dark(); const on = []; this.lights = this.lights.filter((l) => t - l.t < l.life); for (const l of this.lights) { const a = t - l.t; if (a < 0) continue; const k = l.k * Math.min(1, a / 0.03) * (1 - a / l.life) ** 2; on.push({ l, k }) } on.sort((a, b) => b.k * b.l.reach - a.k * a.l.reach)
    for (const { l, k } of on.slice(0, 8)) flash({ x: l.p[0], y: l.p[1], z: l.p[2] }, l.color, k, l.reach); const f = on[0]; this.lamp.intensity = f ? f.k * 9000 : 0; if (f) { this.lamp.position.set(f.l.p[0], f.l.p[1] + 14, f.l.p[2]); this.lamp.color.set(f.l.color) } this.air.flush(); this.low.flush()
  }
}
/** flames that stand while something pushes. list: { p: [x, y, z] metres, d: [x, z] where it blows, l, w, g: 0 to 3 a corner of her that is pushed (bow port, bow starboard, stern port, stern starboard), 4 her engines } */
export function flames(list) {
  const P = [], A = [], D = [], S = [], I = []; for (const { p, d, l, w, g } of list) for (const up of [0, 1]) { const n = P.length / 3; for (const [u, v] of [[0, -1], [1, -1], [1, 1], [0, 1]]) { P.push(...p); A.push(u, v, up, g); D.push(d[0], d[1], l, w); S.push(Math.random()) } I.push(n, n + 1, n + 2, n, n + 2, n + 3) }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('aA', new T.Float32BufferAttribute(A, 4)); G.setAttribute('aD', new T.Float32BufferAttribute(D, 4)); G.setIndex(I)
  const m = new T.Mesh(G, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: U, vertexShader: `${HEAD} uniform vec4 uPush; uniform float uDrive; attribute vec4 aA, aD; varying vec3 v; void main(){ int g = int(aA.w + 0.5); float k = g == 4 ? uDrive : uPush[g]; k *= 0.92 + 0.08*sin(uTime*31.0 + position.z); v = vec3(aA.xy, k); vec3 d = vec3(aD.x, 0.0, aD.y), n = aA.z < 0.5 ? vec3(-d.z, 0.0, d.x) : vec3(0.0, 1.0, 0.0), p = position + d*aA.x*aD.z*(0.25 + 0.75*k) + n*aA.y*aD.w*(1.0 + 0.5*aA.x); gl_Position = projectionMatrix*modelViewMatrix*vec4(p, 1.0); if(k < 0.02) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
    fragmentShader: `varying vec3 v; void main(){ float e = pow(max(0.0, 1.0 - abs(v.y)), 1.6)*pow(1.0 - v.x, 1.5), c = pow(max(0.0, 1.0 - abs(v.y)*2.4), 2.0)*pow(1.0 - v.x, 2.5); gl_FragColor = vec4((vec3(0.32, 0.52, 1.0)*e*1.1 + vec3(1.0, 0.94, 0.9)*c*2.2)*min(1.0, v.z*1.6), 1.0); ${OUT} }` })); m.frustumCulled = false; m.renderOrder = 6; return m
}
/** what she leaves on the ice: r a lane that is open, g ice that has been thrown about. Both close again in half a minute. The map repeats, so there is no edge to it */
export class Track {
  constructor(n = 256, size = 1400) { this.n = n; this.size = size; this.d = new Float32Array(n * n * 2); this.b = new Uint8Array(n * n * 4); this.t = new T.DataTexture(this.b, n, n); this.t.wrapS = this.t.wrapT = T.RepeatWrapping; this.t.minFilter = this.t.magFilter = T.LinearFilter; this.t.needsUpdate = true; U.uTrack.value = this.t; U.uTrackS.value = size; this.last = 0; this.live = 0; this.due = [] }
  stamp(x, z, r, lane, brash) { const { n, size, d } = this, s = n / size, cx = (x / size + 0.5) * n, cz = (z / size + 0.5) * n, R = Math.ceil(r * s) + 1; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const X = Math.floor(cx) + i, Z = Math.floor(cz) + j, k = 1 - Math.hypot(X + 0.5 - cx, Z + 0.5 - cz) / (r * s); if (k <= 0) continue; const q = ((Z % n + n) % n * n + (X % n + n) % n) * 2, m = Math.min(1, k * 1.8); d[q] = Math.max(d[q], lane * m); d[q + 1] = Math.max(d[q + 1], brash * m) } this.live = 40 }
  later(t, ...what) { this.due.push([t, what]) }
  tick(t) { if (this.due.length) this.due = this.due.filter(([at, what]) => { if (at > t) return true; this.stamp(...what); return false }); U.uTracks.value = this.live; if (!this.live || t - this.last < 0.12) return; const dt = Math.min(1, t - this.last), a = Math.exp(-dt / 11), b = Math.exp(-dt / 6), { d, b: B } = this; this.last = t; this.live = Math.max(0, this.live - dt); for (let i = 0, j = 0; i < d.length; i += 2, j += 4) { if (d[i] > 0.003 || d[i + 1] > 0.003) { d[i] *= a; d[i + 1] *= b } else d[i] = d[i + 1] = 0; B[j] = d[i] * 255; B[j + 1] = d[i + 1] * 255 } if (!this.live) { d.fill(0); B.fill(0) } this.t.needsUpdate = true }
}
