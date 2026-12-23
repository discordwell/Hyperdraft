// Full Side on the table: what the shared table does not know, drawn over it. The rules say everything; nothing is worked out here.
import { mountTable } from '../board/table.js'
import { pictures, refresher } from '../board/refresher.js'
import * as rules from './rules.mjs'
import { lessons, where } from './lessons.mjs'
import { WORDS } from './words.mjs'
import CSS from './page.css'

document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }))
// the menu says what is in a deck
for (const [id, deck] of Object.entries(rules.DECKS)) {
  const n = {}; for (const c of deck) n[c] = (n[c] ?? 0) + 1
  const many = (c, k) => { const w = WORDS.cards[c].name; return `${k} ${k > 1 && !/s$|Grit|Breath/.test(w) ? `${w}s` : w}` }, parts = (rules.PARTS[id] ?? []).map((p, i) => p && `${WORDS.parts[p].name} at row ${i + 1}`).filter(Boolean)
  WORDS.about[id] = `${id === 'first' ? '' : `${WORDS.about[id].split('. ')[0]}. `}${Object.entries(n).map(([c, k]) => many(c, k)).join(', ')}.${parts.length ? ` On her deck: ${parts.join(', ')}.` : ''}`
}
const root = document.getElementById('table'), cards = WORDS.cards, kinds = WORDS.kinds
const same = (a, b) => String(a) === String(b)
let speaks = 0 // until when a side is firing: its guns are not called open before they have spoken
let chips = [] // what stood in her guns when the turn ended, for as long as it plays

/** A place f cells ahead of her middle and l to starboard. The picture turns with her: ahead is right, port is up. */
const by = (me, f, l) => { const [a, b] = me.facing; return [me.at[0] + f * a - l * b, me.at[1] + f * b + l * a] }
/** And back: how far ahead of her middle a cell is, and how far to starboard. */
const from = (me, at) => { const [a, b] = me.facing, x = at[0] - me.at[0], y = at[1] - me.at[1]; return [x * a + y * b, y * a - x * b] }

function marks(t, future) {
  const sc = t.scene, v = t.seen
  sc.chain(v.foes.find((q) => q.kind === 'chain')) // across the mouth, from shore to shore: ../pieces/boom.js
  if (t.swings) return // her guns are told again where she lies then
  if (!future) { for (const c of chips) gun(t, c); return }
  chips = v.me.loads
  const next = future.turns[0], ices = new Set(next?.events.filter((e) => e.t === 'ice').map((e) => String(e.cell)) ?? []), struck = new Set(next?.shots.flatMap((s) => s.hits).concat(next.bumps).filter((h) => h.to === 'me' && h.cell).map((h) => String(h.cell)) ?? [])
  const out = new Set(next?.events.filter((e) => e.t === 'hit' && e.to === 'me' && e.lost).map((e) => String(e.cell)) ?? [])
  const hot = t.over?.startsWith('fire:') ? t.over.slice(5) : null, now = t.over && !hot ? future.seen : v // with a card over a gun: as it would be; with a side about to fire: as it is, and what the shot does
  for (const g of now.me.loads) gun(t, g, struck.has(String(g.cell)), out.has(String(g.cell)), ices.has(String(g.cell)))
  for (const e of t.root.querySelectorAll('.tag.hit')) if (sc.px(e.pos)[1] < sc.px(sc.flat(v.me.at))[1]) e.classList.add('port') // the lights it costs, clear of the mark of the gun it hits
  // a side's number is the button that fires it
  for (const [side, l] of [['port', -1], ['starboard', 1]]) {
    const n = now.me.power[side], shot = t.sides[side]?.shot, gone = shot?.gone?.length ?? 0
    const phone = t.root.classList.contains('phone'), near = (...k) => v.foes.some((q) => { const [f, n] = from(v.me, q.at); return f <= -4 && f >= (k.length > 1 ? -5 : -4) && k.includes(n * l) }), there = near(2), e = t.tag(sc.flat(by(v.me, there ? -5.6 : -3.6, l * (phone ? (l < 0 && near(0, 1) ? 3.5 : 2.7) : l < 0 ? 2.5 : 1.9))), 0, `<button data-key="fire:${side}" class="${side}"><b>${v.me.power[side] || n}</b><span>${fireSays(v, side, shot, n)}</span></button>`, `side ${side}${v.me.power[side] ? '' : ' none'}${gone ? ' good' : ''}`)
    if (!v.me.power[side]) e.querySelector('button').disabled = true
    if (hot === side && shot) { // every gun that goes, every row, who is wrecked, and whom it is too small for
      for (const line of shot.lines) { t.outline(sc.high, [line.from], '#fff3cf', 1, { w: 4, y: sc.UP + 0.6 }); for (const c of line.cells) sc.low.poly(sc.poly(c, 0.96), '#ffe39a', 0.32, 0.5) }
      for (const q of v.foes.concat(v.small)) if (shot.gone.includes(q.id)) t.tag(sc.flat(q.at), 16, '✕', 'doom')
      for (const h of through(v, shot)) { const q = v.foes.find((o) => o.id === h.to); t.tag(sc.flat(q.at), 0, `${h.shot} flies on`, 'weak') }
      // one mark for each, with the strongest shot that meets it, and what is left of one that had to go through somebody. (A person, 2026-12-23, did not see why their 8 had become a 5: a tug of 3 lay before the Chain.)
      for (const q of v.foes) { const most = Math.max(0, ...shot.hits.filter((h) => !h.dmg && h.to === q.id).map((h) => h.stopped)); if (most) t.tag(sc.flat(q.at), 0, `${most}${most < v.me.power[side] ? ` left of ${v.me.power[side]}` : ''} is not enough for ${q.hull}`, 'weak') }
    }
  }
  const falls = new Set(Object.values(t.sides).flatMap((q) => q.shot?.gone ?? []))
  const bombs = strikes(t, future); for (const q of now.foes) foe(t, q, falls.has(q.id), bombs[q.id])
  for (const q of now.small) if (q.mine && q.kind === 'barge') t.tag(sc.flat(q.at), 6, q.hull, `keeps ${from(now.me, q.at)[1] < 0 ? 'port' : ''}`)
  for (const q of now.small) if (q.mine && q.hits) t.tag(sc.flat(q.at), 6, q.hits, 'keeps')
  runs(t, future)
  coming(t, future)
  first(t, future)
  apart(t)
}

