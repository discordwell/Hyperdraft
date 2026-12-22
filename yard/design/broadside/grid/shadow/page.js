// Her Shadow on the table: what the shared table does not know, drawn over it. The rules say everything; nothing is worked out here.
import { mountTable } from '../board/table.js'
import * as rules from './rules.mjs'
import { WORDS } from './words.mjs'
import CSS from './page.css'

document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }))
const root = document.getElementById('table'), { cards, kinds } = WORDS
const same = (a, b) => String(a) === String(b), short = (id) => cards[id].short ?? cards[id].name
let chips = [] // what lay on her bays when the turn ended, until she moves

/** A place on her deck, in cells from her middle. */
const deck = (me, t, o) => { const [a, b] = me.facing; return [me.at[0] + t * a - o * b, me.at[1] + t * b + o * a] }

function marks(t, future) {
  const sc = t.scene, v = t.seen
  if (!future) { for (const c of chips) chip(t, c); return }
  const next = future.turns[0], now = t.over ? future.seen : v // with a card over a bay: as it would be
  chips = v.me.bays
  shadow(t, now.me, next)
  const hits = next.shots.flatMap((s) => s.hits).concat(next.bumps).filter((h) => h.to === 'me' && h.card)
  for (const c of now.me.bays) chip(t, c, hits.filter((h) => h.bay === c.bay || h.side?.includes(c.bay)))
  for (const side of ['port', 'starboard']) if (now.me.full[side]) { const o = side === 'port' ? -1 : 1; for (let k = -3; k < 3; k++) { const [a, b] = [deck(now.me, k - 0.5, o * 1.5), deck(now.me, k + 0.5, o * 1.5)]; sc.high.line([sc.flat(a), sc.flat(b)], 9, '#ffe39a', now.me.fires ? 1 : 0.6, { y: sc.UP + 0.4 }) } t.tag(sc.flat(deck(now.me, 0, o * 2.1)), 4, `full side: each counts double${now.me.fires ? '' : '<br>if you say Fire'}`, 'fullside') }
  if (v.steam) t.tag(sc.flat(v.me.at), sc.UP + 6, 'steam: her bays take no cards', 'steam')
  for (const q of now.foes) foe(t, q, next)
  coming(t, v, future)
}
/** Her shadow: every space she covers this turn, dark on the ice; and paler, the one she says now for the turn after. */
function shadow(t, me, next) {
  const { low } = t.scene; for (const c of me.wake) low.poly(t.scene.poly(c), '#8fd0ea', 0.17, 0.2)
  const over = new Set(me.cells.map(String)), dark = me.shadow.filter((c) => !over.has(String(c)))
  for (const c of dark) low.poly(t.scene.poly(c), '#02060f', 0.62, 0.3)
  t.outline(low, me.shadow, '#0a1c38', 0.9, { w: 5 })
  const then = next.after.me.shadow, first = new Set(me.shadow.map(String)); for (const c of then) if (!first.has(String(c))) low.poly(t.scene.poly(c), '#02060f', 0.3, 0.3)
}
/** One bay: what lies on it and what it brings, with what the next turn does to it. */
function chip(t, c, hits = []) {
  const sc = t.scene, at = sc.flat(c.at)
  if (c.tug) t.tag(at, sc.UP + 30, `Tug, ${c.tug} ${c.tug === 1 ? 'hit' : 'hits'}`, 'keeps')
  if (!c.id) { if (!t.seen.steam) t.tag(at, sc.UP, 'open', 'bare'); return }
  const out = hits.some((h) => h.lost && h.card !== 'tug'), struck = hits.length > 0
  t.tag(at, sc.UP, `<i>${short(c.id)}</i>${c.n === null ? `<b>${c.takes}</b>` : `<b>${c.n}</b>`}`, `chip${struck ? ' struck' : ''}${out ? ' out' : ''}${c.n === null ? ' holds' : ''}`).style.setProperty('--tone', cards[c.id].tone)
}
const outer = (t, q) => { const [x] = t.scene.flat(q.at), [hx] = t.scene.flat(t.seen.me.at); return Math.abs(x - hx) < t.scene.S * 3 ? 'up' : x < hx ? 'west' : 'east' }
/** A foe: its size, when it fires, and what reaches it this turn. */
function foe(t, q, next) {
  const last = next.events.filter((e) => e.t === 'hit' && e.to === q.id).at(-1), gone = next.gone.find((e) => e.id === q.id), said = q.aims ? 'fires now' : q.fires === 1 ? '' : q.fires === 2 ? 'fires next turn' : `fires in ${q.fires - 1} turns`
  t.tag(t.scene.flat(q.at), 4, `<b>${last ? `${last.took} of ${q.hull}` : q.hull}</b><span class="${q.aims ? 'now' : ''}">${gone?.why === 'crushed' ? 'crushed' : gone?.why === 'destroyed' ? 'wrecked' : said}</span>${q.wake && !gone ? '<em>in her wake: past any card</em>' : ''}${q.held ? `<em>held, ${q.held === 1 ? 'this turn' : 'two turns'}</em>` : ''}`, `needs ${outer(t, q)}${gone && gone.why !== 'left' ? ' lost' : ''}`)
}
function coming(t, v, future) {
  const sc = t.scene
  for (const q of v.comes) { const x = q.cells.reduce((a, c) => a + c[0], 0) / q.cells.length, y = q.cells.reduce((a, c) => a + c[1], 0) / q.cells.length; t.outline(sc.low, q.cells, '#5f9dff', q.in === 1 ? 0.95 : 0.5, { w: 2, dash: 7 }); t.tag(sc.flat([x, y]), 0, `<b>${q.size}</b><span>${kinds[q.kind].name}, ${q.in === 1 ? 'next turn' : `in ${q.in} turns`}</span>`, `needs comes ${x > v.size[0] / 2 ? 'west' : 'east'}`) }
}

function land(what, d, t) {
  if (what === 'act') {
    if (['move', 'turn'].includes(d.do) && d.id === 'me' && chips.length) { chips = []; t.scene.high.clear(); t.scene.high.done(); t.root.querySelectorAll('.tag.chip,.tag.bare,.tag.keeps').forEach((e) => e.remove()) }
    return false
  }
  if (what === 'hit' && d.to === 'me' && d.card) {
    t.fly(d.cell, d.side ? 'The whole side is out' : d.card === 'tug' ? (d.lost ? 'The Tug is gone' : 'The Tug holds') : `${short(d.card)} ${d.lost ? 'is out' : 'holds'}`, d.lost ? 'harm' : 'held')
    for (const c of chips) if (d.card !== 'tug' && d.lost && (d.side ?? [d.bay]).includes(c.bay)) c.id = null
    t.root.querySelectorAll('.tag.chip,.tag.bare,.tag.keeps').forEach((e) => e.remove()); for (const c of chips) chip(t, c)
    return true
  }
  if (what === 'hit' && d.to !== 'me' && d.size) { t.fly(d.cell, d.took >= d.size ? `${d.took}` : `${d.took} of ${d.size}`, d.took >= d.size ? 'good' : 'weak'); return true }
  if (what === 'gone' && d.why === 'crushed') { t.fly(d.at, 'crushed', 'crush'); return true }
  return false
}
window.table = mountTable(root, rules, WORDS, { marks, land })
