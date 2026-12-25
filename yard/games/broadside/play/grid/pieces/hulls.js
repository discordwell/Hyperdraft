// hulls.js: what the small ships are drawn with, theirs and hers; their shapes are fleet.js. Bow to +x, port -z, one unit twenty metres.
// Each is drawn twice: itself, and before that its outline a little wider in the color of its side, by which it stands off empty space, the ice and the great ships alike.
import * as T from 'three'
import { shape } from './shape.js'
import { fleet, PAINT, shapes } from './fleet.js'
import { FLAT, INK, rgb, vec } from './palette.js'

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
export const rnd = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5; return s - Math.floor(s) }

/** the light of what flies at a great ship and of what strikes it: blows.js, hurt.js. `ice`: what a light gives to what lies round it */
export const COLD = { lamp: '#e2f3ff', drive: '#58b4ff', ice: '#6fb2ff' }, WARM = { lamp: '#ffe0ae', drive: '#ffab52', ice: '#ffd8a4' }
/** the light of the small ships: what burns in their engines, and what they shoot */
const OURS = { lamp: INK.fire, drive: INK.hersShot, ice: INK.star }, THEIRS = { lamp: INK.fire, drive: INK.foeDrive, ice: INK.foeToo }
// how much it shines by itself: g
const hue = (g, c, shine = 0) => { g.K = { c: new T.Color(c), r: 0, m: 0, g: shine, d: 0, t: 0 }; return g }
const SHAPES = shapes(hue), HIS = shapes(hue, PAINT.theirs) // he has the same small ships as she has, in the paint of his side
/** What each is: how long and how wide in units of its own, whose light it carries, its engines, its lamps: fleet.js */
export const BOATS = fleet({ OURS, THEIRS })
/** the same for whoever is called so on that side */
export const boatOf = (name, side = 'you') => (side === 'them' && BOATS[name].ours ? { ...BOATS[name], light: THEIRS, ours: false, his: true } : BOATS[name])
/** How large a unit of a hull is on the board. They are drawn larger than they are, for they are what one plays with: as long as a cell and a quarter, on a phone, where a cell is less than half as wide, half a cell more; a torpedo a little longer than a cell; and what is tiny, a mine, more than twice as large as that would make it. (24 December 2026: until then nobody was longer than a cell, and five times somebody did not see who lay there) */
export const SIZE = 1.8, CELL = 47
const TINY = 12, GROWS = { desk: { of: 1.3, torpedo: 1.1, tiny: 2.1 }, phone: { of: 1.5 * 1.25, torpedo: 1.35, tiny: 2.4 * 1.25 } }; let grows = GROWS.desk
/** phone: how they are drawn from now on. scaleOf(it): the size of one of them */
export const grown = (phone) => (grows = phone ? GROWS.phone : GROWS.desk)
export const scaleOf = (it) => { const l = Math.max(it.long, it.wide); return it.big ? 1 : it.burns ? grows.torpedo * Math.max(56 / 27, 42 / l) : l < TINY ? SIZE * grows.tiny : Math.min(SIZE * grows.of, CELL * Math.min(1.5, grows.of) / l) }

export const SUN = { value: new T.Vector3(0, 1, 0) }
export const sunAt = (v) => SUN.value.copy(v)
/** How many units of the board one pixel of the page is, for a rim that is so many pixels wide however near the eye is; ../board/scene.js says it before every picture */
export const PIXEL = { value: 0.7 }
/** WHO STRIKES HER, in the ship itself (../board/sight.js, heat). uNow: with this End turn: the whole body is one red, dark where it lies in the shade, with a thin white rim. uSoon: it can, not before the turn after: it keeps its iron and has a red rim, three pixels, with a dark one round that. The hue goes toward white and never toward orange (the owner). (24 December 2026) */
const HOT = { shade: [0.52, 0.01, 0.10], light: [1.0, 0.17, 0.28] }, v3 = (l) => `vec3(${l.map((n) => n.toFixed(3)).join(', ')})`
export const HEAT = `vec3 heated(vec3 c){ return mix(${v3(HOT.shade)}, ${v3(HOT.light)}, smoothstep(0.10, 0.52, dot(c, vec3(0.34, 0.46, 0.20)))); }`
/** the outline: a little wider all round, and where it is light (uLit) wider towards the sun and thin on the other side */
const RIM = `vec2 o = n.xz; vec3 to = transpose(mat3(modelMatrix))*uSun;
  #ifdef USE_INSTANCING
    to = transpose(mat3(instanceMatrix))*to;
  #endif
  float asks = max(uNow*1.5, uSoon*3.0) + uHalo*1.6, size = length(modelMatrix[0].xyz); p.xz += o/max(length(o), 0.35)*max(mix(0.62, 0.22, uLit), asks*uPixel/size) + uLit*0.55*normalize(to.xz); p.y -= mix(0.6, 0.1, uLit) + 0.5*uHalo;`
