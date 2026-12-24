// fx.js: what moves about her and what her guns do. Everything is drawn by instances or points, and its motion is worked
// out in the shader from the time alone, so that any instant can be shown at once.
import * as T from 'three'
import { U, COMMON, rng, lerp, half, ROLL, BOWGUN, STERNGUN, bodyMat } from './look.js'
import { Geo, M } from './her.js'

const add = { transparent: true, depthWrite: false, blending: T.AdditiveBlending }
const soft = { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor }
export const F = { uRow: { value: [new T.Matrix4(), new T.Matrix4()] }, uFlock: { value: -99 }, uSide: { value: 0 }, uVeil: { value: new T.Vector2(1, 1) } }
const uni = () => ({ ...U, ...F })
export const REACH = 118

// ---------------------------------------------------------------- the shots: a mouth of fire, and a column of light through the ice
export function shots(guns) {
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0, -1, -1, 1, 1, -1, 1, 1, 1, 1, -1, 1, 1]), 3)); g.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7])
  g.setAttribute('at', new T.InstancedBufferAttribute(new Float32Array(guns.flatMap((q) => [q.x, q.y + q.L * 0.05, q.z + q.s * q.L * 0.92, q.phase])), 4)); g.setAttribute('sd', new T.InstancedBufferAttribute(new Float32Array(guns.flatMap((q, i) => [q.s, q.L, (i * 0.618) % 1])), 3)); g.instanceCount = guns.length
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: uni(), ...add, side: T.DoubleSide, vertexShader: `attribute vec4 at; attribute vec3 sd; varying vec2 vQ; varying vec4 vK; ${COMMON}
    void main(){ float t = sd.x > 0.0 ? uGuns.x : uGuns.y, a = t - at.w*${ROLL.toFixed(2)} - sd.z*0.05; vK = vec4(a, position.z, sd.z, sd.y); vQ = position.xy; if(a < 0.0 || a > 2.2){ gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
      vec3 o = (uShip*vec4(at.xyz, 1.0)).xyz, d = normalize(mat3(uShip)*vec3(0.0, -0.004, sd.x)); vec3 p;
      if(position.z < 0.5){ float len = ${REACH.toFixed(1)}*min(1.0, a/0.11)*(0.9 + 0.2*sd.z); p = o + d*position.x*len; vec3 w = normalize(cross(d, p - uEye)); float wide = (0.10 + a*0.55 + position.x*0.35)*(0.6 + sd.y*0.07); float px = length(p - uEye)/uPx; p += w*position.y*max(wide, px*0.8); }
      else { vec3 f = normalize(o - uEye), r = normalize(cross(f, vec3(0.0,1.0,0.0))), u = cross(r, f); float s = sd.y*(0.30 + 0.62*(1.0 - exp(-a*9.0))); p = o + d*sd.y*0.18*a + (r*position.x + u*position.y)*s - f*0.5; }
      gl_Position = projectionMatrix*viewMatrix*vec4(p, 1.0); }`,
    fragmentShader: `varying vec2 vQ; varying vec4 vK; void main(){ float a = vK.x; vec3 c; if(vK.y < 0.5){ float e = exp(-a*8.0) + 0.05*exp(-a*2.0); float core = exp(-vQ.y*vQ.y*7.0), thin = exp(-vQ.y*vQ.y*60.0); c = (vec3(1.0,0.58,0.22)*core*0.55 + vec3(1.0,0.90,0.70)*thin*1.6)*e*(1.0 - 0.75*vQ.x)*smoothstep(1.0, 0.86, vQ.x)*1.1; }
      else { float r = length(vQ), an = atan(vQ.y, vQ.x); float e = exp(-a*6.5); float ray = 0.6 + 0.4*sin(an*7.0 + vK.z*40.0)*sin(an*3.0 + vK.z*17.0); c = vec3(1.0,0.52,0.18)*pow(max(0.0, 1.0 - r), 2.4)*ray*e*1.15 + vec3(1.0,0.84,0.58)*exp(-r*r*34.0)*e*2.6; } gl_FragColor = vec4(c, 1.0); }` }))
  m.frustumCulled = false; m.renderOrder = 40; return m
}

