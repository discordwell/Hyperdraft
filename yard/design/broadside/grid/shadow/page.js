// Her Shadow on the table: what the shared table does not know, drawn over it. The rules say everything; nothing is worked out here.
import { mountTable } from '../board/table.js'
import { future as coming } from '../board/future.js'
import { pictures, refresher } from '../board/refresher.js'
import { lessons, where } from './lessons.mjs'
import * as rules from './rules.mjs'
import { NOTES, WORDS } from './words.mjs'
import CSS from './page.css'

document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }))
const root = document.getElementById('table'), { cards, kinds } = WORDS
const DARK = '#000106', EDGE = '#eaf3ff', THEN = '#ffb35c', GOLD = '#ffe39a', HARM = '#ff5a6b', FOE = '#5f9dff'
const same = (a, b) => String(a) === String(b), short = (id) => cards[id].short ?? cards[id].name, has = (cells, c) => cells.some((q) => same(q, c))
let foes = new Map(), broke = [] // who stood on the board when the turn ended, and where in this fight she has come down on somebody
let was = null // what stood there when the turn ended, for as long as it plays: { me, then, chips }

/** A place in cells from her middle: t ahead, o to starboard. */
const from = (me, t, o) => { const [a, b] = me.facing; return [me.at[0] + t * a - o * b, me.at[1] + t * b + o * a] }

const far = (me, [x, y]) => Math.abs(x - me.at[0]) + Math.abs(y - me.at[1])

// ---------------------------------------------------------------- her shadow and her wake: under everything else
/** What the two dark places are is said on turn one; after that they need no word. */
function ahead(t, f) {
  const next = f.turns[0], me = f.seen.me, after = next.after.me
  was = { me, then: after, chips: f.seen.me.bays, dark: me.dark, falls: f.seen.falls.filter((c) => c.in === 1) }; if (f.seen.turn === 1) broke = []
  ice(t, me, after)
  const { low } = t.scene, arrow = (q, size, color, text, cls, past) => { const [x, z] = t.scene.flat(from(q, 3.45, 0)), a = t.scene.face(q.face); low.tip([x, z], a, size, color, 1); if (f.seen.turn === 1) t.tag(t.scene.flat(from(q, past ? 4.5 : 2.4, 0)), 0, text, `${cls}${past ? ' past' : ''}`) }
  if (!same(me.at, after.at) || me.face !== after.face) arrow(after, 30, EDGE, 'next turn', 'when', me.face !== after.face)
  const last = f.turns[1]?.after.me; if (last && (!same(last.at, after.at) || last.face !== after.face)) arrow(last, 22, THEN, 'the turn after', 'when two', true)
}
function ice(t, me, after) {
  const { low } = t.scene
  t.scene.opens(me.wake) // her wake is the lane she leaves in the ice, and the ice draws it: ../her/ring.js
  t.scene.heaps(me.ridge, after.ridge) // ice pressed up, one wall where the cells touch: ../pieces/ridges.js
  const dark = me.shadow.filter((c) => !has(me.cells, c)), then = after.shadow.filter((c) => !has(me.shadow, c) && !has(me.cells, c))
  for (const c of then) low.poly(t.scene.poly(c), DARK, 0.5, 0.3)
  if (then.length) t.outline(low, then, THEN, 0.75, { w: 2.4, dash: 11, y: 0.5 })
  for (const c of dark) low.poly(t.scene.poly(c), DARK, 0.93, 0.35)
  if (dark.length) t.outline(low, dark, EDGE, 0.95, { w: 3.2, y: 0.6 })
  for (const b of broke) cracks(t, b.cells, b.wide)
}
/** The ice where she came down on somebody: broken outward from the middle, the same way each time it is drawn. wide: over half the picture, when a Deep Note stands on a bay and nobody can move. */
function cracks(t, cells, wide = false) {
  const rays = wide ? 21 : 13, far = wide ? 14 : 4
  const { S, low } = t.scene, pts = cells.map((c) => t.scene.flat(c)), x = pts.reduce((a, q) => a + q[0], 0) / pts.length, z = pts.reduce((a, q) => a + q[1], 0) / pts.length, r = (n) => { const v = Math.sin(x * 1.3 + z * 2.7 + n * 74.7) * 43758.5; return v - Math.floor(v) }
  for (let i = 0; i < rays; i++) { let a = (i + r(i)) / rays * 6.283, p = [x + Math.cos(a) * S * 0.3, z + Math.sin(a) * S * 0.3]; for (let k = 0; k < far; k++) { const d = S * (0.35 + 0.55 * r(i * 7 + k)), q = [p[0] + Math.cos(a) * d, p[1] + Math.sin(a) * d]; low.line([p, q], 4.2 - (4 * k) / far, '#eaf6ff', 0.95 - (0.8 * k) / far, { y: 0.9 }); p = q; a += (r(i * 5 + k + 30) - 0.5) * 1.3 } }
}

