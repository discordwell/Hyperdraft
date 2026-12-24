// lives.js: how much of a great ship is left, seen on the ship itself. (The lead, 2026-12-23: "What is lit is the part of her that lives.")
//   A LAMP for each mark of her hull, one behind the other in a seam along her ridge. With each mark that she loses the foremost of them goes out, so it grows dark from the bow to the stern, and what is lit in the end is what lies about her engines.
//   THE LAST THREE: she hangs over to the side of her worst wound and does not come level any more. One of her engines is dead with the third, one more with each that goes, and the next one stutters. And as a blow takes her there, her bulkheads shut: a line of light across her for each, closing from both sides, from the bow to the stern.
//   NONE: what is lit goes dark from the wound outward.
// He is a ship like her: all of it is his as well.
import * as T from 'three'
import { bars } from '../pieces/hulls.js'
import { INK, rgb } from '../pieces/palette.js'
import { clamp, smooth } from './look.js'
import { shown, voice } from './voice.js'

export const FEW = 3, EACH = 0.085
const WALLS = [120, 46, 20, -50, -76, -146], SHUT = 0.42, NEXT = 0.11, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), tile = new T.Matrix4(), ink = new T.Color()
let lamps

const MOST = 480
export function begin(space) { lamps = bars(MOST); space.scene.add(lamps) }
/** What stands on another stage with them */
export const stays = () => [lamps]
/** how many marks are left, and of how many: whoever shows a ship says how many it has (whole, ../board/scene.js) */
export const left = (p) => (p.whole ? Math.max(0, Math.round((1 - p.at0.hurt) * p.whole)) : null)
const few = (p) => { const n = left(p); return n !== null && n <= FEW && p.whole > FEW * 2 }

/** how high the ship is over each of these places on its middle line, or none where one sees through it */
export function ridge(geo, xs, z = 0.1) {
  const a = geo.attributes.position, ix = geo.index, n = ix ? ix.count : a.count, at = (i) => (ix ? ix.getX(i) : i), top = xs.map(() => -1e3)
  for (let i = 0; i < n; i += 3) {
    const [p, q, r] = [at(i), at(i + 1), at(i + 2)], [ax, bx, cx] = [a.getX(p), a.getX(q), a.getX(r)], [az, bz, cz] = [a.getZ(p), a.getZ(q), a.getZ(r)]; if (Math.min(az, bz, cz) > z || Math.max(az, bz, cz) < z) continue; const lo = Math.min(ax, bx, cx), hi = Math.max(ax, bx, cx), area = (bx - ax) * (cz - az) - (cx - ax) * (bz - az); if (Math.abs(area) < 1e-6) continue
    xs.forEach((x, k) => { if (x < lo || x > hi) return; const u = ((x - ax) * (cz - az) - (cx - ax) * (z - az)) / area, v = ((bx - ax) * (z - az) - (x - ax) * (bz - az)) / area; if (u >= -1e-6 && v >= -1e-6 && u + v <= 1 + 1e-6) top[k] = Math.max(top[k], a.getY(p) + u * (a.getY(q) - a.getY(p)) + v * (a.getY(r) - a.getY(p))) })
  }
  return top
}
/** Where its lamps sit, the hindmost first */
function rows(p) {
  const key = `${p.hull.geometry.id} ${p.whole}`; if (p.lamps?.key === key) return p.lamps.at
  const n = p.whole, from = -146, step = 264 / n, xs = Array.from({ length: n }, (_, i) => from + step * (i + 0.5)), top = ridge(p.hull.geometry, xs), near = (l, f) => l.map((_, i) => f(...l.slice(Math.max(0, i - 1), i + 2))), real = top.map((y) => (y < 0 ? p.build.deck : y)), sane = near(near(real, Math.max), Math.min) /* none lies in a hole between two that stand higher */; sane[0] = real[0]; sane[n - 1] = real[n - 1]; p.lamps = { key, step, at: xs.map((x, i) => [x, sane[i]]) }; return p.lamps.at
}
const bar = (p, x, y, w, h, d, c, z = 0) => { if (lamps.count >= MOST) return; lamps.setMatrixAt(lamps.count, tile.makeScale(w, h, d).setPosition(x, y, z).premultiply(p.sway.matrixWorld)); lamps.setColorAt(lamps.count++, ink.set(c)) }