// ---------------------------------------------------------------- the row itself, thrown up: a curtain of ice, sheet behind sheet, and its grains
const RISE = `float born(vec2 q){ float ph = (${BOWGUN.toFixed(1)} - q.x)/${(BOWGUN - STERNGUN).toFixed(1)}; return ${ROLL.toFixed(2)}*ph - log(max(0.02, 1.0 - q.y/${(REACH + 4).toFixed(1)}))/3.2; }`
export function curtain(side) {
  const at = side > 0 ? 0 : 1, group = new T.Group(), r = rng(side > 0 ? 21 : 22), N = 26000, d = new Float32Array(N * 4), k = new Float32Array(N * 3)
  for (let i = 0; i < N; i++) { const x = lerp(STERNGUN - 4, BOWGUN + 4, r()), edge = r(), z = edge < 0.30 ? REACH * (0.90 + 0.16 * r()) : REACH * Math.pow(r(), 0.8); d.set([x, z, r(), r()], i * 4); k.set([r() * 2 - 1, Math.pow(r(), 2.2), r() * 2 - 1], i * 3) }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(k, 3)); g.setAttribute('seed', new T.BufferAttribute(d, 4)); const u = { ...uni(), uSide: { value: side } }
  const pts = new T.Points(g, new T.ShaderMaterial({ uniforms: u, ...soft, vertexShader: `attribute vec4 seed; varying vec4 vC; uniform mat4 uRow[2]; uniform float uSide; uniform vec2 uVeil; ${COMMON} ${RISE}
    void main(){ float t = uSide > 0.0 ? uGuns.x : uGuns.y, a = t - born(seed.xy) - seed.z*0.25; gl_PointSize = 1.0; if(a < 0.0 || t > 26.0){ gl_Position = vec4(2.0,2.0,2.0,1.0); vC = vec4(0.0); return; }
      float up = 4.0 + 26.0*position.y, y = up*(1.0 - exp(-a*0.62)) - 0.010*a*a*up; vec3 l = vec3(seed.x + position.x*(1.0 + a*0.5), max(y, -1.0), 0.0); l.z = uSide*(halfw(clamp(seed.x, -79.0, 79.0)) + 5.0 + seed.y + position.z*(1.0 + a*0.35)); float n = soft(vec2(l.x/7.0, l.y/6.0 - uT*0.1)) - 0.5; l.x += n*a*2.2;
      vec4 w = uRow[${at}]*vec4(l, 1.0); float far = length(w.xyz - uEye); float s = (0.05 + 0.16*seed.w*seed.w)*uPx/far, size = clamp(s, 1.0, 7.0); gl_PointSize = size; float hot = exp(-a*2.6); vec3 q = (uShipInv*w).xyz;
      vec3 c = vec3(1.0,0.76,0.55)*0.62*moons(w.xz)*(0.35 + 0.65*smoothstep(1.0, 9.0, y)) + vec3(0.16,0.24,0.52)*0.8; c += vec3(1.0,0.62,0.28)*(hot*2.6 + full(q, 16.0)*2.6); c = haze(c, w.xyz); float al = min(1.0, s*s/(size*size) + 0.12)*exp(-a*0.13)*smoothstep(24.0, 15.0, t)*(0.45 + 0.55*seed.w)*(uSide > 0.0 ? uVeil.x : uVeil.y); vC = vec4(c*al, al*0.85); gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: 'varying vec4 vC; void main(){ vec2 q = gl_PointCoord - 0.5; float k = smoothstep(0.25, 0.10, dot(q, q)); gl_FragColor = vC*k; }' }))
  const S = 14, sheet = new T.InstancedBufferGeometry(), p = new T.PlaneGeometry(1, 1, 64, 1).translate(0.5, 0.5, 0); sheet.index = p.index; sheet.setAttribute('position', p.attributes.position); sheet.setAttribute('row', new T.InstancedBufferAttribute(new Float32Array(Array.from({ length: S }, (_, i) => [(i + 0.6) / S, r()]).flat()), 2)); sheet.instanceCount = S
  const veil = new T.Mesh(sheet, new T.ShaderMaterial({ uniforms: u, ...soft, side: T.DoubleSide, vertexShader: `attribute vec2 row; varying vec3 vP; varying vec4 vS; uniform mat4 uRow[2]; uniform float uSide; ${COMMON} ${RISE}
    void main(){ float t = uSide > 0.0 ? uGuns.x : uGuns.y; float x = mix(${(STERNGUN - 6).toFixed(1)}, ${(BOWGUN + 6).toFixed(1)}, position.x), z = row.x*${REACH.toFixed(1)}, a = t - born(vec2(x, z)); float top = (24.0 + 14.0*row.x)*(1.0 - exp(-max(a, 0.0)*0.42)); z += (soft(vec2(x/21.0 + row.y*50.0, row.y*9.0)) - 0.5)*13.0 + (soft(vec2(x/6.0 + row.y*50.0, 3.0)) - 0.5)*3.0; vec4 w = uRow[${at}]*vec4(x, position.y*top - 0.6, uSide*(halfw(clamp(x, -79.0, 79.0)) + 5.0 + z), 1.0); vP = w.xyz; vS = vec4(x, position.y, a, row.y); gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `varying vec3 vP; varying vec4 vS; uniform float uSide; uniform vec2 uVeil; ${COMMON}
    void main(){ float a = vS.z, t = uSide > 0.0 ? uGuns.x : uGuns.y; if(a < 0.0 || t > 26.0) discard; float X = vS.x + (soft(vec2(vS.x/16.0 + vS.w*31.0, vS.y*2.0 - uT*0.05)) - 0.5)*7.0;
      float fold = soft(vec2(X/5.2 + vS.w*60.0, vS.y*0.7))*0.50 + soft(vec2(X/1.9 + vS.w*90.0, vS.y*1.2 + 7.0))*0.32 + soft(vec2(X/0.62, vS.y*2.5 - uT*0.04 + 3.0))*0.18; float ends = soft(vec2(X/11.0 + vS.w*17.0, 4.5))*0.62 + soft(vec2(X/3.1 + vS.w*40.0, 9.5))*0.38;
      float top = 1.0 - smoothstep(0.10 + ends*0.55, 0.45 + ends*0.60, vS.y); float al = top*smoothstep(0.22, 0.86, fold)*(1.0 - exp(-a*2.2))*exp(-a*0.15)*smoothstep(25.0, 13.0, t)*(0.42 - 0.22*vS.y)*(uSide > 0.0 ? uVeil.x : uVeil.y); al *= smoothstep(${(STERNGUN - 6).toFixed(1)}, ${(STERNGUN + 2).toFixed(1)}, vS.x)*smoothstep(${(BOWGUN + 6).toFixed(1)}, ${(BOWGUN - 3).toFixed(1)}, vS.x);
      vec3 q = (uShipInv*vec4(vP, 1.0)).xyz; vec3 c = vec3(1.0,0.74,0.54)*0.85*moons(vP.xz)*(0.35 + 0.65*vS.y) + vec3(0.13,0.21,0.50)*0.9; c += vec3(1.0,0.60,0.28)*(exp(-a*2.2)*1.7 + full(q, 18.0)*3.4); c = haze(c, vP); gl_FragColor = vec4(c*al, al); }` }))
  for (const m of [veil, pts]) { m.frustumCulled = false; group.add(m) } veil.renderOrder = 30; pts.renderOrder = 31; group.visible = false; return group
}

