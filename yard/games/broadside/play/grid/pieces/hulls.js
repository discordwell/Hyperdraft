// hulls.js: what the small ships are drawn with, theirs and hers; their shapes are fleet.js. Bow to +x, port -z, one unit twenty metres.
// Each is drawn twice: itself, and before that its outline a little wider in the color of its side, by which it stands off empty space, the ice and the great ships alike.
import * as T from 'three'
import { Quads } from './light.js'
import { shape } from './shape.js'
import { fleet, PAINT, shapes } from './fleet.js'
import { FLAT, INK, vec } from './palette.js'

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
export const rnd = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5; return s - Math.floor(s) }

/** the light of what flies at a great ship and of what strikes it: blows.js, hurt.js, boom.js. `ice`: what a light gives to what lies round it */
export const COLD = { lamp: '#e2f3ff', drive: '#58b4ff', ice: '#6fb2ff' }, WARM = { lamp: '#ffe0ae', drive: '#ffab52', ice: '#ffd8a4' }
/** the light of the small ships: what burns in their engines, and what they shoot */
const OURS = { lamp: INK.fire, drive: INK.hersShot, ice: INK.star }, THEIRS = { lamp: INK.fire, drive: INK.foeShot, ice: INK.foeToo }
// how much it shines by itself: g
const hue = (g, c, shine = 0) => { g.K = { c: new T.Color(c), r: 0, m: 0, g: shine, d: 0, t: 0 }; return g }
const SHAPES = shapes(hue), HIS = shapes(hue, PAINT.theirs) // he has the same small ships as she has, in the paint of his side
/** What each is: how long and how wide in units of its own, whose light it carries, its engines, its lamps: fleet.js */
export const BOATS = fleet({ OURS, THEIRS })
/** the same for whoever is called so on that side */
export const boatOf = (name, side = 'you') => (side === 'them' && BOATS[name].ours ? { ...BOATS[name], light: THEIRS, ours: false, his: true } : BOATS[name])
/** How large a unit of a hull is on the board. They are drawn larger than they are, up to a whole cell, for they are what one plays with */
export const SIZE = 1.8, CELL = 47

export const SUN = { value: new T.Vector3(0, 1, 0) }
export const sunAt = (v) => SUN.value.copy(v)
/** the outline: a little wider all round, and where it is light (uLit) wider towards the sun and thin on the other side */
const RIM = `vec2 o = n.xz; vec3 to = transpose(mat3(modelMatrix))*uSun;
  #ifdef USE_INSTANCING
    to = transpose(mat3(instanceMatrix))*to;
  #endif
  p.xz += o/max(length(o), 0.35)*mix(0.62, 0.22, uLit) + uLit*0.55*normalize(to.xz); p.y -= mix(0.6, 0.1, uLit);`
const V = (rim) => `uniform vec3 uSun; uniform float uLit; varying vec3 vN, vP, vC; varying float vS; void main(){ vec3 p = position, n = normal; ${rim ? RIM : ''} vP = p; vS = ${rim ? '0.0' : 'aMat.z*8.0'}; vC = color;
  #ifdef USE_INSTANCING
    p = (instanceMatrix*vec4(p, 1.0)).xyz; n = mat3(instanceMatrix)*n;
  #endif
  #ifdef USE_INSTANCING_COLOR
    vC *= instanceColor;
  #endif
  vN = normalize(mat3(modelMatrix)*n); gl_Position = projectionMatrix*viewMatrix*modelMatrix*vec4(p, 1.0); }`