/** on: whoever has a red rim lies so much nearer to the eye than that rim, whole and in the same place, so that it goes round the ship and never fills what is thin on her: a Gunship that can fire in the turn after looked as if all its barrels were red. (Less than the 14 of `seen`, which would draw it a second time.) */
const V = (rim) => `uniform vec3 uSun; uniform float uLit, uNow, uSoon, uHalo, uPixel; varying vec3 vN, vP, vC; varying float vS; void main(){ vec3 p = position, n = normal; float on = ${rim ? '-12.0*uHalo' : 'step(0.01, max(uNow, uSoon))*6.0'}; ${rim ? RIM : ''} vP = p; vS = ${rim ? '0.0' : 'aMat.z*8.0'}; vC = color;
  #ifdef USE_INSTANCING
    p = (instanceMatrix*vec4(p, 1.0)).xyz; n = mat3(instanceMatrix)*n;
  #endif
  #ifdef USE_INSTANCING_COLOR
    vC *= instanceColor;
  #endif
  vN = normalize(mat3(modelMatrix)*n); vec4 e = viewMatrix*modelMatrix*vec4(p, 1.0); e.xyz *= 1.0 - on/length(e.xyz); gl_Position = projectionMatrix*e; }`
/** THE PAINT OF HERS, for a ship of his that is taken: uHers says from where on it that goes outward, and how far it has come; its front is hot. His paint has five colors, and each has the same one of hers in its place (fleet.js) */
const G = (k) => rgb(PAINT.theirs[k])[1], LIGHTER = [['mark', 'deck'], ['deck', 'slab'], ['slab', 'side'], ['side', 'dark']].map(([a, b]) => (G(a) + G(b)) / 2) // which of his colors a face has is told by how light it is: between two of them lies the line
const TAKES = `uniform vec3 uHers; float hers1(){ return uHers.z <= 0.0 ? 9.0 : length(vP.xz - uHers.xy) + 1.6*fract(sin(dot(floor(vP.xz*0.55), vec2(12.9, 78.2)))*43758.5) - uHers.z; }
  vec3 hers2(vec3 c){ return ${['mark', 'deck', 'slab', 'side'].map((k, i) => `c.g > ${LIGHTER[i].toFixed(3)} ? ${vec(PAINT.ours[k])} : `).join('')}${vec(PAINT.ours.dark)}; }`
