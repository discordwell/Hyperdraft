// Full Side on the table: what the shared table does not know, drawn over it. The rules say everything; nothing is worked out here.
import { mountTable } from '../board/table.js'
import { pictures, refresher } from '../board/refresher.js'
import * as rules from './rules.mjs'
import { lessons, where } from './lessons.mjs'
import { WORDS } from './words.mjs'
import CSS from './page.css'

document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }))
const root = document.getElementById('table'), cards = WORDS.cards, kinds = WORDS.kinds
const same = (a, b) => String(a) === String(b)
let speaks = 0 // until when a side is firing: its guns are not called open before they have spoken
let chips = [] // what stood in her guns when the turn ended, for as long as it plays

/** The side of her deck a gun is on, in cells from her middle: for marks that stand beside her. */
const ahead = (me, f, l) => { const [a, b] = me.facing; return [me.at[0] + f * a - l * b, me.at[1] + f * b + l * a] }

function marks(t, future) {
  const sc = t.scene, v = t.seen
  if (!future) { for (const c of chips) gun(t, c); return }
  chips = v.me.guns
  const next = future.turns[0], struck = new Set(next?.shots.flatMap((s) => s.hits).concat(next.bumps).filter((h) => h.to === 'me' && h.cell).map((h) => String(h.cell)) ?? [])
  const out = new Set(next?.events.filter((e) => e.t === 'hit' && e.to === 'me' && e.lost).map((e) => String(e.cell)) ?? [])
  const now = t.over ? future.seen : v // with a card over a gun: as it would be
  for (const g of now.me.guns) gun(t, g, struck.has(String(g.cell)), out.has(String(g.cell)))
  // a side's number is the button that fires it
  for (const [side, l] of [['port', -1], ['starboard', 1]]) {
    const n = now.me.power[side], shot = t.sides[side]?.shot, gone = shot?.gone?.length ?? 0, hot = t.over === `fire:${side}`
    const flat = v.me.facing[0] !== 0, e = t.tag(sc.flat(ahead(v.me, -3, l * (flat ? 2.5 : 1.6))), 0, /* she lies across the picture: over and under her */ `<button data-key="fire:${side}" class="${side}"><b>${v.me.power[side] || n}</b><span>${v.me.power[side] ? (gone ? `fire: wrecks ${gone}` : 'fire') : n ? 'next turn' : side}</span></button>`, `side ${flat ? '' : l < 0 ? 'west' : 'east'}${v.me.power[side] ? '' : ' none'}${gone ? ' good' : ''}`)
    if (!v.me.power[side]) e.querySelector('button').disabled = true
    if (hot && shot) for (const line of shot.lines) for (const c of line.cells) sc.low.poly(sc.poly(c, 0.96), '#ffe39a', 0.32, 0.5)
    if (hot && shot) for (const q of v.foes.concat(v.small)) if (shot.gone.includes(q.id)) t.tag(sc.flat(q.at), 16, '✕', 'doom')
  }
  for (const q of now.foes) foe(t, q)
  for (const q of now.small) if (q.mine && q.kind === 'barge') t.tag(sc.flat(q.at), 6, q.hull, 'keeps')
  coming(t, future)
}

/** One gun: empty, open since it fired, laid and ready next turn, or ready. */
function gun(t, g, struck, out) {
  const sc = t.scene
  if (!g.id) {
    if (g.open && performance.now() < speaks) return
    const at = sc.poly(g.cell, 0.52); if (g.open) sc.high.poly(at, '#ff2d62', 0.35, sc.UP + 0.3); else at.forEach((q, i) => sc.high.line([q, at[(i + 1) % 4]], 1.2, '#ffffff', 0.35, { y: sc.UP + 0.3 }))
    t.tag(sc.flat(g.cell), sc.UP, g.open ? 'open' : g.gun, `bare${g.open ? ' open' : ''}`); return
  }
  const w = cards[g.id]
  t.tag(sc.flat(g.cell), sc.UP, `<i>${w.short ?? w.name}</i><b>${g.n}</b>${g.holds > 1 ? '<u></u>' : ''}`, `chip${g.laid ? ' laid' : ''}${struck ? ' struck' : ''}${out ? ' out' : ''}`).style.setProperty('--tone', w.tone)
}
/** Beside a body, on the side away from her: what stands in the next row is never covered. */
const outer = (t, q) => { const me = t.seen.me.at, [x] = t.scene.flat(q.at), [hx] = t.scene.flat(me); return Math.abs(x - hx) < t.scene.S * 1.6 ? 'up' : x < hx ? 'west' : 'east' }
/** A foe: the shot that wrecks it, and the turns until it shoots. */
function foe(t, q) {
  const n = q.wait, said = n === null ? '' : n === 0 ? 'now' : `in ${n}`, breaks = q.kind === 'breaker'
  t.tag(t.scene.flat(q.at), 4, `<b>${q.hull}</b>${said ? `<span class="${n === 0 ? 'now' : n === 1 ? 'soon' : ''}">${breaks ? 'hits ' : ''}${said}</span>` : ''}${q.carries ? `<em>${cards[q.carries].name}${q.carries === 'bombers' ? ` ${q.due === 1 ? 'now' : 'next turn'}` : ''}</em>` : ''}`, `needs ${outer(t, q)}`)
}
/** Who comes at the end of this turn and of the next, where they will be. */
function coming(t, future) {
  const sc = t.scene, here = new Set(t.seen.foes.map((q) => q.id))
  future.turns.forEach((turn, i) => { for (const q of turn.after.foes) if (!here.has(q.id)) { here.add(q.id); t.outline(sc.low, q.cells, '#5f9dff', i ? 0.45 : 0.9, { w: 2, dash: 7 }); t.tag(sc.flat(q.at), 0, `<b>${q.hull}</b><span>${kinds[q.kind].name}, ${i ? 'the turn after' : 'next turn'}</span>`, `needs comes ${outer(t, q)}${i ? ' two' : ''}`) } })
}