// ---------------------------------------------------------------- ice: the ring seen close is made of pieces, from a cottage to a cathedral square
export function ice(n = 2600) {
  const g = new T.InstancedBufferGeometry(), b = new T.IcosahedronGeometry(1, 0), r = rng(8); g.setAttribute('position', b.attributes.position); g.setAttribute('normal', b.attributes.normal)
  g.setAttribute('seed', new T.InstancedBufferAttribute(new Float32Array(Array.from({ length: n }, () => [r(), r(), r(), r()]).flat()), 4)); g.instanceCount = n
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: uni(), vertexShader: `attribute vec4 seed; varying vec3 vP, vN; varying float vF; ${COMMON}
    void main(){ float E = 260.0; vec2 c = uEye.xz + normalize(uShip[0].xz)*105.0, p = c + mod(seed.xy*E - c + E*0.5, E) - E*0.5; vec2 e = abs(p - c)/(E*0.5); vF = 1.0 - smoothstep(0.8, 1.0, max(e.x, e.y)); vec2 mm = (p - uMapAt.xy)/uMapAt.z + 0.5; float left = texture2D(uMap, mm).r; float s = (0.018 + 0.11*pow(seed.z, 5.0))*vF*smoothstep(0.25, 0.8, left); vec3 l = position*s*(0.75 + 0.5*vec3(seed.w, seed.z, fract(seed.w*7.0))); float a = uT*0.05*(seed.w - 0.5) + seed.x*40.0; l.xz = mat2(cos(a), sin(a), -sin(a), cos(a))*l.xz; vN = normal; vN.xz = mat2(cos(a), sin(a), -sin(a), cos(a))*vN.xz;
      vP = vec3(p.x, (seed.w - 0.42)*1.6, p.y) + l; gl_Position = projectionMatrix*viewMatrix*vec4(vP, 1.0); }`,
    fragmentShader: `varying vec3 vP, vN; varying float vF; ${COMMON} void main(){ vec3 N = normalize(vN), q = (uShipInv*vec4(vP, 1.0)).xyz; vec3 c = vec3(0.42,0.46,0.58)*(vec3(1.0,0.72,0.50)*1.7*max(dot(N, uSun), 0.0)*moons(vP.xz) + mix(vec3(0.07,0.10,0.24), vec3(0.15,0.21,0.43), N.y*0.5 + 0.5) + vec3(1.0,0.66,0.34)*full(q, 14.0)*3.0); gl_FragColor = vec4(haze(c, vP), 1.0); }` }))
  m.frustumCulled = false; m.renderOrder = 11; return m
}

