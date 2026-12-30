// Things that stand somewhere by themselves and belong to somebody: the garden gnome, who can also be on the lawn without her, and the
// Serial Founder's money, of which there is less every morning.
import { part, up } from './strivers.js'; import { slab } from './things.js'; import { GNOME, gnome } from './strivers-5.js'; import { norm } from './math.js'
const turned = (a) => [Math.cos(a), 0, Math.sin(a)], front = (a) => [-Math.sin(a), 0, Math.cos(a)]
// a bundle of notes in its paper band, and one note alone on the floor
const bundle = (f, n, x, y, z, a = 0) => { const U = turned(a), F = front(a); slab(f, part(f, 'notes' + n, n % 3 === 1 ? 'noteB' : 'note', { line: 0.4 }), [x, y + 2.6, z], U, up, F, 13, 5, 7); slab(f, part(f, 'band' + n, 'band', { noLine: true }), [x, y + 2.6, z], U, up, F, 3.4, 5.4, 7.5) }
const note = (f, n, x, z, a, lift = 0) => { const U = turned(a), F = front(a), Y = norm([lift, 1, 0.1]); slab(f, part(f, 'one' + n, n % 2 ? 'noteB' : 'note', { line: 0.4 }), [x, 0.7 + Math.abs(lift) * 2, z], U, Y, F, 12, 0.9, 6.4); slab(f, part(f, 'mark' + n, 'band', { noLine: true }), [x, 1.3 + Math.abs(lift) * 2, z], U, Y, F, 3, 0.5, 3) }
// how many bundles lie in each layer, from the floor up: large, half
const HEAPS = { 3: [[-28, -14, 0, 14, 28], [-21, -7, 7, 21], [-20, -6, 8, 20], [-13, 0, 13], [-7, 7], [0]], 2: [[-15, -1, 13], [-8, 7]] }

/** `w`, `h`: the sheet at zoom 1, the feet of the thing in its middle, `feet` down. */
export const THINGS = {
  gnome: { w: 40, h: 60, feet: 54, colours: GNOME, draw(f, { t = 0, writes = true }) { gnome(f, [0, 0, 0], { size: 1.16, writes, k: writes && t % 4 > 2.6 ? Math.floor(t * 7) % 2 : 0 }) } },
  /** `left`: 3 a large pile, 2 half of it, 1 a few notes, 0 only the paper bands they came in. */
  money: { w: 84, h: 52, feet: 44, colours: { note: '#a8c48c', noteB: '#94b478', band: '#f4ecd8' }, draw(f, { left = 3 }) {
    let n = 0
    for (const [y, row] of (HEAPS[left] ?? []).entries()) for (const x of row) { bundle(f, n, x + ((n * 7) % 5 - 2) * 0.5, y * 5.2, (n % 2) * 1.6 - y * 0.8, ((n * 5) % 7 - 3) * 0.06); n++ }
    if (left === 3) for (const [x, z, a] of [[-37, 9, 0.5], [36, 11, -0.4], [4, 13, 0.15]]) note(f, n++, x, z, a)
    if (left === 2) for (const [x, z, a] of [[-27, 8, 0.4], [27, 9, -0.3]]) note(f, n++, x, z, a)
    if (left === 1) { bundle(f, n++, 2, 0, -2, 0.1); for (const [x, z, a, l] of [[-15, 6, 0.4, 0.5], [17, 7, -0.5, -0.4]]) note(f, n++, x, z, a, l) }
    if (left === 0) for (const [x, z, a] of [[-9, 6, 0.5], [8, 2, -0.3]]) for (const s of [-1, 1]) slab(f, part(f, 'loose band' + n++, 'band', { line: 0.4 }), [x + s * 2, 1.4, z], turned(a), up, front(a), 1.4, 2.4, 5)
  } },
}
