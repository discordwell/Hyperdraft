// Holds the four files to one language. `node check.mjs` checks; `node check.mjs read sixsides` prints what a
// stranger gets to read, without the old names. A line it prints is advice.
import { readFileSync } from 'node:fs'

const TOYS = ['sixsides', 'fullside', 'longside', 'shadow'], GROUPS = ['cards', 'parts', 'manoeuvres', 'foes']
const read = toy => JSON.parse(readFileSync(new URL(`./${toy}.json`, import.meta.url), 'utf8'))
// pieces.js draws, so it needs three.js; its two lists are read as text
const drawn = [...readFileSync(new URL('../pieces/pieces.js', import.meta.url), 'utf8').matchAll(/(?:SMALL|PARTS) = \[([^\]]*)\]/g)].flatMap(m => m[1].match(/\w+/g))
const count = text => text.trim().split(/\s+/).length

function plain(toy) {
  const j = read(toy), out = [j.title, '', 'HOW A TURN GOES', ...j.turn.map((t, i) => `${i + 1}. ${t}`), '', 'WORDS', ...j.words.map(w => `- ${w.name}: ${w.means}`)]
  const heads = { cards: 'CARDS', parts: 'PARTS bolted to the ship', manoeuvres: 'ORDERS you earn', foes: 'FOES' }
  for (const g of GROUPS) if (j[g]) out.push('', heads[g], ...Object.values(j[g]).map(c =>
    `- ${c.name}${c.small ? ' (small ship)' : ''}${c.size ? ` (size ${c.size})` : ''}${c.cost ? ` (costs ${c.cost} wind)` : ''}: ${c.text}${c.goes ? ` [${c.goes}]` : ''}`))
  if (j.things) out.push('', 'OTHER THINGS ON THE BOARD', ...Object.values(j.things).map(t => `- ${t.name}: ${t.text}`))
  return out.join('\n')
}

function check() {
  const said = [], say = line => said.push(line), byId = new Map(), byName = new Map()
  // words of the driving test, and words that are somebody else's
  const gone = /\b(honk\w*|horns?|couriers?|big rigs?|tailgaters?|bumpers?|scooters?|pizza|ice cream|shells?|grudges?|hull|gas|driver\w*|street|road|gloria|nails|bare|cells?)\b/i
  const theirs = /\b(gothic|cathedral|choir|relics?|hymns?|void\w*|barge|all ahead full|burn retros|come to new heading|lock on|reload ordnance|brace for impact)\b/i
  // the captain's Order Book has names already: Stand, Astern, Set Her Over, Let Go the Anchor
  const book = new Map(JSON.parse(readFileSync(new URL('../orders/book.json', import.meta.url), 'utf8')).pages.map(p => [p.id, p.name || p.title]))
  const pieces = new Set([...drawn, 'mines'])
  for (const toy of TOYS) {
    const j = read(toy)
    for (const g of GROUPS) for (const [id, c] of Object.entries(j[g] || {})) {
      const at = `${toy} ${c.name}`, before = byId.get(id), other = byName.get(c.name)
      if (before && before.name !== c.name) say(`${at}: the same thing is called ${before.name} in ${before.toy}`)
      if (before && before.piece !== c.piece) say(`${at}: piece ${c.piece}, but ${before.piece} in ${before.toy}`)
      if (book.has(id) && !book.get(id).includes(c.name)) say(`${at}: the Order Book calls it ${book.get(id)}`)
      if (other && other !== id) say(`${at}: the name also belongs to ${other}`)
      if (g === 'foes' && !c.who) say(`${at}: nobody says what their job is and why they are here`)
      if (g === 'foes' && before && before.who !== c.who) say(`${at}: is somebody else in ${before.toy}`)
      if (c.who && count(c.who) > 14) say(`${at}: ${count(c.who)} words to say who they are`)
      byId.set(id, before || { ...c, toy }); byName.set(c.name, id)
      if (c.piece !== null && !pieces.has(c.piece)) say(`${at}: there is no piece ${c.piece}`)
      if (count(c.text) > (g === 'foes' ? 25 : 16)) say(`${at}: ${count(c.text)} words`)
    }
    for (const l of j.lessons) if (count(l.over) > 8) say(`${toy}: "${l.over}" has more than eight words`)
    if (j.where?.paragraphs.length > 8) say(`${toy}: more than eight paragraphs`)
    ;(function walk(x, key) {
      if (key === 'was' || key === 'open' || key === 'about') return
      if (typeof x === 'string') { const m = x.match(gone) || x.match(theirs); if (m) say(`${toy}: "${m[0]}" in "${x}"`) }
      else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) walk(v, k)
    })(j)
  }
  return said
}

if (process.argv[2] === 'read') console.log(plain(process.argv[3] || 'sixsides'))
else { const said = check(); console.log(said.length ? said.join('\n') : 'One language in all four.') }
