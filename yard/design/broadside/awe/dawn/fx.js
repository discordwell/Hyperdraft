// fx.js: smoke, dust, fire, wreckage, cloud and gulls. Everything is a plain function of when it began, so a turn can be skipped to its end and the picture is right.
// Large things move slowly: wreckage falls at 9.8 a second a second from two hundred metres, and smoke takes half a minute to make up its mind.
import * as T from 'three'
import { U, HEAD, L } from './shade.js'
import { rng, col } from './form.js'

const N = 5200, WIND = [5.5, 2.6]
export class Fx extends T.Group {
  constructor() {
    super(); const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); this.a = {}; for (const k of ['iP', 'iV', 'iS', 'iC']) { const a = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4); a.setUsage(T.DynamicDrawUsage); g.setAttribute(k, a); this.a[k] = a } this.a.iP.array.fill(-1e6); this.k = 0; this.lo = N; this.hi = -1
    // kinds: 0 smoke, 1 dust that stands, 2 fire (light only), 3 wreckage, 4 a shot, 5 cloud
    const m = new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
      vertexShader: `${HEAD} attribute vec4 iP, iV, iS, iC; varying vec2 v; varying vec4 vC, vX; varying vec3 vW, vR, vU;
        void main(){ float age = uTime - iP.w, life = iV.w, a = age/life, k = iS.z; v = position.xy; vC = iC; if(age < 0.0 || a >= 1.0){ gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
          vec3 p = iP.xyz, w = vec3(${WIND[0].toFixed(1)}, 0.0, ${WIND[1].toFixed(1)}); float s = iS.x; vec3 R = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), Up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
          if(k < 0.5 || (k > 0.5 && k < 1.5)){ float d = k < 0.5 ? 1.5 : 0.75; p += iV.xyz*(1.0 - exp(-d*age))/d + w*max(0.0, age - 1.0)*(0.5 + 0.5*iS.w)*(k < 0.5 ? 1.0 : 0.35); p.y += k < 0.5 ? 2.4*age : 0.0; s = mix(iS.x, iS.y, 1.0 - exp(-age*(k < 0.5 ? 0.55 : 0.42))) + age*0.5; }
          else if(k < 2.5){ p += iV.xyz*age; s = iS.x*(0.55 + 0.45*a); } else if(k < 3.5){ p += iV.xyz*age; p.y -= 4.9*age*age; if(p.y < 0.5){ gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; } } else if(k < 4.5){ p += iV.xyz*age; }
          else { p.x += w.x*age*1.4; p.z += w.z*age*1.4; }
          float r = iS.w*6.28 + (k < 1.5 ? age*0.05*(iS.w - 0.5) : k > 2.5 && k < 3.5 ? age*(iS.w - 0.5)*9.0 : 0.0), c = cos(r), q = sin(r); vec2 o = vec2(v.x*c - v.y*q, v.x*q + v.y*c); vec3 W;
          if(k > 3.5 && k < 4.5){ vec3 d = normalize(iV.xyz), e = normalize(cameraPosition - p), n = normalize(cross(d, e)); W = p + d*v.x*iS.x + n*v.y*iS.y; } else if(k > 4.5){ W = p + (R*v.x*1.9 + vec3(0.0, 1.0, 0.0)*v.y*0.30)*s; } else W = p + (R*o.x + Up*o.y)*s;
          vR = R*c + Up*q; vU = -R*q + Up*c; vW = W; vX = vec4(k, a, iS.w, s); gl_Position = projectionMatrix*viewMatrix*vec4(W, 1.0); }`,
      fragmentShader: `${HEAD} varying vec2 v; varying vec4 vC, vX; varying vec3 vW, vR, vU;
        void main(){ float k = vX.x, a = vX.y, r = length(v); if(r > 1.0 && k < 2.5) discard;
          if(k > 1.5 && k < 2.5){ float an = atan(v.y, v.x) + vX.z*6.0, st = pow(abs(cos(an*2.5)), 7.0)*0.5 + pow(abs(cos(an*4.5 + 1.0)), 9.0)*0.35; float h = exp(-r*r*7.0)*1.3 + (1.0 - smoothstep(0.16 + 0.62*st, 0.30 + 0.70*st, r))*1.4; vec3 c = mix(vC.rgb, vec3(1.0, 0.93, 0.72), exp(-r*r*9.0))*h*vC.a*(1.0 - a*a); gl_FragColor = vec4(c, min(0.55, h*0.3)*(1.0 - a)); return; }
          if(k > 2.5 && k < 3.5){ gl_FragColor = vec4(air(vC.rgb*(uSky + uSunC*0.35) + flashes(vW, vec3(0.0, 1.0, 0.0))*vC.rgb, vW), 1.0); return; }
          if(k > 3.5 && k < 4.5){ float e = (1.0 - v.y*v.y)*smoothstep(-1.0, 0.6, v.x)*(1.0 - smoothstep(0.86, 1.0, v.x)); gl_FragColor = vec4(vC.rgb*e*vC.a, e*0.3); return; }
          // cotton with a grain: the noise is in metres, so a small puff has little of it and a cloud has a great deal
          vec2 q = v*vX.w*0.0016 + vX.z*vec2(7.1, 3.7); vec4 n = texture2D(uNoise, q), n2 = texture2D(uNoise, q*3.7 + 0.3), n3 = texture2D(uNoise, q*11.0 + uTime*0.004); float d = n.r*0.5 + n2.g*0.32 + n3.b*0.18;
          float cloud = step(4.5, k), e = (1.0 - r) + (d - 0.5)*(cloud > 0.5 ? 1.7 : 1.35), th = mix(0.16, 0.62, a*a*(1.0 - cloud)); float al = smoothstep(th, th + (cloud > 0.5 ? 0.55 : 0.26), e)*vC.a; al *= smoothstep(0.0, 0.10, a + (cloud > 0.5 ? 0.0 : 0.08))*(1.0 - smoothstep(0.55, 1.0, a)); al *= smoothstep(0.0, vX.w*0.55 + 4.0, vW.y); if(al < 0.006) discard;
          vec3 N = normalize(vR*(v.x + (n2.r - 0.5)*1.1) + vU*(v.y + (n2.b - 0.5)*1.1) + cross(vR, vU)*sqrt(max(0.06, 1.0 - r*r))*0.8); float sl = smoothstep(-0.45, 0.9, dot(N, uSun)); vec3 c = vC.rgb*(mix(uLow, uSky, 0.5 + 0.5*N.y)*1.05 + uSunC*sl*0.30*(k > 0.5 && k < 1.5 ? 0.6 : 0.9))*(0.78 + 0.44*d) + vC.rgb*flashes(vW, N)*0.85;
          gl_FragColor = vec4(air(c, vW)*al, al); }` })
    g.instanceCount = N; this.mesh = new T.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 8; this.add(this.mesh); this.r = rng(77)
  }
  put(kind, t, p, v, life, s0, s1, c, alpha = 1) { const i = this.k++ % N, j = i * 4, { iP, iV, iS, iC } = this.a; iP.array.set([p.x, p.y, p.z, t], j); iV.array.set([v[0], v[1], v[2], life], j); iS.array.set([s0, s1, kind, this.r()], j); iC.array.set([c[0], c[1], c[2], alpha], j); this.dirty = true }
  flush() { if (!this.dirty) return; this.dirty = false; for (const k in this.a) this.a[k].needsUpdate = true }

  /** a horn is let go at p towards d: light, a shot, and smoke that is thrown out and then stands and thinks */
  shot(t, p, d, k = 1, far = 90) { const r = this.r, R = () => r() - 0.5, at = (x) => ({ x: p.x + d.x * x, y: p.y + d.y * x, z: p.z + d.z * x }); this.put(2, t, at(16 * k), [d.x * 40, 0, d.z * 40], 0.17, 50 * k, 0, [1, 0.62, 0.22], 3.4); this.put(2, t, at(38 * k), [d.x * 90, 0, d.z * 90], 0.12, 30 * k, 0, [1, 0.72, 0.36], 3); this.put(4, t, at(10), [d.x * far * 3, d.y * far * 3 - 30, d.z * far * 3], 0.34, 34 * k, 2.6 * k, [1, 0.78, 0.36], 3.2)
    for (let i = 0; i < 7 + 5 * (k > 1.5); i++) { const v = (26 + r() * 62) * k, q = r(); this.put(0, t + 0.02 + i * 0.012, at(4 + i * 5 * k), [d.x * v + R() * 16 * k, R() * 12 * k + 3, d.z * v + R() * 16 * k], 13 + r() * 13, (6 + r() * 5) * k, (17 + r() * 17) * k, q < 0.5 ? [0.98, 0.93, 0.92] : [0.86, 0.82, 0.92], 0.82) } }
  /** where it lands */
  burst(t, p, k = 1) { const r = this.r, R = () => r() - 0.5; this.put(2, t, { x: p.x, y: p.y + 14, z: p.z }, [0, 20, 0], 0.26, 64 * k, 0, [1, 0.50, 0.20], 2.8)
    for (let i = 0; i < 9; i++) this.put(1, t + i * 0.02, { x: p.x + R() * 46, y: 5 + r() * 14, z: p.z + R() * 60 }, [R() * 34, 16 + r() * r() * 74 * k, R() * 34 + 7], 22 + r() * 20, 8 + r() * 6, (22 + r() * 26) * k, r() < 0.5 ? [0.80, 0.70, 0.74] : [0.66, 0.58, 0.70], 0.80)
    for (let i = 0; i < 11; i++) this.put(3, t, { x: p.x + R() * 24, y: 8 + r() * 10, z: p.z + R() * 24 }, [R() * 60, 26 + r() * 46 * k, R() * 60 + 14], 16, 0.9 + r() * 2.3, 0, [[0.9, 0.35, 0.4], [0.4, 0.6, 0.9], [0.95, 0.85, 0.7], [0.35, 0.3, 0.42], [0.62, 0.3, 0.28]][Math.floor(r() * 5)]) }
  /** out of a funnel: fine, slow, and a long way up */
  puff(t, p, k = 1) { const r = this.r; this.put(0, t, { x: p.x + (r() - 0.5) * 26, y: p.y, z: p.z + (r() - 0.5) * 18 }, [(r() - 0.5) * 4, 17 + r() * 9, (r() - 0.5) * 4], 34 + r() * 14, 9 + r() * 7, 30 + r() * 26, [0.80, 0.74, 0.84], 0.34 * k) }
  cloud(t, p, s, life = 150) { this.put(5, t, p, [0, 0, 0], life, s, s, [1, 0.97, 0.98], 0.34) }
}

