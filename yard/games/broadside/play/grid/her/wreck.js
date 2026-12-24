// wreck.js: the end of a great ship, hers or his. The blow that did it runs along the hull from where it struck, and bay after bay goes out; then the hull breaks, at the wall between two bays that is nearest, or on both sides of the middle
// when that is where it was struck: one hard flash along the break, and two or three pieces of its own shape that drift apart with the way it had on. They go dark and stay where they are.
import * as T from 'three'
import { INK, rgb, vec } from '../pieces/palette.js'
import { rnd } from '../pieces/hulls.js'
import { bake, hue } from './build.js'
import { clamp, ownU, smooth } from './look.js'
import { steel } from './steel.js'

/** Seconds: from one bay to the next, until it breaks, and until whoever waits for it may go on. LONG: what broke longer ago than this lies still. EMBER: so much of the heat stays along the break; a wreck is dark on black, and one sees it by that (the lead, 2026-12-23) */
export const RUNS = 0.10, BREAKS = 1.35, DIES = 2.8, LONG = 60, EMBER = 0.4
const WALLS = [35, -63], MIDDLE = -14, REACH = 26, WIDE = 9, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
const breaks = (x) => (Math.abs(x - MIDDLE) < 44 ? WALLS : [WALLS.slice().sort((a, b) => Math.abs(a - x) - Math.abs(b - x))[0]])
/** Where the skin ends at a break: a zigzag across the hull, another one at every height, and what lies higher is torn away farther. at: which of its corners, WIDE apart. s: 1 on the bow's side of it, -1 on the stern's */
const torn = (c, s) => (at, y) => c + s * (1 + 9 * clamp((y + 6) / 50) + (at % 2 ? 12 : 4) * rnd(at + 40, Math.round(y / 7) + 20 + s * 9 + c))

/** what of a corner list lies where over(corner) >= 0; a corner is all its numbers, its place first */
function keep(poly, over) {
  const out = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], u = over(a), w = over(b); if (u >= 0) out.push(a); if (u >= 0 !== w >= 0) { const k = u / (u - w); out.push(a.map((v, j) => v + (b[j] - v) * k)) } } return out
}
/** the part of a shape between two breaks. lo, hi: torn(), or null where the ship itself ends */
function between(geo, lo, hi, from, to) {
  const q = geo.index ? geo.toNonIndexed() : geo, names = ['position', ...Object.keys(q.attributes).filter((k) => k !== 'position')], at = names.map((k) => q.attributes[k]), out = names.map(() => []), all = at[0].count
  const corner = (i) => at.flatMap((a) => Array.from(a.array.subarray(i * a.itemSize, (i + 1) * a.itemSize))), add = (c) => { let j = 0; at.forEach((a, n) => { for (let k = 0; k < a.itemSize; k++) out[n].push(c[j++]) }) }
  for (let i = 0; i < all; i += 3) {
    const t = [corner(i), corner(i + 1), corner(i + 2)], x0 = Math.min(...t.map((c) => c[0])), x1 = Math.max(...t.map((c) => c[0])); if (x1 < from - REACH || x0 > to + REACH) continue; if (x0 > from + REACH && x1 < to - REACH) { t.forEach(add); continue }
    const y = (t[0][1] + t[1][1] + t[2][1]) / 3, z0 = Math.min(...t.map((c) => c[2])), z1 = Math.max(...t.map((c) => c[2]))
    for (let s = Math.floor(z0 / WIDE); s <= Math.floor(z1 / WIDE); s++) { const line = (f) => { const a = f(s, y), b = f(s + 1, y); return (c) => c[0] - a - (b - a) * (c[2] / WIDE - s) }; let p = keep(keep(t, (c) => c[2] - s * WIDE), (c) => (s + 1) * WIDE - c[2]); if (lo && p.length) p = keep(p, line(lo)); if (hi && p.length) { const l = line(hi); p = keep(p, (c) => -l(c)) } for (let k = 2; k < p.length; k++) { add(p[0]); add(p[k - 1]); add(p[k]) } }
  }
  const g = new T.BufferGeometry(); names.forEach((k, n) => g.setAttribute(k, new T.BufferAttribute(new at[n].array.constructor(out[n]), at[n].itemSize, at[n].normalized))); return g
}
/** what one sees through a break: the inside of the hull, its ribs, and next to the break the fire that soon has nothing left to burn */
const inside = (own, side) => new T.ShaderMaterial({ toneMapped: false, side: T.BackSide, uniforms: { ...own, uFire: { value: new T.Vector3(...rgb(side === 'you' ? INK.hersShot : INK.foeShot)) }, uWall: { value: new T.Vector3(...rgb(side === 'you' ? INK.herSide : INK.himToo)) } }, vertexShader: 'varying vec3 vL; void main(){ vL = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.0); }',
  fragmentShader: `varying vec3 vL; uniform vec3 uFire, uWall, uBreak; void main(){ float d = min(abs(vL.x - uBreak.x), abs(vL.x - uBreak.y)); vec3 c = mix(${vec(INK.space)}, uWall, step(0.70, fract(vL.x/8.0)) > 0.5 || fract(vL.y/9.0) > 0.8 ? 0.62 : 0.24); gl_FragColor = vec4(d < 15.0*uBreak.z ? ${vec(INK.fire)} : d < (12.0 + 30.0*fract(sin(floor(vL.y/6.0)*12.9 + floor(vL.z/11.0)*78.2)*43758.5))*uBreak.z ? uFire : c, 1.0); }` })