const F = (rim) => `varying vec3 vN, vP, vC; varying float vS; uniform vec3 uSun, uWarm, uTo, uEdge; uniform float uDark, uCut, uGone; uniform vec2 uFrom; ${FLAT}
  float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
  void main(){ if(uCut*vP.x < -abs(uCut)*(0.9*sin(vP.z*2.1) + 0.6*sin(vP.y*3.0) + 1.6)) discard; // on the other side of the break
    vec3 c; float broken = 0.0;
    if(uGone > 0.0){ float g = dot(vP.xz, uFrom)/18.0*0.5 + 0.5 + (hash(floor(vP.xz*0.9)) - 0.5)*0.5, k = uGone*1.7 - 0.35; if(g < k) discard; broken = step(g - k, 0.12); }
    ${rim ? 'c = back(uEdge)*(1.0 - 0.7*uDark);' : 'vec3 N = normalize(vN); c = vS > 6.0 ? back(vC) : tone(back(vC), N, uSun, 1.0); c = mix(c, c*0.35, uDark); c += (c*0.8 + 0.10)*min(uWarm, vec3(1.0))*(0.45 + 0.55*step(0.2, dot(N, uTo)));'}
    gl_FragColor = vec4(mix(c, ${vec(INK.fire)}, broken), 1.0); }`
const skin = (rim, edge = '#000000') => new T.ShaderMaterial({ toneMapped: false, vertexColors: true, uniforms: { uSun: SUN, uEdge: { value: new T.Color(edge) }, uLit: { value: edge === PAINT.theirs.edge ? 1 : 0 }, uWarm: { value: new T.Color(0, 0, 0) }, uDark: { value: 0 }, uCut: { value: 0 }, uGone: { value: 0 }, uFrom: { value: new T.Vector2(1, 0) } /* over the hull, away from whoever did it */, uTo: { value: new T.Vector3(0, 1, 0) } /* in the world, towards it */ }, vertexShader: `attribute vec4 aMat; ${V(rim)}`, fragmentShader: F(rim) })
const edgeOf = (it) => (it.ours ? PAINT.ours : PAINT.theirs).edge
const geo = (name, thin, his) => shape(`boat ${name}${his ? ' his' : ''}${thin ? ' rim' : ''}`, (g) => { if (thin) { g.thin = g.rim = true; const tri = g.tri; g.tri = function (...a) { if (!this.rim) tri.apply(this, a) } } (his ? HIS : SHAPES)[name](g) }, 5)
/** Where she stands before it: its shape in its own light, seen through her. It is drawn only where something at least thirty units nearer hides it, so it never lies over the ship itself. */
const seen = (light) => new T.ShaderMaterial({ toneMapped: false, transparent: true, depthWrite: false, depthFunc: T.GreaterDepth, uniforms: { c: { value: new T.Color(light) } }, vertexShader: 'void main(){ vec4 v = modelViewMatrix*vec4(position, 1.0), a = projectionMatrix*v, b = projectionMatrix*vec4(v.xyz*(1.0 - 30.0/length(v.xyz)), 1.0); gl_Position = vec4(a.xy, b.z/b.w*a.w, a.w); }', fragmentShader: 'uniform vec3 c; void main(){ gl_FragColor = vec4(pow(c, vec3(1.0/2.2)), 0.85); }' })
/** One shape of a ship, and its outline once more, a little wider. it: that ship, as `boatOf` has it. through: it can be seen through a great ship that hides it */
export function body(name, it, through = false) {
  if (BOATS[name]?.swarm) return flock(name, it)
  const g = new T.Group(), a = new T.Mesh(geo(name, false, it.his), skin(false)), b = new T.Mesh(geo(name, true, it.his), skin(true, edgeOf(it))); a.renderOrder = 1; g.add(b, a); if (through) { g.through = new T.Mesh(a.geometry, seen(it.light.drive)); g.through.renderOrder = 2.5; g.through.visible = false; g.add(g.through) } g.skins = [a.material, b.material]
  g.dress = dressed(g); return g
}
const dressed = (g) => (o) => { for (const m of g.skins) for (const k in o) { const u = m.uniforms[k]; if (u.value.isColor) u.value.setRGB(...o[k]); else if (u.value.isVector2 || u.value.isVector3) u.value.set(...o[k]); else u.value = o[k] } }
/** Several of one shape that go together, each with a place and a mind of its own. fly(t, run, load): where each is now; where: their places then, [x, y, z, heading] */
function flock(name, it) {
  const w = it.swarm, g = new T.Group(), n = w.at.length, lead = w.lead ? 1 : 0, set = []; g.skins = []; g.where = w.at.map(([x, z]) => [x, w.high, z, 0])
  const crowd = (what, from, to, load) => { for (const thin of [true, false]) { const m = new T.InstancedMesh(geo(what, thin, it.his), skin(thin, edgeOf(it)), to - from); m.frustumCulled = false; m.renderOrder = thin ? 0 : 1; g.add(m); g.skins.push(m.material); set.push({ m, from, load }) } }
  if (lead) crowd(w.lead, 0, 1); crowd(w.of, lead, n); if (w.load) crowd(w.load, 0, n, true)
  const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(0, 0, 0, 'YXZ'), P = new T.Vector3(), one = new T.Vector3(1, 1, 1)
  g.fly = (t, run = 0, load = 1) => {
    w.at.forEach(([x, z], i) => { const q = g.where[i], a = i * 2.4, s = w.loose * (1 - 0.5 * run); if (w.ring) { const r = Math.hypot(x, z), h = Math.atan2(z, x) + t * w.ring; q[0] = Math.cos(h) * r; q[2] = Math.sin(h) * r; q[3] = h } else { q[0] = x + s * Math.sin(t * 0.9 + a); q[2] = z + s * Math.sin(t * 0.7 + a * 1.7); q[3] = 0.16 * s * Math.cos(t * 0.7 + a * 1.7) } q[1] = w.high + (0.3 + 0.5 * w.loose) * Math.sin(t * 1.1 + a) })
    for (const { m, from, load: l } of set) { m.visible = !l || load > 0.02; for (let i = 0; i < m.count; i++) { const [x, y, z, h] = g.where[i + from]; m.setMatrixAt(i, M.compose(P.set(x, y, z), Q.setFromEuler(E.set(0, -h, 0)), one)) } m.instanceMatrix.needsUpdate = true }
  }
  g.fly(0); g.dress = dressed(g); return g
}
/** What is left of a ship: plates, n at most. */
export function chips(n) { const m = new T.InstancedMesh(shape('boat chip', (g) => hue(g, '#ffffff', 0.12).prism([[0.6, -0.35], [0.4, 0.45], [-0.5, 0.3], [-0.6, -0.4]], -0.14, 0.14, { bev: 0.05, both: true })), skin(false), n); m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); m.frustumCulled = false; m.count = 0; return m }