const F = (rim) => `varying vec3 vN, vP, vC; varying float vS; uniform vec3 uSun, uWarm, uTo, uEdge; uniform float uDark, uCut, uGone, uNow, uSoon, uHalo; uniform vec2 uFrom; uniform vec3 uBite; ${FLAT} ${TAKES} ${HEAT}
  float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
  void main(){ ${rim ? 'if(!gl_FrontFacing && uNow + uSoon + uHalo < 0.01) discard; ' : ''}if(uCut*vP.x < -abs(uCut)*(0.9*sin(vP.z*2.1) + 0.6*sin(vP.y*3.0) + 1.6)) discard; // on the other side of the break
    vec3 c; float broken = 0.0, burnt = 1.0; if(uBite.z > 0.0){ float b = length(vP.xz - uBite.xy) + 0.7*sin(vP.x*2.3 + vP.z*1.7) + 0.4*sin(vP.x*5.1 - vP.z*4.3); if(b < uBite.z) discard; burnt = mix(0.22, 1.0, step(uBite.z + 1.3, b)); } // what a hit tore out of it is gone, and black round the hole
    if(uGone > 0.0){ float g = dot(vP.xz, uFrom)/18.0*0.5 + 0.5 + (hash(floor(vP.xz*0.9)) - 0.5)*0.5, k = uGone*1.7 - 0.35; if(g < k) discard; broken = step(g - k, 0.12); }
    ${rim ? `float h1 = hers1(); c = (h1 < 0.0 ? ${vec(PAINT.ours.edge)} : back(uEdge))*(1.0 - 0.7*uDark); c = mix(mix(mix(c, vec3(1.0, 0.184, 0.271), uSoon), vec3(1.0), uNow), ${vec('#04070d')}, uHalo);` : `vec3 N = normalize(vN), C = back(vC); float h1 = hers1(); if(h1 < 0.0) C = hers2(C); c = vS > 6.0 ? C : h1 > 0.0 && h1 < 1.5 ? ${vec(INK.fire)} : tone(C, N, uSun, 1.0); c *= burnt; c = mix(c, c*0.35, uDark); c += (c*0.8 + 0.10)*min(uWarm, vec3(1.0))*(0.45 + 0.55*step(0.2, dot(N, uTo))); c = mix(c, heated(c), uNow);`}
    gl_FragColor = vec4(mix(c, ${vec(INK.fire)}, broken), 1.0); }`