const none = new T.BufferGeometry(); none.setAttribute('position', new T.BufferAttribute(new Float32Array(9), 3))
/** a shape nobody sees, so that the machine knows how to paint an inside before it is wanted */
export const ready = () => { const m = new T.Mesh(none, inside({ uBreak: { value: V(1e5, 1e5, 0) } }, 'you')); m.frustumCulled = false; return m }
const CHIPS = 22, chips = {}, chip = (side) => (chips[side] ??= bake((g) => { const [a, b] = side === 'you' ? [INK.her, INK.herToo] : [INK.him, INK.himToo]; hue(g, a).prism([[-5, -3], [4, -4], [6, 1], [0, 4], [-4, 3]], 0, 1.6); hue(g, b).prism([[-3, -2], [2, -2], [3, 2], [-2, 2]], -1.2, 0) }))

/** A hull that was struck there, broken: its pieces from the bow on, each with its middle, where it goes from there and how it turns. */
function broken(hull, at, way = [0, 0], { cuts, goes: own } = {}) {
  const list = cuts ?? breaks(at.x), s = Math.sign(at.z) || 1; if (!hull.boundingBox) hull.computeBoundingBox(); const { max, min } = hull.boundingBox, limits = [max.x, ...list, min.x]
  return limits.slice(1).map((from, k) => {
    const to = limits[k], bow = k === 0, stern = k === list.length, geo = between(hull, stern ? null : torn(from, 1), bow ? null : torn(to, -1), stern ? -1e5 : from, bow ? 1e5 : to)
    // its broken end is pushed away from the blow, and the rest of it comes after
    const end = bow ? 1 : stern ? -1 : 0, r = (n) => rnd(n + k * 7, 61 + Math.abs(Math.round(at.x))) - 0.5
    return { from, to, geo, middle: V((from + to) / 2, 0, 0), goes: own ? own[k].clone().add(V(way[0], r(1) * 14, r(5) * 30 + way[1])) : V(end * (list.length > 1 ? 50 : 42) + way[0], r(1) * 14, -s * (end ? 14 : 34) + way[1]), turns: [end * 0.24 + r(2) * 0.30, -s * end * (0.20 + 0.10 * r(3)) + (end ? 0 : 0.16 * s), end * 0.07 + r(4) * 0.06] }
  })
}
/** The same as one shape, as it lies in the end: for the map, where whoever she has beaten lies at his stop. Its `where` says where a point of the whole ship lies now, and `piece` which of its pieces a corner belongs to, from the bow on. */
export function lain(build, { x, z, way }) {
  const { hull, loose } = build.shapes(), now = broken(loose?.bare ?? hull, { x, z }, way, build.last ?? {}).map(({ geo, middle, goes, turns, from, to }) => { const M = new T.Matrix4().compose(middle.clone().add(goes), new T.Quaternion().setFromEuler(new T.Euler(...turns)), V(1, 1, 1)).multiply(new T.Matrix4().makeTranslation(-middle.x, 0, 0)); return { M, from, to, geo: geo.applyMatrix4(M) } }), all = now.map((q) => q.geo), g = new T.BufferGeometry()
  for (const [k, { array, itemSize, normalized }] of Object.entries(all[0].attributes)) { const out = new array.constructor(all.reduce((n, q) => n + q.attributes[k].array.length, 0)); let n = 0; for (const q of all) { out.set(q.attributes[k].array, n); n += q.attributes[k].array.length } g.setAttribute(k, new T.BufferAttribute(out, itemSize, normalized)) }
  g.setAttribute('piece', new T.Float32BufferAttribute(all.flatMap((q, i) => Array(q.attributes.position.count).fill(i)), 1)); for (const q of all) q.dispose(); g.where = (p) => V(...p).applyMatrix4((now.find((q) => p[0] <= Math.max(q.from, q.to) && p[0] >= Math.min(q.from, q.to)) ?? now[0]).M); return g
}