// ---------------------------------------------------------------- small craft: they live about her in flocks, and go up when she stirs
export function motes(n = 1100) {
  const g = new T.BufferGeometry(), r = rng(9), a = new Float32Array(n * 3), b = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const f = i % 22; a.set([r(), r(), r()], i * 3); b.set([f / 22, (f * 0.618) % 1, (f * 0.377) % 1, r()], i * 4) }
  g.setAttribute('position', new T.BufferAttribute(a, 3)); g.setAttribute('flock', new T.BufferAttribute(b, 4))
  const m = new T.Points(g, new T.ShaderMaterial({ uniforms: uni(), ...soft, vertexShader: `attribute vec4 flock; varying vec4 vC; uniform float uFlock; ${COMMON}
    void main(){ float up = uT - uFlock, go = smoothstep(0.0, 3.5, up - flock.x*1.2)*exp(-max(0.0, up - 4.0)*0.10); float w = 0.10 + 0.10*flock.y, t = uT*w + flock.z*40.0; float X = mix(-64.0, 60.0, flock.x), side = flock.y > 0.5 ? 1.0 : -1.0; vec3 c = vec3(X + sin(t)*9.0, 6.0 + flock.z*5.0 + go*9.0*flock.y, side*(halfw(X)*0.75 + 4.0*sin(t*1.7)) );
      float lag = position.x*2.4; vec3 q = vec3(sin(t - lag*0.2)*4.0, sin(uT*0.9 + position.y*9.0)*0.35, cos(t*1.3 - lag*0.2)*4.0)*(0.5 + go*0.8) + (position - 0.5)*vec3(4.5, 1.6, 3.2)*(1.0 + go*1.4); vec4 l = uShip*vec4(c + q, 1.0); float far = length(l.xyz - uEye), s = 0.16*uPx/far, size = clamp(s, 1.0, 5.0); gl_PointSize = size; float beat = 0.7 + 0.3*sin(uT*7.0 + flock.w*40.0); float al = min(1.0, s*s/(size*size) + 0.15)*0.9; vec3 col = mix(vec3(0.95,0.90,0.84), vec3(1.0,0.72,0.36), step(0.8, flock.w))*beat; vC = vec4(haze(col, l.xyz)*al, al); gl_Position = projectionMatrix*viewMatrix*l; }`,
    fragmentShader: 'varying vec4 vC; void main(){ vec2 q = gl_PointCoord - 0.5; gl_FragColor = vC*smoothstep(0.25, 0.08, dot(q, q)); }' }))
  m.frustumCulled = false; m.renderOrder = 25; return m
}

