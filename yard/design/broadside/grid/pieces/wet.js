// wet.js: what the street does as water: a wake, a ripple, foam, a puddle. Flat things on the road, drawn again each frame.
import * as T from 'three'
import { U, GLSL, col } from '../../../../games/broadside/client/board/look/kit.js'
const KIND = { ring: 0, vee: 1, foam: 2, pool: 3 }
export class Wet extends T.Mesh {
  constructor(n = 220) {
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1], 3)); g.setIndex([0, 2, 1, 0, 3, 2]); const at = {}
    for (const k of ['aP', 'aK', 'aC']) { at[k] = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); at[k].setUsage(T.DynamicDrawUsage); g.setAttribute(k, at[k]) }
    super(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: U,
      vertexShader: 'attribute vec4 aP, aK, aC; varying vec2 v; varying vec4 vK, vC; varying vec3 vW; void main(){ v = position.xz; vK = aK; vC = aC; float c = cos(aK.x), s = sin(aK.x); vec2 q = position.xz*aP.zw; vec4 w = vec4(aP.x + q.x*c - q.y*s, 0.045, aP.y + q.x*s + q.y*c, 1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
      fragmentShader: `varying vec2 v; varying vec4 vK, vC; varying vec3 vW; ${GLSL.head}
        // vK: angle, kind, age 0..1, seed
        void main(){ int kind = int(vK.y + 0.5); float r = length(v), n = texture2D(uNoise, vW.xz*0.16 + vK.w).r, m = texture2D(uNoise, vW.xz*0.62 - vK.w).g, a = 0.0; vec3 c = vC.rgb;
          if(kind == 0){ float f = fwidth(r)*1.2, w = 0.075*(1.0-vK.z*0.6); a = 0.0; for(int i=0;i<3;i++){ float q = 0.92 - float(i)*0.27; a = max(a, (1.0-smoothstep(w-f, w+f, abs(r-q)))*(1.0-float(i)*0.32)); } a *= (1.0-vK.z)*(0.65+0.6*n); }
          else if(kind == 1){ float x = 0.5 - v.x*0.5, z = abs(v.y), e = 0.10 + 0.86*x, d = abs(z-e); float arm = 1.0 - smoothstep(0.03, 0.15+0.10*x, d + (m-0.5)*0.12); float mid = (1.0-smoothstep(0.0, e*0.75, z))*smoothstep(0.30, 0.60, n*0.6+m*0.4)*0.75; float rows = smoothstep(0.35, 0.8, sin(x*26.0 + z*7.0 - uTime*9.0)*0.5+0.5)*step(z, e)*0.28; a = (arm + mid + rows)*smoothstep(1.0, 0.25, x)*smoothstep(0.0, 0.04, x)*(1.0-vK.z); }
          else if(kind == 2){ float e = 1.0 - r + (m-0.5)*0.7 + (n-0.5)*0.5; a = smoothstep(0.12 + vK.z*0.75, 0.34 + vK.z*0.75, e)*(1.0-vK.z*0.5); }
          else { float e = 1.0 - r + (n-0.5)*0.34; float in_ = smoothstep(0.10, 0.14, e), rim = in_*(1.0-smoothstep(0.14, 0.24, e)); float shine = smoothstep(0.60, 0.66, texture2D(uNoise, vW.xz*vec2(0.05, 0.13) + uTime*0.006).b); c = mix(uDeep(), vC.rgb, clamp(rim*0.9 + shine*0.55, 0.0, 1.0)); a = in_*(0.55 + 0.4*rim + 0.25*shine)*(1.0-vK.z); }
          a = clamp(a*vC.a, 0.0, 1.0); if(a < 0.01) discard; gl_FragColor = vec4(haze(c, vW)*a, a); }`.replace('// vK', 'vec3 uDeep(){ return uShade*0.62; }\n        // vK') }))
    this.at = at; this.n = n; this.k = 0; this.frustumCulled = false; this.renderOrder = -28; this.name = 'wet'
  }
  begin() { this.k = 0 }
  put(kind, x, z, len, wid, { a = 0, age = 0, k = 1, color = '#f4f8ff', seed = 0 } = {}) { if (this.k >= this.n || age >= 1 || k <= 0) return; const c = col(color), i = this.k++ * 4; this.at.aP.array.set([x, z, len, wid], i); this.at.aK.array.set([a, KIND[kind], age, seed], i); this.at.aC.array.set([c.r, c.g, c.b, k], i) }
  ring(p, r, age, o) { this.put('ring', p.x, p.z, r, r, { age, ...o }) }
  foam(p, r, age, o) { this.put('foam', p.x, p.z, r, r, { age, ...o }) }
  /** behind a hull that goes: its point at p, looking along a, that long */
  vee(p, a, len, wid, k, o) { this.put('vee', p.x - Math.cos(a) * len, p.z - Math.sin(a) * len, len, wid, { a, k, ...o }) }
  end() { this.geometry.instanceCount = this.k; this.visible = this.k > 0; for (const q in this.at) this.at[q].needsUpdate = true }
}