// ---------------------------------------------------------------- what is drawn flat on the board
export const POOL = 0, FLOE = 1, CRACK = 2, BLOT = 3
/** Flat marks on the board, put again at every picture. put([x, z, half length, half width], [angle, kind, more, seed], [r, g, b, strength]) */
export const ice = (n = 220) => new Quads(n, 'vec2 q = v*aA.zw; float c = cos(aB.x), s = sin(aB.x); vB = vec4(aB.yzw, aA.z/aA.w); gl_Position = projectionMatrix*viewMatrix*vec4(aA.x + q.x*c - q.y*s, 0.05, aA.y + q.x*s + q.y*c, 1.0);', `
  float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
  float soft(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  float jag(float x, float k){ float i = floor(x); return mix(hash(vec2(i, k)), hash(vec2(i + 1.0, k)), x - i) - 0.5; } // a line that breaks and does not bend
  void main(){ int kind = int(vB.x + 0.5); float more = vB.y, seed = vB.z, u = 1.0 - (v.x*0.5 + 0.5), y = abs(v.y), r = length(v), a = 0.0, dark = 0.0; vec3 c = vC.rgb; // u: 0 at the ship, 1 where it was long ago
    vec2 p = vec2(v.x*vB.w, v.y)*3.0 + seed; float run = uTime*more;
    if(kind == ${POOL}) a = pow(max(0.0, 1.0 - r), 1.5)*0.95;
    else if(kind == ${FLOE}){ float w = atan(v.y, v.x), e = r - 0.72 - 0.22*(soft(vec2(w*2.2 + seed, seed)) - 0.5) - 0.08*soft(vec2(w*7.0, seed)); dark = smoothstep(0.05, -0.05, e); a = exp(-abs(e)*12.0)*0.5; vec2 g = v*3.6 + seed, i = floor(g), f = fract(g) - 0.5; a += step(0.72, hash(i))*smoothstep(0.40, 0.25, max(abs(f.x + f.y*0.5), abs(f.y)))*dark*0.35*(1.0 - more); } // more, 1: open water with nothing in it
    else if(kind == ${CRACK}){ // where she has gone over somebody: the ice breaks in a star, and one long swell goes out from there. more: how far it has come, 0 to 1
      float whole = floor(seed + 0.5) /* the same number at every point, or each point has cracks of its own */, w = atan(v.y, v.x), run1 = 1.0 - exp(-more*9.0), crack = 0.0, one = fwidth(r);
      for(int i = 0; i < 9; i++){ float k = float(i) + whole*9.0, h = hash(vec2(k, 1.0)), d = w - (float(i) + 0.8*(h - 0.5))*0.6981317; d = atan(sin(d), cos(d)); float far = (0.42 + 0.55*fract(h*7.3))*run1; if(r > far || abs(d) > 1.2) continue;
        float side = d*r + jag(r*7.0, k)*0.17 + jag(r*23.0, k + 0.5)*0.045, from = 0.16 + 0.22*fract(h*13.7), wide = max(one*0.7, 0.011*(1.0 - r/far)); crack = max(crack, smoothstep(wide, wide*0.35, abs(side)*0.8)*smoothstep(0.0, 0.2, 1.0 - r/far)); // and one goes off from each
        if(r > from){ float on = r - from, more2 = side - (h > 0.5 ? 1.0 : -1.0)*(on*0.62 + jag(r*17.0, k + 0.25)*0.06*min(1.0, on*12.0)), end = min(far, from + 0.30*run1); if(r < end) crack = max(crack, smoothstep(wide, wide*0.35, abs(more2)*0.8)*0.8*smoothstep(0.0, 0.3, 1.0 - on/(end - from))); } }
      float hole = 0.13*run1*(0.75 + 0.7*soft(vec2(w*2.4 + seed, seed))), h1 = r - hole, slabs = abs(soft(v*13.0 + seed) - 0.5); float black = smoothstep(0.012, -0.012, h1); crack = max(crack, black*(0.55 + 0.45*smoothstep(0.02, 0.08, slabs)));
      float at = 0.97*(1.0 - exp(-more*4.2)), rr = r + 0.030*(soft(v*7.0 + seed) - 0.5) + 0.012*(soft(v*24.0) - 0.5), surf = smoothstep(0.30, 0.75, soft(vec2(w*5.0 + seed, more*3.0))) + 0.25, swell = surf*(exp(-pow((rr - at)/0.013, 2.0)) + 0.55*exp(-pow((rr - at*0.86)/0.010, 2.0)) + 0.3*exp(-pow((rr - at*0.74)/0.009, 2.0))); float old = 1.0 - smoothstep(0.55, 1.0, more);
      dark = crack*old; a = exp(-abs(h1)*60.0)*0.55*(1.0 - crack)*old + swell*0.50*pow(1.0 - more, 3.2)*smoothstep(0.01, 0.06, more)*(1.0 - smoothstep(0.86, 1.0, r)); c = mix(c, vec3(0.80, 0.91, 1.0), 0.6); }
    else if(kind == ${BLOT}) dark = smoothstep(1.0, 0.25, r); // the shadow of what hangs over it
    a *= vC.a; dark *= vC.a; if(a + dark < 0.004) discard; gl_FragColor = vec4(c*a + vec3(0.004, 0.012, 0.036)*dark, clamp(dark*0.86 + a*0.25, 0.0, 1.0)); }`, -6)
