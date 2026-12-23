// A dull captain, so that a match can be played: it lays what fits on the side that faces the other ship, sends whoever is out to it, swings toward it and fires when that brings something.
// He sits in his own chair: `state` is veiled(turned(state)), so he is `me` and the other is `him`. A better one: rules.minds.captain.
import * as rules from './rules.mjs'

export function dull(state) {
  const out = []; let s = { ...state, waits: 0 }; const press = (k) => { s = rules.step(s, k).state; out.push(k) }, reaches = (q) => Object.values(rules.see(q).him.armor).reduce((n, a) => n + a.through * 3 + a.reached, 0)
  for (const { id } of rules.see(s).ships.filter((p) => p.mine)) { const keys = rules.legal(s).filter((k) => k.ship === id && k.to?.id), best = keys.map((k) => [reaches(rules.step(s, k.key).state), k.key]).sort((a, b) => b[0] - a[0])[0]; if (best) press(best[1]) }
  const v = rules.see(s), [dx, dy] = v.me.facing, [x, y] = [v.him.at[0] - v.me.at[0], v.him.at[1] - v.me.at[1]], t = x * dx + y * dy, o = y * dx - x * dy, side = o < 0 ? 0 : 3
  const swing = Math.abs(o) > Math.abs(t) + 2 || t < -4 ? `wheel:${o < 0 ? -1 : 1}` : null; if (swing && rules.legal(s).some((k) => k.key === swing)) press(swing)
  const fires = rules.legal(s).some((k) => k.key === 'fire') && rules.step(s, 'fire').state; if (fires && reaches(fires) > reaches(s)) press('fire')
  for (let i = 0; i < 5; i++) { const k = rules.legal(s).filter((q) => q.kind === 'card' && /:\d$/.test(q.key)).sort((a, b) => (Math.floor(b.key.slice(-1) / 3) * 3 === side) - (Math.floor(a.key.slice(-1) / 3) * 3 === side))[0]; if (k) press(k.key) }
  return out
}