/** The card a key lays, by its name. */
const cardOf = (t, key) => (/^card:/.test(key ?? '') ? t.seen.hand.find((c) => c.uid === key.split(':')[1])?.id.replace('*', '') : null) // drilled or not
/** Whom her torpedoes meet, before they are sent: with one lifted, at every place it can go; with one under way, beside it. */
function runs(t, future) {
  const up = t.spots().filter((q) => cardOf(t, q.key) === 'torpedo'), sc = t.scene
  const say = (q, long) => { const at = sc.flat(q.at), who = q.kind && kinds[q.kind].name, late = q.in ? (q.in > 1 ? `in ${q.in} turns ` : 'next turn ') : ''
    t.tag(at, 0, !who ? (long ? 'meets nobody' : '–') : q.wrecks ? (long ? `${late}wrecks the ${who}` : `✕ ${q.hull}`) : long ? `${late}meets the ${who}<br>${q.n} is not enough for ${q.hull}` : `${q.n} < ${q.hull}`, `meets${q.wrecks ? ' good' : ''}${long ? ' long' : ''}${from(t.seen.me, q.at)[1] < 0 ? ' port' : ''}`) }
  if (up.length) for (const p of up) say(rules.meets(t.state, p.key).at(-1), p.key === t.over)
  else for (const q of rules.meets(future.state)) say(q, true) // with the order under the pointer done already
}

/** Whom her Bombers wreck, or for whom they are too few, with one lifted at every foe it can go to, and while they fly: { f3: 'Bombers: 4, too few' }. */
function strikes(t, future) {
  const sent = t.spots().filter((q) => cardOf(t, q.key) === 'bombers'), all = [...rules.bombs(future.state), ...sent.filter((p) => p.key !== t.over).map((p) => rules.bombs(t.state, p.key).find((q) => q.id === p.who?.id))].filter(Boolean)
  const phone = t.root.classList.contains('phone'), at1 = t.spots().filter((q) => ['empty', 'allboats'].includes(cardOf(t, q.key))).map((p) => ({ ...rules.strikes(t.state, p.key), name: cards[cardOf(t, p.key)].name }))
  for (const q of at1) all.push(q)
  return Object.fromEntries(all.map((q) => [q.id, phone ? (q.n ? (q.wrecks ? `✕ ${q.n}` : `${q.n} < ${q.hull}`) : '–') : `${q.name ?? `Bombers${q.in ? '' : ' now'}`}: ${q.n ? `${q.n}${q.wrecks ? ' wreck it' : ', too few'}` : 'it is gone by then'}`]))
}

