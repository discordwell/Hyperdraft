// the boards printed in design.md: node boards.mjs   (the played fight at the start of each turn, then the refresher)
import { start, act, end, inHer, LANES, path } from './model.mjs'
const G = { courier: 'T', rig: 'D', bus: 'F', kid: 's', paper: 'B', tail: 'L', weaver: 'P' }, M = { guard: 'l', scooter: 'f', tug: 't', maid: 'm', torpedo: 'o' }
export const board = (s, a = -6, b = 9) => Array.from({ length: LANES }, (_, y) => { let r = ''
  for (let x = s.her.x + a; x <= s.her.x + b; x++) { const f = s.foes.find((o) => o.x === x && o.y === y), m = s.mine.find((o) => o.x === x && o.y === y), t = s.torps.find((o) => o.x === x && o.y === y), h = s.her
    r += f ? G[f.kind] : m ? M[m.kind] : t ? '*' : inHer(h, x, y) ? (h.h === 0 && x === h.x + 2 && y === h.y ? '>' : h.h === 3 && x === h.x && y === h.y - 2 ? '^' : '=') : '.'; r += ' ' } return r })
const D = (d) => d < 0 ? '' : ['ahead', 'down', 'back', 'up'][d]
if (process.argv[1].endsWith('boards.mjs')) {
  const T = [
    [['load', 'beep', { side: 'R' }], ['send', 'guard', { x: 3, y: 3 }], ['send', 'guard', { x: 3, y: 2 }], ['send', 'torpedo', { x: 0, y: 5 }]],
    [['order', 0, { id: 5, x: 2, y: 5, d: 2 }], ['beep', 'beep', { x: 0, y: 2, d: 3 }], ['load', 'beep', { side: 'R' }], ['send', 'guard', { x: 5, y: 4 }], ['send', 'maid', { x: 4, y: 1 }]],
    [['wheel', 'look', { dir: -1 }], ['order', 0, { id: 4, x: 7, y: 2 }], ['send', 'guard', { x: 2, y: 1 }], ['send', 'tug', { x: 7, y: 3 }]],
    [['beep', 'beep', { x: 8, y: 3, d: 0 }], ['load', 'look', { side: 'R' }], ['send', 'scooter', { x: 9, y: 2 }], ['order', 0, { id: 13, x: 10, y: 0 }]],
    [['order', 0, { id: 9, x: 7, y: 0, on: 2 }], ['beep', 'beep', { x: 7, y: 1, d: 2 }], ['load', 'scooter', { side: 'L' }], ['send', 'guard', { x: 6, y: 5 }], ['send', 'torpedo', { x: 8, y: 0 }]],
    [['order', 0, { id: 20, x: 8, y: 1, d: 2 }], ['beep', 'beep', { x: 6, y: 2, d: 3 }], ['load', 'look', { side: 'L' }], ['send', 'guard', { x: 10, y: 1 }], ['send', 'guard', { x: 9, y: 1 }]],
    [['load', 'scooter', { side: 'L' }], ['beep', 'beep', { x: 10, y: 2, d: 3 }], ['order', 0, { id: 22, x: 13, y: 1 }], ['beep', 'beep', { x: 11, y: 2, d: 3 }]],
    [['beep', 'beep', { x: 12, y: 4, d: 1 }]]]
  let s = start('slow', 12); const all = []
  for (const t of T) {
    all.push([`turn ${s.t}, port ${s.L.length}, starboard ${s.R.length}`, ...board(s)]); console.log(s.t, 'hand', s.hand.join(' '), '|', s.foes.map((f) => `${G[f.kind]}(${f.x - s.her.x},${f.y})${f.d >= 0 ? ' fires ' + D(f.d) + ' ' + (f.kind === 'rig' ? 2 + f.mad : 1 + f.mad) : ''}`).join(', '))
    for (const [k, c, o] of t) s = act(s, { k, ...(c ? { i: s.hand.indexOf(c) } : {}), ...o }); s = end(s)
  }
  console.log(s.over, s.t, s.her.hull)
  for (let i = 0; i < all.length; i += 3) { const row = all.slice(i, i + 3); for (let k = 0; k <= LANES; k++) console.log(row.map((b) => (b[k] || '').padEnd(36)).join('').trimEnd()); console.log() }
}
