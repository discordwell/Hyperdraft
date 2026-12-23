// node test.mjs: what the crew promises, played out on a clock that jumps.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { makeCrew } from './crew.mjs'
const words = JSON.parse(readFileSync(new URL('./orders.json', import.meta.url))), book = JSON.parse(readFileSync(new URL('./book.json', import.meta.url)))
const sided = (id) => ['wheel', 'load', 'open', 'fire', 'over'].includes(id)
const ids = [...Object.keys(words.orders), ...book.pages.map((p) => p.id)]

/** A long fight: orders given fast and out of turn, begun and done as turns go by, reports in between. */
function fight(crew, seed, turns = 30) {
  let s = seed, t = 0; const rnd = (n) => { s = (s * 1103515245 + 12345) % 2147483648; return Math.floor((s / 2147483648) * n) }
  const said = [], due = []; let showing = null
  const show = (line) => { if (line === undefined) return; if (line) { said.push(line); if (showing && t < showing.until) assert.ok(line.weight > showing.weight || t - showing.since >= 700, `cut short: ${showing.says}`) } showing = line }
  const pass = (ms) => { for (const end = t + ms; t < end; t += 50) show(crew.tick(t)) }
  for (let turn = 0; turn < turns; turn++) {
    for (let k = rnd(4); k >= 0; k--) {
      const id = ids[rnd(ids.length)], e = { e: 'given', id, ...(sided(id) && { side: rnd(2) ? 'port' : 'starboard' }) }
      const { bells, line } = crew.hear([e], t); assert.equal(bells.length, 1, 'an order without a bell'); if (line) show(line)
      due.push({ ...e, in: 1 + rnd(3) }); pass(100 + rnd(900))
    }
    const events = []
    for (const d of [...due]) { d.in--; if (d.in === 0) events.push({ e: 'begun', id: d.id, side: d.side }); if (d.in === -1) { events.push({ e: 'done', id: d.id, side: d.side }); due.splice(due.indexOf(d), 1) } }
    if (!rnd(3)) events.push({ e: 'report', id: 'dark', place: words.places[rnd(24)] })
    if (!rnd(3)) events.push({ e: 'report', id: 'bump' })
    if (events.length) { const { line } = crew.hear(events, t); if (line) show(line) }
    pass(400 + rnd(3000))
  }
  return said
}