/** What stands under a side's number: whom it wrecks if it fires now; if nobody, who is meant and why not. (The lead, 2026-12-22: "name who is meant, and say 'no gun faces the Fire Boat'".) */
function fireSays(v, side, shot, later) {
  const n = v.me.power[side], the = (q) => `the ${kinds[q.kind].name}`
  if (!n) return later ? 'next turn' : v.me.loads.some((g) => g.side === side && g.id && !g.laid) ? (v.me.parts.some((q) => q.id === 'gallery') ? 'fewer than three' : 'no card here fires') : side
  // A side with a Roll Call calls everybody home before it fires, so Bombers do not strike then. (A person, 2026-12-23: "The fire label did not say that their target would now live"; the words are the lead's.)
  const away = v.me.calls[side].map((k) => cards[k].name)
  const home = away.length ? `<br>${WORDS.calls(away.join(' and '))}` : ''
  if (shot?.gone?.length) return `fire: wrecks ${shot.gone.length > 1 ? `${shot.gone.length}${through(v, shot).length ? '<br>flies on through' : ''}` : kinds[[...v.foes, ...v.small].find((q) => q.id === shot.gone[0])?.kind]?.name ?? 1}${home}`
  const bare = v.foes.filter((q) => q.bare === side).sort((a, b) => a.hull - b.hull)[0], weak = v.foes.find((q) => shot?.hits.some((h) => !h.dmg && h.to === q.id))
  return (bare && (bare.hull <= n || !weak) ? `no gun faces ${the(bare)}` : weak ? `too small for ${the(weak)}` : 'fire: nobody there') + home
}

/** Whom a side wrecks behind somebody it wrecks: what is left of that shot flies on, and the next gun fires through where the first one was. (The lead, 2026-12-22, when somebody had to work out why "wrecks 2": "One line or a mark that the side flies on through".) */
const through = (v, shot) => {
  const at = (q) => q.cells.map((c) => from(v.me, c)), gone = v.foes.filter((q) => shot.gone.includes(q.id)), wide = (q) => (q.cells.length > 1 ? 1 : 0)
  return shot.hits.filter((h) => { const q = h.dmg && gone.find((o) => o.id === h.to); return q && gone.some((o) => { const [f, l] = at(q)[0], [g, m] = at(o)[0]; return o !== q && l * m > 0 && Math.abs(m) < Math.abs(l) && Math.abs(f - g) <= wide(o) + wide(q) }) })
}

