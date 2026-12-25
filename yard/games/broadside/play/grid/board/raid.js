// raid.js: Hit and Run on the board. While its card is held or pointed at, a thin ring lies round every ship of hers that would strike from where it is; over her the blows are drawn as well, with what they take and whom they break, for the board is by then the one after them. And once it is laid the ring says who can go its whole way once more.
import { sight } from './sight.js'
import { signs } from './signs.js'
import { HERS } from './tones.js'

const told = new WeakMap() // the card, played once for each state: { events, after }, or null where it cannot be laid
const played = (t, rules, key) => { if (!told.has(t.state)) told.set(t.state, rules.legal(t.state).some((k) => k.key === key) ? (({ state, events }) => ({ events, after: rules.see(state) }))(rules.step(t.state, key)) : null); return told.get(t.state) }
const NONE = { glass: () => [], plates: [] }
/** Gives what lies on the glass and the plates, as signs() does. */
export function raid(t, rules) {
  const { seen: v, scene: { low, flat, S, unit } } = t, id = t.held ?? t.near ?? t.focus, card = !t.busy && id && v.hand?.find((c) => c.uid === id && /^hitrun/.test(c.id)), key = card && `card:${id}:me`, is = card ? played(t, rules, key) : null
  const blows = (is?.events ?? []).filter((e) => e.t === 'work'), who = new Set(blows.map((e) => e.id)), hers = (v.ships ?? []).filter((q) => q.mine !== false && q.cell)
  if (!t.busy) for (const q of hers) if (who.has(q.id) || !card && q.done && !q.sent && q.id !== t.held) { const [x, z] = flat(q.cell), r = S * 0.44; low.line(Array.from({ length: 41 }, (_, i) => [x + Math.cos(i * Math.PI / 20) * r, z + Math.sin(i * Math.PI / 20) * r]), 3 * unit, HERS, 0.95, { y: 1.5 }) }
  if (!is || t.over !== key) return NONE
  const turn = { before: v, events: is.events, gone: is.events.filter((e) => e.t === 'gone'), after: is.after, over: null }, { glass, plates } = signs(t, sight({ seen: v, turns: [turn] }), { seen: v, after: v }), own = (q) => ({ ...q, key: `raid ${q.key}` })
  return { glass: (pen) => glass(pen).map(own), plates: plates.map(own) } // each blow as every other: from whoever strikes to whom, and what it takes there
}