// ---------------------------------------------------------------- her bays, the foes, who comes
function marks(t, future) {
  const sc = t.scene, v = t.seen
  const hid = !!(t.busy && was ? was.dark : (future?.seen ?? v).me.dark); t.root.classList.toggle('dark', hid); t.scene.lamps(!hid) // her windows and the lamp at her bow go out too (the lead, 2026-12-22)
  if (!future?.turns.length) { if (was && t.busy) { ice(t, was.me, was.then); for (const c of was.falls) band(t, c, 1); for (const c of was.chips) bay(t, was.me, c, v) } return }
  if (!t.over) foes = new Map(v.foes.map((q) => [q.id, { ...q, size: q.hull }]))
  const next = future.turns[0], now = t.over ? future.seen : v // with a card over a bay: as it would be
  const hits = next.shots.flatMap((s) => s.hits).concat(next.bumps).filter((h) => h.to === 'me' && h.card)
  // whom she comes down on is marked even when she is lost before she goes (a fresh player, 2026-12-22, took it that small ships cannot be crushed)
  const goes = future.turns.at(-1).over === 'lost' ? coming(rules, rules.afloat(future.state), 2) : future
  const lost = outOf(hits), then = brings(goes.turns[0]) ?? { n: [], full: {} }
  for (const q of now.small) if (q.kind === 'mine') t.tag(t.scene.flat(q.at), 4, `<em>${cards.mine.name}</em>`, 'chip laid').style.setProperty('--tone', cards.mine.tone)
  for (const c of now.me.bays) bay(t, now.me, c.n === null || lost.has(c.bay) ? c : { ...c, n: then.n[c.bay] || c.n }, v, hits.filter((h) => (h.tug ?? h.bay) === c.bay || h.side?.includes(c.bay)))
  for (const [side, o] of [['port', -1], ['starboard', 1]]) if (now.me.full[side]) {
    const holds = then.full[side], bold = holds && now.me.fires
    for (let k = -3; k <= 3; k++) sc.high.line([sc.flat(from(now.me, k - 0.5, o * 1.52)), sc.flat(from(now.me, k + 0.5, o * 1.52))], bold ? 10 : 6, holds ? GOLD : HARM, bold ? 1 : 0.7, { y: sc.UP + 0.4, dash: holds ? 0 : 9 })
    t.tag(sc.flat(from(now.me, -4.6, o * 1.5)), 0, holds ? 'full side:<br>each counts double' : 'no full side:<br>one is shot out first', `fullside${holds ? '' : ' broken'}`)
  }
  for (const q of now.foes) foe(t, q, future, goes)
  // Where the hits of the turn after fall, as things stand: "next turn -4" stood under End turn, and a Tug was laid at the wrong bay twice, for she goes on or swings before they fire (my own road on a phone, 2026-12-23)
  for (const [b, n] of Object.entries(losses(future)[1]?.at ?? {})) t.tag(sc.flat(now.me.bays[b].at), sc.UP, `<i>next turn</i>−${n}`, 'later')
  due(t, v, future); falls(t, v, future)
  const open = v.me.wake.filter((w) => !has(v.me.cells, w)); if (open.length && v.note === NOTES.wake) t.tag(sc.flat(open.sort((a, b) => far(v.me, b) - far(v.me, a))[0]), 0, 'her wake', 'wake')
  const wins = next.over === 'won'; t.root.classList.toggle('wins', wins && v.note === NOTES.brink); runs(t, future); fires(t, v); out(v, wins)
}
/** A Torpedo held over a bay: the line it will run, turn by turn, whom it meets there and when. Nobody has given another order by then. (A fresh player, 2026-12-22: "its path missed by one column each time".) */
const WHEN = ['this turn', 'next turn', 'the turn after', 'in three turns']
function runs(t, future) {
  const mine = (v) => v.small.filter((q) => q.kind === 'torpedo' && q.mine), old = new Set(mine(t.seen).map((q) => q.id)), p = t.over && mine(future.seen).find((q) => !old.has(q.id)); if (!p) return
  const { low } = t.scene, { turns } = coming(rules, rules.afloat(future.state), WHEN.length), step = (c, n) => [c[0] + p.facing[0] * n, c[1] + p.facing[1] * n]; let at = p.at, met = null
  for (const [i, turn] of turns.entries()) {
    const all = turn.events.filter((e) => e.id === p.id), hit = all.find((e) => e.t === 'held'), goes = all.filter((e) => e.t === 'go').map((e) => e.at), k = 1 - i * 0.2, end = hit ? step(goes.at(-1) ?? at, 1) : goes.at(-1) ?? at
    for (const c of hit ? [...goes, end] : goes) low.poly(t.scene.poly(c, 0.5), GOLD, 0.34 * k, 0.6)
    low.line([t.scene.flat(at), t.scene.flat(end)], 5, GOLD, k, { y: 0.8, dash: i ? 9 : 0 }); at = end
    if (hit) { const q = turn.events.find((e) => e.t === 'hit' && e.by === 'torpedo' && e.to === hit.by); met = { by: hit.by, i, does: turn.gone.some((e) => e.id === hit.by) ? 'wrecks' : q?.size ? `${q.took} of ${q.size} for` : 'hits' }; break }
    if (turn.gone.some((e) => e.id === p.id)) break
  }
  const who = met && (met.by === 'me' ? 'her' : kinds[turns[met.i].before.foes.find((q) => q.id === met.by)?.kind]?.name ?? 'a small ship')
  low.tip(t.scene.flat(at), t.scene.face(p.face), 26, GOLD, 1); t.tag(t.scene.flat(at), 4, met ? `${met.does} ${who === 'her' ? 'her' : `the ${who}`}<br>${WHEN[met.i]}` : 'meets nobody', `runs${met ? '' : ' none'}`, true)
}
/** No two labels over each other: each stands on the first side of its foe where nothing else does. Whoever fires now chooses first. */
const SIDES = ['up', 'down', 'east', 'west']
function apart(t) {
  const box = (e) => e.getBoundingClientRect(), over = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top))
  const mid = t.scene.px(t.scene.flat(t.seen.me.at), t.scene.UP)[1], still = [], up = (b) => (b.top + b.bottom) / 2 < mid
  for (const e of t.root.querySelectorAll('.tag.chip')) { e.style.translate = ''; const b = box(e), q = still.find((c) => over(b, c) && Math.min(b.right, c.right) - Math.max(b.left, c.left) > 8); if (q) e.style.translate = `0 ${(up(b) ? q.top - b.bottom - 2 : q.bottom - b.top + 2).toFixed(0)}px`; still.push(box(e)) } // two long ones on neighboring bays stand one under the other; two that only touch stay in their row
  const rims = []; for (const e of t.root.querySelectorAll('.tag.needs[data-rim]')) { e.classList.remove(...SIDES, 'tight', 'low'); e.style.marginTop = e.style.marginLeft = ''; const aside = innerWidth - 6 - box(e).right; if (aside < 0) e.style.marginLeft = `${aside.toFixed(0)}px`; const b = box(e), way = b.top < innerHeight / 2 ? 1 : -1; let by = 0; for (let k = 0; k < 8; k++) { const q = [...rims, ...still].find((c) => over({ left: b.left, right: b.right, top: b.top + by, bottom: b.bottom + by }, c)); if (!q) break; by = way > 0 ? q.bottom - b.top + 2 : q.top - b.bottom - 2 } if (by) e.style.marginTop = `${by.toFixed(0)}px`; rims.push(box(e)) } // who lies outside the picture: one name under the other; still.push(...rims)
  for (const e of t.root.querySelectorAll('.tag:is(.hit,.ns,.later)')) e.style.translate = ''
  for (const e of t.root.querySelectorAll('.tag.fullside')) { e.style.translate = ''; for (let k = 0, by = 0; k < 4; k++) { const b = box(e), q = still.find((c) => over(b, c)); if (!q) break; e.style.translate = `${(by += Math.round(q.left - b.right - 4))}px 0` } } // beside the bays, not on them
  // What she loses gives way to nothing: on a bay with somebody at her rail the chip stands on her deck, and the number moves inward from it (a fresh player, 2026-12-22: a -4 under the label of a Tug)
  for (const e of [...t.root.querySelectorAll('.tag:is(.hit,.later)')].sort((a, b) => a.classList.contains('later') - b.classList.contains('later') || box(a).top - box(b).top)) { const b = box(e), way = up(b) ? 1 : -1; let by = 0; for (let k = 0; k < 6; k++) { const q = still.find((c) => over({ left: b.left, right: b.right, top: b.top + by, bottom: b.bottom + by }, c)); if (!q) break; by = way > 0 ? q.bottom - b.top + 1 : q.top - b.bottom - 1 } if (by) e.style.translate = `0 ${by.toFixed(0)}px`; still.push(box(e)) }
  for (const e of t.root.querySelectorAll('.tag.ns')) { const b = box(e); let by = 0; for (const q of still) if (over({ left: b.left, right: b.right, top: b.top + by, bottom: b.bottom + by }, q)) by = up(b) ? q.top - b.bottom - 1 : q.bottom - b.top + 1; e.style.translate = by ? `0 ${by.toFixed(0)}px` : '' } // the numbers of the shots give way outward
  const all = [...t.root.querySelectorAll('.tag.needs:not([data-rim])')], taken = [...t.root.querySelectorAll('.tag:is(.hit,.later,.ns,.chip,.runs,.when,.fullside,.needs[data-rim]), .tb-first:not(:empty)')].map(box), bar = [...t.root.querySelectorAll('.tb-top > *, .tb-left > *, .tb-right > *, .tb-hand .card, .tb-info:not([hidden])')].map(box)
  const ships = t.seen.foes.map((q) => { const [x, y] = t.scene.px(t.scene.flat(q.at), 4), r = q.cells.length > 1 ? 20 : 12; return { of: q.id, left: x - r, right: x + r, top: y - r, bottom: y + r } })
  // nobody's words stand in the black who does not lie there: "4 fires next turn" in it read as a foe about to be crushed (my own road on a phone, 2026-12-23)
  const { me } = t.seen, px = (c) => t.scene.px(t.scene.flat(c)), field = (cells) => cells.map((c) => { const [x, y] = px(c), [a, b] = px([c[0] + 1, c[1]]), [d, e] = px([c[0], c[1] + 1]), w = Math.max(Math.abs(a - x), Math.abs(d - x)) / 2, h = Math.max(Math.abs(b - y), Math.abs(e - y)) / 2; return { left: x - w, right: x + w, top: y - h, bottom: y + h } }), deck = field(me.cells), black = field(me.shadow.filter((c) => !has(me.cells, c)))
  for (const e of all.sort((a, b) => !!b.querySelector('.now') - !!a.querySelector('.now'))) {
    const dark = [...ships.filter((q) => q.of !== e.dataset.of), ...deck, ...(e.matches('.crushed,.soon') ? [] : black)] // beside its own ship, and not on her deck
    const was = SIDES.find((c) => e.classList.contains(c)), at = was ? [was, ...SIDES.filter((c) => c !== was)] : [null, 'down', 'east', 'west'], h = e.offsetHeight + 3; let best = null
    const put = ([side, by, aside]) => { e.classList.remove(...SIDES, 'tight', 'low'); if (side) e.classList.add(side); e.style.marginTop = by ? `${by}px` : ''; e.style.marginLeft = aside ? `${aside}px` : '' }
    for (const spot of [...at.map((c) => [c, 0]), ...at.flatMap((c) => (c === 'down' ? [[c, h]] : c === 'east' || c === 'west' ? [[c, -h], [c, h]] : [[c, -h], [c, -h, 36], [c, -h, -36], [c, -2 * h]]))]) {
      put(spot); const b = box(e), bad = [...taken, ...dark].reduce((n, q) => n + over(b, q), 0) + bar.reduce((n, q) => n + over(b, q) * 5, 0) + (b.left < 4 || b.right > innerWidth - 4 || b.top < 4 ? 5000 : 0)
      if (!best || bad < best.bad - 20) best = { spot, bad, b }; if (bad < 20) break
    }
    put(best.spot); taken.push({ left: best.b.left - 8, right: best.b.right + 8, top: best.b.top, bottom: best.b.bottom }) // two in a row read as one: "crushed 4 fires now"
  }
}
/** What her bays count once they have fired at her: before she goes. Not told when she never goes. */
const brings = (turn) => turn?.events.find((e) => e.t === 'brings')
/** The bays whose cards are shot out this turn: before she fires. */
const outOf = (hits) => new Set(hits.filter((h) => h.lost && h.card !== 'tug').flatMap((h) => h.side ?? [h.bay]))
/** One bay. Empty: its outline on her deck. Loaded: a mark beside her rail, and a line to where it lies. */
function bay(t, me, c, v, hits = []) {
  const sc = t.scene, o = c.side === 'port' ? -1 : 1, at = sc.flat(c.at)
  t.outline(sc.high, c.cells, '#ffffff', c.id ? 0.75 : 0.32, { w: 1.4, y: sc.UP + 0.3 })
  if (!c.id && !c.tug) return
  const beside = [...v.foes, ...v.small.filter((q) => !q.rides)].some((q) => q.cells.some((w) => c.cells.some((d) => Math.abs(w[0] - d[0]) + Math.abs(w[1] - d[1]) <= 1))), to = sc.flat([c.at[0] - o * me.facing[1] * (beside ? 0.1 : 1.15), c.at[1] + o * me.facing[0] * (beside ? 0.1 : 1.15)])
  if (!beside) sc.high.line([at, to], 1.6, '#ffffff', 0.7, { y: 2 })
  const out = hits.some((h) => h.lost && h.card !== 'tug'), n = c.id && (c.n === null ? c.takes : c.n)
  t.tag(to, beside ? sc.UP : 4, `${c.id ? `<i>${short(c.id)}</i><b>${n}</b>` : ''}${out ? '<em>shot out first</em>' : ''}${c.tug ? `<em>${cards[c.boat].name}</em>` : ''}`, `chip${hits.length ? ' struck' : ''}${out ? ' out' : ''}${c.n === null ? ' holds' : ''}`).style.setProperty('--tone', cards[c.id ?? 'tug'].tone)
}
/** Where a foe's words stand: away from her rail, where the marks of her bays are. */
const outer = (t, q) => { const { me } = t.seen, [a, b] = me.facing, dx = q.at[0] - me.at[0], dy = q.at[1] - me.at[1], ahead = dx * a + dy * b, abeam = dy * a - dx * b; return Math.abs(ahead) < 4.5 ? (abeam < 0 ? 'up' : 'down') : ahead < 0 ? 'west' : 'east' }
const astern = (me, [x, y]) => (x - me.at[0]) * me.facing[0] + (y - me.at[1]) * me.facing[1] < 0
const gives = (e) => `${e.lights} ${e.lights === 1 ? 'district' : 'districts'}`
/** Where the next shot of a Chaser lands that is not this turn's, as things stand: at her stern, or at her side when the wheel is over by then. (A fresh player, 2026-12-22: it took 3 in every fight, "that was a tax", and nothing showed that a turn would leave it astern.) */
function next2(future, q, now) {
  const { turns } = coming(rules, rules.afloat(future.state), 3), i = turns.findIndex((x, k) => (k || !q.aims) && x.shots.some((s) => s.by === q.id)); if (i < 1) return null
  const [hit] = turns[i].shots.filter((s) => s.by === q.id).flatMap((s) => s.hits).filter((h) => h.to === 'me'), when = i === 1 ? '' : 'in 2 turns: '
  if (when && hit?.bay < 0 && now) return null // said in the line above
  return `${when}${!hit ? 'misses her' : hit.bay < 0 ? 'at her stern' : 'at her side'}`
}
/** A foe: its size, when it fires, and what this turn does to it. */
function foe(t, q, future, { turns: [come, later] }) {
  const { turns: [next] } = future
  const last = next.events.filter((e) => e.t === 'hit' && e.to === q.id).at(-1), gone = next.gone.find((e) => e.id === q.id && e.why !== 'left') ?? come.gone.find((e) => e.id === q.id && e.why === 'crushed'), soon = !gone && later?.gone.find((e) => e.id === q.id && e.why === 'crushed')
  const lands = come.shots.filter((s) => s.by === q.id).flatMap((s) => s.hits).filter((h) => h.to === 'me' && h.dmg), end = lands.find((h) => h.bay < 0) // where it hits her and nothing takes it
  const under = gone?.why === 'crushed', off = !gone && next.gone.some((e) => e.id === q.id && e.why === 'left')
  const sure = under && next.over !== 'lost'; if (under || soon) { for (const c of q.cells) t.scene.low.hatch(t.scene.poly(c), GOLD, sure ? 0.9 : 0.4, 0.7); t.outline(t.scene.low, q.cells, GOLD, 1, sure ? { w: 4, y: 0.8 } : { w: 3, dash: 8, y: 0.8 }) }
  const quiet = !gone && next.events.some((e) => e.t === 'state' && e.id === q.id && e.is === 'quiet') // hit, and hung with Grapnels
  // what happens first is said first (a fresh player, 2026-12-22: "crushed" stood in large yellow on a ferry that shot her dead before)
  const hits = next.shots.filter((s) => s.by === q.id).some((s) => s.hits.some((h) => h.to === 'me' && h.dmg)), dead = next.over === 'lost', sinks = dead && next.shots.flatMap((s) => s.hits.map((h) => ({ ...h, by: s.by }))).filter((h) => h.to === 'me' && h.dmg).at(-1)?.by === q.id, never = dead && under && !next.gone.some((e) => e.id === q.id)
  const said = sinks ? 'fires first: she is lost' : never ? (q.aims ? 'fires now' : '') : gone ? (under ? `${hits ? '<em class="first">fires first, then</em>' : ''}crushed` : 'wrecked') : soon ? 'crushed the turn after' : q.aims ? 'fires now' : off ? (q.held > 9 ? 'stays behind' : 'breaks off') : t.seen.turn === 1 ? `<i>${kinds[q.kind].name}</i>` : q.fires === 1 ? '' : quiet ? 'cannot fire next turn' : q.fires === 2 ? 'fires next turn' : `fires in ${q.fires - 1} turns`
  const falls = lands.length && t.seen.falls.some((c) => c.by === q.id && c.in === 1)
  const more = [never && (sinks ? 'before it can be crushed' : 'crushed, if she came so far'), t.seen.turn === 1 && !q.aims && q.fires === 2 && !gone && !soon && !off && 'fires next turn', !gone && (falls ? `${kinds[q.kind].falls.toLowerCase()} hits her now` : q.throws ? `throws its ice<s>, ${q.hull} left</s>` : end ? `at her ${astern(t.seen.me, end.cell) ? 'stern' : 'bow'}: no card stops it` : lands.length && q.wake && '<s>in open water: </s>only a Tug stops it'), q.kind === 'chaser' && !gone && !soon && !off && next2(future, q, end), !gone && last && `hit for ${last.took}: it takes ${q.hull} in one turn`, !gone && !last && q.again && `hit for ${q.again}, and whole again`, !gone && [next, later].some((x) => x?.events.some((e) => e.t === 'shove' && e.id === q.id && e.by === 'me')) && 'she cannot crush it', (gone ?? soon)?.lights && `${gives(gone ?? soon)} back`, !gone && next.events.some((e) => e.t === 'gone' && e.held?.some((h) => h.id === q.id)) && 'the ice will hold it', !gone && next.events.some((e) => e.t === 'state' && e.id === q.id && e.is === 'held') && !next.gone.some((e) => e.held?.some((h) => h.id === q.id)) && 'will be held', !gone && q.quiet && 'cannot fire this turn', off && q.aims && 'then breaks off', !gone && q.held && (q.held > 20 ? (t.seen.turn === 1 ? 'frozen in: it never moves' : 'frozen in') : q.tow ? 'dragged along' : `held ${q.held === 1 ? 'this turn' : 'for two turns'}`)].filter(Boolean)
  t.tag(t.scene.flat(q.at), 4, `<b>${q.hull}</b><span class="${sinks || never ? 'now' : gone || soon ? '' : q.aims ? 'now' : ''}">${said}${more.map((m) => `<em>${m}</em>`).join('')}</span><u>${kinds[q.kind].name}</u>`, `needs ${outer(t, q)}${never || sinks ? '' : gone ? ` lost ${gone.why}` : soon ? ' soon' : ''}`, true).dataset.of = q.id
}
/** Who comes, and where. With this turn played ahead a mark stands where the foe will really come up: a friend may lie on its place by then, and it comes a turn sooner when nobody else is left. */
function due(t, v, future) {
  const sc = t.scene, now = (future?.turns[0]?.events ?? []).filter((e) => e.t === 'new' && e.due).map(({ piece: p }) => ({ kind: p.kind, in: 1, size: p.hull, cells: p.cells })), later = v.comes.filter((q) => q.in > 1 || !now.length)
  for (const q of now) if (!v.comes.some((c) => c.in === 1 && c.kind === q.kind)) { const i = later.findIndex((c) => c.kind === q.kind); if (i >= 0) later.splice(i, 1) }
  for (const q of [...now, ...later]) { const x = q.cells.reduce((a, c) => a + c[0], 0) / q.cells.length, y = q.cells.reduce((a, c) => a + c[1], 0) / q.cells.length; t.outline(sc.low, q.cells, FOE, q.in === 1 ? 0.95 : 0.5, { w: 2, dash: 7 }); t.tag(sc.flat([x, y]), 0, `<b>${q.size}</b><span>${kinds[q.kind].name}, ${q.in === 1 ? 'next turn' : `in ${q.in} turns`}</span><u></u>`, `needs comes over`, true) }
}
/** Does it hit her, as things stand? on: she lies there when it comes. off: whoever sent it is gone by then. */
function strikes(c, { seen, turns }) {
  if (c.in === 1) return { on: !seen.me.dark && c.cells.some((q) => has(seen.me.cells, q)) }
  if (turns[0].over === 'won') return { on: false }
  const then = turns[c.in - 2]?.after, off = !!then && !then.falls.some((q) => q.by === c.by && same(q.at, c.at)); return { off, on: !!then && !off && c.cells.some((q) => has(then.me.cells, q)) }
}
/** The rows at the left: what each END does to her as things stand, summed for each side, beside the turn in which it does (the lead, 2026-12-22: they said "Nothing" while a 6 was coming; a fresh player the same day: "nothing" stood there again, two hits of 4 came, and she was lost). */
let known = null
const losses = (f) => (known?.state === f.state ? known : known = { state: f.state, all: rules.over(f.state) ? [] : rules.losses(f.state) }).all
const crowd = (ids) => [...new Set(ids)].map((k) => { const n = ids.filter((q) => q === k).length; return `${n > 1 ? `${n} ` : ''}${kinds[k].name}${n > 1 ? 's' : ''}` }).join(', ')
const way = (f) => losses(f).flatMap(({ sides, lost }, i) => [
  ...sides.flatMap((q) => (q.side.startsWith('falls') ? [q.n ? { text: `${kinds[q.side.slice(6)].falls}: −${q.n}`, harm: true } : { text: `${kinds[q.side.slice(6)].falls}: broken` }] : [q.n && { text: `${q.side} −${q.n}: ${crowd(q.by)}`, harm: true }, q.out.length && { text: `${q.side}: ${q.out.map((c) => (c === 'tug' ? 'the Tug' : cards[c].name)).join(', ')} shot out` }])),
  lost && { text: 'She is lost', harm: true },
].filter(Boolean).map((q) => ({ in: i + 1, ...q })))
/** Under End turn: what the END after this one costs, so that it is said on the phone too, where the rows do not stand. */
const then = (f) => { const q = losses(f)[1]; return q?.n ? `next turn −${q.n}${q.lost ? ', and she is lost' : ''}` : '' }
/** On the number itself: what let it by a card, or a Tug (a fresh player, 2026-12-22: only the ? page said it). */
const past = (all) => { const by = new Set(all.map((h) => h.past)); return by.has('falls') || by.has('ice') ? '<em>past card and Tug</em>' : by.has('wake') ? '<em>past any card<s>:<br>it lies in open water</s></em>' : '' }
const band = (t, c, k, color = HARM) => { const { low } = t.scene; for (const q of c.cells) low.hatch(t.scene.poly(q), color, (c.in === 1 ? 0.8 : 0.55) * k, 0.66); t.outline(low, c.cells, color, k, { w: k === 1 ? 3.6 : 2, dash: c.in === 1 ? 0 : 9, y: 0.82 }) }
/** What comes down where she would lie two turns on: where, when, for how much, and whether she lies there by then. No card takes it, so the only answer is to be somewhere else. */
function falls(t, v, future) {
  const sc = t.scene, { low } = sc, broken = future.turns[0].events.find((e) => e.t === 'hit' && e.broke), roll = v.breaks
  const won = future.turns[0].over === 'won' // then only what comes down before that threatens (a fresh player, 2026-12-22)
  for (const c of v.falls) {
    const { on, off } = strikes(c, future), loose = c.kind === 'ice' && !on; if ((won && !on) || (loose && c.in === 1)) continue // it lands beside her, whatever she does now
    const k = on ? 1 : 0.45, stray = (q) => Math.abs(Math.abs(q[0] - c.at[0]) + Math.abs(q[1] - c.at[1]) - 5) - Math.min(4, ...v.foes.map((f) => Math.abs(q[0] - f.at[0]) + Math.abs(q[1] - f.at[1]))), by = v.foes.find((q) => q.id === c.by)
    if (broken && c.in === 1 && broken.by === c.by) { band(t, c, k, GOLD); t.tag(sc.flat(c.at), 0, `<b>${c.n}</b><span>broken</span><u></u>`, `needs lost ${outer(t, { at: c.at })}`, true); continue }
    band(t, c, k)
    if (by) low.line([sc.flat(by.at), sc.flat(c.at)], 1.6, HARM, 0.5 * k, { y: 0.8, dash: 5 })
    // the label of a band that misses her stands farther out on it, away from the foes: two chains at once had theirs side by side (the lead, 2026-12-22)
    const at = on ? c.at : c.cells.slice().sort((a, b) => stray(a) - stray(b))[0]
    if (c.in > 1 || !on) t.tag(sc.flat(at), 0, `<b>${c.n}</b><span class="${on ? 'now' : ''}">${loose ? '' : `${kinds[c.kind].falls}, `}${['now', 'next turn', 'in 2 turns'][c.in - 1]}<em>${on ? `she lies there then${roll && c.kind === 'ice' ? ': a Long Roll breaks it' : '<s>: no card stops it</s>'}` : off ? 'its ship is broken first' : loose ? '' : 'she is not there then'}</em></span><u></u>`, `needs comes falls${on ? ' there' : ''} ${on ? outer(t, { at }) : 'over'}`, true)
  }
}
/** The button says before it is pressed what it does: how many bays, and whom they wreck. */
let read = null
const told = (t, v) => (v.me.fires ? t.state : rules.step(t.state, 'fire').state)
/** Nobody is fired at: her own Bombers lie before the bay, or there is nobody. (A fresh player, 2026-12-22, read "nobody comes past" with the Depot Ship beside a small ship of hers.) */
const bars = (t, v) => { const s = told(t, v), goes = (q) => coming(rules, q, 1).turns[0].events.some((e) => e.t === 'gun'); return goes(rules.cleared(s)) ? 'your Bombers lie in the way' : 'nobody comes past a loaded bay' }
/** Whom a Gust pushes out of the way of the other bays: with a Charge in its place this turn would wreck them. (A fresh player, 2026-12-23: a Gust in a full side, and the Double Charges behind it met nobody.) */
function pushes(s, { events, gone }) {
  const off = events.filter((e) => e.t === 'shove' && e.by === 'gust' && !gone.some((g) => g.id === e.id)).map((e) => e.id); if (!off.length) return
  const calm = coming(rules, { ...s, bays: s.bays.map((c) => (c && /^gust/.test(c.card) ? { ...c, card: 'charge' } : c)) }, 1).turns[0].gone.find((e) => e.why === 'destroyed' && off.includes(e.id)); return calm && kinds[s.foes.map((f) => [`f${f.id}`, f.kind]).find(([id]) => id === calm.id)[1]].name
}
function fires(t, v) {
  const b = root.querySelector('[data-key="fire"]'); if (!b) return
  const say = (text, cls = '') => { const k = b.querySelector('kbd'); b.className = `fire ${cls}`; b.replaceChildren(Object.assign(document.createElement('span'), { innerHTML: text }), k) }
  if (!v.me.fires && !rules.legal(t.state).some((k) => k.key === 'fire')) return say('Fire')
  if (read?.state !== t.state) { const s = told(t, v), turn = coming(rules, s, 1).turns[0]; read = { state: t.state, turn, pushed: pushes(s, turn) } }
  const { turn, pushed } = read, lost = outOf(turn.shots.flatMap((s) => s.hits).concat(turn.bumps).filter((h) => h.to === 'me' && h.card)), out = v.me.bays.filter((c) => lost.has(c.bay) && c.n !== null).length
  const goes = new Set(turn.events.filter((e) => e.t === 'gun').map((e) => e.bay)).size, loaded = brings(turn)?.n.filter(Boolean).length ?? 0, mine = (e) => turn.events.some((h) => h.t === 'hit' && h.to === e.id && (h.by === 'gust' || v.me.bays.some((c) => c.id === h.by)))
  const wrecks = turn.gone.filter((e) => e.why === 'destroyed' && v.foes.some((q) => q.id === e.id) && mine(e)).map((e) => kinds[v.foes.find((q) => q.id === e.id).kind].name)
  const bays = goes === loaded ? (goes === 1 ? '1 bay' : `${goes} bays`) : `${goes} of ${loaded} bays`
  const ice = turn.events.some((e) => e.broke) ? `breaks the ice${wrecks.length ? ', ' : ''}` : ''
  const does = `${out ? `${out} shot out first, ` : ''}${!brings(turn) ? 'she is lost before' : !loaded ? 'none is left to fire' : !goes ? ice || bars(t, v) : wrecks.length ? `${ice}wrecks ${wrecks.length > 2 ? `${wrecks.length} foes` : wrecks.join(', ')}` : ice || 'wrecks nobody'}${pushed ? `: the Gust pushes ${pushed} away before the rest hit` : ''}`
  say(`${v.me.fires ? 'She fires' : 'Fire'} ${goes ? bays : ''}<small>${does}</small>`, `${v.me.fires ? 'told' : wrecks.length || ice ? 'good' : goes ? '' : 'none'}${out ? ' less' : ''}`)
}

