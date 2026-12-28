// Undo outside the turn of a fight: what one press takes back, and what that is called. The shell asks for both with no page there (../../client/engine.ts), and the page that holds the run itself asks for the same (../grid/board/road.js).
// "I would like undo to be *much* more generous in regular mode, basically all the way up to the last act boss! It should also let you undo shopping decisions and choices when you haven't moved on yet" (the owner, 2026-12-24, for every game.)
import { SIGNALS, STOPS } from './table.mjs'

/** Whether a key at a stop can be taken back: every choice can, until she sails. A further look into a wreck has shown something that nobody could know. */
export const backs = (key) => !/^(sail|look)$/.test(key)

/** How many of these keys one press takes back, the latest is the last of them, and which one it is named by. One run of the slider over her hull is one choice; and what a captain has ordered goes with what led there, or he would order it again and nobody ever came past it. */
export function undone(keys) {
  const one = /^plates:/.test(keys.at(-1)) ? (i) => /^plates:/.test(keys[i - 1]) : (i) => /^his\b/.test(keys[i])
  let i = keys.length - 1; while (i > 0 && one(i)) i--
  return { steps: keys.length - i, named: i }
}

/** What his orders are called. Nobody reads it: where nothing but them could be taken back, there is nothing to take back, for he would order the same again. */
export const HIS = 'his orders'

/** What a key is called behind "Undo", in the state it was played in: named(s, key). R: the run's rules; words: the names of cards and parts; bays: of her six places. */
export const undoNames = (R, words, bays = []) => (s, key) => {
  const [what, id] = key.split(':'), card = (q) => words.cards[q]?.name ?? q, part = (q) => words.parts[q]?.name ?? q
  if (s.place === 'fight') { if (what === 'his') return HIS; if (what === 'end') return 'the turn'; const all = R.legal(s), k = all.find((q) => q.key === key) ?? all.find((q) => q.ship && q.ship === id) /* the page makes the key of a ship that is sent */; return k?.undo ?? k?.text ?? 'the last order' }
  const { here: h, want: w } = s, stop = (at) => { const q = s.chart.rows[at]?.[id]; return q ? (q.kind === 'captain' && R.lineup(q.id)?.name) || STOPS[q.kind] : 'the stop' }, does = (d) => { const [on, q] = d.split(':'); return { mend: 'Mend', clear: 'Clear a Jammed card', refit: `${card(q)}, refitted`, strip: `${card(q)}, broken up` }[on] }
  switch (what) {
    case 'ship': return words.ships?.[id]?.name ?? 'The ship'
    case 'card': return id === 'none' ? 'No card' : card(h.offer[id])
    case 'part': return part(h.one.parts[id])
    case 'crew': return 'His crew'
    case 'none': return 'No part'
    case 'pick': return SIGNALS[h.signal].choices[id][0]
    case 'keep': case 'leave': { const { card: c, part: p } = h.finds[id]; return `${p ? part(p) : card(c)}${what === 'keep' ? '' : ', left'}` }
    case 'further': return 'Look further in'
    case 'buy': return `${id in R.PARTS ? part(id) : card(id)}${w.buys?.includes(id) ? ', given back' : ''}`
    case 'build': return `${card(s.wrecked[id])}, ${w.builds?.includes(+id) ? 'given back' : 'built again'}`
    case 'strike': return `${card(id)}, ${w.strike === id && s.here.stock ? 'kept' : 'struck off'}`
    case 'plates': return 'Mend'
    case 'not': return `${does(w.does[id]).split(',')[0]}, given back`
    case 'place': { const { come, open } = R.see(s).seats, q = open ?? come.at(-1); return `${q ? part(q) : 'The part'}, ${bays[id] ?? 'hung'}` }
    case 'next': return `next: ${stop(s.at)}`
    case 'after': return `then: ${stop(s.at + 1)}`
    case 'sail': return 'Go'
    case 'look': return 'Look further in'
    default: return does(key) ?? 'the last choice'
  }
}