/** gulls: motes with wings. Each flock circles a place of hers; up: 0 at rest, 1 when something has frightened them */
export function gulls(n) {
  const r = rng(5), g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0.5, 0, 0, -0.35, 0, 0, -0.1, 0.25, 1, 0.5, 0, 0, -0.1, 0.25, -1, -0.35, 0, 0], 3)); const a = [], b = []; for (let i = 0; i < n; i++) { const f = Math.floor(r() * 7), c = [[900, 210], [420, 190], [180, 330], [-150, 300], [-420, 260], [650, 190], [1100, 200]][f]; a.push(c[0] + (r() - 0.5) * 130, c[1] + r() * 36, (r() - 0.5) * 240 + 110, 40 + r() * 130); b.push(r() * 6.28, 0.14 + r() * 0.16, r(), r() < 0.5 ? 1 : -1) }
  g.setAttribute('iA', new T.InstancedBufferAttribute(new Float32Array(a), 4)); g.setAttribute('iB', new T.InstancedBufferAttribute(new Float32Array(b), 4)); g.instanceCount = n
  const m = new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ...U, up: { value: 0 }, at: { value: -1e4 } }, vertexShader: `${HEAD} attribute vec4 iA, iB; uniform float up; varying vec3 vW; varying float vS; void main(){ float t = uTime*iB.y*iB.w + iB.x; vec3 c = iA.xyz + vec3(0.0, up*(60.0 + 120.0*iB.z), up*50.0*iB.z); float R = iA.w*(1.0 + up*0.9); vec3 p = c + vec3(cos(t)*R, 10.0*sin(t*1.7 + iB.x), sin(t)*R*0.7); vec2 d = normalize(vec2(-sin(t), cos(t)*0.7))*iB.w; vec3 q = position*vec3(3.4, 1.0, 4.4); q.y = abs(position.z)*1.9*sin(uTime*(5.0 + 5.0*up) + iB.x*9.0); vec4 w = modelMatrix*vec4(p + vec3(q.x*d.x - q.z*d.y, q.y, q.x*d.y + q.z*d.x), 1.0); vW = w.xyz; vS = q.y; gl_Position = projectionMatrix*viewMatrix*w; }`, fragmentShader: `${HEAD} varying vec3 vW; varying float vS; void main(){ gl_FragColor = vec4(air(vec3(1.0)*(uSky*1.1 + uSunC*0.42), vW), 1.0); }` })); m.frustumCulled = false; m.up = (k) => { m.material.uniforms.up.value = k }; return m
}
export { WIND, col }
