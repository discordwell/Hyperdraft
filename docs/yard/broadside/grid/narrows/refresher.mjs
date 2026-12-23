// the five positions of the refresher, each played out with the right move and with a wrong one: node refresher.mjs
import { start, act, end, show } from './model.mjs'
import { board } from './boards.mjs'
const lay = (o) => { const s = start('rush', 2); s.foes = []; s.mine = []; s.id = 50; s.t = 5; s.lineup = 'rush'; Object.assign(s, { hand: [], draw: [], gone: [], load: 1, free: 1 }, o)
  s.foes = (o.foes || []).map((f, i) => ({ id: i + 1, hp: 1, mad: 0, cd: 0, d: -1, ...f })); s.mine = (o.mine || []).map((m, i) => ({ id: 20 + i, my: true, hp: m.kind === 'guard' ? 2 : 1, ready: true, ...m })); return s }
const go = (s, a, ends) => { const log = []; if (a) s = act(s, a, log); for (let i = 0; i < ends && !s.over; i++) { log.push('END'); s = end(s, log) } return [s, log] }
const L = [
  ['It fires at her bow. Where does the Lightship go?', { hand: ['guard'], foes: [{ kind: 'rig', x: 6, y: 3, d: 2 }, { kind: 'courier', x: 7, y: 6 }] }, { k: 'send', i: 0, x: 3, y: 3 }, { k: 'send', i: 0, x: 3, y: 2 }, 1],
  ['She swings at this END. Which side gets the card?', { hand: ['look'], L: ['look', 'look'], R: ['look', 'look'], now: -1, foes: [{ kind: 'courier', x: 5, y: 2 }, { kind: 'courier', x: 5, y: 3 }, { kind: 'courier', x: 5, y: 4 }] }, { k: 'load', i: 0, side: 'R' }, { k: 'load', i: 0, side: 'L' }, 2],
  ['It is in her way, and it will not wait there. The Mooring Boat?', { foes: [{ kind: 'paper', x: 5, y: 3, cd: 1 }, { kind: 'courier', x: -8, y: 6 }], mine: [{ kind: 'maid', x: 3, y: 1 }] }, { k: 'order', id: 20, x: 5, y: 2, on: 1 }, null, 2],
  ['Port fires next turn, and they will be gone by then. The Tug?', { L: ['look', 'look', 'look'], load: 0, foes: [{ kind: 'courier', x: 1, y: 0, d: 1 }, { kind: 'courier', x: 0, y: 0, d: 1 }], mine: [{ kind: 'tug', x: 2, y: 1 }, { kind: 'guard', x: 1, y: 1 }, { kind: 'guard', x: 0, y: 1 }] }, { k: 'order', id: 20, x: 2, y: 0 }, null, 2],
  ['The Dredger fires along its lane. Who should stand in it?', { foes: [{ kind: 'rig', x: 6, y: 3, d: 2 }, { kind: 'courier', x: 5, y: 1 }], mine: [{ kind: 'tug', x: 3, y: 0 }] }, { k: 'order', id: 20, x: 5, y: 0, on: 2 }, null, 1],
]
L.forEach(([q, o, right, wrong, n], i) => { const s = lay(o); console.log(`\n${i + 1}. ${q}\n${show(s)}`); for (const [w, a] of [['RIGHT', right], ['WRONG', wrong]]) { const [e, log] = go(s, a, n); console.log(w, JSON.stringify(a), '=>', log.join(' | '), `| lights ${e.her.hull} foes ${e.foes.length} ${e.over || ''}`) } })
// the boards as design.md prints them
const all = L.map(([, o], i) => [String(i + 1), ...board(lay(o), -5, 7)])
console.log(); for (const part of [all.slice(0, 3), all.slice(3)]) { for (let k = 0; k < 8; k++) console.log(part.map((b) => b[k].padEnd(30)).join('').trimEnd()); console.log() }