/** The shot of one gun: its number flies out along the row, and is less after every wreck. */
function flies(t, line, shot, delay, each) {
  const sc = t.scene, [x0, z0] = sc.flat(line.from), e = t.tag([x0, z0], 26, shot, 'fly shot'); e.style.opacity = 0
  const end = sc.flat(line.cells.at(-1) ?? line.from), t0 = performance.now() + delay
  const stops = line.stops.map((q) => ({ ...q, f: Math.hypot(sc.flat(q.cell)[0] - x0, sc.flat(q.cell)[1] - z0) / (Math.hypot(end[0] - x0, end[1] - z0) || 1) }))
  const move = () => {
    const u = (performance.now() - t0) / each; if (!e.isConnected) return
    if (u >= 0) { const k = Math.min(1, u), [x, y] = sc.px([x0 + (end[0] - x0) * k, z0 + (end[1] - z0) * k], 26); let n = shot; for (const q of stops) if (k >= q.f - 0.02) n = q.left; e.textContent = n || ''; e.style.opacity = 1; e.style.transform = `translate(-50%,-50%) translate(${x}px,${y}px)` }
    if (u < 1.9) requestAnimationFrame(move); else e.remove()
  }
  move()
}

function land(what, d, t) {
  if (what === 'act') {
    if (d.do === 'side') { // d.lines gun by gun; what each meets is in d.does
      const n = d.lines.length, { first, span } = d.pace; speaks = performance.now() + (first + span) * 1000; t.draw()
      d.lines.forEach((line, i) => { let left = d.some; const stops = d.does.filter((q) => q.t === 'hit' && Math.round(q.f * n) === i + 1).map((q) => { left = q.dmg ? Math.max(0, left - q.dmg) : 0; return { cell: q.cell, left } }); flies(t, { ...line, stops }, d.some, (first + i / n * span) * 1000, 260) })
    }
    if (d.do === 'turn' && d.id === 'me') { chips = []; t.draw() }
    return false
  }
  if (what === 'hit' && d.to === 'me' && d.card) {
    const c = chips.find((q) => same(q.cell, d.cell))
    if (d.lost) { t.fly(d.cell, `${cards[d.card].short ?? cards[d.card].name} is out`, 'harm'); if (c) c.id = null } else t.fly(d.cell, `${cards[d.card].short ?? cards[d.card].name} holds`, 'held')
    if (c && !d.lost) c.holds--
    t.root.querySelectorAll('.tag.chip,.tag.bare').forEach((e) => e.remove()); for (const q of chips) gun(t, q); t.scene.high.done()
    return !d.dmg
  }
  if (what === 'hit' && d.to !== 'me') { if (d.stopped) t.fly(d.cell, `${d.stopped} is not enough`, 'weak'); return true }
  return false
}
// ------------------------------------------------ before the first fight; afterwards it is in the menu
const SEEN = 'broadside.fullside.refresher', seen = (set) => { try { if (set) localStorage.setItem(SEEN, '1'); return !!localStorage.getItem(SEEN) } catch { return false } }
/** Whatever fight stood there stands there again. */
const led = (show) => (t) => { const stood = t.guided ? null : t.state; show(t, () => { seen(true); t.begin(stood) }) }
const options = { marks, land, refresher: led((t, back) => refresher(t, lessons, back, [['Where to be', () => pictures(t, 'Where to be', where, back)]])), where: led((t, back) => pictures(t, 'Where to be', where, back)) }
const table = window.table = mountTable(root, rules, WORDS, options)
if (!seen() && !location.hash.includes('fight')) options.refresher(table)