/** One gun, told beside her rail and not on her: a name and a number. Gold counts now, dark counts from next turn. A thin line leads to the gun. */
function gun(t, g, struck, out, ices) {
  const sc = t.scene, me = t.seen.me, l = g.side === 'port' ? -1 : 1, f = 3 - g.gun, tug = t.seen.small.some((q) => same(q.at, by(me, f, 2 * l))), at = sc.flat(by(me, f, l * (tug ? 2.62 : 2.1))) // with a tug between, a flat mark, so that it ends before the foe at four cells begins
  if (ices || g.ice) { const q = sc.poly(g.cell, 0.66); if (g.ice) sc.high.poly(q, '#9fe4ff', 0.5, sc.UP + 0.4); q.forEach((p, i) => sc.high.line([p, q[(i + 1) % 4]], 3, '#9fe4ff', 1, { y: sc.UP + 0.5, ...(g.ice ? {} : { dash: 6 }) })) } // shut with ice, or about to be
  if (!g.id && g.ice) { t.tag(at, 0, t.root.classList.contains('phone') ? g.ice : WORDS.iced(g.ice), 'bare ice'); return }
  if (!g.id) { if (g.open && performance.now() < speaks) return; const q = sc.poly(g.cell, 0.52); if (g.open) sc.high.poly(q, '#ff2d62', 0.35, sc.UP + 0.3); else q.forEach((p, i) => sc.high.line([p, q[(i + 1) % 4]], 1.2, '#ffffff', 0.35, { y: sc.UP + 0.3 })); t.tag(at, 0, g.open ? 'fired' : g.gun, `bare${g.open ? ' open' : ''}`); return }
  const w = cards[g.id]; sc.high.line([sc.flat(by(me, f, l * 1.25)), at], 1.6, g.laid ? '#9fb2d2' : '#ffe39a', 0.8, { y: sc.UP * 0.6 })
  t.tag(at, 0, `<i>${w.short ?? w.name}</i><b>${g.n}</b>${g.holds > 1 ? '<u></u>' : ''}`, `chip${tug ? ' flat' : ''}${g.laid ? ' laid' : ''}${g.ice ? ' ice' : ''}${struck ? ' struck' : ''}${out ? ' out' : ''}`)
}
/** A foe, in one mark above it, so that those behind each other are all read: the shot that wrecks it, and the turns until it shoots. Gold: a side that is ready wrecks it now. */
function foe(t, q, falls, bombs) {
  const n = q.wait, breaks = q.rams, [ahead, l] = from(t.seen.me, q.at), off = breaks && ahead > 0 && Math.abs(l) < 2, said = n === null ? (q.hides ? (breaks ? 'waits' : 'hides') : q.held ? 'held off' : q.line ? (q.line === 'now' ? 'holds the wheel' : 'line next turn') : '') : n === 0 ? 'now' : `in ${n}`
  t.tag(t.scene.flat(q.at), 4, `<b>${q.hull}</b>${said ? `<span class="${off ? '' : n === 0 ? 'now' : n === 1 ? 'soon' : ''}">${breaks && n !== null ? (off ? 'glances off ' : 'hits ') : ''}${said}</span>` : ''}${bombs ? `<em>${bombs}</em>` : q.carries.length ? `<em>${q.carries.map((k) => cards[k].name).join(', ')}</em>` : q.last ? `<em>${WORDS.last[q.last]}</em>` : q.does && n !== null && n < 2 ? `<em>${q.does}</em>` : ''}`, `needs${falls ? ' falls' : ''}`)
}
/** Two marks that would lie on each other: the later one goes a little aside, or else a line up or down. (On a phone "8 hits in 2" covered the "4 in 2" beside it; at the bow the mark of the one behind lay on the Barge, 2026-12-22.) */
function apart(t) {
  const put = []
  for (const e of t.root.querySelectorAll('.tag.needs:not(.comes)')) {
    const { left, right, top, bottom, height } = e.getBoundingClientRect(), on = (x, y) => put.filter((q) => q.left < right + x && left + x < q.right && Math.abs(q.top - top - y) < height)
    const aside = on(0, 0).flatMap((q) => [q.right - left + 2, q.left - right - 2]).filter((x) => Math.abs(x) < 0.6 * (right - left)).sort((a, b) => Math.abs(a) - Math.abs(b)), [x, y] = [[0, 0], ...aside.map((x) => [x, 0]), ...[-1, 1, -2, 2].map((k) => [0, k * (height + 2)])].find((d) => !on(...d).length) ?? [0, 0]
    if (x) e.style.marginLeft = `${x}px`; if (y) e.style.marginTop = `${y}px`
    put.push({ left: left + x, right: right + x, top: top + y, bottom: bottom + y })
  }
  // The mark of one that lies off her bow or quarter keeps clear of the number of that side, which is a button. (The Powder Boat on a phone, 2026-12-23.)
  const sides = [...t.root.querySelectorAll('.tag.side')].map((e) => e.getBoundingClientRect())
  for (const e of t.root.querySelectorAll('.tag.needs:not(.comes)')) { const r = e.getBoundingClientRect(), q = sides.find((q) => q.left < r.right && r.left < q.right && q.top < r.bottom && r.top < q.bottom); if (q) { const y = r.top + r.height / 2 > q.top + q.height / 2 ? q.bottom - r.top + 2 : q.top - r.bottom - 2; e.style.marginTop = `${(parseFloat(e.style.marginTop) || 0) + y}px`; const p = put.find((o) => Math.abs(o.left - r.left) < 1 && Math.abs(o.top - r.top) < 1); if (p) { p.top += y; p.bottom += y } } }
  put.push(...sides)
  // Nor does it lie over her. (A person, 2026-12-23: "lies over the ship"; the lead: "Short and beside her.")
  const me = t.seen.me, { left: X, top: Y } = t.root.getBoundingClientRect(), hull = [[3.2, -1], [3.2, 1], [-3.2, -1], [-3.2, 1]].map(([f, l]) => t.scene.px(t.scene.flat(by(me, f, l * 1.4)), t.scene.UP))
  const her = { left: X + Math.min(...hull.map((p) => p[0])), right: X + Math.max(...hull.map((p) => p[0])), top: Y + Math.min(...hull.map((p) => p[1])), bottom: Y + Math.max(...hull.map((p) => p[1])) }
  // Who is only coming gives way to who is there: a line up or down, or aside, or without its words; `before she swings` is left out where there is no room. (A player, 2026-12-23, with four or five on the board.)
  const box = (e) => { const all = [...e.children].map((c) => c.getBoundingClientRect()).filter((r) => r.width); return all.length ? all : [e.getBoundingClientRect()] }
  for (const e of t.root.querySelectorAll('.tag.when,.tag.needs.comes,.tag.first')) {
    const bars = e.matches('.when') ? put : [...put, her], free = (rs, x, y) => rs.every((r) => bars.every((q) => q.left > r.right + x - 1 || r.left + x > q.right - 1 || q.top > r.bottom + y - 1 || r.top + y > q.bottom - 1))
    const all = box(e), h = Math.max(...all.map((r) => r.height)) + 1, w = all[0].width + 2, ways = [[0, 0], [0, -h], [0, h], [w, 0], [-w, 0], [0, -2 * h], [0, 2 * h]]
    let way = ways.find(([x, y]) => free(all, x, y)), rs = all
    if (!way && e.matches('.first')) { const [r] = all; way = [[her.left - r.right - 3, 0], [her.right - r.left + 3, 0], [0, her.top - r.bottom - 3], [0, her.bottom - r.top + 3]].sort((a, b) => Math.abs(a[0] + a[1]) - Math.abs(b[0] + b[1])).flatMap(([x, y]) => [[x, y], ...(x ? [[x, h], [x, -h]] : [[x, y + Math.sign(y) * h]])]).find(([x, y]) => Math.hypot(x, y) < 3 * h + r.width / 2 && free(all, x, y)) }
    if (!way && e.matches('.first')) { e.remove(); continue }
    if (!way && e.matches('.comes') && e.querySelector('span')) { e.classList.toggle('left'); rs = box(e); way = ways.slice(0, 3).find(([x, y]) => free(rs, x, y)) } // its words on the other side of its number
    if (!way && e.matches('.when')) way = [0, 0]
    if (!way) { e.querySelector('span')?.remove(); e.classList.remove('left'); e.classList.add('mute'); rs = box(e); way = ways.find(([x, y]) => free(rs, x, y)) ?? [0, 0] }
    const [x, y] = way; if (x) e.style.marginLeft = `${x}px`; if (y) e.style.marginTop = `${y}px`
    put.push(...rs.map((r) => ({ left: r.left + x, right: r.right + x, top: r.top + y, bottom: r.bottom + y })))
  }
}
/** In a turn at whose end she swings: where each of them will be to her when that is done. Its place on the ice stays where it is.
 *  (A player, 2026-12-23, thought she swings and then they move. "before she swings" was true, and they loaded the wrong side because of it. The lead: "say what they need: where it will be to HER when the swing is done".) */
