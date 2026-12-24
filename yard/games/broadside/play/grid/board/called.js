// called.js: Called It on the board: the way he is said to swing, and what comes of it. The way: a ring round the spaces on that side that his bow comes round to, and an arrow from it into them, for as long as it stands. What comes of it: his orders, one dot each, struck through where she was right.
import { HERS } from './tones.js'

/** His orders as dots, and a line through them where they are gone. more: hers after them, twice over */
const dots = (n, x, cls) => Array.from({ length: n }, (_, i) => `<circle class="${cls}" cx="${x + i * 13}" cy="8" r="4.6"/>`).join('')
export const crew = (n, { gone = true, more = 0 } = {}) => { const w = n * 13 + 5, hers = more ? w + 6 : 0, all = hers ? hers + more * 13 + 3 : w; return `<svg class="crewed${gone ? ' gone' : ''}" viewBox="0 0 ${all} 16" width="${all * 1.5}" height="24" aria-hidden="true">${dots(n, 9, 'his')}${gone ? `<path d="M1 8H${w - 1}"/>` : ''}${dots(more, hers + 6, 'hers')}</svg>` }
/** v: the state as it is drawn, with the way that is pointed at in it */
export function says(t, v) {
  const { him, me } = v, c = him?.called; if (!c) return
  const { low, flat, UP, unit } = t.scene
  if (!c.cells) { const [a, b] = him.facing; return void t.tag(flat([him.at[0] - a * 2.4, him.at[1] - b * 2.4]), UP + 8, crew(him.crew, { gone: c.right }), `called${c.right ? '' : ' wrong'}`) } // the turn that was named: with orders or without
  const mid = [0, 1].map((i) => c.cells.reduce((n, q) => n + q[i], 0) / c.cells.length), { at, face } = him.then ?? him
  t.outline(low, c.cells, HERS, 1, { w: 3.4 * unit, y: 1.7 })
  const from = t.scene.face(face), way = Array.from({ length: 13 }, (_, i) => { const q = from + c.by * Math.PI / 2 * (0.12 + i / 12 * 0.7); return flat([at[0] + Math.cos(q) * 3.3, at[1] + Math.sin(q) * 3.3]) }), [p, q] = way.slice(-2)
  low.line(way, 5 * unit, HERS, 1, { y: 1.9 }); low.tip([q[0] + (q[0] - p[0]) * 0.9, q[1] + (q[1] - p[1]) * 0.9], Math.atan2(q[1] - p[1], q[0] - p[0]), 30, HERS, 1, 2)
  t.tag(flat([mid[0] - Math.cos(from) * 1.2, mid[1] - Math.sin(from) * 1.2]), 8, crew(him.crew, { more: c.more ? v.crew?.[1] ?? 0 : 0 }), 'called')
}
