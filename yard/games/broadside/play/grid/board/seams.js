// seams.js: what stays open (No Time to Weld), beside whom it is about: a sign and how much is still missing, the hits it takes on a small foe, the armor that still stands on a side of a great ship. The tear itself is made in ../her/seam.js.
import { icon } from './icons.js'

const from = (g, a, o) => { const [u, v] = g.facing; return [g.at[0] + a * u - o * v, g.at[1] + a * v + o * u] }
/** where the sign of a side can stand: beside the hull and off its middle, where the numbers of the hits are. The first place that is free is taken: his bow lay under hers, and the sign with it. */
const AT = { port: [[-2.4, -2.1], [2.4, -2.1]], starboard: [[-2.4, 2.1], [2.4, 2.1]], bow: [[4.2, -1.9], [4.2, 1.9], [5.6, -1.9], [5.6, 1.9]], stern: [[-4.3, -1.9], [-4.3, 1.9], [-5.7, -1.9], [-5.7, 1.9]] }, CLEAR = 1.4
const free = (places, bodies) => places.find(([x, y]) => !bodies.some(([a, b]) => Math.hypot(a - x, b - y) < CLEAR)) ?? places[0]
const EDGE = { port: [[-3.4, -1.7], [3.2, -1.7]], starboard: [[-3.4, 1.7], [3.2, 1.7]], bow: [[3.9, -1.5], [3.9, 1.5]], stern: [[-3.9, -1.5], [-3.9, 1.5]] }
const breaks = (n) => `${n} more ${n > 1 ? 'break' : 'breaks'} it`, stands = (n) => (n ? `${n} armor ${n > 1 ? 'stand' : 'stands'} there` : 'no armor stands there')
/** seen: what the page draws. tones: hers and his, for a ring round whatever is hit in this turn and stays open for the next. */
export function seams(t, { me, him, foes, ships }, [hers, his]) {
  const { flat, low, high, UP, unit } = t.scene, sign = (at, y, n, next, says) => t.tag(flat(at), y, icon('seam', n, { name: 'Stays open', says }), `seam${next ? ' next' : ''}`)
  for (const f of foes) {
    if (f.stays != null) { t.outline(low, f.cells, hers, 1, { w: 2.4 * unit, y: 1.4 }); sign([f.at[0] + 0.7, f.at[1] + 0.75], 4, f.stays, true, `It is not whole again next turn: ${breaks(f.stays)} then.`) }
    else if (f.open != null && !f.ends) sign([f.at[0] + 0.7, f.at[1] + 0.75], 4, f.open, false, `It is not whole again yet: ${breaks(f.open)} this turn.`)
  }
  for (const [g, tone, other] of [[him, hers, me], [me, his, him]]) for (const side of new Set([...Object.keys(g?.open ?? {}), ...Object.keys(g?.stays ?? {})])) {
    const next = g.stays[side], n = next ?? g.open[side], bodies = [...(other?.cells ?? []), ...foes.flatMap((f) => f.cells), ...ships.map((p) => p.cell)]
    if (next != null) high.line(EDGE[side].map(([a, o]) => flat(from(g, a, o))), 2.4 * unit, tone, 1, { y: UP * 0.6 })
    sign(free(AT[side].map(([a, o]) => from(g, a, o)), bodies), 4, n, next != null, next != null ? `What was used up there stays so: ${stands(n)} next turn.` : `What was used up there is not back yet: ${stands(n)} this turn.`)
  }
}
/** While the turn plays: it tears open under the blow, and not when the turn is over. d: the hit. */
export function tore(t, d) {
  const great = d.to === 'me' || d.to === 'him', open = (great ? t.seen[d.to] : t.seen.foes.find((f) => f.id === d.to))?.open
  if (great ? open?.[d.side] != null : open != null) t.scene.tears(d.to, great ? { [d.side]: open[d.side] } : open)
}