// Cold Start's outer hull is one baked mesh while he sleeps. Once the sixth
// bay wakes, split that mesh into six broad chunks so the shell can leave in
// separate, weighty pieces while the ordinary red frame is revealed beneath.
const BREAK_STEP = 0.24, BREAK_SPAN = 0.78, BREAK_OUT = 92
function shellPieces(source) {
  const g = source.index ? source.toNonIndexed() : source, pos = g.attributes.position, groups = Array.from({ length: 6 }, () => [])
  for (let i = 0; i < pos.count; i += 3) {
    const x = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3, z = (pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)) / 3
    const row = x < -62 ? 0 : x < 56 ? 1 : 2, side = z < 0 ? 0 : 1
    groups[row * 2 + side].push(i, i + 1, i + 2)
  }
  return groups.map((ids) => {
    const out = new T.BufferGeometry()
    for (const [name, a] of Object.entries(g.attributes)) {
      const values = new a.array.constructor(ids.length * a.itemSize)
      ids.forEach((at, i) => values.set(a.array.subarray(at * a.itemSize, (at + 1) * a.itemSize), i * a.itemSize))
      out.setAttribute(name, new T.BufferAttribute(values, a.itemSize, a.normalized))
    }
    out.computeBoundingSphere(); return out
  })
}
function lineOf(c) { return new T.Vector3(...rgb(c)) }
function line(p, c) {
  for (const m of [p.hull.material, p.part]) m?.uniforms?.uLine?.value?.copy(lineOf(c))
}
function clearShell(p) {
  for (const q of p.coldBreak?.pieces ?? []) { q.removeFromParent(); q.geometry.dispose() }
  p.coldBreak = null
}
function resetCold(p) {
  clearShell(p); p.coldAwake = false; p.hull.geometry = p.coldBare ?? p.bare; p.uni.uCold.value = 1; line(p, p.build.edge)
}
function wakeCold(p, clock) {
  const source = p.coldBare ?? p.bare; if (!source || !p.build.awake) return
  p.coldBare = source; clearShell(p); const pieces = shellPieces(source).map((geo) => { const q = new T.Mesh(geo, p.hull.material); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; p.sway.add(q); return q })
  p.hull.geometry = p.build.awake; p.coldAwake = true; p.coldBreak = { t0: clock, pieces }
}
function breakCold(p, clock) {
  const q = p.coldBreak; if (!q) return
  const t = clock - q.t0
  q.pieces.forEach((m, i) => {
    const start = i * BREAK_STEP, u = clamp((t - start) / BREAK_SPAN), e = smooth(0, 1, u), side = i % 2 ? 1 : -1, row = Math.floor(i / 2)
    if (u <= 0) return
    m.position.set((row - 1) * 8 * e, 20 * e * (1 - e), side * BREAK_OUT * e)
    m.rotation.set(side * 0.38 * e, (row - 1) * 0.18 * e, -side * 0.22 * e)
    if (u >= 1) m.visible = false
  })
  if (t < BREAK_STEP * 5 + BREAK_SPAN) return
  clearShell(p); p.uni.uCold.value = 0; line(p, INK.himEdge)
}

/** The bands that lie across it where its walls are shut for good: [x, z, y], a piece every ACROSS. Each lies where its back is barest near its wall, and goes over what is left there in one line. */
const ACROSS = 7, ASIDE = [0, -5, 5, -10, 10, -15, 15, -20, 20]
function bands(p) {
  if (p.bands) return p.bands; const zs = Array.from({ length: 17 }, (_, i) => (i - 8) * ACROSS), xs = WALLS.flatMap((x) => ASIDE.map((d) => x + d)), tops = zs.map((z) => ridge(p.hull.geometry, xs, z + 0.1))
  return (p.bands = WALLS.map((_, k) => { const high = (i) => tops.reduce((n, t) => n + Math.max(0, t[i]), 0) / tops.length, i = ASIDE.map((_, j) => k * ASIDE.length + j).reduce((a, b) => (high(b) < high(a) - 1 ? b : a)); return zs.map((z, j) => [xs[i], z, tops[j][i] > 0 ? Math.max(...[j - 1, j, j + 1].map((q) => tops[q]?.[i] ?? 0)) : 0]).filter(([, , y]) => y > 0) }))
}
/** Its bulkheads are shut, and stay so: whoever has them as a part. now: they shut as one looks, from the bow to the stern, each with its blow; else they are shut already. soon: he will have them, and where they lie is found before the match begins and not in the turn.
 *  (The lead, 23 December 2026: on turn five The Other One changed, and nothing but a word and a line on his bar said so.) */