/** The one bold thing that is left when she is going down (a fresh player, 2026-12-22: "slowly drowning"). */
function out(v, wins) {
  const b = root.querySelector('[data-key="dark"]'); if (!b) return
  b.className = b.disabled || wins ? 'fire' : 'fire good'; b.replaceChildren(Object.assign(document.createElement('span'), { innerHTML: `Darken Ship<small>${b.disabled && !v.me.dark ? 'once a fight' : wins ? 'This turn wins without it' : `${v.me.hull > 1 ? '1 is left. ' : ''}No foe fires, the wheel answers at once`}</small>` }), b.querySelector('kbd'))
}

// ---------------------------------------------------------------- while a turn plays
function land(what, d, t) {
  const clear = () => t.root.querySelectorAll('.tag.chip').forEach((e) => e.remove())
  if (what === 'act' && d.falls && was) { was.falls = was.falls.filter((c) => c.id !== d.falls); t.draw() } // it is there itself now, and not the word of it
  if (what === 'act') { if (['move', 'turn'].includes(d.do) && d.id === 'me' && was?.chips.length) { was.chips = []; clear(); t.scene.high.clear(); t.scene.high.done() } return false }
  if (what === 'hit' && d.broke) { t.fly(d.cell, 'broken', 'good'); t.scene.jolt(0.8); t.scene.sound('deep'); return true }
  if (what === 'hit' && d.to === 'me' && d.card) {
    t.fly(d.cell, d.side ? 'The whole side is out' : d.card === 'tug' ? (d.lost ? 'The Tug is gone' : 'The Tug holds') : `${short(d.card)} ${d.lost ? 'is out' : 'holds'}`, d.lost ? 'harm' : 'held')
    if (was) { was.chips = was.chips.map((c) => (d.card === 'tug' ? (c.bay === (d.tug ?? d.bay) ? { ...c, tug: c.tug - 1 } : c) : (d.side ?? [d.bay]).includes(c.bay) ? (d.lost ? { ...c, id: null } : d.bends ? { ...c, n: 1 } : { ...c, takes: c.takes - 1 }) : c)); clear(); t.scene.high.clear(); for (const c of was.chips) bay(t, was.me, c, t.seen); t.scene.high.done() }
    return true
  }
  if (what === 'hit' && d.to === 'me' && was?.falls.some((c) => c.by === d.by) && d.bay < 0) { t.scene.jolt(1); t.scene.sound('deep'); return false }
  if (what === 'hit' && d.to !== 'me' && d.size) { t.fly(d.cell, d.took >= d.size ? `${d.took}` : `${d.took} of ${d.size}`, d.took >= d.size ? 'good' : 'weak'); return true }
  if (what === 'gone' && d.why === 'crushed') { const q = foes.get(d.id); broke.push({ cells: q?.cells ?? [d.at], wide: d.wide }); for (const h of d.held ?? []) t.fly(h.at, 'held', 'held'); t.scene.jolt(d.wide ? 1.3 : q?.size > 3 ? 1 : 0.7); t.scene.sound('deep'); t.fly(d.at, `crushed<i>${d.lights ? `${gives(d)} come${d.lights === 1 ? 's' : ''} back` : q ? kinds[q.kind].name : ''}</i>`, 'crush'); t.draw(); return true }
  return false
}

// ---------------------------------------------------------------- before the first fight; afterwards it is in the menu
const SEEN = 'broadside.shadow.refresher', seen = (set) => { try { if (set) localStorage.setItem(SEEN, '1'); return !!localStorage.getItem(SEEN) } catch { return false } }
/** Whatever fight stood there stands there again. */
const led = (show) => (t, first) => { const stood = t.guided ? null : t.state; show(t, () => { seen(true); t.begin(stood); if (first) t.menu() }) } // after the very first lessons he chooses what to begin: the voyage stands first there (a player who was told nothing had to look for it, 2026-12-22)
const options = { marks, then, past, rests: (t) => { if (!t.busy) apart(t) }, land, ahead, way, refresher: led((t, back) => refresher(t, lessons, back, [['Where to be', () => pictures(t, 'Where to be', where, back)]])), where: led((t, back) => pictures(t, 'Where to be', where, back)) }
const table = window.table = mountTable(root, rules, WORDS, options)
table.scene.cast(false)
if (!seen() && !/fight|wall|look/.test(location.hash)) options.refresher(table, true)