test('no line is said twice in a fight, and none is cut short by one that matters less', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const crew = makeCrew({ words, book })
    for (let f = 0; f < 3; f++) { const said = fight(crew, seed * 31 + f).map((l) => l.says.replace(/\b(port|starboard)\b/gi, '')); assert.equal(new Set(said).size, said.length, said.join('\n')); crew.newFight() }
  }
})
test('no blank is left in what is said', () => {
  const crew = makeCrew({ words, book })
  for (const l of fight(crew, 5, 200)) assert.doesNotMatch(l.name + l.says, /[{}]|undefined/)
})
test('every order has words for being given, begun and done, and says who and where', () => {
  for (const id of ids) {
    const o = words.orders[id] ?? book.pages.find((p) => p.id === id)
    for (const phase of ['given', 'begun', 'done']) assert.ok(o[phase].length, `${id} ${phase}`)
    for (const l of [...o.given, ...o.begun, ...o.done, o.first].filter(Boolean)) { assert.ok(!l.who || words.people[l.who], l.who); assert.ok((l.says ?? l).length <= 84, l.says ?? l) }
  }
})
test('the first order of a run is thanked for, and only the first', () => {
  const crew = makeCrew({ words, book })
  assert.equal(crew.hear([{ e: 'given', id: 'ahead' }], 0).line.says, words.opening[0])
  crew.newFight(); assert.notEqual(crew.hear([{ e: 'given', id: 'ahead' }], 9e3).line.says, words.opening[0])
  crew.newRun(); assert.equal(crew.hear([{ e: 'given', id: 'ahead' }], 2e4).line.says, words.opening[1])
})
test('what matters most speaks when a turn begins with much at once, and one more may follow', () => {
  const crew = makeCrew({ words, book }); crew.hear([{ e: 'given', id: 'stop' }], 0); crew.skip()
  const { line } = crew.hear([{ e: 'begun', id: 'ahead' }, { e: 'report', id: 'dark', place: 'Rope Walk' }, { e: 'done', id: 'wheel', side: 'port' }], 5000)
  assert.match(line.says, /Rope Walk/)
  let next; for (let t = 5000; t < 7600 && !next; t += 50) next = crew.tick(t)
  assert.ok(next === null || next === undefined || next.says !== line.says)
})
test('a card lost is remarked on once a fight, and the last light is spoken of before anything else', () => {
  const crew = makeCrew({ words, book }), lost = { e: 'report', id: 'knocked' }
  assert.match(crew.hear([lost], 0).line.says, /walked away/); crew.skip()
  assert.equal(crew.hear([lost], 9000).line, null); crew.skip()
  assert.match(crew.hear([{ e: 'report', id: 'dark', place: 'Rope Walk' }, { e: 'report', id: 'last' }], 18000).line.says, /One district left/)
})
test('the name on her bow is read a letter a fight, in order, and whole at the end', () => {
  const crew = makeCrew({ words, book }), read = []; let t = 0
  for (let f = 0; f < 14; f++) { for (let k = 0; k < 3; k++) { const { line } = crew.hear([{ e: 'begun', id: 'send' }], (t += 9000)); if (line && words.orders.send.series.includes(line.says)) read.push(line.says) } crew.newFight() }
  assert.deepEqual(read, words.orders.send.series)
})
test('what is said for the first time is said once, in all runs', () => {
  const crew = makeCrew({ words, book }), heard = []
  for (let run = 0; run < 4; run++) { for (let f = 0; f < 3; f++) { heard.push(...fight(crew, run * 7 + f, 12).map((l) => l.says)); crew.newFight() } crew.newRun() }
  for (const o of Object.values(words.orders)) for (const l of [...o.given, ...o.begun, ...o.done]) if (l.if?.first) assert.equal(heard.filter((h) => h === l.says).length, 1, l.says)
})
test('memory is plain data, and a crew that wakes with it goes on where it was', () => {
  const a = makeCrew({ words, book }); fight(a, 3, 10); a.newFight()
  const b = makeCrew({ words, book, memory: JSON.parse(JSON.stringify(a.memory())) })
  assert.deepEqual(fight(b, 9, 10).map((l) => l.says), fight(a, 9, 10).map((l) => l.says))
})
test('nobody speaks while the guns do, and somebody does when they are done', () => {
  const crew = makeCrew({ words, book }); crew.hear([{ e: 'given', id: 'fire', side: 'port' }], 0)
  const { line, hush } = crew.hear([{ e: 'begun', id: 'fire', side: 'port' }], 3000); assert.equal(line, null); assert.ok(hush)
  const more = crew.hear([{ e: 'given', id: 'ahead' }], 3500); assert.equal(more.line, null); assert.equal(more.bells.length, 1)
  let first; for (let t = 3000; t < 9000 && !first; t += 50) if (crew.tick(t)) first = t
  assert.ok(first >= 5300 && first < 5500, `${first}`)
})
test('a skip leaves nothing on show and nothing waiting', () => {
  const crew = makeCrew({ words, book }); crew.hear([{ e: 'given', id: 'ahead' }, { e: 'given', id: 'stop' }], 0); crew.skip()
  for (let t = 0; t < 5000; t += 50) assert.equal(crew.tick(t), undefined)
})

test('a toy on the shared rules is heard: given, begun and done each once, the guns before what they did', async () => {
  const { fromRules } = await import('./from-rules.mjs'), { give, due } = await import('../rules/orders.mjs')
  const tell = (id, takes) => { const s = { delay: 9, orders: [] }, out = [], one = (e) => out.push(...fromRules(e).map((x) => x.e + (x.after ? ' later' : ''))); let e = []; give(s, { id, side: 'port' }, takes, e); one(e); while (s.orders.length) { e = []; due(s, e); one(e) } return out }
  assert.deepEqual(tell('wheel', 2), ['given', 'begun', 'done'])
  assert.deepEqual(tell('stop', 3), ['given', 'begun', 'goes on', 'done'])
  assert.deepEqual(tell('fire', 1), ['given', 'begun', 'done later'])
  assert.deepEqual(tell('fire', 2), ['given', 'goes on', 'begun', 'done later'])
  assert.deepEqual(tell('ahead', 1), ['given', 'begun', 'done later'])
})