export function walled(p, is, now = false, soon = is) { if (soon) bands(p); if (!!p.walled === is) return; p.walled = is; p.shuts = null; if (is && now) shut(p, 0.1) }
function shut(p, after) { p.walls = after; for (let k = 0; k < WALLS.length; k++) shown(after + NEXT * k + SHUT * 0.8, () => voice.bulkhead(k, WALLS.length, p.kind !== 'her')) }
/** A blow has landed: did it take the ship among its last three? was: how many it had */
export function struck(p, was, x) { if (!p.walled && was > FEW && few(p) && left(p) > 0) { p.shuts = null; shut(p, 0.42) } }
/** what of engine i still burns: 1 all of it. of: how many there are; they are counted from the side of the wound */
export function engine(p, i, clock) {
  if (!few(p)) return 1; const n = left(p), dead = Math.min(FEW + 1 - n, p.build.engines.length - 1) /* one is left as long as the ship is */, order = p.build.engines.map(([, , z], k) => [z * (p.leans || 1), k]).sort((a, b) => b[0] - a[0]).findIndex(([, k]) => k === i), u = p.since == null ? 9 : clock - p.since
  if (order < dead) return order < dead - 1 || u > 0.7 ? 0 : u < 0.2 ? 1 : u < 0.3 ? 0.1 : u < 0.42 ? 0.8 : u < 0.5 ? 0 : u < 0.58 ? 0.4 : 0
  if (order > dead) return 1; const t = clock % 3.1, a = t < 1.7 ? t : t - 1.7 + 0.03; return a < 0.07 ? 0.3 : a < 0.12 ? 0.8 : a < 0.30 ? 0 : a < 0.35 ? 0.5 : a < 0.41 ? 0.1 : a < 0.55 ? 1.35 : 1
}
/** How far it hangs over, after all that swings in it: to the side of its worst wound, the farther the less is left */
export function hangs(p, dt, clock, still) {
  if (few(p) && !p.leans) { p.leans = Math.sign(p.met?.z ?? 0) || 1; p.since = p.lean == null ? null : clock } else if (!few(p)) p.leans = 0
  const n = left(p), to = p.leans ? p.leans * [0.21, 0.19, 0.155, 0.12][n] : 0; p.lean = p.lean == null || still ? to : p.lean + (to - p.lean) * (1 - Math.exp(-dt * 1.7)); return p.lean
}
/** One picture: the lamps, and the bulkheads that shut just now. stall: when its last mark went */
/** How many lamps there were in the last picture, on all of them together: for ../board/road.check.mjs. */
export const lit = () => lamps.count
export function frame(ships, clock, light) {
  lamps.count = 0
  for (const p of ships) {
    if (!p.whole || !p.parent) continue; const n = left(p), at = rows(p), long = p.lamps.step, w = long - Math.min(2.6, long * 0.28), dies = p.stall != null
    if (p.build.cold) {
      const sleeping = p.bays.some((b) => b.shut > 0)
      if (p.coldAwake && sleeping) resetCold(p)
      else if (!p.coldAwake && !sleeping) wakeCold(p, clock)
      breakCold(p, clock)
      if (!p.coldAwake) continue
    }
    p.shown ??= n; if (p.shown < n) p.shown = n; if (p.shown > n && !dies && clock - (p.wentOut ?? -9) > EACH) { p.shown--; p.wentOut = clock; p.flared = p.shown }
    at.forEach(([x, y], i) => {
      const f = p.flared === i ? 1 - (clock - p.wentOut) / 0.18 : 0, lit = dies ? i < p.shown && clock - p.stall < 0.15 + Math.abs(x - (p.met?.x ?? 0)) / 260 : i < p.shown; if (p.end && !p.hull.visible) return
      const last = n <= FEW && lit ? 1.5 : 1; bar(p, x, y - 0.1, long, 1, 8.4, INK.space); if (lit) { bar(p, x, y + 0.3, w, 1, 5.4 * last * last, p.side === 'you' ? INK.hersMark : INK.foeMark); if (last > 1) bar(p, x, y + 0.8, w * 0.72, 1, 6, INK.lamp) } if (f > 0) light.glow(p.sway.localToWorld(V(x, y + 3, 0)), 15, INK.fire, f)
    })
    if (dies && clock - p.stall > 1.2) p.shown = 0
    if (p.walls != null) { p.shuts = clock + p.walls; p.walls = null }
    if (p.walled && !dies && !(p.end && !p.hull.visible)) for (const [k, band] of bands(p).entries()) if (p.shuts == null || clock - p.shuts - NEXT * k >= SHUT) for (const [x, z, y] of band) { bar(p, x, y + 1, 11, 3, ACROSS + 0.4, INK.space, z); bar(p, x, y + 2.6, 6.4, 1.6, ACROSS + 0.4, p.side === 'you' ? INK.hersMark : INK.foeMark, z) }
    if (p.shuts != null) { WALLS.forEach((wall, k) => { const x = (p.walled && bands(p)[k][0]?.[0]) ?? wall; const u = (clock - p.shuts - NEXT * k) / SHUT; if (u <= 0 || u >= 1.25) return; const half = 62 * (1 - smooth(0.15, 1, u)), y = Math.max(...at.filter(([a]) => Math.abs(a - x) < 30).map((q) => q[1]), p.build.deck) + 5, pt = (z) => p.sway.localToWorld(V(x, y, z)); if (half > 1) light.streak(pt(half), pt(-half), 5.5, INK.lamp, 1, 1); if (u > 0.85) light.glow(pt(0), 15.9, INK.fire, 1 - (u - 0.85) / 0.4) }); if (clock - p.shuts > 3) p.shuts = null }
  }
  lamps.instanceMatrix.needsUpdate = lamps.instanceColor.needsUpdate = true
}