const swung = (t, a) => (a && a.after.me.face !== t.seen.me.face ? (q) => WORDS.lies(...from(a.after.me, q.at), true) : null)
function first(t, future) {
  const a = future.turns[0], lies = swung(t, a), here = new Set(t.seen.foes.map((q) => q.id)); if (!lies) return
  for (const q of a.after.foes) if (here.has(q.id)) t.tag(t.scene.flat(q.at), 0, `${kinds[q.kind].name}, ${lies(q)}`, 'first')
}
/** Who comes at the end of this turn and of the next, where they will be. */
function coming(t, future) {
  const sc = t.scene, me = t.seen.me, here = new Set(t.seen.foes.map((q) => q.id)), all = [], lies = swung(t, future.turns[0])
  future.turns.forEach((turn, i) => { for (const q of turn.after.foes) if (!here.has(q.id)) { here.add(q.id); all.push({ q, i }) } })
  // its words stand where nothing else does: to the right of it, or to the left, or not at all; the number in its dashed ring stays. A foe's own number hangs over the space behind it, so that one is full too.
  // One that comes where somebody stands now has its ring beside the space: the second of two Freighters is what the first is held for. (2026-12-22: its ring lay on the number of the first, and two turns ahead it was not shown.)
  const stand = t.seen.foes.flatMap((q) => [...q.cells, by(me, from(me, q.at)[0], from(me, q.at)[1] - 1)]).map(String)
  const full = new Set([...stand, ...all.map(({ q }) => q.at), ...(future.turns[0]?.shots.filter((s) => !s.mine).flatMap((s) => s.lines.flatMap((l) => l.cells)) ?? []), ...[-1, 1].flatMap((l) => [-3, -4, -5].flatMap((f) => [2, 3].map((k) => by(me, f, l * k))))].map(String))
  for (const { q, i } of all) {
    const [f, l] = from(me, q.at), beside = (k) => (t.root.classList.contains('phone') ? [1, 2, 3, 4] : [1, 2]).map((n) => String(by(me, f + k * n, l))), k = [1, -1].find((k) => !beside(k).some((c) => full.has(c))); off = stand.includes(String(q.at)) ? (k ?? 1) * (t.root.classList.contains('phone') ? 1.9 : 1.2) : 0; if (k) for (const c of beside(k)) full.add(c)
    t.outline(sc.low, q.cells, '#5f9dff', i ? 0.45 : 0.9, { w: 2, dash: 7 }); t.tag(sc.flat(off ? by(me, f + off, l) : q.at), 0, `<b>${q.hull}</b>${k ? `<span>${kinds[q.kind].name}, ${i ? 'the turn after' : lies ? lies(q) : 'next turn'}${q.quiet && !t.root.classList.contains('phone') ? ',<br>where you load less' : ''}</span>` : ''}`, `needs comes${i ? ' two' : ''}${k === -1 ? ' left' : k ? '' : ' mute'}`)
  }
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
    if (d.do === 'turn') { if (d.id === 'me') chips = []; else t.fly(d.from, 'The last one turns away', 'why') }
    return false
  }
  if (what === 'hit' && d.to === 'me' && d.card) {
    const c = chips.find((q) => same(q.cell, d.cell))
    if (d.lost) { t.fly(d.cell, `${cards[d.card].short ?? cards[d.card].name} is out`, 'harm'); if (c) c.id = null } else t.fly(d.cell, `${cards[d.card].short ?? cards[d.card].name} holds`, 'held')
    if (c && !d.lost) c.holds--
    t.root.querySelectorAll('.tag.chip,.tag.bare').forEach((e) => e.remove()); for (const q of chips) gun(t, q); t.scene.high.done()
    return !d.dmg
  }
  if (what === 'hit' && d.to !== 'me') { if (d.stopped) t.fly(d.cell, d.by === 'bombers' ? `Bombers: ${d.stopped} is not enough for ${t.seen.foes.find((q) => q.id === d.to)?.hull ?? 'it'}. Nothing breaks` : `${d.stopped} is not enough`, d.by === 'bombers' ? 'why' : 'weak'); return true }
  return false
}
// ------------------------------------------------ before the first fight; afterwards it is in the menu
const SEEN = 'broadside.fullside.refresher', seen = (set) => { try { if (set) localStorage.setItem(SEEN, '1'); return !!localStorage.getItem(SEEN) } catch { return false } }
/** Whatever fight stood there stands there again. */
const led = (show) => (t, first) => { const stood = t.guided ? null : t.state; show(t, () => { seen(true); t.begin(stood); if (first) t.menu() }) } // after the very first lessons he chooses what to begin: the voyage stands first there (a player who was told nothing had to look for it, 2026-12-22)
const options = { marks, land, then: (f) => { const now = (t) => f.turns[0]?.events.some((e) => e.t === t); return [now('board') && WORDS.fewer, now('ice') && WORDS.shut].filter(Boolean).join(', ') }, refresher: led((t, back) => refresher(t, lessons, back, [['Where to be', () => pictures(t, 'Where to be', where, back)]])), where: led((t, back) => pictures(t, 'Where to be', where, back)) }
const table = window.table = mountTable(root, rules, WORDS, options)
if (!seen() && !/fight|wall|look/.test(location.hash)) options.refresher(table, true)
