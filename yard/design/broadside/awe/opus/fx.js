// fx.js: smoke, dust, fire, wreckage, cloud and gulls. Everything is a plain function of when it began, so a turn can be skipped to its end and the picture is right.
// Large things move slowly: wreckage falls at 9.8 a second a second from two hundred metres, and smoke takes half a minute to make up its mind.
import * as T from 'three'
import { U, HEAD, L } from './shade.js'
import { rng, col } from './form.js'

const N = 8000, WIND = [1.2, 0.8]
export class Fx extends T.Group {
  constructor() {
    super(); const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); this.a = {}; for (const k of ['iP', 'iV', 'iS', 'iC']) { const a = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4); a.setUsage(T.DynamicDrawUsage); g.setAttribute(k, a); this.a[k] = a } this.a.iP.array.fill(-1e6); this.k = 0; this.lo = N; this.hi = -1
    // kinds: 0 smoke, 1 dust that stands, 2 fire (light only), 3 wreckage, 4 a shot, 5 cloud
    const m = new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
      vertexShader: `${HEAD} attribute vec4 iP, iV, iS, iC; varying vec2 v; varying vec4 vC, vX; varying vec3 vW, vR, vU;
        void main(){ float age = uTime - iP.w, life = iV.w, a = age/life, k = iS.z; v = position.xy; vC = iC; if(age < 0.0 || a >= 1.0){ gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
          vec3 p = iP.xyz, w = vec3(${WIND[0].toFixed(1)}, 0.0, ${WIND[1].toFixed(1)}); float s = iS.x; vec3 R = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), Up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
          if(k < 0.5 || (k > 0.5 && k < 1.5)){ float d = k < 0.5 ? 1.5 : 0.75; p += iV.xyz*(1.0 - exp(-d*age))/d + w*max(0.0, age - 1.0)*(0.5 + 0.5*iS.w)*(k < 0.5 ? 1.0 : 0.35); p.y += k < 0.5 ? 1.1*age : 0.0; s = mix(iS.x, iS.y, 1.0 - exp(-age*(k < 0.5 ? 0.24 : 0.30))) + age*0.5; }
          else if(k < 2.5){ p += iV.xyz*age; s = iS.x*(0.55 + 0.45*a); } else if(k < 3.5){ p += iV.xyz*age; p.y -= 2.6*age*age; if(p.y < -330.0){ gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; } } else if(k < 4.5){ p += iV.xyz*age; }
          else { p.x += w.x*age*1.4; p.z += w.z*age*1.4; }
          float r = iS.w*6.28 + (k < 1.5 ? age*0.05*(iS.w - 0.5) : k > 2.5 && k < 3.5 ? age*(iS.w - 0.5)*9.0 : 0.0), c = cos(r), q = sin(r); vec2 o = vec2(v.x*c - v.y*q, v.x*q + v.y*c); vec3 W;
          if(k > 3.5 && k < 4.5){ vec3 d = normalize(iV.xyz), e = normalize(cameraPosition - p), n = normalize(cross(d, e)); W = p + d*v.x*iS.x + n*v.y*iS.y; } else if(k > 4.5){ W = p + (R*v.x*1.9 + vec3(0.0, 1.0, 0.0)*v.y*0.30)*s; } else W = p + (R*o.x + Up*o.y)*s;
          vR = R*c + Up*q; vU = -R*q + Up*c; vW = W; vX = vec4(k, a, iS.w, s); gl_Position = projectionMatrix*viewMatrix*vec4(W, 1.0); }`,
      fragmentShader: `${HEAD} varying vec2 v; varying vec4 vC, vX; varying vec3 vW, vR, vU;
        void main(){ float k = vX.x, a = vX.y, r = length(v); if(r > 1.0 && k < 2.5) discard;
          if(k > 1.5 && k < 2.5){ float core = 1.0 - smoothstep(0.10, 0.17, r*(1.0 + 2.2*a*a)), h = (exp(-r*r*5.0) - 0.0067)*0.42*(1.0 - a) + core*2.6; vec3 c = mix(vC.rgb, vec3(1.0, 0.97, 0.90), core)*h*vC.a*(1.0 - a*a*a); gl_FragColor = vec4(c, min(0.55, h*0.3)*(1.0 - a)); return; }
          if(k > 2.5 && k < 3.5){ if(abs(v.x)*(0.8 + vX.z*0.7) + abs(v.y)*(1.5 - vX.z*0.6) + abs(v.x + v.y)*0.3 > 1.0) discard; gl_FragColor = vec4(air(vC.rgb*(uSky + sunAt(morning(vW))*0.35) + flashes(vW, vec3(0.0, 1.0, 0.0))*vC.rgb, vW), 1.0); return; }
          if(k > 3.5 && k < 4.5){ float e = (1.0 - v.y*v.y)*smoothstep(-1.0, 0.6, v.x)*(1.0 - smoothstep(0.86, 1.0, v.x)); gl_FragColor = vec4(vC.rgb*e*vC.a, e*0.3); return; }
          // cotton with a grain: the noise is in metres, so a small puff has little of it and a cloud has a great deal
          vec2 q = v*vX.w*0.0019 + vX.z*vec2(7.1, 3.7); vec4 n = texture2D(uNoise, q), n2 = texture2D(uNoise, q*3.7 + 0.3), n3 = texture2D(uNoise, q*11.0 + uTime*0.004); float d = n.r*0.56 + n2.g*0.33 + n3.b*0.11;
          float cloud = step(4.5, k), e = (1.0 - r) + (d - 0.5)*(cloud > 0.5 ? 1.7 : 1.35), th = mix(0.10, 0.62, a*a*(1.0 - cloud)); float al = smoothstep(th, th + (cloud > 0.5 ? 0.55 : 0.75), e)*vC.a; al *= smoothstep(0.0, 0.10, a + (cloud > 0.5 ? 0.0 : 0.08))*(1.0 - smoothstep(0.55, 1.0, a)); al *= smoothstep(0.0, vX.w*0.55 + 4.0, vW.y + 330.0); if(al < 0.006) discard;
          vec3 N = normalize(vR*(v.x + (n2.r - 0.5)*1.1) + vU*(v.y + (n2.b - 0.5)*1.1) + cross(vR, vU)*sqrt(max(0.06, 1.0 - r*r))*0.8); float sl = smoothstep(-0.45, 0.9, dot(N, uSun)); vec3 c = vC.rgb*(mix(uLow, uSky, 0.5 + 0.5*N.y)*1.05 + sunAt(morning(vW))*sl*0.42*(k > 0.5 && k < 1.5 ? 1.1 : 1.0))*(0.78 + 0.44*d) + vC.rgb*flashes(vW, N)*0.85;
          gl_FragColor = vec4(air(c, vW)*al, al); }` })
    g.instanceCount = N; this.mesh = new T.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 8; this.add(this.mesh); this.r = rng(77)
  }
  put(kind, t, p, v, life, s0, s1, c, alpha = 1) { const i = this.k++ % N, j = i * 4, { iP, iV, iS, iC } = this.a; iP.array.set([p.x, p.y, p.z, t], j); iV.array.set([v[0], v[1], v[2], life], j); iS.array.set([s0, s1, kind, this.r()], j); iC.array.set([c[0], c[1], c[2], alpha], j); this.dirty = true }
  flush() { if (!this.dirty) return; this.dirty = false; for (const k in this.a) this.a[k].needsUpdate = true }

  /** a gun is let go at p towards d: light, the shot, and the smoke it throws out, which stands. k: 1 a gun of her side, 2 one of a turret */
  shot(t, p, d, k = 1, far = 900) { const r = this.r, R = () => r() - 0.5, at = (x) => ({ x: p.x + d.x * x, y: p.y + d.y * x, z: p.z + d.z * x }); // the light goes in after the smoke, or its own smoke would cover it
    for (let i = 0; i < 12; i++) { const v = (30 + r() * r() * 190) * k, q = r(); this.put(0, t + 0.02 + i * 0.012, at(4 + i * 9 * k), [d.x * v + R() * 26 * k, R() * 18 * k + 2, d.z * v + R() * 26 * k], 32 + r() * 26, (20 + r() * 18) * Math.min(k, 1.8), (85 + r() * 80) * Math.min(k, 1.8), q < 0.5 ? [1, 0.95, 0.90] : [0.88, 0.88, 0.97], 0.88) }
    this.put(2, t, at(20 * k), [d.x * 60, d.y * 60, d.z * 60], 0.50, 190 * k, 0, [1, 0.80, 0.52], 3.2); this.put(4, t, at(60 * k), [d.x * 260, d.y * 260, d.z * 260], 0.42, 150 * k, 20 * k, [1, 0.86, 0.62], 6.0); this.put(4, t, at(30), [d.x * far * 2.1, (d.y - 0.42) * far * 2.1, d.z * far * 2.1], 0.46, 150 * k, 6 * k, [1, 0.88, 0.66], 4.0) }
  /** where it lands: ice thrown up in threads, and a mist of it that takes half a minute to fall */
  burst(t, p, k = 1) { const r = this.r, R = () => r() - 0.5;     for (let i = 0; i < 9; i++) { const u = 70 + r() * 210; this.put(4, t + r() * 0.1, { x: p.x + R() * 90 * k, y: p.y, z: p.z + R() * 90 * k }, [R() * 60, u, R() * 60], 1.3 + r() * 0.9, (50 + u * 0.5) * k, (5 + r() * 9) * k, [0.82, 0.88, 1], 0.62) }
    for (let i = 0; i < 8; i++) this.put(1, t + i * 0.05, { x: p.x + R() * 150 * k, y: p.y + 6 + r() * 30, z: p.z + R() * 150 * k }, [R() * 60, 14 + r() * r() * 120 * k, R() * 60], 24 + r() * 22, (22 + r() * 18) * k, (90 + r() * 110) * k, r() < 0.5 ? [0.97, 0.97, 1] : [0.78, 0.84, 0.96], 0.34)
    for (let i = 0; i < 16; i++) this.put(3, t, { x: p.x + R() * 50, y: p.y + 8 + r() * 10, z: p.z + R() * 50 }, [R() * 150, 40 + r() * 110 * k, R() * 150], 18, 1.4 + r() * r() * r() * 8, 0, [[0.92, 0.95, 1], [0.7, 0.8, 0.95], [0.85, 0.82, 0.86]][Math.floor(r() * 3)]); this.put(2, t, { x: p.x, y: p.y + 24, z: p.z }, [0, 30, 0], 0.42, 170 * k, 0, [1, 0.88, 0.70], 2.8) }
  /** a small ship, or what is left of it */
  wreck(t, p, v) { const r = this.r, R = () => r() - 0.5; this.put(2, t, p, [0, 0, 0], 0.3, 95, 0, [1, 0.85, 0.6], 2.6); for (let i = 0; i < 46; i++) this.put(3, t, { x: p.x + R() * 80, y: p.y + R() * 24, z: p.z + R() * 60 }, [v[0] * 0.5 + R() * 90, 14 + R() * 60, v[2] * 0.5 + R() * 90], 14, 1.5 + r() * r() * 9, 0, [[0.95, 0.9, 0.8], [0.75, 0.25, 0.2], [0.3, 0.45, 0.5]][Math.floor(r() * 3)]); for (let i = 0; i < 12; i++) this.put(0, t + i * 0.03, { x: p.x + R() * 60, y: p.y + R() * 20, z: p.z + R() * 40 }, [v[0] * 0.3 + R() * 40, R() * 30, v[2] * 0.3 + R() * 40], 12 + r() * 9, 10 + r() * 8, 34 + r() * 26, [0.92, 0.88, 0.88], 0.6) }
  /** out of a funnel: fine, slow, and a long way up */
  puff(t, p, k = 1) { const r = this.r; this.put(0, t, { x: p.x + (r() - 0.5) * 26, y: p.y, z: p.z + (r() - 0.5) * 18 }, [(r() - 0.5) * 4, 17 + r() * 9, (r() - 0.5) * 4], 34 + r() * 14, 9 + r() * 7, 30 + r() * 26, [0.80, 0.74, 0.84], 0.34 * k) }
  cloud(t, p, s, life = 150) { this.put(5, t, p, [0, 0, 0], life, s, s, [1, 0.97, 0.98], 0.34) }
}