/** p, a great ship, ends. at: where it was struck, in its own frame; t0: when; way: [x, z] how far what is left of it goes on in the end, in its own frame */
export function ends(p, at, t0, way = [0, 0]) {
  const b = p.build, own = b.last ?? {}, list = own.cuts ?? breaks(at.x), s = Math.sign(at.z) || 1, fire = p.uni.uBreak.value.set(list[0], list[1] ?? 1e5, 0), stuff = inside({ uBreak: p.uni.uBreak }, p.side), part = steel(p.uni, b, 'PART', p.side)
  const was = p.hull.geometry; if (p.loose) p.hull.geometry = p.loose.bare
  const pieces = broken(p.hull.geometry, at, way, own).map(({ from, to, geo, middle, goes, turns }) => {
    const g = new T.Group(), hull = new T.Group(); g.add(hull); hull.position.copy(middle).negate(); g.pivot = middle; g.to = goes; g.turns = turns; g.from1 = from; g.to1 = to
    const skin = new T.Mesh(geo, p.hull.material), in1 = new T.Mesh(geo, stuff); skin.castShadow = skin.receiveShadow = true; skin.frustumCulled = in1.frustumCulled = false; hull.add(skin, in1)
    g.parts = Object.entries(p.moves).map(([, m]) => { const q = new T.InstancedMesh(m.geometry, m.material, 6); q.from = m; q.castShadow = q.receiveShadow = true; q.frustumCulled = false; hull.add(q); return q }); g.has = (i) => p.bays[i].x > from && p.bays[i].x < to; return g
  })
  const loose = steel({ ...p.uni, ...ownU() }, b, 'PART', p.side) /* nothing that happened to him happened to them */, few = (geo, n, paint = part) => { const m = new T.InstancedMesh(geo.clone(), paint, n); m.geometry.setAttribute('now', new T.InstancedBufferAttribute(new Float32Array(n * 4), 4)); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m }, bits = few(chip(p.side), CHIPS * list.length), cargo = (p.loose?.sets ?? []).map(({ shape, at }) => Object.assign(few(shape, at.length, loose), { rows: at }))
  const all = new T.Group(); all.visible = false; all.add(...pieces, bits); p.sway.add(all, ...cargo); p.end = { at, t0, way, list, pieces, bits, all, stuff, part, fire, s, was, cargo, own, breaks: own.breaks ?? BREAKS, lets: (i) => own.lets?.[i] ?? 0, tears: (j) => p.end.breaks + Math.min(p.end.lets(j), p.end.lets(j + 1)) /* a break is there when the first of its two sides goes */, tips: 0 }; p.uni.uEnd.value.set(at.x, 0); return p.end
}
/** it is whole again: somebody looks back */
export function mends(p) { const e = p.end; if (!e) return; e.all.removeFromParent(); p.hull.geometry = e.was; for (const m of e.cargo) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); m.dispose() } for (const g of e.pieces) { g.children[0].children[0].geometry.dispose(); g.parts.forEach((q) => q.dispose()) } e.bits.geometry.dispose(); e.bits.dispose(); e.stuff.dispose(); e.part.dispose(); p.end = null; p.uni.uEnd.value.set(0, 0); p.uni.uBreak.value.set(1e5, 1e5, 0); whole(p, true) }
const whole = (p, on) => { p.hull.visible = on; for (const m of p.arms) m.visible &&= on; for (const m of Object.values(p.moves)) m.visible = on; for (const b of [...p.bays, p.tube]) if (b.what) b.what.visible &&= on }
const ALONG = V(1, 0, 0), O = new T.Object3D(), M = new T.Matrix4(), NIL = new T.Matrix4().makeScale(0, 0, 0)
/** what goes before the break, on a captain who has an end of his own (last.js): he heels to where he is looked at from, his engines fail, and what lies loose on him leaves */
function first(p, e, t, light, eye) {
  const { heels = 0, engines, cargo } = e.own, at = (v) => p.sway.localToWorld(v), [warm] = p.build.burns; e.tips ||= Math.sign((eye.x - p.position.x) * Math.sin(p.rotation.y) + (eye.z - p.position.z) * Math.cos(p.rotation.y)) || 1
  if (heels) { p.sway.rotation.x += e.tips * heels * smooth(0.05, e.breaks + 0.5, t); p.sway.updateMatrixWorld(true) }
  if (engines) p.build.engines.forEach(([x, y, z, r], i) => { const k = engines(i, t); if (!k) return; const from = at(V(x + 1, y, z)), to = at(V(x - r * (2 + 5 * k), y, z)); light.streak(to, from, r * 1.5, warm, 1, 0.02); light.streak(from.clone().lerp(to, 0.55), from, r * 0.95, INK.fire, 1, 0.05) })
  const heel = p.sway.rotation.x, how = { side: e.tips, met: e.at, cuts: e.list, heel, level: (v) => v.applyAxisAngle(ALONG, -heel) /* what flies there does not lie over with him */, streak(a, b, w) { const [q, r] = [at(a), at(b)]; light.streak(q, r, w, warm, 1, 0.04); light.streak(q.clone().lerp(r, 0.5), r, w * 0.55, INK.fire, 1, 0.04) }, glow: (v, size, f) => light.glow(at(v), size, INK.fire, f) }; let i = 0
  for (const m of e.cargo) { m.rows.forEach((row, j) => { cargo.move(row, i++, t, O, how); O.updateMatrix(); m.setMatrixAt(j, O.matrix) }); m.instanceMatrix.needsUpdate = true }
}
/** How it lies t seconds after the blow, and what of it changes the shadows. eye: where it is looked at from */
export function lies(p, clock, light, still, eye) {
  const e = p.end, t = clock - e.t0, u = t - e.breaks, open = u >= 0, own = e.own.breaks ? Math.min(t, 20) * 90 : 0; p.uni.uEnd.value.y = open ? 400 : t / e.breaks * (Math.abs(e.at.x) + 175) /* the last bay goes out when it breaks */; e.all.visible = open; whole(p, !open); if (own) first(p, e, t, light, eye); if (!open) return own
  const goes = (u) => (u <= 0 ? 0 : 0.30 * (1 - Math.exp(-u / 0.30)) + 0.70 * (1 - Math.exp(-u / 4))), parts = (u) => { const k = goes(u); return e.near ? k + (0.4 - k) * e.near : k } /* near: its parts lie nearer to each other, and still, where it is looked at as one ship (../board/after.js) */, cut = (j) => t - e.tears(j), far = parts(u); e.fire.x = cut(0) < 0 ? 1e5 : e.list[0]; e.fire.y = e.list.length < 2 || cut(1) < 0 ? 1e5 : e.list[1] /* none is hot before it breaks */; e.fire.z = Math.max(EMBER * (1 - (e.near ?? 0)), 1 - u / 1.9)
  for (const [i, g] of e.pieces.entries()) { const far = parts(u - e.lets(i)); g.position.copy(g.pivot).addScaledVector(g.to, far); g.rotation.set(...g.turns.map((a) => a * far)); for (const q of g.parts) { for (let i = 0; i < 6; i++) { if (g.has(i)) q.from.getMatrixAt(i, M); q.setMatrixAt(i, g.has(i) ? M : NIL) } q.instanceMatrix.needsUpdate = true } }
  // small pieces of plate about each break: they go farther and turn for as long as one looks
  for (let i = 0; i < e.bits.count; i++) { const j = Math.floor(i / CHIPS), c = e.list[j], far = parts(cut(j)), r = (n) => rnd(i, 11 + n), a = r(0) * Math.PI * 2, d = far * (18 + 62 * r(1) ** 1.5), v = (n) => (r(n) - 0.5) * (still ? 0 : 0.34) * t; O.position.set(c + (r(2) - 0.5) * 22 + Math.cos(a) * d * 0.6 + e.way[0] * far, 6 + r(3) * 26 + (r(4) - 0.4) * d * 0.7, (r(5) - 0.5) * 84 + Math.sin(a) * d - e.s * 12 * far + e.way[1] * far); O.rotation.set(r(6) * 6 + v(7), r(8) * 6 + v(9), r(9) * 6 + v(6)); O.scale.setScalar(far ? 0.5 + 1.1 * r(10) ** 2 : 0); O.updateMatrix(); e.bits.setMatrixAt(i, O.matrix) } e.bits.instanceMatrix.needsUpdate = true
  // one hard flash, across the hull and out to both sides of it, and it is over
  const big = e.own.big ?? 1; e.list.forEach((c, j) => { const u = cut(j), f = u < 0 ? 0 : u < 0.07 * big ? 1 : 1 - smooth(0.07 * big, 0.30 * big, u); if (f <= 0) return; const at = (z) => p.sway.localToWorld(V(c, p.build.deck + 6, z)), long = (70 + 70 * smooth(0, 0.12, u)) * big; for (const s of [1, -1]) light.streak(at(s * long), at(0), 34 * f * big, INK.fire, 1, 0.02); light.glow(at(0), 90 * f * big, INK.fire, f) })
  return own + far * 120
}
