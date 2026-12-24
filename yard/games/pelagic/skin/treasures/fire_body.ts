import { p } from '../palette.ts'
import { body, flat, glint, ring, spot, stretch, type Treasures } from './kit.ts'

// What the Fire Body leaves: one ring of its animals, torn open where it broke; and one of them by itself, still alight.

const bead = (a: number, r: number, k: number): string => {
  const [x, y] = [Math.round(r * Math.cos(a)), Math.round(r * Math.sin(a))]
  return body(ring(x, y, k)) + spot(x - k * .2, y - k * .15, k * .5, p.foam, k * .42)
}
// Open at the upper right, and the two at the gap are the small ones.
const torn = [.35, .92, 1.5, 2.08, 2.66, 3.24, 3.82, 4.4, 4.95].map((a, i) => bead(a, 31, i === 0 || i === 8 ? 8.5 : 11.5)).join('')

const halo = `<g opacity=".34">${spot(0, 2, 45, '#ffd35f')}</g><g opacity=".5">${spot(0, 3, 35, '#ffe98a')}</g>`
const spark = halo + body('M-4 -38C6 -36 10 -28 16 -20C28 -6 30 8 24 22C18 36 -14 38 -23 23C-31 9 -26 -6 -16 -18C-10 -26 -12 -32 -4 -38Z') +
  flat('M-2 -12C10 -2 15 8 11 17C6 27 -9 27 -13 17C-16 7 -8 -2 -2 -12Z', 'url(#trim)', 2.6) + spot(-1, 13, 5.5, p.foam, 7) + glint(-15, -4, 3.4)

export const ofTheFireBody: Treasures = {
  torn_ring: { tint: '#ff8f63', shade: '#c93f6e', angle: 6, art: stretch(torn, 1.04) },
  stray_spark: { tint: '#ff8f63', trim: '#fff2a6', shade: '#c93f6e', angle: 8, art: spark },
}
