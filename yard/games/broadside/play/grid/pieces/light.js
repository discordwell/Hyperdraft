// light.js: everything that shines, and what is drawn on the board. All of it is put again on every frame, so nothing has to be taken away.
import * as T from 'three'
import { rgb } from './palette.js'
import { many, shape } from './shape.js'
const V = new T.Vector3(), plain = new Map(), tint = new Map(), col = (c) => { if (c.isColor) return c; if (!tint.has(c)) tint.set(c, new T.Color(c)); return tint.get(c) }
/** a color as it is written in palette.js, or a T.Color */
const flat = (c) => { if (c.isColor) return c.clone().convertLinearToSRGB().toArray(); if (!plain.has(c)) plain.set(c, rgb(c)); return plain.get(c) }
export class Quads extends T.Mesh {
  constructor(n, vert, frag, order, o = {}) { const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const at = {}; for (const k of ['aA', 'aB', 'aC']) { at[k] = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); at[k].setUsage(T.DynamicDrawUsage); g.setAttribute(k, at[k]) }
    const head = 'varying vec2 v; varying vec4 vB, vC;'; super(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { uTime: { value: 0 } }, vertexShader: `attribute vec4 aA, aB, aC; ${head} void main(){ v = position.xy; vB = aB; vC = aC; ${vert} }`, fragmentShader: `${head} uniform float uTime; ${frag}`, ...o })); this.at = at; this.n = n; this.k = 0; this.frustumCulled = false; this.renderOrder = order }
  put(a, b, c) { if (this.k >= this.n) return; const i = this.k++ * 4; this.at.aA.array.set(a, i); this.at.aB.array.set(b, i); this.at.aC.array.set(c, i) }
  end(t) { this.geometry.instanceCount = this.k; this.visible = this.k > 0; this.material.uniforms.uTime.value = t; for (const q in this.at) this.at[q].needsUpdate = true }
}
const RING = 0, DASHED = 1, PATH = 2, DISC = 3
export class Light extends T.Group {
  constructor({ glows = 1500, streaks = 1400, marks = 160, bits = 500 } = {}) {
    super()
    // Flat, with a hard edge, like everything else here (palette.js). What fades does not grow dim, it grows small
    this.glows = new Quads(glows, 'vec4 m = viewMatrix*vec4(aA.xyz, 1.0); m.xy += v*aA.w; gl_Position = projectionMatrix*m;', `void main(){ float r = length(v), f = fwidth(r), R = 0.92, a = atan(v.y, v.x) + vB.w;
      if(vB.x > 0.5){ float n = 8.0, w = a/6.2831853*n + 0.55*sin(a + vB.w*3.0) + 0.30*sin(a*2.0 + vB.w*5.0), i = mod(floor(w), n), q = abs(fract(w) - 0.5)*2.0, h = fract(sin(i*12.9898 + vB.w*7.0)*43758.5); float t = q*3.14159/n, b = 3.14159/n, top = 0.50 + 0.48*h; R = top*0.30*sin(b)/(top*sin(t) + 0.30*sin(b - t)); } // a burst has points with straight sides, each as long as it likes
      float on = smoothstep(R + f, R - f, r); if(on < 0.01) discard; gl_FragColor = vec4(vC.rgb*on, on); }`, 12)
    this.streaks = new Quads(streaks, 'vec4 a = viewMatrix*vec4(aA.xyz, 1.0), b = viewMatrix*vec4(aB.xyz, 1.0); vec2 d = normalize(b.xy - a.xy + 1e-6); vec4 m = mix(a, b, v.x*0.5 + 0.5); m.xy += vec2(-d.y, d.x)*v.y*mix(aA.w*aB.w, aA.w, v.x*0.5 + 0.5); gl_Position = projectionMatrix*m;', 'void main(){ float y = abs(v.y), f = fwidth(y), on = smoothstep(1.0, 1.0 - f*1.5, y)*vC.a; if(on < 0.01) discard; gl_FragColor = vec4(vC.rgb*on, on); }', 11)
    this.marks = new Quads(marks, 'vec2 q = v*aA.zw; float c = cos(aB.x), s = sin(aB.x); vec4 w = vec4(aA.x + q.x*c - q.y*s, 0.01, aA.y + q.x*s + q.y*c, 1.0); vB = vec4(aB.y, aB.z, aA.z, aA.w); gl_Position = projectionMatrix*viewMatrix*w;', `
      void main(){ int kind = int(vB.x + 0.5); float a = 0.0, r = length(v), f; // vB: kind, thickness in the world, half length, half width
        if(kind < 2){ float R = r*vB.z, w = vB.y; f = fwidth(R); float d = abs(R - (vB.z - w*2.0)); a = 1.0 - smoothstep(w - f, w + f, d); a += 0.16*(1.0 - smoothstep(0.0, w*5.0, d)); if(kind == 1){ float g = abs(fract(atan(v.y, v.x)*8.0/6.28318 + uTime*0.04) - 0.5); a *= smoothstep(0.17, 0.19, g); } }
        else if(kind == 2){ float x = (v.x*0.5 + 0.5)*vB.z*2.0, y = abs(v.y)*vB.w, p = vB.w*2.6, s = fract((x + y - uTime*vB.w*2.0)/p); f = fwidth(x)/p; a = (1.0 - smoothstep(0.24 - f, 0.24 + f, abs(s - 0.5)))*(1.0 - smoothstep(vB.w*0.92, vB.w, y))*smoothstep(0.0, vB.w, x)*smoothstep(0.0, vB.w, vB.z*2.0 - x); }
        else a = pow(max(0.0, 1.0 - r), 1.8);
        a = clamp(a*vC.a, 0.0, 1.0); if(a < 0.004) discard; gl_FragColor = vec4(vC.rgb*a, a*0.35); }`, -5)
    this.bits = many(shape('bit', (g) => g.prism([[0.5, -0.3], [0.35, 0.4], [-0.45, 0.32], [-0.5, -0.4]], -0.12, 0.12, { bev: 0.05, both: true })), bits); this.maxBits = bits; this.bits.castShadow = false; this.nb = 0; this.add(this.marks, this.bits, this.streaks, this.glows); this.M = new T.Matrix4(); this.Q = new T.Quaternion(); this.E = new T.Euler()
  }
  begin() { this.glows.k = this.streaks.k = this.marks.k = this.nb = 0 }
  /** a point of light, or from 16 units on a burst with points. size: how wide it is at its fullest; k: how much of it is left. core: 0 is what once lay round a light and is not drawn any more */
  glow(p, size, color, k = 1, { core = 1 } = {}) { if (k <= 0.02 || !core) return; const c = flat(color), big = size >= 16; this.glows.put([p.x, p.y, p.z, (big ? size : size * 0.32) * Math.sqrt(Math.min(1, k))], [big ? 1 : 0, 0, 0, (p.x * 0.7 + p.z * 1.3) % 6], [...c, 1]) }
  /** a line from a to b, w wide at b and thin times that at a. What is half gone is thinner */
  streak(a, b, w, color, k = 1, thin = 1) { if (k <= 0.03) return; const c = flat(color), q = Math.min(1, k); this.streaks.put([a.x, a.y, a.z, w * 0.62 * Math.sqrt(q)], [b.x, b.y, b.z, thin], [...c, 1]) }
  ring(p, r, w, color, k = 1, dashed = false) { if (k <= 0.003) return; const c = col(color); this.marks.put([p.x, p.z, r, r], [0, dashed ? DASHED : RING, w, 0], [c.r, c.g, c.b, k]) }
  /** marks that run from a to b along the board: where something will go */
  path(a, b, w, color, k = 1) { const c = col(color), dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz); this.marks.put([(a.x + b.x) / 2, (a.z + b.z) / 2, l / 2, w], [Math.atan2(dz, dx), PATH, 0, 0], [c.r, c.g, c.b, k]) }
  /** a soft light on the ground */
  disc(p, r, color, k = 1) { const c = col(color); this.marks.put([p.x, p.z, r, r], [0, DISC, 0, 0], [c.r, c.g, c.b, k]) }
  /** a torn plate of hull, turning */
  bit(p, e, s) { if (this.nb >= this.maxBits) return; this.M.compose(p, this.Q.setFromEuler(this.E.set(e, e * 1.7, e * 0.6)), V.set(s, s, s)); this.bits.setMatrixAt(this.nb++, this.M) }
  end(t) { this.glows.end(t); this.streaks.end(t); this.marks.end(t); this.bits.count = this.nb; this.bits.visible = this.nb > 0; this.bits.instanceMatrix.needsUpdate = true }
}
