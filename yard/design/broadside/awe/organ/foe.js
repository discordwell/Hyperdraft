// foe.js: the other ship. Six hundred metres of the newest there is. It crosses under her bow, fires at her, and touches her.
import * as T from 'three'
import { U, COMMON, half, HALF, clamp } from './look.js'
import { after, STEP } from './helm.js'

const PIECES = 11
function hullGeo() {
  // a needle in eleven slices, so that it can come apart; two thin blades; one light at the tail
  const p = [], n = [], k = [], add = (a, b, c, i, lamp = 0) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], q = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...q) || 1; for (const e of [a, b, c]) { p.push(...e); n.push(...q.map((x) => x / l)); k.push(i, lamp) } }
  const r = (x) => 0.42 * Math.pow(clamp((3.2 - x) / 6.2), 0.55) * Math.min(1, (x + 3.1) / 0.8 + 0.35), N = 8, S = PIECES * 2
  for (let i = 0; i < S; i++) { const x0 = -3 + i / S * 6.2, x1 = -3 + (i + 1) / S * 6.2; for (let j = 0; j < N; j++) { const a = j / N * 6.2832, b = (j + 1) / N * 6.2832, at = (x, t) => [x, Math.sin(t) * r(x) * 0.62, Math.cos(t) * r(x)]; add(at(x0, a), at(x1, a), at(x1, b), i >> 1); add(at(x0, a), at(x1, b), at(x0, b), i >> 1) } }
  for (const s of [1, -1]) { add([-2.4, 0, s * 0.3], [0.7, 0, s * 0.35], [-2.9, 0.12, s * 1.5], 2); add([-2.4, 0.04, s * 0.3], [-2.9, 0.16, s * 1.5], [0.7, 0.04, s * 0.35], 2); add([-1.4, 0.2, s * 0.1], [-2.6, 1.05, s * 0.28], [-2.9, 0.2, s * 0.1], 1) }
  for (let j = 0; j < N; j++) { const a = j / N * 6.2832, b = (j + 1) / N * 6.2832; add([-3.02, 0, 0], [-3.02, Math.sin(b) * 0.2, Math.cos(b) * 0.3], [-3.02, Math.sin(a) * 0.2, Math.cos(a) * 0.3], 0, 1) }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n), 3)); g.setAttribute('k', new T.BufferAttribute(new Float32Array(k), 2)); return g
}
export function makeFoe(scene, map) {
  const u = { ...U, uBroke: { value: -1 }, uKick: { value: new T.Vector3() } }
  const body = new T.Mesh(hullGeo(), new T.ShaderMaterial({ uniforms: u, side: T.DoubleSide, vertexShader: `attribute vec2 k; varying vec3 vP, vN, vL; varying float vK, vA; uniform float uBroke; uniform vec3 uKick; ${COMMON}
    void main(){ vec3 p = position, n = normal; vA = uBroke; if(uBroke >= 0.0){ float h = hash(vec2(k.x*3.7, 1.3)), h2 = hash(vec2(k.x*1.9, 7.1)), a = uBroke*(0.25 + 1.1*h)*(h2 > 0.5 ? 1.0 : -1.0); vec3 c = vec3(-3.0 + (k.x + 0.5)*0.563, 0.0, 0.0); vec3 ax = normalize(vec3(h - 0.5, h2 - 0.5, fract(h*7.0) - 0.5)); p -= c; p = p*cos(a) + cross(ax, p)*sin(a) + ax*dot(ax, p)*(1.0 - cos(a)); n = n*cos(a) + cross(ax, n)*sin(a) + ax*dot(ax, n)*(1.0 - cos(a)); float g = 1.0 - exp(-uBroke*0.7); p += c + vec3((h - 0.5)*9.0, h2*3.2, (fract(h2*5.0) - 0.5)*9.0)*g; }
      vL = position; vec4 w = modelMatrix*vec4(p, 1.0); if(uBroke >= 0.0) w.xyz += uKick*(1.0 - exp(-uBroke*0.45))*2.2; vP = w.xyz; vN = mat3(modelMatrix)*n; vK = k.y; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `varying vec3 vP, vN, vL; varying float vK, vA; ${COMMON} void main(){ vec3 N = normalize(vN), V = normalize(uEye - vP); if(dot(N, V) < 0.0) N = -N; vec3 q = (uShipInv*vec4(vP, 1.0)).xyz; vec3 al = vec3(0.10,0.13,0.20); vec3 R = reflect(-V, N); vec3 c = al*(vec3(1.0,0.74,0.48)*3.4*max(dot(N, uSun), 0.0)*moons(vP.xz) + mix(vec3(0.09,0.10,0.2), vec3(0.16,0.22,0.44), N.y*0.5 + 0.5)) + air(vec3(R.x, abs(R.y), R.z))*0.35; c += vec3(1.0,0.64,0.30)*full(q, 14.0)*3.0; float live = vA < 0.0 ? 1.0 : exp(-vA*2.0); c += vec3(0.75,0.95,1.0)*(vK*7.0 + 1.3*step(0.93, fract(vL.x*2.7))*step(0.08, abs(vL.z)))*live; if(vA >= 0.0) c += vec3(1.0,0.45,0.15)*exp(-vA*1.4)*2.6; gl_FragColor = vec4(haze(c, vP), 1.0); }` }))
  // its light on the ice behind it, its shots, and the sparks of its end
  const N = 26, tg = new T.InstancedBufferGeometry(); tg.setAttribute('position', new T.BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]), 3)); tg.setIndex([0, 1, 2, 0, 2, 3]); const a = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4), b = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4), c = new T.InstancedBufferAttribute(new Float32Array(N * 3), 3); for (const x of [a, b, c]) x.setUsage(T.DynamicDrawUsage); tg.setAttribute('a', a); tg.setAttribute('b', b); tg.setAttribute('c', c); tg.instanceCount = N
  const lines = new T.Mesh(tg, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, vertexShader: `attribute vec4 a, b; attribute vec3 c; varying vec2 vQ; varying vec3 vC; ${COMMON} void main(){ vQ = position.xy; vC = c; vec3 p = mix(a.xyz, b.xyz, position.x), d = b.xyz - a.xyz; float px = length(p - uEye)/uPx; vec3 w = normalize(cross(d + 1e-4, p - uEye)); p += w*position.y*max(a.w, px*0.9)*(b.w > 0.0 ? 1.0 : 0.0); gl_Position = projectionMatrix*viewMatrix*vec4(p, 1.0); }`, fragmentShader: 'varying vec2 vQ; varying vec3 vC; void main(){ gl_FragColor = vec4(vC*exp(-vQ.y*vQ.y*4.0)*vQ.x, 1.0); }' }))
  const M = 150, sg = new T.BufferGeometry(), sd = new Float32Array(M * 3); for (let i = 0; i < M * 3; i++) sd[i] = Math.random() * 2 - 1; sg.setAttribute('position', new T.BufferAttribute(sd, 3)); const su = { ...U, uAt: { value: new T.Vector3() }, uAge: { value: -1 }, uBig: { value: 1 } }
  const sparks = new T.Points(sg, new T.ShaderMaterial({ uniforms: su, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: `uniform vec3 uAt; uniform float uAge, uBig; varying float vK; ${COMMON} void main(){ vec3 d = normalize(position + 0.001); float s = 0.3 + abs(position.x*position.y)*2.2; vec3 p = uAt + d*vec3(1.0,0.7,1.0)*s*9.0*uBig*(1.0 - exp(-uAge*1.1)); vK = exp(-uAge*(1.0 + abs(position.z)*1.6)); float l = length(p - uEye); gl_PointSize = clamp(0.14*uPx/l, 1.2, 4.0); gl_Position = projectionMatrix*viewMatrix*vec4(p, 1.0); }`, fragmentShader: 'varying float vK; void main(){ vec2 q = gl_PointCoord - 0.5; gl_FragColor = vec4(vec3(1.0,0.66,0.34)*vK*2.4*smoothstep(0.25, 0.0, dot(q, q)), 1.0); }' }))
  for (const m of [body, lines, sparks]) { m.frustumCulled = false; scene.add(m) } lines.renderOrder = 42; sparks.renderOrder = 43; sparks.visible = false
  const f = { on: false, x: 0, z: 0, h: 0, v: 13, broke: -1, wait: 5, side: 1, shot: 0 }, bolts = [], wake = []
  const into = (s, x, z) => { const c = Math.cos(s.h), q = Math.sin(s.h), dx = x - s.x, dz = z - s.z; return [dx * c + dz * q, -dx * q + dz * c] }, out = (s, x, z) => { const c = Math.cos(s.h), q = Math.sin(s.h); return [s.x + x * c - z * q, s.z + x * q + z * c] }
  return {
    f, body,
    /** what it did in this step: '', 'shot', 'touched' or 'gone' */
    step(dt, s, rows) {
      let did = ''; for (const o of bolts) o.t += dt; while (bolts.length && bolts[0].t > 0.9) bolts.shift()
      if (!f.on) { f.wait -= dt; if (f.wait <= 0) { const p = after(s, Math.round(12 / STEP));[f.x, f.z] = out(p, 150, 135 * f.side); const t = out(p, 72, 0); f.h = Math.atan2(t[1] - f.z, t[0] - f.x); f.on = true; f.broke = -1; f.shot = 0; f.out = 0; wake.length = 0; u.uBroke.value = -1 } return did }
      if (f.broke >= 0) { f.broke += dt; u.uBroke.value = f.broke; su.uAge.value = f.broke; if (f.broke > 9) { f.on = false; f.wait = 7; f.side = Math.random() < 0.72 ? 1 : -1 } return did }
      const far = Math.hypot(...into(s, f.x, f.z)), eta = clamp((far - 72) / f.v, 0, 12), [tx, tz] = out(after(s, Math.round(eta / STEP / 6) * 6), 71, 0); f.out += dt
      if (f.out < 9.5) { let e = Math.atan2(tz - f.z, tx - f.x) - f.h; e = Math.atan2(Math.sin(e), Math.cos(e)); f.h += clamp(e, -0.5 * dt, 0.5 * dt) }
      f.x += Math.cos(f.h) * f.v * dt; f.z += Math.sin(f.h) * f.v * dt; const [lx, lz] = into(s, f.x, f.z)
      f.shot -= dt; if (f.shot < 0 && far < 150 && f.out < 14) { f.shot = 0.42; const hx = clamp(lx - 10 - Math.random() * 45, -50, 66), hz = Math.sign(lz) * (half(hx) - 1.2), [wx, wz] = out(s, hx, hz); bolts.push({ t: 0, a: [f.x + Math.cos(f.h) * 3, 0.9, f.z + Math.sin(f.h) * 3], b: [wx, 3 + Math.random() * 5, wz] }); did = 'shot' }
      wake.unshift([f.x, f.z]); if (wake.length > 90) wake.pop()
      const end = (kick, big) => { f.broke = 0; u.uKick.value.set(...kick); su.uAt.value.set(f.x, 0.8, f.z); su.uBig.value = big }
      for (const w of rows) if (w.age >= 0 && w.age < 4.5) { const [rx, rz] = into(w.pose, f.x, f.z), z = rz * w.side; if (z > 0 && z < 128 && rx > -70 && rx < 64 && w.age > 3.1 * (58 - rx) / 122 + Math.min(0.9, z / 160)) { const [a0, b0] = out({ x: 0, z: 0, h: w.pose.h }, 0, w.side); end([a0 * 34, 5, b0 * 34], 2.6); return 'gone' } }
      if (Math.max(Math.abs(lz) - half(lx), Math.abs(lx) - HALF) < 0.6) { const [a0, b0] = out({ x: 0, z: 0, h: s.h }, -5, Math.sign(lz || 1) * 4); end([a0, 0.5, b0], 1); return 'touched' }
      if (f.out > 26) { f.on = false; f.wait = 5; f.side = -f.side } return did
    },
    draw(t) {
      body.visible = f.on; if (f.on) { const y = 0.7 + Math.sin(t * 1.3) * 0.08; body.matrixAutoUpdate = false; body.matrix.makeRotationY(-f.h).setPosition(f.x, y, f.z); body.matrixWorldNeedsUpdate = true } sparks.visible = f.on && f.broke >= 0 && f.broke < 5
      map.foe.set(f.x, f.z, 0.7, f.on && f.broke < 0 ? 0.8 : 0); const set = (i, A, B, wa, C) => { a.setXYZW(i, ...A, wa); b.setXYZW(i, ...B, 1); c.setXYZ(i, ...C) }; for (let i = 0; i < N; i++) b.setW(i, 0)
      if (f.on && f.broke < 0) { const at = wake[Math.min(wake.length - 1, 75)]; if (at) set(0, [at[0], 0.6, at[1]], [f.x - Math.cos(f.h) * 3, 0.7, f.z - Math.sin(f.h) * 3], 0.16, [0.55, 0.95, 1.5]) }
      bolts.slice(-12).forEach((o, i) => { const q = Math.min(1, o.t / 0.42), L = (k) => o.a.map((v, j) => v + (o.b[j] - v) * k); if (o.t < 0.42) set(1 + i, L(Math.max(0, q - 0.12)), L(q), 0.07, [0.7, 1.6, 2.4]); else { const k = Math.exp(-(o.t - 0.42) * 9), e = o.b; set(1 + i, [e[0], e[1] - 0.3, e[2]], [e[0], e[1] + 0.35, e[2]], 0.35, [1.6 * k, 1.9 * k, 2.4 * k]) } })
      a.needsUpdate = b.needsUpdate = c.needsUpdate = true
    },
  }
}
