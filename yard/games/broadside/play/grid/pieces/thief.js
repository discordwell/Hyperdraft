// thief.js: how a Burglar steals: it goes at the bay with its horseshoe before it, takes hold, and backs out with what lay in there, which is longer than itself. From then on that hangs on it: it goes home with it, and is gone with it (boats.js, drop).
import * as T from 'three'
import { body, boatOf, clamp, smooth } from './hulls.js'
import { hullOf } from './models.js'

/** where the horseshoe holds, and where on each gun it takes hold, in units of their own (fleet.js) */
const GRIP = 14, MUZZLE = { hisGun: 15, hisGunLong: 18, hisGunClose: 11.5, cannon: 15, cannonLong: 18, cannonClose: 11.5 }, AS = 1.2
const GUNS = { them: { gun: 'hisGun', long: 'hisGunLong', close: 'hisGunClose' }, you: { gun: 'cannon', long: 'cannonLong', close: 'cannonClose' } }
/** What is dragged, by its card. side: whose it was */
const lootOf = (card, side) => { const id = String(card).match(/^[a-zA-Z]+/)?.[0]; return GUNS[side][id] ?? hullOf(id, side) ?? (side === 'them' ? 'hisGun' : 'cannon') }
/** Its seconds: there, it holds and pulls, and it is out with it */
const THERE = 0.34, HOLDS = 0.16, OUT = 0.7
/** at: the mouth of the bay, or whom it steals from. card: what. takes(): it has it. The rest are the hands of boats.js. */
export function rob(p, { at, card, takes }, { put, grips, sound }) {
  const a = { ...p.at0 }, dx = at[0] - a.x, dz = at[1] - a.z, d = Math.hypot(dx, dz) || 1, turn = Math.atan2(dz, dx), by = Math.atan2(Math.sin(turn - a.turn), Math.cos(turn - a.turn)), far = Math.max(0, d - GRIP * p.k); let has = false; sound('dart', p)
  return { len: THERE + HOLDS + OUT, end: { turn }, f: (t) => {
    const u = clamp(t / THERE), out = t < THERE + HOLDS ? 0 : smooth(0, OUT, t - THERE - HOLDS) ** 1.3, e = u * (1.6 - 0.6 * u) * (1 - out), tugs = has && !out ? 0.05 * Math.sin((t - THERE) / HOLDS * Math.PI * 2) : 0
    put(p, { x: a.x + dx / d * far * (e - tugs), z: a.z + dz / d * far * (e - tugs), turn: a.turn + by * smooth(0, 0.5, u), run: u < 1 ? 1 - 0.6 * u : 0.7 })
    if (u < 1 || has) return; has = true; const side = p.side === 'you' ? 'them' : 'you', name = lootOf(card, side), it = boatOf(name, side), g = p.loot = new T.Group(), m = body(name, it), k = MUZZLE[name] ? AS : Math.min(AS, 34 / it.long); m.fly?.(0, 0, 1)
    m.scale.setScalar(k); m.rotation.y = Math.PI; m.position.x = GRIP + (MUZZLE[name] ?? it.long / 2) * k; g.add(m); p.sway.add(g); grips(at); takes?.()
  } }
}