const skin = (rim, edge = '#000000') => new T.ShaderMaterial({ toneMapped: false, side: rim ? T.DoubleSide : T.FrontSide /* the far side of a rim is seen from within; a mere edge has none (F) */, vertexColors: true, uniforms: { uSun: SUN, uEdge: { value: new T.Color(edge) }, uLit: { value: edge === PAINT.theirs.edge ? 1 : 0 }, uWarm: { value: new T.Color(0, 0, 0) }, uDark: { value: 0 }, uNow: { value: 0 }, uSoon: { value: 0 }, uHalo: { value: 0 }, uPixel: PIXEL, uCut: { value: 0 }, uGone: { value: 0 }, uHers: { value: new T.Vector3() }, uBite: { value: new T.Vector3() } /* over the hull: where, and how far round it */, uFrom: { value: new T.Vector2(1, 0) } /* over the hull, away from whoever did it */, uTo: { value: new T.Vector3(0, 1, 0) } /* in the world, towards it */ }, vertexShader: `attribute vec4 aMat; ${V(rim)}`, fragmentShader: F(rim) })
const edgeOf = (it) => (it.ours ? PAINT.ours : PAINT.theirs).edge
const geo = (name, thin, his) => shape(`boat ${name}${his ? ' his' : ''}${thin ? ' rim' : ''}`, (g) => { if (thin) { g.thin = g.rim = true; const tri = g.tri; g.tri = function (...a) { if (!this.rim) tri.apply(this, a) } } (his ? HIS : SHAPES)[name](g) }, 5)
/** Where she stands before it: its shape in its own light, seen through her. It is drawn only where something at least fourteen units nearer hides it (it was thirty, and who lay under the edge of a bow was half a ship: act 2 by hand, 2026-12-23), so it never lies over the ship itself. */
const seen = (light) => new T.ShaderMaterial({ toneMapped: false, transparent: true, depthWrite: false, depthFunc: T.GreaterDepth, uniforms: { c: { value: new T.Color(light) } }, vertexShader: 'void main(){ vec4 p = vec4(position, 1.0);\n#ifdef USE_INSTANCING\n p = instanceMatrix*p;\n#endif\n vec4 v = modelViewMatrix*p, a = projectionMatrix*v, b = projectionMatrix*vec4(v.xyz*(1.0 - 14.0/length(v.xyz)), 1.0); gl_Position = vec4(a.xy, b.z/b.w*a.w, a.w); }', fragmentShader: 'uniform vec3 c; void main(){ gl_FragColor = vec4(pow(c, vec3(1.0/2.2)), 0.85); }' })
/** One shape of a ship, and its outline once more, a little wider. it: that ship, as `boatOf` has it. through: it can be seen through a great ship that hides it */
export function body(name, it, through = false) {
  if (BOATS[name]?.swarm) return flock(name, it, through)
  const g = new T.Group(), a = new T.Mesh(geo(name, false, it.his), skin(false)), b = new T.Mesh(geo(name, true, it.his), skin(true, edgeOf(it))); a.renderOrder = 1; const halo = new T.Mesh(b.geometry, skin(true, edgeOf(it))); halo.visible = false; halo.material.uniforms.uHalo.value = 1; halo.renderOrder = -1; g.halos = [halo]; g.add(halo, b, a); g.bare = [a]; if (through) { g.through = new T.Mesh(a.geometry, seen(it.light.drive)); g.through.renderOrder = 2.5; g.through.visible = false; g.add(g.through) } g.skins = [a.material, b.material, halo.material]
  g.dress = dressed(g); return g
}
/** The shapes of a ship without its paint, and where each of them lies on it: for a body that is not there yet (pale.js) */
export function bare(name, it) { const w = BOATS[name]?.swarm, of = (what, at) => ({ geo: geo(what, false, it.his), at }); if (!w) return [of(name, [[0, 0, 0]]), ...(it.turns ? [of(it.turns.of, [it.turns.at])] : [])]; const all = w.at.map(([x, z]) => [x, w.high, z]), lead = w.lead ? 1 : 0; return [...(lead ? [of(w.lead, all.slice(0, 1))] : []), of(w.of, all.slice(lead)), ...(w.load ? [of(w.load, all)] : [])] }
/** The same shape come apart along its own seams: the parts it was built of, gathered round the largest of them into five or six that one still knows, the hull itself in two. Each stands round its own middle: [{ g, at }], at: where that middle was. */
const seams = {}, apart = (name, his) => (seams[`${name}${his}`] ??= (() => {
  const built = [false, true].map((thin) => { // a part is all that hangs together
    const q = geo(name, thin, his), a = q.index ? q.toNonIndexed() : q, at = a.attributes.position, up = [], root = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i }, known = new Map(), of = []
    for (let i = 0; i < at.count; i++) { const k = [at.getX(i), at.getY(i), at.getZ(i)].map((v) => Math.round(v * 20)).join(); if (!known.has(k)) { known.set(k, up.length); up.push(up.length) } of.push(known.get(k)); if (i % 3 === 2) { up[root(of[i])] = root(of[i - 2]); up[root(of[i - 1])] = root(of[i - 2]) } }
    const all = new Map(), A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3(); for (let i = 0; i < at.count; i += 3) { const k = root(of[i]), c = all.get(k) ?? all.set(k, { tris: [], big: 0, mid: new T.Vector3() }).get(k); A.fromBufferAttribute(at, i); B.fromBufferAttribute(at, i + 1); C.fromBufferAttribute(at, i + 2); const m = A.clone().add(B).add(C).divideScalar(3), s = B.sub(A).cross(C.sub(A)).length() / 2; c.tris.push(i); c.big += s; c.mid.addScaledVector(m, s) }
    for (const c of all.values()) c.mid.divideScalar(c.big || 1); return { a, all: [...all.values()].sort((p, q) => q.big - p.big) }
  }), [{ all }] = built, seeds = [all[0].mid]
  while (seeds.length < 5) { const far = (c) => Math.min(...seeds.map((s) => s.distanceTo(c.mid))) * Math.sqrt(c.big), c = all.reduce((p, q) => (far(q) > far(p) ? q : p)); if (far(c) < 1) break; seeds.push(c.mid) }
  const near = (m) => seeds.reduce((b, s, i) => (s.distanceTo(m) < seeds[b].distanceTo(m) ? i : b), 0)
  return seeds.map((mid, k) => ({ mid, geo: built.map(({ a, all }) => { const tris = all.filter((c) => near(c.mid) === k).flatMap((c) => c.tris), g = new T.BufferGeometry(); for (const [n, q] of Object.entries(a.attributes)) { const out = new q.array.constructor(tris.length * 3 * q.itemSize); tris.forEach((i, j) => out.set(q.array.subarray(i * q.itemSize, (i + 3) * q.itemSize), j * 3 * q.itemSize)); g.setAttribute(n, new T.BufferAttribute(out, q.itemSize, q.normalized)) } return g }) }))
})())
export function parted(name, it) {
  const one = ([hull, rim], mid, cut) => { const g = new T.Group(), a = new T.Mesh(hull, skin(false)), b = new T.Mesh(rim, skin(true, edgeOf(it))), at = cut ? new T.Vector3(cut * it.long * 0.2, mid.y, 0) : mid; a.renderOrder = 1; for (const m of [b, a]) { m.position.copy(at).negate(); g.add(m) } g.skins = [a.material, b.material]; g.dress = dressed(g); if (cut) g.dress({ uCut: cut }); return { g, at } }
  return apart(name, !!it.his).flatMap(({ geo, mid }, k) => (k ? [one(geo, mid)] : [one(geo, mid, 1), one(geo, mid, -1)]))
}
const dressed = (g) => (o) => { for (const m of g.skins) for (const k in o) { const u = m.uniforms[k]; if (u.value.isColor) u.value.setRGB(...o[k]); else if (u.value.isVector2 || u.value.isVector3) u.value.set(...o[k]); else u.value = o[k] } }
/** Several of one shape that go together, each with a place and a mind of its own. fly(t, run, load): where each is now; where: their places then, [x, y, z, heading]; lost: so many of them are gone; runs: how far each is from its place just now, and how it lies there, [x, y, z, heading, roll, engine] (boats.js, strafe) */
function flock(name, it, through) {
  const w = it.swarm, g = new T.Group(), n = w.at.length, lead = w.lead ? 1 : 0, set = []; g.skins = []; g.halos = []; g.bare = []; g.where = w.at.map(([x, z]) => [x, w.high, z, 0]); g.fire = w.at.map(() => 0); if (through) { g.through = new T.Group(); g.through.visible = false; g.add(g.through) } // a flight as well as a single ship (act 1 by hand, 2026-12-23: his Fighters lay behind the bow of The Carrier, took a Corvette of hers, and nobody saw them)
  const crowd = (what, from, to, load) => { for (const thin of [true, false]) { const m = new T.InstancedMesh(geo(what, thin, it.his), skin(thin, edgeOf(it)), to - from); m.frustumCulled = false; m.renderOrder = thin ? 0 : 1; g.add(m); g.skins.push(m.material); set.push({ m, from, load }); if (thin) { const h = new T.InstancedMesh(m.geometry, skin(true, edgeOf(it)), m.count); h.instanceMatrix = m.instanceMatrix; h.frustumCulled = false; h.visible = false; h.material.uniforms.uHalo.value = 1; h.renderOrder = -1; g.add(h); g.skins.push(h.material); g.halos.push(h) } else g.bare.push(m); if (through && !thin && !load) { const s = new T.InstancedMesh(m.geometry, seen(it.light.drive), m.count); s.instanceMatrix = m.instanceMatrix; s.frustumCulled = false; s.renderOrder = 2.5; g.through.add(s) } } }
  if (lead) crowd(w.lead, 0, 1); crowd(w.of, lead, n); if (w.load) crowd(w.load, 0, n, true)
  const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(0, 0, 0, 'YXZ'), P = new T.Vector3(), one = new T.Vector3(1, 1, 1), none = new T.Vector3()
  g.fly = (t, run = 0, load = 1, low = 0) => { // low: 1 when this is the last of its fuel: an engine catches, burns short and is out again, each at its own time, and they can hardly hold their places (the lead, 2026-12-23)
    w.at.forEach(([x, z], i) => { const q = g.where[i], a = i * 2.4, s = w.loose * (1 - 0.5 * run) + 1.3 * low, u = t * 1.4 + i * 0.37, k = Math.floor(u), long = 0.2 + 0.4 * rnd(k, i + 3), c = low && rnd(k, i) > 0.25 && u - k < long ? Math.sin(Math.PI * (u - k) / long) : 0; g.fire[i] = Math.max(run * (1 - 0.7 * low), c > 0 && Math.sin(t * 53 + i) > -0.6 ? 0.35 + 0.45 * c : 0); if (w.ring) { const r = Math.hypot(x, z), h = Math.atan2(z, x) + t * w.ring; q[0] = Math.cos(h) * r; q[2] = Math.sin(h) * r; q[3] = h } else { q[0] = x + s * Math.sin(t * 0.9 + a); q[2] = z + s * Math.sin(t * 0.7 + a * 1.7); q[3] = 0.16 * s * Math.cos(t * 0.7 + a * 1.7) } q[0] += 3.2 * low * c; q[1] = w.high + (0.3 + 0.5 * w.loose) * Math.sin(t * 1.1 + a); const r = g.runs?.[i]; q[4] = r?.[4] ?? 0; if (r) { for (let j = 0; j < 4; j++) q[j] += r[j]; g.fire[i] = Math.max(g.fire[i], r[5]) } })
    for (const { m, from, load: l } of set) { m.visible = !l || load > 0.02; for (let i = 0; i < m.count; i++) { const [x, y, z, h, roll] = g.where[i + from]; m.setMatrixAt(i, M.compose(P.set(x, y, z), Q.setFromEuler(E.set(roll, -h, 0)), i + from < (g.lost ?? 0) ? none : one)) } m.instanceMatrix.needsUpdate = true }
  }
  g.fly(0); g.dress = dressed(g); return g
}
/** Dead craft of one shape, n at most, each where it is put: put(i, matrix, shade), shade 1 for one that still has its light. */
export function dead(name, it, n) {
  const g = new T.Group(), [rim, hull] = [true, false].map((thin) => { const m = new T.InstancedMesh(geo(name, thin, it.his), skin(thin, edgeOf(it)), n); m.frustumCulled = false; m.renderOrder = thin ? 0 : 1; g.add(m); return m }); hull.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); rim.material.uniforms.uDark.value = 0.75
  g.put = (i, M, shade) => { rim.setMatrixAt(i, M); hull.setMatrixAt(i, M); hull.instanceColor.setXYZ(i, shade, shade, shade) }; g.tally = (k) => { for (const m of [rim, hull]) { m.count = k; m.instanceMatrix.needsUpdate = true } hull.instanceColor.needsUpdate = true; g.visible = k > 0 }; g.tally(0); return g
}
/** and plates of its side, light or dark, put the same way */
export function torn(it, dark, n) { const m = chips(n), c = new T.Color(it.ours ? (dark ? INK.hersToo : INK.hers) : dark ? INK.foeToo : INK.foe); m.renderOrder = 1; return Object.assign(m, { put(i, M, shade) { m.setMatrixAt(i, M); m.instanceColor.setXYZ(i, c.r * shade, c.g * shade, c.b * shade) }, tally(k) { m.count = k; m.visible = k > 0; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true } }) }
/** Links of a chain, n at most: small blocks that take the light, and not marks that shine by themselves (../her/ball.js). */
export function links(n) { const m = new T.InstancedMesh(shape('boat link', (g) => hue(g, '#ffffff', 0.1).box(0, 0, 0, 1, 1, 1, { bev: 0.12 })), skin(false), n); m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); m.frustumCulled = false; m.count = 0; return m }
/** Small bright bars on the hulls, n at most: how many hits each still takes. */
export function bars(n) { const m = new T.InstancedMesh(shape('boat mark', (g) => hue(g, '#ffffff', 1).box(0, 0, 0, 1, 1, 1, { bev: 0 })), skin(false), n); m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); m.frustumCulled = false; m.renderOrder = 1; m.count = 0; return m }
/** What is left of a ship: plates, n at most. */
export function chips(n) { const m = new T.InstancedMesh(shape('boat chip', (g) => hue(g, '#ffffff', 0.12).prism([[0.6, -0.35], [0.4, 0.45], [-0.5, 0.3], [-0.6, -0.4]], -0.14, 0.14, { bev: 0.05, both: true })), skin(false), n); m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); m.frustumCulled = false; m.count = 0; return m }