// ---------------------------------------------------------------- her attendants: white liners, three hundred metres each, in line on her port side
export const linerGeo = () => {
  const g = new Geo(), box = (x0, x1, y0, y1, w, m, o = 1) => { const f = (a, b, c, d, n, L, H) => g.quad(a, b, c, d, n, [[0, y0], [L, y0], [L, y0 + H], [0, y0 + H]], m, o), h = y1 - y0, l = x1 - x0; f([x0, y0, w], [x1, y0, w], [x1, y1, w], [x0, y1, w], [0, 0, 1], l, h); f([x1, y0, -w], [x0, y0, -w], [x0, y1, -w], [x1, y1, -w], [0, 0, -1], l, h); f([x1, y0, w], [x1, y0, -w], [x1, y1, -w], [x1, y1, w], [1, 0, 0], w * 2, h); f([x0, y0, -w], [x0, y0, w], [x0, y1, w], [x0, y1, -w], [-1, 0, 0], w * 2, h); g.quad([x0, y1, w], [x1, y1, w], [x1, y1, -w], [x0, y1, -w], [0, 1, 0], [[0, 0], [l, 0], [l, 1], [0, 1]], M.slate, 1) }
  const plan = (x) => 0.17 * Math.min(1, Math.sqrt((x + 1.5) / 0.35 + 0.02)) * Math.pow(Math.max(0, 1 - Math.pow(Math.max(0, x) / 1.5, 2.4)), 0.8), X = Array.from({ length: 15 }, (_, i) => -1.5 + i / 14 * 3)
  for (let i = 0; i < 14; i++) for (const s of [1, -1]) { const a = X[i], b = X[i + 1], p = plan(a), q = plan(b), n = [(p - q) / (b - a), 0.1, s]; g.quad([a, -0.16, s * p * 0.6], [b, -0.16, s * q * 0.6], [b, 0.20, s * q], [a, 0.20, s * p], n, [[a, 0], [b, 0], [b, 0.36], [a, 0.36]], M.house, 0.95); g.quad([a, 0.20, s * p], [b, 0.20, s * q], [b, 0.20, 0], [a, 0.20, 0], [0, 1, 0], [[a, 0], [b, 0], [b, 1], [a, 1]], M.ivory) }
  box(-1.0, 0.75, 0.20, 0.27, 0.125, M.house); box(-0.85, 0.62, 0.27, 0.34, 0.105, M.house); box(-0.6, 0.55, 0.34, 0.40, 0.08, M.house); for (const x of [-0.42, -0.02, 0.36]) g.turn(x, 0, 0.40, [[0.075, 0, M.gilt], [0.070, 0.22, M.velvet], [0.070, 0.27, M.velvet], [0, 0.27, M.lacquer]], 10)
  return g.bake()
}
export const LINERS = 22, FERRIES = 7 // eight on the ice to port, eight in line over the ice to starboard, six in her own harbour
export function liners() { const m = new T.InstancedMesh(linerGeo(), bodyMat('LINER'), LINERS + FERRIES); m.frustumCulled = false; return m }

