// rules.mjs: the sample's fight, told in her twelve lights and in how full her sides are, so that she can be seen at work before the toys tell her.
import * as sample from '../sample/rules.mjs'
const lights = (me) => Math.ceil(me.hull / me.hullMax * 12)
function told(r) {
  const see = (s) => { const v = r.see(s), full = (side) => Array(7).fill(s.orders.some((o) => o.side === side) ? 1 : [1, 0.5][s.ready[side]] ?? 0); return { ...v, me: { ...v.me, lights: lights(v.me), load: { port: full('port'), starboard: full('starboard') } } } }
  return { ...r, see, step(s, key) { const out = r.step(s, key); let hull = r.see(s).me.hull; const max = r.see(s).me.hullMax; for (const e of out.events) if (e.t === 'hit' && e.to === 'me') { const was = lights({ hull, hullMax: max }); hull -= e.dmg; e.lights = was - lights({ hull: Math.max(0, hull), hullMax: max }) } return out } }
}
export const make = (kind) => told(sample.make(kind))
export const { GRID, start, legal, step, over, see, guess, now, LINEUPS, NAMES, DECKS } = { ...sample, ...make('square') }
