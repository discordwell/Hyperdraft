// there.js: the place she has stopped at lies beyond her, in the same space and the same light: a wreck with a ship still in its hangar, a gap full of mines, three freighters. What each choice is about stands there itself, its plate below it and a thin line from one to the other (hangs.js, road.js), and what is chosen is seen being done.
// (The lead, 2026-12-23: "every stop is one page with the place in it, and each choice is a plate at the thing it is about".) A guest of the map like the wreck of a fight (alongside.js), and told as that is: from her, x ahead, z to starboard, toward whoever looks. What stands there is built in ../pieces/places.js.
import * as T from 'three'
import { BAYS } from '../her/line.js'
import { clamp, lerp, smooth } from '../pieces/hulls.js'
import { Light } from '../pieces/light.js'
import { built } from '../pieces/places.js'
import { pale, RUNS } from './alongside.js'
import { BACK, close, FAR, HIGH, OUT, SKY, slowly, UP } from './flight.js'

const BEYOND = 260 // so much further off than what hangs over a wreck
/** Seconds: what is chosen is done, and any press ends it. */
export const TAKES = 0.9
const RAD = Math.PI / 180

let shared = null
/** place: of SIGNALS in ../../run/table.mjs. here: { pic: of the card one can have there, part }. */
export function there({ scene }, { place, here, calm = false }) {
  const light = shared ??= new Light({ glows: 90, streaks: 220, marks: 1, bits: 1 }), all = new T.Group(), seat = new T.Group(), turn = new T.Group(), eye = close(), it = built(place, here, light), q = new Proxy({}, { get: (o, id) => o[id] ?? 0 }), what = {}, V = new T.Vector3(), home = { at: new T.Vector3(), size: 1 }, from = { at: new T.Vector3(), size: 1 }, to = { at: new T.Vector3(), size: 1 }, tilt = it.up * RAD - UP
  let chosen = [], begun = false, gets = null, ghost = null, shown = '', page = '', spot = '', run = 1, over = 0
  scene.add(all, light); all.add(seat); seat.add(turn); turn.add(it.root); turn.rotation.y = -it.round * RAD; it.root.position.set(...it.mid).negate()
  /** Where a point of the place is on the page. */
  const px = (p) => { const [x, y, z] = all.worldToLocal(p).toArray(); return eye.at(x, y, z) }
  /** What lies in it comes over her: she lies in the foundry herself, and it is as long as she is. */
  const stands = (shown = 1) => { const k = slowly(over); seat.position.copy(home.at).lerp(V.set(0, 30, 0), k); seat.scale.setScalar(lerp(home.size, 1 / 0.84, k) * Math.max(0.01, shown)); seat.rotation.x = tilt * (1 - k); turn.rotation.y = -it.round * RAD * (1 - k); it.root.position.set(...it.mid).multiplyScalar(k - 1) }
  const goes = () => { const k = slowly(run); home.at.lerpVectors(from.at, to.at, k); home.size = lerp(from.size, to.size, k); stands(); all.updateMatrixWorld(true) }
  const self = {
    objects: [all, light], get spec() { return eye.spec },
    lies(p) { all.position.set(p.x, 0, p.z); all.rotation.y = -p.turn; all.updateMatrixWorld(true) },
    /** W, H: the page. u: how many pixels one of the board is where the eye looks. room: where on the page what there is to see has its place, [left, top, right, bottom]. eye: how high on it the eye looks at. Where only that is another, the eye goes there. */
    fit({ W, H, u, room: [l, a, r, b], eye: high }) {
      const now = [l, a, r, b, high].join(), same = [W, H, u].join() === page; if (same && now === spot) return; const runs = same && !calm, deep = (FAR + BEYOND) / FAR; page = [W, H, u].join(); spot = now; run = runs ? 0 : 1; eye.fit(W, H, u, high, runs)
      from.at.copy(home.at); from.size = home.size; to.at.set(((l + r) / 2 - W / 2) / u * deep, HIGH, OUT).addScaledVector(SKY, (high - (a + b) / 2) / u * deep).addScaledVector(BACK, BEYOND); to.size = Math.min((r - l) / it.wide, (b - a) / it.high) / u * deep; goes()
    },
    /** These are chosen now: it is seen being done. What was chosen before she came is done already. pic: of the card that is given for it; next: of the one that lies there after that. */
    choose(ids, pic, next = null) { what.next = next; if (String(ids) === String(chosen) && begun && what.pic === pic) return; if (ids.length && what.pic !== pic) { what.pic = pic; q[ids.at(-1)] = 0 } else if (ids.length > chosen.length && chosen.includes(ids.at(-1))) q[ids.at(-1)] = 0 /* once more the same */; chosen = ids; if (calm || !begun) self.ends(); begun = true },
    ends() { for (const i in q) q[i] = 0; for (const i of chosen) q[i] = 1; run = 1 },
    /** Pale on her: [{ id, bay }] of what would come there. */
    shows(list = []) { const key = JSON.stringify(list); if (key === shown) return; shown = key; ghost?.leave(); ghost = null; if (list.length) all.add(ghost = pale(list)) },
    points() {},
    get moves() { return run < 1 || eye.moves || Object.keys(q).some((i) => q[i] !== (chosen.includes(i) ? 1 : 0)) || chosen.some((i) => q[i] < 1) },
    /** near is for whom she has met in a fight. gone: how far the eye has gone up from here: the place is one of the map's signs again. */
    frame(dt, clock, near = 1, gone = 0) {
      run = clamp(run + dt / RUNS); eye.frame(run); goes()
      for (const i of chosen) if (!(q[i] > 0)) q[i] = 1e-4; for (const i in q) q[i] = clamp(q[i] + (chosen.includes(i) ? dt : -2 * dt) / TAKES)
      light.begin(); gets = it.pose(q, calm ? 0 : clock, what); over = place === 'berth' ? q.lie : 0; const k = 1 - smooth(0.35, 1, gone); stands(k); all.visible = light.visible = k > 0.01
      for (const m of it.k.stones) if (m.turns && !calm) m.rotation.y = m.turns * clock; all.updateMatrixWorld(true); if (all.visible) for (const g of it.k.all) if (g.visible) g.a.shines(g.lit); light.end(0)
    },
    /** Where on the page the thing is that a choice is about, when the eye stands, or null. */
    about(id) { if (!it.at[id]) return null; const was = run; run = 1; goes(); const p = px(it.root.localToWorld(V.set(...it.at[id]))); run = was; goes(); return p },
    /** And where the thing is now that one gets by it. */
    get gets() { return gets ? px(gets.getWorldPosition(V)) : null },
    bay: (i) => eye.at(BAYS[i].x, 16, BAYS[i].s * 44),
    leave() { ghost?.leave(); light.removeFromParent(); all.removeFromParent(); for (const g of it.k.all) { for (const o of g.a.gone) o.dispose(); g.traverse((m) => m.isInstancedMesh && m.dispose()) } for (const m of it.k.stones) { m.geometry.dispose(); m.material.dispose() } },
  }
  return self
}