// ---------------------------------------------------------------- a sea-mark at every corner of the grid, two kilometres apart: even steps out to where they are lost
export function marks(n = 34) {
  const g = new T.BufferGeometry(), a = new Float32Array(n * n * 3); for (let i = 0; i < n * n; i++) a.set([i % n - n / 2, 0, Math.floor(i / n) - n / 2], i * 3); g.setAttribute('position', new T.BufferAttribute(a, 3))
  const m = new T.Points(g, new T.ShaderMaterial({ uniforms: uni(), ...add, vertexShader: `varying float vK; ${COMMON}
    void main(){ vec2 p = (floor(uMapAt.xy/20.0 + 0.5) + position.xz)*20.0; vec3 w = vec3(p.x, 1.1, p.y); vec2 mm = (p - uMapAt.xy)/uMapAt.z + 0.5; float left = mm.x > 0.0 && mm.x < 1.0 && mm.y > 0.0 && mm.y < 1.0 ? texture2D(uMap, mm).r : 1.0; vec3 q = (uShipInv*vec4(w, 1.0)).xyz; float off = max(abs(q.z) - halfw(clamp(q.x, -80.0, 80.0)), abs(q.x) - 80.0); float l = length(w - uEye), s = 0.20*uPx/l, size = max(s, 1.7); gl_PointSize = size*2.4; vK = smoothstep(0.55, 0.9, left)*step(3.0, off)*min(1.0, s*s/(size*size) + 0.35)*exp(-l*0.0035)*(0.62 + 0.38*sin(uT*1.1 - dot(p, vec2(0.031, 0.047)))); gl_Position = projectionMatrix*viewMatrix*vec4(w, 1.0); }`,
    fragmentShader: 'varying float vK; void main(){ vec2 q = gl_PointCoord - 0.5; float d = dot(q, q)*4.0; gl_FragColor = vec4(vec3(0.80,0.93,1.0)*vK*(2.6*exp(-d*22.0) + 0.35*exp(-d*4.0)), 1.0); }' }))
  m.frustumCulled = false; m.renderOrder = 26; return m
}
// ---------------------------------------------------------------- the tram behind the pipes: seven lit cars, a stop at every pipe
export function trams(per = 11, cars = 9) {
  const list = []; for (const s of [1, -1]) for (const d of [1, -1]) for (let i = 0; i < per; i++) for (let c = 0; c < cars; c++) list.push(i / per + (d > 0 ? 0 : 0.04), c, s * (d > 0 ? 1 : 1.0001), d)
  const g = new T.BufferGeometry(), a = new Float32Array(list), pos = new Float32Array(a.length / 4 * 3); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('car', new T.BufferAttribute(a, 4))
  const m = new T.Points(g, new T.ShaderMaterial({ uniforms: uni(), ...add, vertexShader: `attribute vec4 car; varying float vK; ${COMMON}
    void main(){ float x = mod(car.x*134.0 + car.w*(uT*0.62 - car.y*0.17), 134.0) - 72.0, k = min(1.0, halfw(x)/9.5), s = sign(car.z); vec4 w = uShip*vec4(x, 3.68, s*(halfw(x) - (car.w > 0.0 ? 3.75 : 4.02)*k), 1.0); float l = length(w.xyz - uEye); w.xyz += (uEye - w.xyz)/l*0.1; float px = 0.075*uPx/l, size = max(px, 1.5); gl_PointSize = size; vK = min(1.0, px*px/(size*size) + 0.2)*exp(-l*0.003)*smoothstep(-72.0, -66.0, x)*smoothstep(62.0, 56.0, x); gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: 'varying float vK; void main(){ gl_FragColor = vec4(vec3(1.0,0.86,0.58)*vK*2.6, 1.0); }' }))
  m.frustumCulled = false; m.renderOrder = 22; return m
}

// ---------------------------------------------------------------- people: at the foot of the pipes, along the tram, at the rail over the town. A metre eighty each.
export function people(n = 7000) {
  const g = new T.BufferGeometry(), r = rng(31), a = new Float32Array(n * 3), b = new Float32Array(n * 4); let x = -70, knot = 0
  for (let i = 0; i < n; i++) { if (r() < 0.16) { knot = -70 + r() * 128 } const rail = r() < 0.5, walk = r() < 0.6; a.set([walk ? -70 + r() * 128 : knot + (r() + r() - 1) * 0.16, rail ? 4.33 + r() * 0.14 : 3.50 + r() * 0.72, i % 2 ? 1 : -1], i * 3); b.set([walk ? (r() < 0.5 ? -1 : 1) * (0.010 + r() * 0.006) : 0, r(), r(), r()], i * 4) }
  g.setAttribute('position', new T.BufferAttribute(a, 3)); g.setAttribute('one', new T.BufferAttribute(b, 4))
  const m = new T.Points(g, new T.ShaderMaterial({ uniforms: uni(), transparent: true, depthWrite: false, vertexShader: `attribute vec4 one; varying vec4 vC; varying float vA; ${COMMON}
    void main(){ float x = mod(position.x + one.x*uT + 70.0, 128.0) - 70.0, k = min(1.0, halfw(x)/9.5), tall = 0.0165 + 0.004*one.y; vec4 w = uShip*vec4(x, (position.y > 4.3 ? 4.155 : 3.605) + tall*0.5, position.z*(halfw(x) - position.y*k), 1.0); float l = length(w.xyz - uEye), s = tall*1.05*uPx/l; gl_PointSize = max(s, 1.0); vA = smoothstep(0.7, 1.6, s); if(s < 0.6){ gl_Position = vec4(2.0,2.0,2.0,1.0); return; }
      vec3 q = (uShipInv*w).xyz; float house = q.z > 0.0 ? uHouse.x : uHouse.y; vec3 coat = mix(vec3(0.050,0.040,0.075), mix(vec3(0.42,0.10,0.10), vec3(0.62,0.56,0.46), step(0.5, one.w)), step(0.70, one.z)); vec3 c = coat*(vec3(1.0,0.66,0.34)*(0.35 + 1.1*house) + vec3(0.13,0.18,0.36) + vec3(1.0,0.64,0.30)*full(q, 9.0)*5.0); vC = vec4(haze(c, w.xyz), one.x == 0.0 ? 0.0 : sin(uT*7.0 + one.y*40.0)); gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `varying vec4 vC; varying float vA; void main(){ vec2 q = (gl_PointCoord - 0.5)*vec2(2.0, -2.0); float head = length((q - vec2(0.0, 0.80))*vec2(1.0, 0.9)) - 0.15, body = length(vec2(q.x, max(0.0, abs(q.y - 0.18) - 0.26))) - 0.20 + 0.05*q.y, legs = max(abs(abs(q.x) - 0.085 - 0.05*vC.w*step(q.y, -0.2)*(-q.y)) - 0.065, max(q.y + 0.1, -0.98 - q.y)); float d = min(head, min(body, legs)); float a = smoothstep(0.08, -0.04, d)*vA; if(a < 0.02) discard; gl_FragColor = vec4(vC.rgb*(q.y > 0.63 ? 1.5 : 1.0), a); }` }))
  m.frustumCulled = false; m.renderOrder = 23; return m
}
