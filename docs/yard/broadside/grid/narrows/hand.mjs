// play it by hand: node hand.mjs new <line-up> <seed> | node hand.mjs '<act json>' ... | node hand.mjs end | node hand.mjs try   (state in hand.json)
import fs from 'node:fs'
import { start, act, end, show } from './model.mjs'
const F = new URL('./hand.json', import.meta.url).pathname, a = process.argv.slice(2)
if (a[0] === 'new') { const s = start(a[1], +a[2]); fs.writeFileSync(F, JSON.stringify([s])); console.log(show(s)); process.exit() }
const h = JSON.parse(fs.readFileSync(F)); let s = h.at(-1), dry = false
for (const x of a) {
  if (x === 'undo') { h.pop(); s = h.at(-1); continue }
  if (x === 'try') { const log = []; const e = end(s, log); console.log('IF END:', log.join(' | ') || 'nothing', '\n' + show({ ...e, hand: ['?'] })); dry = true; continue }
  const log = []; if (x === 'end') { s = end(s, log) } else { const o = JSON.parse(x); if (o.c) { o.i = s.hand.indexOf(o.c); if (o.i < 0) throw Error('no ' + o.c); delete o.c } s = act(s, o, log) }
  h.push(s); if (log.length) console.log('  ', log.join(' | '))
}
if (!dry) fs.writeFileSync(F, JSON.stringify(h)); else if (a.length > 1) fs.writeFileSync(F, JSON.stringify(h))
if (s.over) console.log('OVER', s.over, 'hull', s.her.hull); else if (a.at(-1) !== 'try') console.log(show(s))
