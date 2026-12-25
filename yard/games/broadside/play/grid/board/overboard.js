// overboard.js: what she throws out as this turn ends (Jettison): on each side it goes out of the spaces it flies through, and at the end of them how many pieces. Whom it hits has its number like any other blow (signs.js).
import { icon } from './icons.js'

const same = (a, b) => a[0] === b[0] && a[1] === b[1]
/** g: a great ship as `see` tells it. bodies: whoever is out. tone: whose it is */
export function overboard(t, g, bodies, tone, his = false) {
  const { n, cells: sides = [] } = g?.thrown ?? {}, { low, flat, unit } = t.scene
  for (const cells of sides) {
    const free = cells.filter((c) => !bodies.some((b) => b.cells.some((q) => same(q, c)))), far = (c) => Math.hypot(c[0] - g.at[0], c[1] - g.at[1])
    t.outline(low, cells, tone, 1, { w: 2.6 * unit, y: 1.5, wash: 0.1 })
    const at = free.filter((c) => cells.indexOf(c) < 3).sort((a, b) => far(b) - far(a))[0] ?? free[0] // the middle lane comes first
    if (at) t.tag(flat(at), 4, icon('scrap', n, { his, name: 'Jettison', says: n > 1 ? `${n} cards fly out here when the turn ends.` : 'One card flies out here when the turn ends.' }), `overboard${his ? ' his' : ''}`)
  }
}
