// alongside.js: after a won fight his wreck lies alongside her, broken open, and what can be had of it hangs in her cranes: the things themselves. (The lead, 2026-12-23: "No page of reward: after a won fight his wreck lies alongside her, cut open, in the same space and the same light.")
// It is a guest of the map (chart.js, moors), at the place where she lies there. Everything is told as it lies from her: x ahead, z to starboard, which is toward whoever looks: she lies near, at the lower edge of the page, and he beyond her. What a thing is called and does stands round it in the page's own letters (road.js), so the page says where each hangs.
// Light only on what hangs: he is a step darker, and further off (the lead, the same day: "a stranger says from one still within three seconds what there is to take, what it does and that he may take none").
import * as T from 'three'
import { bake, hue, joined, KIND, rect } from '../her/build.js'
import { alone } from '../her/fit.js'
import { BAYS } from '../her/line.js'
import { BACK, close, FAR, HIGH, OUT, SKY, slowly, UP } from './flight.js'
import { BOATS, boatOf, clamp, lerp, parted, rnd, smooth } from '../pieces/hulls.js'
import { INK, vec } from '../pieces/palette.js'
import * as boats from '../pieces/boats.js'
import { wall } from '../pieces/places.js'
import { metal, PLAIN, things } from '../pieces/things.js'

const PI = Math.PI, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
const HE = -204, WIDE = 46 // where he lies; how wide a thing is
/** Seconds: a thing is aboard, or back on its hook. */
export const SWINGS = 0.6, RUNS = 0.5, FETCHES = 0.8, DOWN = 0.26 // FETCHES: the claw has it out of the wreck, where it lay deeper in. And and the trolleys have run on along the beam to what comes next, on a phone; so long before it stands the claw lets go

/** Steel, as it is cut out of a wreck: told as a picture of a card is (../pieces/things.js). */
const STEEL = [-28, 30, (a) => a.steel((g) => { for (let i = 0; i < 4; i++) hue(g, i % 2 ? INK.herToo : INK.her).box((i % 2) * 3 - 1, i * 7.4, i === 3 ? 4 : 0, i === 3 ? 42 : 52, 5.4, 32, { bev: 1 }) })]
const trolley = (g) => { hue(g, INK.herSide).box(0, -9, 0, 12, 6, 12, { bev: 0.8 }); hue(g, INK.herDark).box(0, -3, 0, 5, 3, 14, { bev: 0.4 }) }
const claw = (g) => { hue(g, INK.herSide).prism(rect(-5, 5, -4, 4), 1, 8, { bev: 0.8 }); hue(g, INK.lamp, KIND.lamp).box(0, 3.2, 4.2, 6, 1.4, 0.6, { bev: 0 }); for (const s of [-1, 1]) hue(g, INK.her).pipe([[s * 4, 3, 0], [s * 9.5, -2.5, 0], [s * 7, -9, 0]], 1.7, 0.8, 5) }
/** The beam goes over the whole page, and its feet stand on her deck outside of all that hangs: no post and no cable crosses a word or a thing. a, b: its ends; feet: where they stand; high: how high it is */
const beam = (a, b, feet, high) => (g) => {
  const m = (a + b) / 2, l = b - a; hue(g, INK.herToo).box(m, high, OUT, l, 7, 7, { bev: 0.8 }); hue(g, INK.her).box(m, high + 7, OUT, l, 2.6, 11, { bev: 0.6 }); hue(g, INK.herSide).box(m, high - 2, OUT, l, 2, 9, { bev: 0.4 })
  for (const x of feet) { hue(g, INK.herSide).box(x, 12, -46, 20, 12, 20, { bev: 1.2 }); hue(g, INK.herToo).pipe([[x, 22, -46], [x, high * 0.66, -58], [x, high + 3, OUT + 2]], 4, 2.8, 6); hue(g, INK.her).box(x, high - 3, OUT, 13, 13, 13, { bev: 1.4 }) }
}