/** gulls: motes with wings. Each flock circles a place of hers; up: 0 at rest, 1 when something has frightened them */
export function gulls(n) {
  const r = rng(5), g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0.5, 0, 0, -0.35, 0, 0, -0.1, 0.25, 1, 0.5, 0, 0, -0.1, 0.25, -1, -0.35, 0, 0], 3)); const a = [], b = []; for (let i = 0; i < n; i++) { const f = Math.floor(r() * 7), c = [[900, 210], [420, 190], [180, 330], [-150, 300], [-420, 260], [650, 190], [1100, 200]][f]; a.push(c[0] + (r() - 0.5) * 130, c[1] + r() * 36, (r() - 0.5) * 240 + 110, 40 + r() * 130); b.push(r() * 6.28, 0.14 + r() * 0.16, r(), r() < 0.5 ? 1 : -1) }
  g.setAttribute('iA', new T.InstancedBufferAttribute(new Float32Array(a), 4)); g.setAttribute('iB', new T.InstancedBufferAttribute(new Float32Array(b), 4)); g.instanceCount = n
  const m = new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ...U, up: { value: 0 }, at: { value: -1e4 } }, vertexShader: `${HEAD} attribute vec4 iA, iB; uniform float up; varying vec3 vW; varying float vS; void main(){ float t = uTime*iB.y*iB.w + iB.x; vec3 c = iA.xyz + vec3(0.0, up*(60.0 + 120.0*iB.z), up*50.0*iB.z); float R = iA.w*(1.0 + up*0.9); vec3 p = c + vec3(cos(t)*R, 10.0*sin(t*1.7 + iB.x), sin(t)*R*0.7); vec2 d = normalize(vec2(-sin(t), cos(t)*0.7))*iB.w; vec3 q = position*vec3(3.4, 1.0, 4.4); q.y = abs(position.z)*1.9*sin(uTime*(5.0 + 5.0*up) + iB.x*9.0); vec4 w = modelMatrix*vec4(p + vec3(q.x*d.x - q.z*d.y, q.y, q.x*d.y + q.z*d.x), 1.0); vW = w.xyz; vS = q.y; gl_Position = projectionMatrix*viewMatrix*w; }`, fragmentShader: `${HEAD} varying vec3 vW; varying float vS; void main(){ gl_FragColor = vec4(air(vec3(1.0)*(uSky*1.1 + sunAt(morning(vW))*0.30), vW), 1.0); }` })); m.frustumCulled = false; m.up = (k) => { m.material.uniforms.up.value = k }; return m
}
export { WIND, col }
