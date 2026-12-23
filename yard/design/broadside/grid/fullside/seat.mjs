// Her from above, small, for the page where a part is taken: where it will sit and which guns it is for. Port is up and the bow is right, as on the board.
import { GUNS, SEAT } from './core.mjs'

const x = (g) => 148 - g * 27, box = (cls, g, y, w, h, text = '') => `<rect class="${cls}" x="${x(g) - w / 2}" y="${y}" width="${w}" height="${h}" rx="3"/>${text && `<text x="${x(g)}" y="${y + h - 4}">${text}</text>`}`
/** id: the part that is pointed at, or null: she alone. has: the parts that sit there already. */
export function seat(id, has = []) {
  const s = SEAT[id], lit = (S, g) => (s?.guns && s.row === g ? ' lit' : '')
  return `<svg class="seat${id ? ' of' : ''}" viewBox="0 0 196 130" aria-hidden="true"><path class="hull" d="M20 47h128q30 2 38 18q-8 16 -38 18h-128q-10-18 0-36z"/>`
    + GUNS.map((g) => box(`gun${lit('L', g)}`, g, 25, 21, 17, g + 1) + box(`gun${lit('R', g)}`, g, 88, 21, 17, g + 1)).join('')
    + has.map((p) => box('there', SEAT[p].row, 54, 18, 22)).join('')
    + (s ? box('place', s.row, 52, 22, 26) + (s.over ? `<path class="over" d="M${x(s.row) + 15} 33h32m-7-5l7 5l-7 5M${x(s.row) + 15} 97h32m-7-5l7 5l-7 5"/>` : '') : '')
    + '<text class="side" x="94" y="17">port</text><text class="side" x="94" y="121">starboard</text></svg>'
}