/** What is not hers yet, pale at the seat it would have on her: only what of it is nearest, and its edges. (The lead, 2026-12-23: "show on her deck where it would stand, the thing itself, pale, at its seat".) */
export function pale(list) {
  const geo = joined(alone(list)), all = new T.Group(), hides = new T.MeshBasicMaterial({ colorWrite: false }), clear = new T.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying float vL; void main(){ vL = 0.5 + 0.6 * clamp(dot(normal, normalize(vec3(-0.3, 0.8, 0.5))), 0.0, 1.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `varying float vL; void main(){ gl_FragColor = vec4(${vec(INK.herEdge)} * vL, 0.86); }` }), lines = new T.LineBasicMaterial({ color: new T.Color(INK.herEdge), transparent: true, opacity: 1, toneMapped: false, fog: false }), edge = new T.EdgesGeometry(geo, 35)
  for (const [i, o] of [new T.Mesh(geo, hides), new T.Mesh(geo, clear), new T.LineSegments(edge, lines)].entries()) { o.renderOrder = 6 + i; o.position.y = 0.6 + i * 0.3; o.frustumCulled = false; all.add(o) }
  all.leave = () => { all.removeFromParent(); for (const q of [geo, edge, hides, clear, lines]) q.dispose() }; return all
}

/** ship: ../her/ship.js. him: { kind, met }: a great ship, burnt out, and where it was struck and which way it has drifted since, { x, z, way }, or null; hulks: the names of the small ones that lie there instead. foundry: neither is there, but the walls of a foundry, and nothing of them stands behind a picture (the lead, 2026-12-23). hangs: [{ pic, to, deep }], pic null where the claw is empty, deep: nobody knows of it yet, to: where it is set down on her: the number of a bay, 'tube' or 'bridge'. prizes: the names of the ships of theirs that were taken: they hang at the left end of the beam in claws of their own, in her colors, and where there is no room for that they lie behind her, where they have come home to. heard(what, where, how much): what there is to hear (../sound/voice.js), where from -1, left on the picture, to 1. */
export function alongside({ ship, scene }, { him = null, hulks = [], foundry = false, hangs, prizes = [], heard = () => {}, calm = false }) {
  const all = new T.Group(), gone = [], hers = [], put = (f, o = all) => { const geo = bake(f, 6, 1.2), m = metal(geo); gone.push(geo); o.add(m); return m }, eye = close(), dies = []
  scene.add(all); let ghost = null, shown = '', beams = null, fits = '', spans = '', run = 1, little = 1 /* how large all of it hangs */, since = 9, groan = 5, HI = 106, at = { x: 0, z: 0, turn: 0 }, from = null, near = 0, was = -1, off = 0, over = null, W = 1, unit = 4
  // ---- he, or what is left of the small ones
  const wreck = him && ship.make(him.kind, { side: 'them' }); const shelf = new T.Group(); if (wreck) { wreck.met = him.met; shelf.add(wreck); scene.add(shelf) }
  const deep = wreck?.build.last ? 210 : 0 // what is loose on a captain at an act's end has left him, and some of it comes her way (../her/last.js): so he lies further off along the sight, and all of it is beyond what hangs
  const small = hulks.filter((name) => BOATS[name] && !BOATS[name].swarm && !BOATS[name].big).slice(0, 5).map((name, i) => { const it = boatOf(name, 'them'), g = new T.Group(), k = 82 / it.long; for (const [j, { g: q, at: m }] of parted(name, it).entries()) { const r = (n) => rnd(i * 7 + j, n) - 0.5, far = j < 2 ? (j ? -1 : 1) * it.long * 0.12 : 0; q.position.set(m.x * 1.1 + far + r(1) * 4, m.y + r(2) * 5, m.z * 1.2 + r(3) * 6); q.rotation.set(r(4) * 0.7, r(5) * 0.7, r(6) * 0.5); q.dress?.({ uDark: 0.25 }); g.add(q); dies.push(...q.skins) } g.scale.setScalar(k); all.add(g); return { g, x: 0, turn: rnd(i, 9) * 1.4 - 0.7 + (i % 2 ? PI : 0) } })
  const works = foundry ? new T.Group() : null; if (works) { for (const z of [-70, 70]) put(wall(z), works); put((g) => { hue(g, INK.herDark).box(-92, 0, 74, 6.4, 7, 4, { bev: 0.4 }); hue(g, INK.haul, KIND.lamp).box(-92, 1.8, 76.5, 3.4, 3.4, 2, { bev: 0 }) }, works) /* the lamp of the freighters: here they are built (the lead, 2026-12-24) */; works.scale.setScalar(1.9); all.add(works) }
  // ---- between him and what hangs: so much less light, and none less on her
  const dark = new T.Mesh(new T.PlaneGeometry(4000, 3000), new T.MeshBasicMaterial({ color: new T.Color(INK.space), transparent: true, opacity: 0.5, depthWrite: false, fog: false, toneMapped: false })); dark.renderOrder = 4; dark.rotation.x = -UP; dark.position.set(0, HIGH, OUT).addScaledVector(BACK, 30); all.add(dark); gone.push(dark.geometry, dark.material)
  // ---- what hangs, each as wide as the next, its middle where the claw has it
  const probe = new T.Group(); probe.rotation.x = UP
  const row = [...hangs, ...prizes.map((prize) => ({ prize, to: 0 }))].map(({ pic, prize, to, deep = false }) => {
    const g = new T.Group(), hook = put(claw), car = put(trolley), line = put((q) => hue(q, INK.herDark).box(0, 0, 0, 1, 1, 1, { bev: 0 })), it = { g, hook, car, line, to, half: 9, x: 0, from: 0, at: 0, q: 0, on: false, near: 0, has: !!(pic || prize), prize, own: 1, room: true, out: deep ? 0 : 1, deep }; all.add(g)
    const picture = pic === 'steel' ? STEEL : PLAIN[pic]; if (prize || picture) {
      const [round, up, f] = prize ? [-26, 46] : picture, tilt = new T.Group(), inner = new T.Group(); probe.add(tilt); tilt.add(inner); inner.rotation.y = -round * PI / 180; tilt.rotation.x = up * PI / 180 - UP; if (prize) { const p = it.p = boats.hers(boats.make(prize, { side: 'them' })); p.hull.fly?.(0, 0.3, 1); inner.add(p); hers.push(p) } else { const a = things(inner, null); f(a); gone.push(...a.gone) } probe.updateMatrixWorld(true)
      const box = new T.Box3().setFromObject(tilt, true), size = box.getSize(V()), mid = box.getCenter(V()).applyAxisAngle(V(1, 0, 0), -UP), k = Math.min(WIDE / size.x, WIDE * 0.86 / size.y); tilt.position.sub(mid).multiplyScalar(k); tilt.scale.setScalar(k); it.half = size.y * k / 2; g.add(tilt)
    }
    it.back = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: new T.Color(INK.space), transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false })); it.back.renderOrder = 5; it.back.rotation.x = -UP; all.add(it.back); gone.push(it.back.geometry, it.back.material)
    return it
  })
  const home = (it) => V(it.x, HIGH, OUT), lands = (to) => (to === 'tube' ? V(150, 22, 0) : to === 'bridge' ? V(-60, 46, 0) : V(BAYS[to]?.x ?? 0, 30, (BAYS[to]?.s ?? 1) * 42))
  const X = V(), Y = V(), DOWN = V(0, 1, 0)
  function pose(clock) {
    const gone = slowly(off), comes = -(1 - near) * W / unit // the beam runs in from the left with all that hangs on it, and that swings out when it stands
    for (const [i, it] of row.entries()) {
      const q = slowly(it.q), a = home(it), b = lands(it.to), lies = 1 - slowly(clamp(it.out)) /* so far it is still in the wreck */, sway = calm ? 0 : (Math.sin(clock * 0.9 + i * 1.7) * 0.02 + 0.2 * (near < 1 ? near : Math.exp(-3 * since) * Math.cos(7 * since + i * 0.3))) * (1 - q); a.x += comes; X.copy(a).lerp(b, q); X.y += Math.sin(PI * q) * 34; if (lies) X.lerp(V(a.x * 0.5, 12, HE + 40), lies); const size = lerp((1 + 0.07 * it.near) * little * it.own, 0.52, q)
      if (off > 0 && !it.on) { X.addScaledVector(V(rnd(i, 1) * 60 - 30, 30 + 60 * rnd(i, 2), -260), gone); it.g.rotation.set(gone * 1.2, gone * (rnd(i, 3) - 0.5) * 3, sway) } else it.g.rotation.set(0, 0, sway)
      if (!it.room) { it.g.position.set(it.x + comes, HIGH, OUT).addScaledVector(SKY, it.down + (calm ? 0 : 1.5 * Math.sin(clock * 0.6 + i))).addScaledVector(BACK, 0.1 - 200 * gone); it.g.rotation.set(0, 0, 0); it.g.scale.setScalar(it.own); it.g.visible = off < 0.55; for (const m of [it.hook, it.car, it.line, it.back]) m.visible = false; continue }
      for (const m of [it.hook, it.car, it.line, it.back]) m.visible = true;
      it.g.position.copy(X); it.g.scale.setScalar(size); it.g.visible = it.has && it.out > 0 && !(it.on && q >= 1 && it.hides)
      const hold = ((it.q > 0 && it.q < 1) || lies > 0) && it.has; Y.copy(hold ? X : a).addScaledVector(SKY, it.half * (hold ? size : little * it.own) - (it.has || hold ? 1 : 0)); it.hook.position.copy(Y); it.car.position.set(a.x, HI, OUT); Y.y += 8; const top = V(a.x, HI - 8, OUT), l = top.distanceTo(Y); it.line.position.copy(Y); it.line.scale.set(1.2, l, 1.2); it.line.quaternion.setFromUnitVectors(DOWN, top.sub(Y).normalize())
    }
    const show = off < 0.55; if (beams) { beams.visible = show; beams.position.set(comes, -90 * gone, 0); for (const it of row) for (const m of [it.hook, it.car, it.line]) { m.visible = show && it.room && it.out > 0; if (off > 0) m.position.y -= 90 * gone } }
    dark.material.opacity = 0.3 * near * (1 - gone)
    // he comes alongside from where he lay in the fight, and goes to where the map has him
    if (wreck) { const p = { x: 14, z: HE, turn: PI + 0.05 }, a = from && near < 1 ? { x: lerp(from.x, p.x, near), z: lerp(from.z, p.z, near), turn: from.turn + wrap(p.turn - from.turn) * near } : p, b = over ? { x: lerp(a.x, over.x, gone), z: lerp(a.z, over.z, gone), turn: a.turn + wrap(over.turn - a.turn) * gone } : a, c = Math.cos(at.turn), n = Math.sin(at.turn); ship.pose(wreck, { x: at.x + b.x * c - b.z * n, z: at.z + b.x * n + b.z * c, turn: at.turn + b.turn, sunk: true, hurt: 1, ...(him.met.way && { way: him.met.way }) }); shelf.position.set(BACK.z * -n, BACK.y, BACK.z * c).multiplyScalar(deep * near * (1 - gone)); wreck.visible = off < 0.75 }
    if (works) { works.position.set(0, -28, HE - 70 - 260 * gone); works.visible = off < 0.75 }
    for (const [i, h] of small.entries()) { h.g.position.set(h.x, 6 + 5 * Math.sin((calm ? 0 : clock) * 0.35 + i), HE + 26 - 200 * gone); h.g.rotation.set(0.2 * Math.sin(i * 2), h.turn + (calm ? 0 : clock * 0.03 * (i % 2 ? 1 : -1)), 0.12) }
  }
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))
  const self = {
    objects: [all, ...(wreck ? [shelf] : [])], get spec() { return eye.spec },
    /** Where she lies. comes: where he lay from her in the fight, { x, z, turn }; goes: where the map has him, the same way. */
    lies(p, { comes = null, goes = null } = {}) { at = p; all.position.set(p.x, 0, p.z); all.rotation.y = -p.turn; from = comes; over = goes },
    /** W, H: the page. u: how many pixels one of the board is there. mid: where on the page the middle of what hangs is, beam: how high on it the beam is, xs: the columns' middles, feet: where its feet are, backs: the plates, [left, top, wide, high]; won: the same of as many prizes as have room, { x, w, back }; aft: where the others lie, one under the other; in pixels (hangs.js). size: how large things hang there. Where only the columns are others, the trolleys run there, and where all of it is higher or lower the eye goes along. */
    fit({ W: w, H: h, u, mid, beam: high, xs, feet, backs, size = 1, won = [], aft }) {
      little = size; const key = [w, h, u, high - mid[1]].join(), same = key === fits, ways = [xs, mid].join(); if (same && ways === spans) return; const runs = same && !calm; fits = key; spans = ways; W = w; unit = u; eye.fit(w, h, u, mid[1], runs); const M = V(0, HIGH, OUT), x = (q) => (q - mid[0]) / u;
      HI = HIGH + (mid[1] - high) / u / Math.cos(UP); if (beams) { beams.removeFromParent(); beams.geometry.dispose() } beams = put(beam(x(-60), x(W + 60), feet.map(x), HI)); run = runs ? 0 : 1; const far = (FAR + 28) / FAR; row.forEach((it, i) => { const cell = it.prize && won[i - hangs.length], [, top, wide, tall] = cell ? cell.back : backs[i] ?? backs[0]; it.from = it.x; if (it.prize) { const n = i - hangs.length - won.length; it.room = !!cell; it.own = Math.min(1, (cell ? wide * 0.84 : aft.w) / u / WIDE); it.at = x(cell ? cell.x + cell.w / 2 : aft.x); it.down = (mid[1] - aft.y - n * aft.step) / u } else it.at = x(xs[i]); if (!runs) it.x = it.at; it.back.scale.set(wide / u * far, tall / u * far, 1); it.high = (mid[1] - top - tall / 2) / u * far; it.back.position.copy(M).addScaledVector(SKY, it.high).addScaledVector(BACK, 28); it.back.position.x = it.x * far }); small.forEach((q, i) => { q.x = x(W * (i + 0.5) / small.length + (rnd(i, 4) - 0.5) * W * 0.1) })
    },
    /** This one is taken, or hangs again. hides: her own hull has it then, as it stands on her in a fight. now: it is there at once. */
    takes(i, on, { to = row[i].to, hides = false, now = false } = {}) { const it = row[i]; it.on = on; if (on) { it.to = to; it.hides = hides } if (now || calm) it.q = on && it.has ? 1 : 0 },
    /** This one is seen, or lies deeper in and nobody knows of it; from there the claw fetches it. now: it hangs there at once. */
    finds(i, on, now = false) { const it = row[i]; if (on && it.deep && !now) heard('fetches', eye.at(it.at, HIGH, OUT)[0] / W * 2 - 1, FETCHES); it.deep = !on; if (!on || now || calm) it.out = on ? 1 : 0 },
    /** Pale on her: [{ id, bay }] of what would come there. */
    shows(list = []) { const key = JSON.stringify(list); if (key === shown) return; shown = key; ghost?.leave(); ghost = null; if (list.length) all.add(ghost = pale(list)) },
    /** The pointer is on this one, or on none. */
    points(i) { was = i },
    get moves() { return run < 1 || eye.moves || row.some((it, i) => (!it.deep && it.out < 1) || it.q !== (it.on && it.has ? 1 : 0) || Math.abs(it.near - (i === was ? 1 : 0)) > 0.02) },
    ends() { run = 1; for (const it of row) { it.q = it.on ? 1 : 0; it.out = it.deep ? 0 : 1 } },
    /** k: how far the eye has come alongside, 0 to 1. gone: how far it has gone on from here. */
    frame(dt, clock, k = 1, away = 0) { if (k > 0 && !near && k < 1) heard('beam', row.length, 0.5); near = k; since = k < 1 ? 0 : since + dt; if ((groan -= dt) < 0) { groan = 9 + 8 * rnd(clock, 3); if (wreck && away === 0) heard('creaks', 0.6 * rnd(clock, 5) - 0.3, rnd(clock, 7)) } off = away; run = clamp(run + dt / RUNS); eye.frame(run); for (const [i, it] of row.entries()) { it.x = lerp(it.from, it.at, slowly(run)); if (it.p?.hull.fly && !calm) it.p.hull.fly(clock, 0.3, 1); it.back.position.x = it.x * (FAR + 28) / FAR; it.back.material.opacity = 0.25 * k * k * (1 - clamp(away * 4)) * it.out; if (!it.deep) it.out = clamp(it.out + dt / FETCHES); const before = it.q, down = 1 - DOWN / SWINGS; it.q = clamp(it.q + (it.on ? dt : -dt) / SWINGS); if (it.on && it.has && it.q >= down && before < down) heard('setsDown', eye.at(...lands(it.to))[0] / W * 2 - 1); it.near += ((i === was ? 1 : 0) - it.near) * (1 - Math.exp(-dt * 14)) } pose(clock); all.visible = away < 1; if (wreck && away >= 1) wreck.visible = false },
    /** Where on the page one of her bays is, when the eye stands. */
    bay: (i) => eye.at(BAYS[i].x, 16, BAYS[i].s * 44),
    leave() { for (const p of hers) boats.drop(p); for (const o of gone) o.dispose(); for (const m of dies) m.dispose(); beams?.geometry.dispose(); ghost?.leave(); all.removeFromParent(); if (wreck) { ship.drop(wreck); shelf.removeFromParent() } },
  }
  return self
}
