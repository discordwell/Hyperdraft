// The table a toy is played on: the board, what will happen painted on it, the orders, the hand, the end of the turn, undo and the menu.
// mountTable(root, rules, words, options) needs nothing of a toy but its rules (../players/README.md and ./README.md) and its words.
// Everything shown of the future is END played on a copy (future.js); everything seen of the past is the event log (acts.js, scene.js).
import { ending, escaped, taken as lostTo, worst } from './worst.js'
import { acts } from './acts.js'
import { step as walk } from './cells.js'
import { faces } from './faces.js'
import { bodies, future, rowsOf, sides, leaves } from './future.js'
import { makeScene } from './scene.js'
import { makeSix, robbed, taken, struck } from './six.js'
import { wall } from '../pieces/wall.js'
import { firstLook } from '../pieces/firstlook.js'
import { pulse } from './pulse.js'
import { speed } from './speed.js'
import * as Voyage from './voyage.js'
import { makeRoad } from './road.js'
import { meets, reads, said as lately, says, unheard } from './voices.mjs'
import { NAMES, put as another, SHIP } from '../her/ships.js'
import SAID from '../orders/orders.json'

const YOU = '#8ff0c8' /* where hers can go. Never orange on black (the owner, 2026-12-23) */, THEM = '#5f9dff', HARM = '#ff2d62' /* a cold red: gold is hers */, GOLD = '#ffe39a', WHITE = '#ffffff'
const el = (tag, cls, html = '', to) => { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = html; to?.append(e); return e }
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const same = (a, b) => String(a) === String(b)

export function mountTable(root, toy, words = {}, given = {}) {
  const options = { dawn: wall, first: firstLook, ...given } // dawn(table): what a won voyage ends with, a promise. first(table): what one begins with, over the board that stands already. #wall and #look open them at once
  let rules = toy // a toy that gives make('square' | 'hex') can be played on both, and the menu says so
  const phone = options.phone ?? Math.min(innerWidth, innerHeight) < 500, kinds = words.kinds ?? {}, cards = words.cards ?? {}, decks = Object.keys(rules.DECKS ?? {})
  root.className = `tb${phone ? ' phone' : ''}`; root.innerHTML = ''
  const wide = !!(rules.OPEN && rules.deals); root.classList.toggle('open', wide) // the futures of the wheel in rows, on the left
  const canvas = el('canvas', '', '', root), tags = el('div', 'tb-tags', '', root), top = el('div', 'tb-top', '', root), left = el('div', 'tb-left', '', root), info = el('div', 'tb-info', '', root), right = el('div', 'tb-right', '', root), hand = el('div', 'tb-hand', '', root), voice = el('div', 'tb-voice', '', root), ghost = el('div', 'tb-ghost', '', root), say = el('div', 'tb-say', '', root), first = el('p', 'tb-first', '', root), panel = el('div', 'tb-panel', '', root)
  const sc = makeScene(canvas, { kinds, phone }), her = words.hull ?? 'hull', some = (n) => `${n} ${n === 1 ? words.hullOne ?? her.replace(/s$/, '') : her}`
  const choice = { lineup: rules.LINEUPS[0].id, deck: decks[0], hard: 'hard', seed: options.seed ?? 1, grid: options.grid ?? toy.GRID, ship: SHIP }
  let S = null, V = null, F = null, now = {}, past = [], legal = [], standing = [] // the state, what is seen of it, what will come, what the sides would do, what can be undone
  let swings = false // while she swings nothing is shown of what comes after, nor what the pointer rests on
  const pages = rules.VOYAGE && Voyage.pages(rules, words); let trip = null, wants = {} // the voyage he is on, and what he has chosen between two fights: a draft until he goes on
  let road = null // the road he sails, if the toy brings ROAD: road.js. It has its own sheet over the table, and its fights are played here
  let film = 0, busy = false, hull = 0, drag = null, lifted = null, focus = null, peek = null, loud = false, woken = false, said = 0, guide = null, during = 1 // during: the turn in which the last thing was done
  let D = [], base = [], held = null, gaze = null, hot = null, loads = null // on a board with six sides: the futures the wheel can choose from, the one looked at, the side pointed at, and what lies on her deck while a turn plays

  // ------------------------------------------------ the fight
  /** guide: { only(key), pressed(key, shown) } while somebody leads him through a position: refresher.js. */
  let losses = [] // what each END of this fight took from her: the last page names the worst
  let away = [] // who gets away when the time is up, and how near it was
  function begin(state = null, grid = choice.grid, by = null) {
    if (road?.begins()) trip = null
    losses = []; away = []
    choice.grid = grid; guide = by; root.classList.toggle('guided', !!by); lifted = drag = null
    if (toy.make && rules.GRID !== choice.grid) rules = toy.make(choice.grid)
    S = state ?? rules.start(choice.seed, choice.lineup, choice.hard, choice.deck); past = []; standing = []; panel.hidden = true; film++; busy = false; ahead = guide || rules.see(S).turn > 1 ? null : rules.dread?.(S)
    V = rules.see(S); const [w, h] = V.size ?? [14, 10]; gaze = hot = null; if (rules.OPEN) sc.open(rules.GRID, wide ? [...rules.OPEN.slice(0, 2), LOW] : rules.OPEN); else sc.field(rules.GRID, w, h, rules.TURNS); layout(); refresh(); frame(V, F); sc.settle(bodies(V)); draw()
  }
  /** With six sides the camera stands as near to her as whoever sails against her lets it: at the beginning of a turn the picture holds every one of them, where each goes next, and her own course for two turns. It
   *  moves while a turn plays, and stands while somebody thinks. (Asked for on 2026-12-22: "she is small there … make her as large as the game allows".) */
  const LOW = phone ? 0.6 : 0.66
  function frame(v, f, s = 0) {
    if (!wide) return
    const t = f?.turns[0], [a, b] = sc.g.dirs[v.me.face], on = (n) => [v.me.at[0] + a * n, v.me.at[1] + b * n], them = [...v.foes, ...v.small.filter((q) => !q.mine && !q.still)]
    const goes = [on(8), ...(t?.after.me.cells ?? []), ...them.map((q) => t?.paths.get(q.id)?.at(-1)).filter(Boolean)]
    sc.hold(v.me, [...them.map((q) => ({ at: q.at, pad: phone ? [16, 28, 16, 28] : [28, 40, 84, 46] })), ...goes.map((at) => ({ at, pad: phone ? [8, 8, 8, 8] : [16, 14, 16, 14] }))], s) // under a foe or over it stands its number, with its name to the right
  }
  /** Nobody lies under the cards or the buttons: when the picture has come to rest it moves over as far as her own place in it allows. (A fresh player, 2026-12-22: the Depot Ship behind Undo and End turn.) */
  function aside() {
    if (!rules.OPEN || wide || busy) return
    const [x, y] = sc.aside, pad = phone ? 8 : 12, box = (cells, h) => { const p = cells.map((c) => sc.px(sc.flat(c), h)); return { left: Math.min(...p.map((q) => q[0])) - x - pad, right: Math.max(...p.map((q) => q[0])) - x + pad, top: Math.min(...p.map((q) => q[1])) - y - pad, bottom: Math.max(...p.map((q) => q[1])) - y + pad } }
    const rect = (q) => [...root.querySelectorAll(q)].map((e) => e.getBoundingClientRect()).filter((r) => r.width), on = (b, r) => b.left < r.right && b.right > r.left && b.top < r.bottom && b.bottom > r.top, right = rect('.tb-left > *'), up = rect('.tb-right > *, .tb-hand .card'); let dx = 0, dy = 0
    for (const q of [...V.foes, ...(V.small ?? []).filter((q) => !q.mine)]) { const b = box(q.cells, 0); for (const r of up) if (on(b, r)) dy = Math.min(dy, r.top - b.bottom); for (const r of right) if (on(b, r)) dx = Math.max(dx, r.right - b.left) }
    const me = box(V.me.cells, sc.UP), over = Math.max(0, ...rect('.tb-top > *').map((r) => r.bottom)); sc.lean([Math.min(dx, innerWidth * 0.12), Math.max(dy, Math.min(0, over - me.top + 2 * pad))])
  }
  /** What stands now: read once after every change. */
  const dealt = (state) => rowsOf(rules, state)
  function refresh() {
    V = rules.see(S); legal = rules.over(S) ? [] : rules.legal(S).filter((k) => !guide || guide.only(k.key)); F = rules.over(S) ? null : future(rules, S); now = rules.over(S) || V.me.sides ? {} : sides(rules, S); peek = null; gaze = null; held = null; no = null; going = true
    D = base = rules.over(S) || !rules.deals ? [] : dealt(S)
    for (const k of legal) if (!k.card && !k.key.startsWith('send:') && k.kind !== 'end' && k.kind !== 'take' && !(V.me.sides && k.to?.side)) { const i = standing.findIndex((q) => q.key === k.key); if (i < 0) standing.push(k); else standing[i] = k }
    standing.sort((a, b) => ORDER.indexOf(keyOf(a)) - ORDER.indexOf(keyOf(b)))
    sc.parts?.((V.me.parts ?? []).filter((q) => q.piece))
    if (!busy) { hull = V.me.hull; frame(V, F, 0.6) }
    road?.keep(S)
    if (!busy || !rules.over(S)) dress() // how a fight ends is not told before it is seen
  }
  let ahead = null // what a toy says of the fight as a whole, on its first turn
  let laid = null // the card of the last order, until the hand is drawn
  function press(key, led = false) {
    const a = (led ? rules.legal(S) : legal).find((k) => k.key === key) ?? sending(key, led); if (!a) return
    if (gaze !== null) { look3(null); cool = true }
    during = V.turn
    const end = a.kind === 'end', before = bodies(V), { state, events } = rules.step(S, key)
    if (end) { sc.falls(V.falls); past = []; losses.push(...lostTo(events, before, V.turn)); away = rules.why?.(state) === 'late' ? escaped(rules.see(state).foes, events) : [] } else past.push({ S, row, text: name(a), ship: a.ship })
    if (events.some((e) => e.t === 'draw')) past = [] // what has been seen cannot be unseen
    S = state; lifted = null; focus = null; laid = a.card ?? null
    if (end) { busy = true; swings = false; hull = V.me.hull; loads = V.me.sides?.map((q) => ({ ...q, on: [...q.on] })) }
    refresh(); if (!busy && !events.some((e) => e.t === 'gun')) sc.arm(V.me) // what is laid in a gun is seen at once; what fires is open when it has fired
    const shown = show(events, before, end); draw(); if (guide && !led) guide.pressed(key, shown); return shown
  }
  // ------------------------------------------------ her ships that are out: `see` says where each can be sent, and the key is made of it (../shadow/README.md)
  const ship = (id) => V.ships?.find((q) => q.id === id), shipName = (q) => cards[q.card]?.name ?? kinds[q.kind]?.name ?? q.kind
  const sendable = (q) => !!q && !busy && !rules.over(S) && !!(q.cells?.length || q.foes?.length || q.bays?.length)
  const berths = ['port bow', 'port middle', 'port stern', 'starboard bow', 'starboard middle', 'starboard stern']
  /** The key of a ship that is sent, with what Undo says of it. */
  function sending(key, led = false) {
    const [what, id, to] = key.split(':'), q = what === 'send' && ship(id); if (!q || (guide && !led && !guide.only(key))) return null
    const foe = V.foes.find((b) => b.id === to); return { key, kind: 'send', ship: id, undo: `${shipName(q)}, ${foe ? `to the ${kinds[foe.kind]?.name ?? foe.kind}` : to[0] === 'b' ? `home, ${berths[to.slice(1)]}` : 'to its place'}` }
  }
  /** Where a ship can be sent: [{ key, cells, pts, who | bay | place }]. */
  function sends(q) {
    const at = (c) => sc.px(sc.flat(c)), may = (t) => !guide || guide.only(t.key), K = `send:${q.id}:`
    return [
      ...(q.foes ?? []).map((id) => V.foes.find((b) => b.id === id)).filter(Boolean).map((b) => ({ key: K + b.id, who: b, cells: b.cells, pts: [...b.cells.map(at), at(b.at)] })),
      ...(q.bays ?? []).map((n) => ({ key: `${K}b${n}`, own: true, bay: n, cells: V.me.bays[n].cells, pts: V.me.bays[n].cells.map((c) => sc.px(sc.flat(c), sc.UP)) })),
      ...(q.cells ?? []).map((c) => ({ key: `${K}c${c[0]},${c[1]}`, place: true, cells: [c], pts: [at(c)] })),
    ].filter(may)
  }
  /** Plays what happened. A new END cuts short what is still playing; anything else waits its turn behind it. */
  let last = Promise.resolve(), plays = 0
  function show(events, before, end) {
    const mine = end ? ++film : film, live = () => mine === film
    if (end) { sc.settle(before); last = Promise.resolve() }
    plays++; last = last.then(() => (live() ? sc.run(acts(events, before).map((a) => (end ? a : { ...a, sent: true })), land, live) : null)).then(() => { plays--; if (!live()) return; if (end || !busy) finish(end) })
    return last
  }
  function finish(end) { if (end) { busy = swings = false; loads = null } if (busy) return; frame(V, F, 1); sc.settle(bodies(V)); hull = V.me.hull; if (rules.over(S)) dress(); gauge(); draw(); if (rules.over(S) && !guide) result() }
  /** One press shows the end of whatever is happening. */
  /** The same for an order within the turn, which holds nobody up. */
  function hurry() { if (busy || !plays) return; film++; last = Promise.resolve(); sc.stands(); finish(false) }
  function skip() { if (!busy) return false; film++; last = Promise.resolve(); tags.querySelectorAll('.fly').forEach((e) => e.remove()); sc.stands(); finish(true); return true }
  function undo() {
    const p = past.pop(); if (!p) return; S = p.S; row = p.row; if (!busy) film++; last = busy ? last : Promise.resolve(); lifted = null; refresh(); if (!busy) sc.settle(bodies(V), p.ship ? 0.35 : 0); draw()
    const q = p.ship && ship(p.ship); if (q) fly(q.cell, 'taken back', 'held')
  }
  function land(what, d) {
    if (what === 'act' && d.do === 'move' && d.id === 'me') frame(V, F, 3)
    if (what === 'act') { const was = swings; swings = d.do === 'turn' && d.id === 'me'; if (swings !== was) draw() }
    if (what === 'gone' && d.lights) { hull += d.lights; gauge() } // what comes back with it
    if (options.land?.(what, d, api)) return // a toy that shows it in its own way
    if (what === 'act') return
    if (what === 'side' && loads) { const q = loads.find((l) => l.side === d.side); if (q) q.on = q.on.filter((c) => c.fresh || c.mute); deck() }
    if (what === 'hit' && loads && d.to === 'me') { const q = loads.find((l) => l.side === d.side); if (q && !d.guard) q.on.splice(Math.max(0, q.on.length - (d.out ?? d.stopped))); deck() }
    if (what === 'hit' && words.hit) { if (d.to === 'me') { hull -= d.dmg; gauge() } if (d.by !== 'hull') fly(d.cell, words.hit(d), d.to === 'me' ? 'harm' : 'good') }
    else if (what === 'hit') { if (d.to === 'me') { hull -= d.dmg; gauge() } fly(d.cell, `${d.dmg ? `−${d.dmg}` : ''}${d.stopped ? `<i>${d.stopped} held</i>` : ''}`, d.to === 'me' ? 'harm' : 'good') }
    if (what === 'order') speak(d)
  }
  /** One of her people answers, now and then, and never in the way. */
  function speak(o) {
    if (guide || o.now || hush.next) return // her people's lines are for an order that takes its time
    const lines = SAID.orders[o.what]?.[{ given: 'given', begins: 'begun', done: o.what === 'fire' ? 'begun' : 'done' }[o.is]]?.filter((l) => typeof l === 'string' || !l.if); if (!lines?.length) return
    const l = unheard(lines, said++, SAID.orders[o.what][{ given: 'given', begins: 'begun', done: 'done' }[o.is]]?.filter((q) => q.if?.first)), side = o.side ?? (o.by < 0 ? 'port' : 'starboard'), Side = side[0].toUpperCase() + side.slice(1), who = SAID.people[l.who ?? SAID.orders[o.what].who], six = V.me.sides && !/^(port|starboard)$/.test(side), put = (t) => (six ? t.replace(/\bFilling to \{side\}/, 'Filling the {side}').replace(/\bto \{side\}/gi, (m) => `${m.slice(0, 2)} the {side}`) : t).replaceAll('{side}', side).replaceAll('{Side}', Side)
    const text = put(l.says ?? l); if (text.includes('{')) return
    const is = meets(who?.name, [road?.state?.at, trip?.leg, V.turn].join()); // for a whole turn: two may speak in one breath, and only the last is seen
    const html = `<b>${esc(put(who?.name ?? ''))}</b>${is ? `<i>, ${esc(is)}:</i>` : ''} ${esc(text)}`, stands = () => { hush.next = 0; hush.from = performance.now(); hush.pressed = false; voice.innerHTML = html; voice.classList.add('on'); hush.t = setTimeout(quiets, 2 * reads(voice.textContent)) }
    says(html, text); clearTimeout(hush.t); const wait = voice.classList.contains('on') ? hush.from + reads(voice.textContent) - performance.now() : 0; if (wait > 0) hush.next = setTimeout(stands, wait); else stands() // one after the other
  }
  /** A line stands until the next press or until it could be read twice, whichever is later. */
  const hush = { from: 0, t: 0, next: 0, pressed: false }, quiets = () => { if (hush.pressed && !hush.next && performance.now() - hush.from > 2 * reads(voice.textContent) - 50) voice.classList.remove('on') }
  for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { hush.pressed = true; quiets() }, true)

  // ------------------------------------------------ what is painted on the cells
  const mid = (cells) => { let x = 0, z = 0; for (const c of cells) { const [a, b] = sc.flat(c); x += a; z += b } return [x / cells.length, z / cells.length] }
  const mid2 = (cells) => [0, 1].map((i) => cells.reduce((n, c) => n + c[i], 0) / cells.length)
  const bow = (b) => { const f = sc.face(b.face), [cx, cz] = sc.flat(b.at), far = Math.max(...b.cells.map((c) => { const [x, z] = sc.flat(c); return (x - cx) * Math.cos(f) + (z - cz) * Math.sin(f) })); return [cx + Math.cos(f) * far, cz + Math.sin(f) * far, f] }
  const astern = (x, z, t) => { const a = rules.TURNS ? sc.face(V.me.face) + Math.PI : t, d = rules.TURNS ? 1.05 : 0.85; return [x - Math.cos(a) * sc.S * d, z - Math.sin(a) * sc.S * d] } // where the picture turns with her, beside the arrow: behind it stand the marks of her guns
  const outline = (p, cells, color, k, { w = 2.4, dash = 0, wash = 0, y, but } = {}) => { if (wash) for (const c of cells) p.poly(sc.poly(c), color, wash, y); for (const { cell, face } of sc.rim(cells)) if (!but?.has(String(cell))) p.line(sc.edge(cell, face), w, color, k, { dash, y }) }
  const tag = (pos, h, html, cls, rim = false) => { const e = el('div', `tag ${cls}`, html, tags); e.pos = pos; e.h = h; e.rim = rim; place(e); return e }
  /** A label with `rim` never leaves the picture: when its place does, it stands at the rim (data-rim: which one) and --to says which way. */
  const rimmed = (e, [x, y]) => {
    const half = phone ? 13 : 22, over = /\bover\b/.test(e.className) ? half * 1.8 : 0, [top, low] = free(x), l = phone ? 14 : 24, r = innerWidth - l, out = x < l || x > r || y - over < top + half || y > low - half, down = y < innerHeight / 2 ? 1 : -1
    e.wide ??= e.offsetWidth; let u = Math.max(l, Math.min(r, x)), [t, b] = out ? free(u, phone ? 60 : 90) : [top, low]
    if (out && b - t < half * 5) { const q = cover.filter((c) => u > c.left - 8 && u < c.right + 8 && c.height > half * 6); if (q.length) u = u < innerWidth / 2 ? Math.max(...q.map((c) => c.right)) + e.wide / 2 + 12 : Math.min(...q.map((c) => c.left)) - e.wide / 2 - 12; [t, b] = free(u) } // a whole column of buttons lies there: beside it
    let v = Math.max(t + half, Math.min(b - half, y)); if (out) for (const q of tags.children) { if (q === e) break; if (q.stands && Math.abs(q.stands[1] - v) < half * 1.7 && Math.abs(q.stands[0] - u) < (q.wide + e.wide) / 2 + 8) v = q.stands[1] + down * half * 1.8 } // one under the other
    e.stands = out ? [u, v] : null
    const way = /west/.test(e.className) ? -1 : /east/.test(e.className) ? 1 : 0, a = x + way * 30, z = a + way * e.wide; e.classList.toggle('tight', !out && !!way && cover.some((q) => q.left < Math.max(a, z) && q.right > Math.min(a, z) && q.top < y + 12 && q.bottom > y - 12)) // a button lies where its words would stand
    e.classList.toggle('low', !out && y > low - (phone ? 44 : 64)) // no room under it for its words
    if (out) { e.dataset.rim = x > r ? 'right' : x < l ? 'left' : y > v ? 'bottom' : 'top'; e.style.setProperty('--to', `${Math.atan2(y - v, x - u).toFixed(3)}rad`) } else delete e.dataset.rim
    return out ? [u, v] : [x, y]
  }
  /** What lies over the board: the cards, the line over them, the buttons. free(x): from where to where the board is seen there, `wide` to each side. */
  let cover = []; const grounded = () => { cover = [...root.querySelectorAll('.tb-hand .card, .tb-first:not(:empty), .tb-right, .tb-top, .tb-left, .tb-way.stands, .tb-guide')].map((e) => e.getBoundingClientRect()).filter((q) => q.height && q.width) }
  const free = (x, wide = 0) => { let t = 0, b = innerHeight; for (const q of cover) if (x + wide > q.left - 8 && x - wide < q.right + 8) { if (q.top + q.bottom < innerHeight) t = Math.max(t, q.bottom); else b = Math.min(b, q.top) } return [t, b] }
  const place = (e) => { const at = sc.px(e.pos, e.h), [x, y] = e.rim ? rimmed(e, at) : at; e.style.transform = `translate(-50%,-50%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px)` }
  const hers = (c) => V.me.cells.some((q) => same(q, c))
  function fly(cell, html, cls) { if (!html) return; const e = tag(sc.flat(cell), hers(cell) ? sc.UP + 20 : 25, `<span>${html}</span>`, `fly ${cls}`); setTimeout(() => e.remove(), cls === 'why' ? 1700 : 1100) }

  const six = makeSix({ sc, tag, outline, words, cards, phone })
  /** No words lie on other words: who comes later in this list gives way, to whichever side, by as little as it takes. (A player, 2026-12-22: "3 on starboard st..." under another one, and a ship's number under "safe".) */
  const FIRST = ['size', 'brings', 'hit', 'strikes', 'doom', 'takes', 'waits', 'fresh', 'short', 'when'], rank = (e) => { const i = FIRST.findIndex((c) => e.classList.contains(c)); return i < 0 ? 99 : i }
  function apart() {
    const all = [...tags.children].filter((e) => e.classList.contains('tag') && !e.classList.contains('fly') && !e.classList.contains('whole')).sort((a, b) => rank(a) - rank(b)); for (const e of all) e.style.translate = ''
    const boxes = all.map((e) => e.getBoundingClientRect()), stand = []
    if (say.offsetHeight) stand.push(say.getBoundingClientRect()) // and none on the line that says which turn is shown
    boxes.forEach((r, i) => {
      if (!r.width) return; let [x, y] = [0, 0], open = []; const been = new Set()
      // the nearest free place: past whoever stands there, to each of the four sides of it, and on from there
      for (let n = 0; n < 200; n++) {
        const q = stand.find((q) => Math.min(q.right, r.right + x) - Math.max(q.left, r.left + x) > 4 && Math.min(q.bottom, r.bottom + y) - Math.max(q.top, r.top + y) > 3); if (!q) break
        for (const to of [[x, q.top - r.bottom - 1], [x, q.bottom - r.top + 1], [q.left - r.right - 1, y], [q.right - r.left + 1, y]]) { const k = to.map(Math.round).join(); if (!been.has(k)) { been.add(k); open.push(to) } }
        open.sort((a, b) => Math.hypot(...a) - Math.hypot(...b)); [x, y] = open.shift()
      }
      if (x || y) all[i].style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`
      stand.push({ left: r.left + x, right: r.right + x, top: r.top + y, bottom: r.bottom + y })
    })
  }
  document.fonts?.addEventListener('loadingdone', () => { if (V?.me.sides && !busy) apart() }) // words are wider in their own letters
  /** Her deck while a turn plays: what each side has left. */
  const deck = () => { if (loads) six.slots(V.me, loads, { quiet: true }) }
  function drawSix() {
    const d = gaze === null ? null : D[gaze], v = d?.V ?? V, f = d ? d.F : peek?.F ?? F, seen = d ? v : f?.seen ?? v, held = drag?.uid ?? lifted, places = held ? spots() : []
    for (const q of places) if ((q.wheel || q.cells) && !d) lit(q, peek?.key === q.key)
    const over = places.find((q) => q.key === peek?.key)?.side ?? null
    // Whoever sails against her stands in a cell of his own colour, so that he is counted at first glance: the ships are as small as they are.
    for (const b of seen.foes) { sc.low.poly(sc.poly(b.at, 0.93), THEM, 0.1, 0.36); outline(sc.low, b.cells, THEM, focus && focus !== b.id ? 0.4 : 1, { w: 2.8, y: 0.6 }); const [u, v] = sc.g.spin([b.at[0] - seen.me.at[0], b.at[1] - seen.me.at[1]], -seen.me.face); if (v < 0 && v > -4 && Math.abs(u + v / 2) < 5) outline(sc.high, b.cells, THEM, 0.6, { w: 2, dash: 7, y: 0.6 }) } // behind her it is seen through her
    six.paint({ V: seen, F: f, still: !!d, hot: over ?? hot, focus, before: d?.before })
    for (const [k, is] of [['now', 'brings'], ['next', 'waits name']]) if (seen.me[k]) tag(sc.flat(seen.me.at), sc.UP, k === 'now' ? esc(cards[seen.me[k]].name) : `<i>${esc(cards[seen.me[k]].name)}</i>`, `${is} whole`)
    six.slots(seen.me, seen.me.sides, { lost: taken(f?.turns[0]), still: still(f), hits: struck(f?.turns[0]), hot, open: held ? new Set(places.map((q) => q.side).filter(Boolean)) : null, over })
    // a side that cannot hurt who stands before it says so while a card is held over it (it fires next turn), or while it is pointed at
    const side = over ?? hot, then = over ? D[0] : null, who = side && !d && !(then?.over) ? Object.entries((then ? then.shut : rules.shut?.(S)) ?? {}).find(([, on]) => on.includes(side))?.[0] : null
    if (who) { const all = then ? then.V : V, at = V.me.sides.find((q) => q.side === side).cells[1] ?? V.me.sides.find((q) => q.side === side).cells[0]; tag(sc.flat(at), sc.UP, `${then ? 'Next turn it c' : 'C'}annot hurt the ${esc(kinds[all.foes.find((q) => q.id === who).kind].name)}`, 'shut') }
    say.innerHTML = d ? `<b>${d.wheel === null ? 'Next turn' : ['The turn after, if she swings to port', 'The turn after, if she goes straight on', 'The turn after, if she swings to starboard'][d.wheel + 1]}</b>${phone ? `<ul>${six.says(d, 99, D)}</ul>` : ''}` : V.last && !held ? words.last ?? '' : V.turn === 1 && !held && !guide && words.first ? [!trip?.leg && words.first, !trip?.leg && !F?.turns[0]?.shots.some((s) => !s.mine) && words.calm, ahead && words.dread?.(ahead)].filter(Boolean).join(' ') : ''
    say.classList.toggle('future', !!d); const opens = !d && V.turn === 1, ask = (opens || d && !phone) && top.querySelector('[data-do=how]')?.getBoundingClientRect(); say.classList.toggle('opens', opens); say.style.left = ask ? `${Math.round(ask.right + (phone ? 6 : 20))}px` : ''; root.classList.toggle('gazing', !!d); root.classList.remove('plays')
  }
  /** Shows a whole future on the board; null brings the present back. */
  let cool = false // a card was just put to the wheel from its row: the present stands until the pointer has left the rows
  function look3(i) { if (i === gaze || busy || (cool && i !== null)) return; gaze = i; focus = null; frame(i === null ? V : D[i].V, i === null ? F : D[i].F, 0.3); sc.settle(bodies(i === null ? V : D[i].V), 0.3); left.querySelectorAll('.deal').forEach((e) => e.classList.toggle('seen', e.dataset.deal === String(i))); about(); draw() }

  /** The board as it will be. With a card in the hand over a place, as it would be. */
  /** A card may change what its own swing does: with it in the hand the rows show the futures with that very card at the wheel. */
  function hold() {
    const uid = drag?.moved ? drag.uid : lifted; if (uid === held || busy || base.length < 2) return
    held = uid; D = base.map((d, i) => { const k = uid && d.wheel !== null && legal.find((q) => q.card === uid && q.to?.wheel === d.wheel); return k ? dealt(rules.step(S, k.key).state)[i] : d })
    const e = left.querySelector('.deals'); if (e) e.outerHTML = rows()
  }
  const rows = () => six.rows(D, { chosen: chosen(), gaze, helm: V.me.orders.find((o) => o.in === 1)?.text, card: V.me.ordered && cards[V.me.ordered]?.name })
  function draw() {
    beat.stir(); hold(); grounded(); if (!busy) sc.falls(V.falls)
    const { low, high } = sc; low.clear(); high.clear(); tags.querySelectorAll('.tag:not(.fly)').forEach((e) => e.remove()); root.classList.toggle('carrying', !!(drag || lifted))
    if (!drag && !lifted) sc.lift(null)
    if (V.me.sides) { if (busy) { say.innerHTML = ''; root.classList.add('plays'); deck() } else { drawSix(); apart() } low.done(); high.done(); return }
    if (busy && !drag && !lifted && (!peek || swings)) { options.marks?.(api, null); low.done(); high.done(); return }
    const f = peek?.F ?? F; if (f?.turns.length) options.ahead?.(api, f); const one = (id) => (focus && !focus.startsWith('part:') && focus !== id ? 0.3 : 1)
    if (f?.turns.length) { // an order that ends the fight has no turn after it
      const [a, b] = f.turns, start = new Map(bodies(f.seen).map((q) => [q.id, q])), after = new Map(bodies(a.after).map((q) => [q.id, q])), later = b && new Map(bodies(b.after).map((q) => [q.id, q]))
      // what her sides would take if they fired now
      if (!peek && !drag && !lifted) for (const [side, { shot }] of Object.entries(now)) if (shot) sheet(shot, 0.075 * one('me'), side)
      // who fires, in which order, at which cells. What lands on one cell is one number, and two that begin in one cell stand side by side
      const nos = new Map(), lands = new Map(), add = (m, c, v) => { const k = String(c); if (!m.has(k)) m.set(k, { c, all: [] }); m.get(k).all.push(v) }
      const told = a.shots.filter((s) => s.guns || s.hits.some((h) => h.to === 'me')), no = (s) => (told.length > 1 ? told.indexOf(s) + 1 : 0) // the order says something only when two of them hit
      for (const s of a.shots) {
        const k = one(s.by), harm = s.mine ? GOLD : HARM
        if (s.guns) { sheet(s, 0.24 * k); if (no(s)) add(nos, s.lines[s.lines.length >> 1].cells[0] ?? s.lines[s.lines.length >> 1].from, { n: no(s), mine: true, k }); continue }
        const l = s.lines[0], end = l.at ? l.cells.findIndex((c) => same(c, l.at)) : l.cells.length
        l.cells.forEach((c, i) => { const on = hers(c) && (a.after.me.cells.some((q) => same(q, c)) || i <= end), p = on ? high : low; p.poly(sc.poly(c, 0.94), harm, (i <= end ? 0.3 : 0.1) * k, on ? sc.UP : 0.4); if (on && !s.mine) p.hatch(sc.poly(c, 0.94), harm, (i <= end ? 0.9 : 0.35) * k, sc.UP + 0.2) })
        if (l.cells.length && no(s)) add(nos, l.cells[0], { n: no(s), mine: s.mine, k })
        for (const h of s.hits) if (h.to === 'me') { const c = h.cell ?? l.at, by = sc.where(s.by); add(lands, c, { ...h, k, beyond: !!by && sc.px(by)[1] < sc.px(sc.flat(c))[1] }) }
      }
      for (const h of a.bumps) if (h.to === 'me' && h.cell) add(lands, h.cell, { ...h, k: 1 })
      for (const { c, all } of nos.values()) tag(sc.flat(c), hers(c) ? sc.UP : 4, all.map((q) => `<span class="n${q.mine ? ' mine' : ''}${q.k < 1 ? ' dim' : ''}">${q.n}</span>`).join(''), 'ns')
      for (const { c, all } of lands.values()) { const d = all.reduce((n, h) => n + h.dmg, 0), k = Math.max(...all.map((h) => h.k)); tag(sc.flat(c), hers(c) ? sc.UP : 4, d ? `−${d}${options.past?.(all) ?? ''}` : words.held ?? `${all.reduce((n, h) => n + (h.stopped ?? 0), 0)} held`, `hit${d ? '' : ' held'}${!nos.has(String(c)) ? '' : all.every((h) => h.beyond) ? ' below' : ' above'}${k < 1 ? ' dim' : ''}`) }
      // where everybody goes, and after that where they may
      for (const [id, q] of start) {
        if (id === 'me') continue
        const k = one(id), color = q.mine ? YOU : THEM, path = a.paths.get(id), to = after.get(id)
        if (path?.length > 1) { const pts = path.map(sc.flat); low.line(pts, 2.2, color, 0.75 * k, { dash: 9 }); const [x, z] = pts.at(-1), [u, w] = pts.at(-2); if (to) { if (x !== u || z !== w) low.tip([x, z], Math.atan2(z - w, x - u), 13, color, 0.9 * k); outline(low, to.cells, color, 0.7 * k, { w: 1.6 }) } }
        const hurt = a.hurt.get(id), gone = a.gone.find((e) => e.id === id && e.why !== 'spent' && e.why !== 'left')
        if (gone) tag(sc.flat(q.at), 16, '✕', `doom${q.mine ? ' mine' : ''}`); else if (hurt?.dmg) tag(sc.flat(q.at), 16, `−${hurt.dmg}`, q.mine ? 'hit' : 'dealt')
        const then = path?.length > 1 && b?.paths.get(id); if (then?.length > 1 && to) /* no line for who stays next turn */ low.line(then.map(sc.flat), 1.6, color, (b.sure.has(id) ? 0.5 : 0.2) * k, { dash: 7 })
      }
      // where she will be, and after that
      const at1 = after.get('me'), at2 = later?.get('me'), here = f.seen.me, moved = (p, q) => !same(p.at, q.at) || p.face !== q.face
      if (!options.ahead && at2 && moved(at1, at2)) { outline(low, at2.cells, YOU, 0.55 * one('me'), { w: 2, dash: 10, wash: 0.04 }); const [x, z, t] = bow(at2); low.tip([x, z], t, 24, YOU, 0.8); tag(astern(x, z, t), 0, 'the turn after', 'when two') }
      if (!options.ahead && moved(here, at1)) { outline(low, at1.cells, YOU, one('me'), { w: 3.4, wash: 0.1 }); const [x, z, t] = bow(at1); low.tip([x, z], t, 30, WHITE, 0.95); tag(astern(x, z, t), 0, 'next turn', 'when') }
    }
    for (const q of V.me.on ?? []) tag(sc.flat(q.cell), sc.UP, `${esc(cards[q.id]?.short ?? cards[q.id]?.name ?? q.id)}${q.n != null ? `<b>${q.n}</b>` : ''}`, 'on')
    if (!busy) for (const q of [...V.foes, ...(V.small ?? [])]) tag(sc.flat(q.at), -14, q.hull, `hp${q.mine ? ' mine' : ''}${focus && focus !== q.id ? ' dim' : ''}`)
    options.marks?.(api, f) // a toy's own marks, over the table's
    aims.clear(); const places = drag || lifted ? spots() : [], sea = places.filter((t) => t.place).map((t) => t.cells[0]); if (sea.length) { for (const c of sea) low.poly(sc.poly(c, 0.92), YOU, 0.13, 0.7); outline(low, sea, YOU, 0.7, { w: 2, y: 0.75 }) }
    const out = ship(drag?.uid ?? lifted); sc.lift(out?.id ?? null); if (out && peek) { const q = f.seen.ships?.find((b) => b.id === out.id), t = places.find((b) => b.key === peek.key); if (q && t) { const text = t.bay != null ? 'home' : q.does; low.line([sc.flat(out.cell), t.bay != null ? sc.flat(mid2(t.cells)) : sc.flat(q.cell)], 5, WHITE, 0.95, { y: 1 }); if (text) tag(t.who ? mid(t.cells) : sc.flat(q.cell), t.bay != null ? sc.UP : 4, esc(text), 'does') } }
    for (const t of places) { const on = !!t.key && peek?.key === t.key; if (!t.place || on) lit(t, on); if (t.who) { const e = tag(mid(t.cells), 4, `<span>${esc(kinds[t.who.kind]?.name ?? '')}</span>`, 'aim', true); if (e.dataset.rim) aims.set(t.key, e); else e.remove() } }
    if (no) { if (!no.goes) outline(no.cell ? low : high, [no.cell ?? no.at], HARM, 1, { w: 4, y: no.cell ? 1 : sc.UP + 0.8, wash: 0.25 }); if (!drag) tag(sc.flat(no.at), sc.UP + 20, `<span>${esc(no.why)}</span>`, 'whynot') }
    low.done(); high.done(); grounded(); for (const e of tags.children) if (e.rim) place(e) // a toy's marks may have written on a button and made it higher
    options.rests?.(api)
  }
  function sheet(shot, k, side) {
    for (const l of shot.lines) for (const c of l.cells) sc.low.poly(sc.poly(c, 0.96), GOLD, k, 0.35)
    if (!side) return
    outline(sc.low, shot.lines.flatMap((l) => l.cells), GOLD, 0.34, { w: 1.6, dash: 6 })
    const cells = shot.lines.map((l) => l.cells.at(-1)).filter(Boolean), found = new Set(shot.hits.map((h) => h.to)).size, sunk = shot.sunk
    if (cells.length) tag(mid(cells), 0, `${esc(side)} side${found ? ` hits ${found}${sunk ? sunk === found ? ', sinks all' : `, sinks ${sunk}` : ''}` : ' hits nobody'}`, `would${found ? '' : ' none'}`)
  }

  // ------------------------------------------------ the places a card can go
  const sideOf = (face) => { const T = sc.g.turns, r = (face - V.me.face + T) % T; return r === 0 ? 'bow' : r === T / 2 ? 'stern' : r < T / 2 ? 'starboard' : 'port' }
  /** A card that moves a foe to a space names whom (`of`). Then the foe is a place as well: pressed first, only its own spaces are lit. A space that two could come to is for the one the rules name first.
   *  (A player, 2026-12-22: "I choose the square, the game chooses the boat, and it took the wrong one twice", and dropped on the foe itself the card did nothing.) */
  let whose = null; const whom = (uid = drag?.uid ?? lifted) => (whose?.uid === uid ? whose.id : null)
  function spots(uid = drag?.uid ?? lifted) {
    const all = ways(uid), who = whom(uid); if (!all.some((q) => q.of)) return all
    if (who) return all.filter((q) => q.of === who)
    return [...all.filter((q, i) => all.findIndex((o) => same(o.cells[0], q.cells[0])) === i), ...[...new Set(all.map((q) => q.of))].map((id) => { const b = bodies(V).find((o) => o.id === id); return { pick: id, who: b, cells: b.cells, pts: b.cells.map((c) => sc.px(sc.flat(c))) } })]
  }
  function choose(id, uid) { lifted = uid; whose = { uid, id }; const all = spots(uid); if (all.length === 1) return press(all[0].key); hand.querySelectorAll('.card').forEach((c) => c.classList.toggle('up', c.dataset.uid === lifted)); look(null); draw() }
  function ways(uid) {
    const out = ship(uid); if (out) return sends(out)
    return legal.filter((k) => k.card === uid).map((k) => {
      const t = k.to ?? {}
      if (t.cell) return { key: k.key, of: t.of, cells: [t.cell], pts: [sc.px(sc.flat(t.cell))] }
      if (t.own) { const cells = Array.isArray(t.own[0]) ? t.own : [t.own]; return { key: k.key, own: true, cells, pts: [...cells.map((c) => sc.px(sc.flat(c), sc.UP)), ...(t.beside ?? []).map((c) => sc.px(sc.flat(c)))] } }
      if (t.id) { const q = bodies(V).find((b) => b.id === t.id); return { key: k.key, who: q.id === 'me' ? null : q, cells: q.cells, own: q.id === 'me', pts: q.cells.map((c) => sc.px(sc.flat(c))) } }
      if (t.side && V.me.sides) { const q = V.me.sides.find((s) => s.side === t.side), i = V.me.sides.indexOf(q), [a, b] = sc.g.dirs[(((V.me.face - i) % 6) + 6) % 6], mine = q.cells[i % 3 ? 1 : 0]; return { key: k.key, side: t.side, pts: [...q.cells.map((c) => sc.px(sc.flat(c), sc.UP)), ...[1, 2].map((n) => sc.px(sc.flat([mine[0] + a * n, mine[1] + b * n])))] } }
      if (t.side) { const cells = sc.rim(V.me.cells).filter((e) => sideOf(e.face) === t.side).flatMap(({ cell, face }) => [1, 2].map((n) => walk(sc.g, cell, face, n))).filter((c, i, all) => all.findIndex((d) => same(c, d)) === i && !hers(c)); return { key: k.key, cells, side: t.side, pts: cells.map((c) => sc.px(sc.flat(c))) } }
      if (t.wheel !== undefined) { const [x, z, f] = bow(V.me), pts = [0.3, 0.6, 0.9].map((u) => { const [cx, cz] = sc.flat(V.me.at), r = Math.hypot(x - cx, z - cz) + sc.S * (t.wheel ? 0.9 : 2.9 + 2 * u), q = f + t.wheel * u; return [cx + Math.cos(q) * r, cz + Math.sin(q) * r] }), b = left.querySelector(`[data-wheel="${t.wheel}"]`)?.getBoundingClientRect(); if (gaze === null || !arrows.has(t.wheel)) arrows.set(t.wheel, pts.map((p) => sc.px(p))); return { key: k.key, wheel: pts, box: b, deal: D.findIndex((d) => d.wheel === t.wheel), pts: [...arrows.get(t.wheel), ...(b ? [[b.x + b.width / 2, b.y + b.height / 2]] : [])] } }
      return { key: k.key, board: true, pts: [] }
    })
  }
  function lit(t, on) {
    const k = on ? 0.6 : 0.2, p = t.own ? sc.high : sc.low, y = t.own ? sc.UP + 0.5 : 0.8
    const b = t.of && (on || whom()) && bodies(V).find((q) => q.id === t.of); if (b) { const at = [b.at, t.cells[0]].map(sc.flat); sc.low.line(at, on ? 5 : 2, on ? WHITE : YOU, 0.9); sc.low.tip(at[1], Math.atan2(at[1][1] - at[0][1], at[1][0] - at[0][0]), on ? 22 : 13, on ? WHITE : YOU, 1) }
    if (t.cells) { for (const c of t.cells) p.poly(sc.poly(c, 0.9), YOU, k, y); outline(p, t.cells, on ? WHITE : YOU, 0.95, { w: on ? 3.4 : 2, y: y + 0.3 }) }
    if (t.wheel) { sc.low.line(t.wheel, on ? 12 : 7, on ? WHITE : YOU, 0.9); const [a, b] = t.wheel.slice(-2); sc.low.tip(b, Math.atan2(b[1] - a[1], b[0] - a[0]), on ? 40 : 30, on ? WHITE : YOU, 1) }
  }
  const aims = new Map() // whom the card in hand can go to and who lies outside the picture: named at the rim, and the name takes the card (a fresh player, 2026-12-22: Fighters were lit and nobody was seen for them)
  const arrows = new Map() // where the wheel's places are on the glass: they stay under the pointer while the picture moves to the future it points at
  /** The place under the finger, if there is one near enough. Where the toy `refuses` the card and that is nearer, it is no place but says why: { why, at }. */
  function under(x, y, reach = phone ? 46 : 44) {
    let best = null, d = reach
    for (const r of rules.refuses?.(S, drag?.uid ?? lifted) ?? []) { const at = r.to.own ?? r.to.cell, p = sc.px(sc.flat(at), r.to.own ? sc.UP : 0), k = Math.hypot(p[0] - x, p[1] - y); if (k < d) { d = k; best = { why: r.why, at, cell: r.cell ?? r.to.cell } } }
    const row = spots().find((t) => t.box && x >= t.box.x && x <= t.box.right && y >= t.box.y && y <= t.box.bottom); if (row) return row
    for (const [key, e] of aims) { const q = e.getBoundingClientRect(); if (x > q.left - 10 && x < q.right + 10 && y > q.top - 10 && y < q.bottom + 10) return spots().find((t) => t.key === key) }
    for (const t of spots()) { if (t.board && y < hand.getBoundingClientRect().top - 10) return t; for (const p of t.pts) { const k = Math.hypot(p[0] - x, p[1] - y); if (k < d) { d = k; best = t } } }
    return best
  }
  /** Why the card in hand cannot go where it is held: said while it is there, and who lies in the way is marked. (A fresh player, 2026-12-22: a Torpedo that is dragged and cannot go says nothing.) */
  let going = false // the picture moves, or something new stands in it
  let no = null; function tell(t) { const r = t?.why ? t : null; if (no?.why === r?.why && String(no?.at) === String(r?.at)) return; no = r; ghost.dataset.why = r?.why ?? ''; draw() }
  /** After the card went back it stands there a while longer. (A fresh player, 2026-12-22, saw no word of it while it rose and went in a second.) */
  const stays = (t) => { no = t; setTimeout(() => { if (no === t) { no = null; draw() } }, 2600) }
  function look(key) {
    if ((peek?.key ?? null) === (key ?? null)) return
    const t = key && D.length > 1 && spots().find((q) => q.key === key && q.deal > 0)
    if (t) { peek = { key }; look3(t.deal); return } if (gaze !== null) look3(null)
    peek = key ? { key, F: future(rules, rules.step(S, key).state) } : null; cost(); way(); draw()
  }

  // ------------------------------------------------ the words around it
  const name = (k) => k.undo ?? (k.card ? cards[V.hand.find((c) => c.uid === k.card)?.id]?.name : null) ?? k.text
  function gauge() { const h = Math.max(0, hull), b = top.querySelector('.tb-hull'); if (!b) return; b.querySelectorAll('i').forEach((q, i) => q.classList.toggle('on', i < h)); b.querySelector('b').textContent = h }
  const ORDER = ['A', 'D', 'W', 'S', 'F', 'Q', 'E', ''], HOT = { wheel: { '-1': 'A', 1: 'D' }, side: { port: 'Q', starboard: 'E' } }
  const chosen = () => { const o = legal.some((k) => k.to?.wheel) ? null : S.wheel; return o ? -o : 0 }
  const keyOf = (k) => k.hot ?? (k.to?.wheel ? HOT.wheel[k.to.wheel] : k.to?.side && k.kind === 'fire' ? HOT.side[k.to.side] : /ahead/i.test(k.text) ? 'W' : '')
  let row = [], rowOf = null // the places of the hand: [{ id, uid }], uid null when that card is laid
  /** A card that is laid leaves its place empty until the next turn, and the others stay where they are. (Asked for on 2026-12-22: "the hand closes up after each card, so the next press took the wrong one". It still closed
   *  when the pointer had left it, and a player's second card stayed in the hand without a word.) Cards that are alike are counted anew by the rules (charge#2 becomes charge#1), so which place is empty is said by `gone`, the card that was laid. */
  function places(gone = null) {
    const cards = V.hand ?? [], left = row.filter((q) => q.uid && q.uid !== gone), same = left.length === cards.length && cards.every((c) => left.filter((q) => q.id === c.id).length === cards.filter((q) => q.id === c.id).length)
    if (rowOf !== V.turn || !same) { row = cards.map((c) => ({ id: c.id, uid: c.uid })); rowOf = V.turn }
    else { const next = cards.slice(); row = row.map((q) => (!q.uid || q.uid === gone ? { ...q, uid: null } : { ...q, uid: next.splice(next.findIndex((c) => c.id === q.id), 1)[0].uid })) }
    return row.map((q) => cards.find((c) => c.uid === q.uid) ?? null)
  }
  function dress() {
    top.innerHTML = `<button data-do="menu">Menu</button><div class="tb-hull" title="Her districts"><span>${'<i class="on"></i>'.repeat(V.me.hullMax)}</span><b>${V.me.hull}</b><small>of ${V.me.hullMax} ${esc(her)}</small></div><span class="tb-turn">${road?.title() ?? (trip && !guide ? `Fight ${trip.leg + 1} of ${Voyage.legs(rules)}, turn` : 'Turn')} ${V.turn}</span>${V.clock ? `<span class="tb-clock${V.clock.left < 4 ? ' near' : ''}">${esc(words.clock?.(V.clock.left) ?? `${V.clock.left} to go`)}</span>` : ''}${words.turn ? '<button data-do="how" title="How a turn goes">?</button>' : ''}`; gauge()
    first.textContent = V.note ?? (V.turn === 1 && !guide && !V.me.sides ? words.first ?? '' : '')
    left.innerHTML = `<section class="tb-orders"><h3>Orders${V.crew ? `<span class="pips">${Array.from({ length: V.crew[1] }, (_, i) => `<i class="${i < V.crew[0] ? 'on' : ''}"></i>`).join('')}</span>` : ''}</h3>${standing.map((k) => `<button data-key="${esc(k.key)}" ${k.to?.wheel ? `data-wheel="${k.to.wheel}"` : ''} ${legal.some((q) => q.key === k.key) ? '' : 'disabled'}>${esc(k.text)}${k.to?.wheel && V.idle?.wheel ? `<small>${esc(V.idle.wheel)}</small>` : ''}<kbd>${keyOf(k)}</kbd></button>`).join('')}</section>${rules.deals ? D.length && rows() || '' : '<section class="tb-way"></section>'}`; way()
    const undoes = past.at(-1), can = legal.some((k) => k.kind === 'end')
    right.innerHTML = `<button data-do="undo" ${undoes ? '' : 'disabled'}>${undoes ? `Undo ${esc(undoes.text)}` : 'Nothing to undo'}</button><button class="tb-end" data-do="end" ${can ? '' : 'disabled'}><b>End turn</b><span></span></button>`; cost()
    const slots = places(laid), n = slots.length; laid = null; hand.style.setProperty('--n', n + (V.fleet?.length ?? 0) * 0.8)
    const boats = (V.fleet ?? []).map((c) => { const w = cards[c.id] ?? { name: c.id }; return `<div class="card boat${legal.some((k) => k.card === c.uid) || rules.refuses?.(S, c.uid).length ? '' : ' fixed'}${lifted === c.uid ? ' up' : ''}" data-uid="${c.uid}" data-pic="${w.pic ?? c.id}" style="--tone:${w.tone ?? '#3f6fa8'}"><header>${esc(w.name)}</header><p>${esc(w.text)}</p><footer>${c.at ? `at ${esc(c.at)}` : esc(w.goes ?? '')}</footer></div>` }).join('')
    hand.innerHTML = boats + slots.map((c, i) => { if (!c) return '<div class="gap"></div>'; const w = { ...(cards[c.id] ?? { name: c.id, text: '' }), ...c.as }, can = legal.some((k) => k.card === c.uid); return `<div class="card${c.as ? ' as' : ''}${w.drilled ? ' drilled' : ''}${can ? '' : ' off'}${lifted === c.uid ? ' up' : ''}${w.text.length > 66 ? ' long' : ''}" data-uid="${c.uid}" data-pic="${w.pic ?? c.id}" style="--tone:${w.tone ?? '#7f8ea8'}"><header>${esc(w.name)}${w.cost != null ? `<b>${w.cost}</b>` : ''}</header><p>${esc(w.text)}</p><footer>${esc(w.goes ?? '')}<kbd>${i + 1}</kbd></footer></div>` }).join('') + (V.piles ? `<${V.piles.of ? 'button data-do="piles"' : 'div'} class="piles"><span>${V.piles.draw} to draw</span><span>${V.piles.spent} spent</span>${V.piles.note ? `<small>${esc(V.piles.note)}</small>` : ''}</${V.piles.of ? 'button' : 'div'}>` : '')
    const take = legal.filter((k) => k.kind === 'take'); if (take.length) ask(take)
    about()
  }
  /** With a wheel order under the finger, three short rows: who will stand before which of her sides when it has answered, for port, for straight on and for starboard. (Asked for on 2026-12-22, for toys whose rules
   *  tell `before` and have no `deals`: both judges had swung a foe from their loaded side round to her bow. A toy whose rules tell `stands` says in red what nothing can stop there, asked for on the same day: "The rows at the wheel say what a choice costs", and then "It must be read in two seconds".) Nothing else is ordered in between. */
  function wheels() {
    if (rules.deals || !rules.before || rules.over(S)) return ''
    const on = phone ? 0 : peek && legal.find((k) => k.key === peek.key)?.to?.wheel, given = phone && V.me.orders.some((o) => o.in === 2) // a finger cannot point: there the row of the order just given stands under it
    if (!on && !given) return ''
    const after = (key) => { let s = key ? rules.step(S, key).state : S, by = ''; const { orders } = rules.see(s).me, far = Math.max(2, ...orders.map((o) => o.in)); // an order that something holds up says so in its row (`held`; a person, 2026-12-23: three rows alike, and none said why)
      for (let i = 0; i < far && !rules.over(s); i++) { const r = rules.step(s, 'end'), o = rules.over(r.state); if (o) by = ending(r.events, bodies(rules.see(s)), o === 'won', kinds); s = r.state } return { s, by, held: !rules.over(s) && rules.see(s).me.face === V.me.face && orders.find((o) => o.held)?.held } }
    const row = (by) => {
      const { s, by: end, held } = after(by && legal.find((k) => k.to?.wheel === by)?.key), where = rules.before(s), st = rules.stands?.(s), who = {}; for (const b of rules.see(s).foes) for (const side of where[b.id] ?? []) (who[side] ??= []).push(b)
      const red = (n) => (n ? ` <s>−${n}</s>` : ''), name = (b) => esc(kinds[b.kind]?.name ?? b.kind), all = st ? Object.values(st).reduce((n, q) => n + q.costs, 0) : rules.falls?.(s) // what comes down on her there
      const short = () => { // by place: whom no gun faces there, and who shoots at a gun at that END; all the others in one line
        const at = (side) => who[side] ?? [], later = [...at('port'), ...at('starboard')].filter((b) => !st[b.id].now), mute = later.find((b) => st[b.id].mute)
        return ['bow', 'stern'].filter((q) => who[q]).map((q) => `<p class="none"><i>${q}, no gun</i><span>${who[q].map((b) => `<em${st[b.id].costs ? '' : ' class="off"'}>${name(b)}${red(st[b.id].costs)}</em>`).join(' ')}</span></p>`).join('') + ['port', 'starboard'].map((q) => at(q).filter((b) => st[b.id].now).map((b) => `<p><i>${q}</i><span>${name(b)} fires, ${st[b.id].gun}${st[b.id].mute ? `, a ${esc(st[b.id].mute)}` : ''}</span></p>`).join('')).join('') + (later.length ? `<p class="rest">and ${later.length} later, at guns${mute ? `; ${st[mute.id].gun} has a ${esc(st[mute.id].mute)}` : ''}</p>` : '')
      }
      return `<div class="${by === on ? 'on' : ''}">${given ? (all ? `<h4>No gun saves${red(all)}</h4>` : '') : `<h4>${by ? `To ${by < 0 ? 'port' : 'starboard'}` : 'Straight on'}${red(all)}</h4>`}${by && held ? `<p class="rest held">${esc(held)}</p>` : ''}${rules.over(s) ? `<p class="bare">${rules.over(s) === 'won' ? 'They are beaten by then' : 'She is lost by then'}${end ? `: ${esc(end)}` : ''}</p>` : st ? short() || '<p class="bare">Nobody before her</p>' : ['port', 'starboard', 'bow', 'stern'].filter((q) => who[q]).map((q) => `<p class="${/bow|stern/.test(q) ? 'bare' : ''}"><i>${q}</i><span>${who[q].map((b) => `${esc(kinds[b.kind]?.name ?? b.kind)} <b>${b.hull}</b>`).join(', ')}</span></p>`).join('') || '<p class="bare">Nobody before her</p>'}</div>`
    }
    return given ? `<h3>The turn after</h3><ul class="t1">${V.me.orders.filter((o) => o.in === 2).map((o) => `<li>${esc(o.text)}</li>`).join('')}</ul>${row(0)}` : `<h3>Who stands where the turn after</h3>${rules.stands ? '<p class="key">Red: districts that no gun can save there.</p>' : ''}${[-1, 0, 1].map(row).join('')}`
  }
  /** What is under way, by the END at which it happens; with an order under the finger, as it would be. options.way(future): what else comes then, { in, text, harm }, so that "nothing" means nothing (the lead, 2026-12-22). */
  function way() {
    const f = peek?.F ?? F, all = [...(peek?.F.seen ?? V).me.orders, ...(f?.turns.length && options.way?.(f) || [])], far = Math.max(words.when?.length ?? 2, ...all.map((o) => o.in)), row = (n) => all.filter((o) => o.in === n).map((o) => `<li${o.harm ? ' class="harm"' : ''}>${esc(o.text)}</li>`).join('') || '<li class="none">nothing</li>'
    const e = left.querySelector('.tb-way'); if (!e) return
    const turns = wheels(); e.classList.toggle('stands', !!turns); if (turns) { e.innerHTML = turns; return }
    e.innerHTML = Array.from({ length: far }, (_, i) => `<h3>${(words.when ?? ['Next turn', 'The turn after'])[i] ?? `In ${i + 1} turns`}</h3><ul class="t${i}">${row(i + 1)}</ul>`).join('')
  }
  const ran = (gone) => gone.some((e) => e.why === 'left')
  /** What the sides that are shot at still shoot, in that future. Played once for each. */
  const known = new WeakMap(), still = (f) => { if (!f || !rules.shoots) return {}; if (!known.has(f)) known.set(f, rules.shoots(f.state)); return known.get(f) }
  function cost() {
    const e = right.querySelector('.tb-end span'), f = peek?.F ?? F; if (!e || !f?.turns) return
    const lost = f.over === 'lost', won = f.over === 'won', so = phone ? String : some; /* on the phone the number is enough */ e.textContent = won ? `${f.turns.length ? (ran(f.turns.at(-1).gone) ? words.ran?.(leaves(f.turns.at(-1)).map((q) => ({ ...q, name: kinds[q.kind].name }))) ?? 'the last ones run: you win' : 'wins the fight') : 'that order wins the fight'}${f.cost > 0 ? `, costs ${so(f.cost)}` : ''}` : lost ? (f.why === 'late' && words.away ? words.away(f.turns[0].after.foes.map((b) => kinds[b.kind].name), phone) : 'she is lost') : f.cost > 0 ? `costs ${so(f.cost)}` : f.cost < 0 ? `brings ${so(-f.cost)} back` : phone ? 'costs nothing' : `costs no ${her}`; e.className = won ? 'good' : lost || f.cost > 0 ? 'bad' : ''
    const less = won || !words.robbed || !V.me.sides ? [] : robbed((f.seen ?? V).me.sides, f.turns[0], still(f)); if (less.length) { if (phone) e.textContent = `${lost ? e.textContent : f.cost > 0 ? `−${f.cost}` : 'free'}, ${words.robbed(less, true)}`; else el('small', 'bad', esc(words.robbed(less)), e) }
    const then = !won && !lost && options.then?.(f); if (then) e.insertAdjacentHTML('beforeend', `<em>${esc(then)}</em>`) // what the END after it brings, as things stand
  }
  function about() {
    if (hot && !busy && gaze === null) {
      const q = V.me.sides.find((s) => s.side === hot), i = V.me.sides.indexOf(q), who = V.foes.filter((b) => rules.before(S)[b.id]?.includes(hot)), fresh = q.on.filter((c) => c.fresh).length, n = q.on.length - fresh
      info.hidden = false; info.innerHTML = `<h3>${esc(hot[0].toUpperCase() + hot.slice(1))}<span>${q.brings || ''}</span></h3><p>${n ? `${n} ready${fresh ? `, ${fresh} from next turn (dashed)` : ''}.` : fresh ? `${fresh} from next turn (dashed).` : 'Empty.'} ${who.length ? `Before it: ${who.map((b) => `${esc(kinds[b.kind]?.name ?? b.kind)} ${b.hull}`).join(', ')}.` : 'Nobody before it now.'}${i % 3 ? '' : ' Hits here count double.'}</p>${n ? `<p class="does">${q.fires ? 'Press to hold.' : `Press to fire: ${q.brings} to each in its lane.`}</p>` : ''}`; return
    }
    const bolted = words.parts ? V.me.parts ?? [] : [], shown = focus?.startsWith('part:') ? [bolted[Number(focus.slice(5))]] : !focus && V.turn === 1 && !past.length ? bolted : [] // named once, as the fight begins
    if (shown.length) { info.hidden = false; info.innerHTML = shown.map((q) => `<h3>${esc(words.parts[q.id].name)}${q.row ? `<span>row ${q.row}</span>` : ''}</h3><p>${esc(words.parts[q.id].text)}</p>`).join(''); return }
    const due = focus && V.comes?.find((b) => b.id === focus) // told, and not here yet: a foe with a name and no box (a fresh player, 2026-12-22)
    if (due) { const w = kinds[due.kind]; info.hidden = false; info.innerHTML = `<h3>${esc(w.name)}<span>${due.size}</span></h3><p>${esc(w.text)}</p><p class="does">It comes ${due.in === 1 ? 'next turn' : `in ${due.in} turns`}.</p>`; return }
    const q = focus && bodies(V).find((b) => b.id === focus); info.hidden = !q; if (!q) return
    const w = kinds[q.id === 'me' ? 'her' : q.kind] ?? { name: q.kind, text: '' }, t = F?.turns[0], shots = t?.shots.filter((s) => s.by === q.id) ?? [], dmg = (s) => s.hits.reduce((n, h) => n + (h.to === 'me' ? h.dmg : 0), 0), path = t?.paths.get(q.id)
    const does = [path?.length > 1 ? `moves ${path.length - 1}` : 'stays', ...shots.map((s) => (s.mine ? `fires ${ordinal(s.n)}` : dmg(s) ? `fires ${ordinal(s.n)}, for ${dmg(s)}` : s.hits.some((h) => h.to === 'me') ? `fires ${ordinal(s.n)}, and is held` : `fires ${ordinal(s.n)}, and misses her`))]
    info.innerHTML = `<h3>${esc(w.name)}<span>${(V.me.sides || words.size) && q.id !== 'me' ? `size ${q.hull}` : `${q.hull}${q.hullMax ? ` of ${q.hullMax}` : ''}`}</span></h3>${w.who ? `<p class="who">${esc(w.who)}</p>` : ''}<p>${esc(w.text)}</p>${F ? `<p class="does">Next turn it ${does.join(' and ')}.</p>`.replace('it ', q.id === 'me' ? 'she ' : 'it ') : ''}${q.threat != null ? `<p class="does">${q.threat ? `As her guns stand, it costs ${some(q.threat)} when it fires${q.adds ? `, ${q.adds}` : ''}.` : 'As her guns stand, its fire costs nothing.'}</p>` : ''}${q.says ? `<p class="does">${esc(q.says)}</p>` : ''}`
  }
  const ordinal = (n) => ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'][n - 1] ?? `${n}th`

  // ------------------------------------------------ menu, a choice, the end of a fight
  function open(html, cls = '') { panel.innerHTML = `<div class="box ${cls}">${html}</div>`; panel.hidden = false }
  function menu() {
    const list = (title, key, items) => `<h3>${title}</h3><div class="row">${items.map(([id, n]) => `<button data-set="${key}:${id}" class="${choice[key] === id ? 'on' : ''}">${esc(n)}</button>`).join('')}</div>${items.some((q) => q[2]) ? `<p class="about">${esc(items.find(([id]) => id === choice[key])?.[2] ?? '')}</p>` : ''}`
    open(`<h2>${esc(words.title ?? 'A fight')}</h2>${road?.line() ?? ''}${pages ? pages.line(trip) : ''}${list('Fight', 'lineup', rules.LINEUPS.map((l) => [l.id, l.name, (choice.hard === 'hard' && l.hard || l).about]))}${decks.length ? list('Deck', 'deck', decks.map((d) => [d, words.decks?.[d] ?? d, words.about?.[d]])) : ''}${toy.make ? list('Board', 'grid', [['square', 'Squares'], ['hex', 'Hexes']]) : ''}${list('Foes', 'hard', [['regular', 'Regular', words.hard?.regular], ['hard', 'Hard', words.hard?.hard]])}${list('Ship', 'ship', Object.entries(NAMES))}<div class="row last"><button data-do="new">New fight</button><button data-do="again">The same again</button>${options.refresher ? '<button data-do="refresher">Refresher</button>' : ''}${options.where ? '<button data-do="where">Where to be</button>' : ''}${words.turn ? '<button data-do="how">How a turn goes</button>' : ''}<button data-do="sound">Sound is ${loud ? 'on' : 'off'}</button><button data-do="close">Back</button></div>`, 'menu')
  }
  function how(from = !panel.hidden) { open(`<h2>How a turn goes</h2>${words.first ? `<p class="odd">${esc(words.first)}</p>` : ''}<ol>${words.turn.map((l) => `<li>${esc(l)}</li>`).join('')}</ol>${lately.length ? `<h3>Said last</h3>${lately.map((q) => `<p class="says">${q.html}</p>`).join('')}` : ''}<div class="row last"><button data-do="${from ? 'menu' : 'close'}">Back</button></div>`, 'how') }
  /** What is left to draw and what is spent, in no order. (A player pressed "11 to draw" and nothing came, 2026-12-22.) */
  function piles() {
    const list = (ids) => { const n = new Map(); for (const id of ids) n.set(id, (n.get(id) ?? 0) + 1); return `<ul class="deck">${[...n].map(([id, k]) => `<li style="--tone:${cards[id]?.tone ?? '#7f8ea8'}"><b>${k}</b><span>${esc(cards[id]?.name ?? id)}</span><i>${esc(cards[id]?.text)}</i></li>`).join('')}</ul>` }, { draw, spent } = V.piles.of
    open(`<h2>${draw.length} to draw</h2>${draw.length ? `<p>In no order.</p>${list(draw)}` : ''}<h3>${spent.length} spent</h3><p>They come back when there is nothing left to draw.</p>${list(spent)}<div class="row last"><button data-do="close">Back</button></div>`, 'voyage')
  }
  function ask(keys) { open(`<h2>Choose one</h2><div class="row take">${keys.map((k) => `<button data-key="${esc(k.key)}"><b>${esc(cards[k.id]?.name ?? k.text)}</b><span>${esc(cards[k.id]?.text ?? '')}</span></button>`).join('')}</div>`) }
  const why = () => (V.me.hull <= 0 ? worst(losses, kinds, some) : away.length && words.left ? words.left(away.map((q) => ({ ...q, name: kinds[q.kind].name }))) : '')
  const lasted = () => `${during} turn${during === 1 ? '' : 's'}`
  // ------------------------------------------------ between two fights of a voyage: voyage.js has its rules and its pages
  let looked = false; const opening = (voyage) => { if (voyage || !looked) options.first?.(api); looked = true } // before every voyage, and before the first single fight that is begun from the menu
  function embark(v) { trip = v; wants = {}; begin(Voyage.fight(rules, trip)) }
  /** The box is as high from the start as its highest choice makes it, so that the button stays where it is when one is chosen. (A player, 2026-12-22: "the box grew when I chose, the button moved, and my click missed it".) */
  const ashore = () => {
    const at = panel.querySelector('.voyage')?.scrollTop ?? 0, show = (to) => { open(pages.choice(trip, to), 'voyage'); return panel.querySelector('.box') }, { cards: some, parts } = trip.offer
    const high = Math.max(...[undefined, null, ...some].flatMap((card) => (parts ? [null, ...parts] : [null]).map((part) => show({ card, part }).offsetHeight))), box = show(wants); box.style.minHeight = `${high}px`; box.scrollTop = at
  }
  async function landed(won) {
    if (trip.offer) return ashore()
    if (!won || trip.done) return open(pages.end(trip, won, won ? '' : why(), rules.why?.(S) === 'late' ? words.ends?.late[0] : undefined), 'voyage')
    trip = Voyage.beaten(rules, trip, S); wants = {}; if (trip.offer) return ashore()
    const v = trip; await options.dawn?.(api); if (trip === v) open(pages.end(trip, true), 'voyage') // a toy may show what the end of the voyage is: worker 3 builds it
  }
  function pick(what, id) { wants = { ...wants, [what]: id || null }; ashore() }
  const took = () => embark(Voyage.take(trip, wants.card, wants.part))
  function result() { const won = rules.over(S) === 'won'; if (road?.landed()) return; if (trip) return void landed(won); const w = words.ends?.[won ? 'won' : rules.why?.(S)]; if (w) return open(`<h2>${esc(w[0])}</h2><p>${esc(w[1])}</p>${won || !why() ? '' : `<p>${esc(why())}</p>`}<p>${lasted()}, ${V.me.hull} of ${V.me.hullMax} ${esc(words.hull ?? 'hull')} left.</p><div class="row last"><button data-do="new">New fight</button><button data-do="again">The same again</button><button data-do="menu">Menu</button></div>`)
    open(`<h2>${won ? 'They are beaten' : 'She has stopped'}</h2><p>${won ? `${lasted()}, and ${V.me.hull} of ${V.me.hullMax} ${esc(her)} left.` : `It took them ${lasted()}. ${esc(why())}`}</p><div class="row last"><button data-do="new">New fight</button><button data-do="again">The same again</button><button data-do="menu">Menu</button></div>`) }

  /** Another ship: the page is read again, for she brings her own light and her own ground, and the fight goes on where it stood. */
  const PAUSED = `broadside.fight.${words.title ?? ''}`
  function change(ship) { try { if (!guide) sessionStorage.setItem(PAUSED, JSON.stringify({ S, choice, trip })) } catch {} another(ship) }
  function paused() { try { const t = sessionStorage.getItem(PAUSED); sessionStorage.removeItem(PAUSED); return t && JSON.parse(t) } catch { return null } }

  // ------------------------------------------------ the finger and the keys
  const does = {
    menu, close: () => { panel.hidden = true; if (rules.over(S) && !busy && !guide) result() }, undo, end: () => { if (!panel.hidden) return; press(legal.find((k) => k.kind === 'end')?.key) },
    new: () => { trip = null; choice.seed = 1 + Math.floor(Math.random() * 1e6); begin(); opening() }, again: () => { trip = null; begin(); opening() },
    voyage: () => { embark(Voyage.sail(rules, 1 + Math.floor(Math.random() * 1e6), choice.hard)); opening(true) }, resail: () => { embark(Voyage.sail(rules, trip.seed, trip.hard)); opening(true) }, took, sound: () => { loud = !loud; sc.hear(loud); if (!panel.hidden) menu() }, refresher: () => options.refresher(api), how, piles, where: () => options.where(api),
  }
  root.addEventListener('click', (e) => {
    if (!woken) { woken = true; if (options.sound !== false) { loud = true; sc.hear(true) } }
    const b = e.target.closest('button'); if (!b) return
    if (b.dataset.do) does[b.dataset.do]()
    else if (b.dataset.set) { const [k, v] = b.dataset.set.split(':'); if (k === 'ship') { if (v !== SHIP) change(v); return } choice[k] = v; if (k === 'lineup') choice.deck = rules.LINEUPS.find((l) => l.id === v).deck ?? choice.deck; menu() }
    else if (b.dataset.pick) pick(...b.dataset.pick.split(':'))
    else if (b.dataset.key) { panel.hidden = true; press(b.dataset.key) }
  })
  // The rows: pointing shows that future, a press with a card in the hand puts it to the wheel, and a tap looks.
  left.addEventListener('click', (e) => {
    const r = e.target.closest('.deal'); if (!r) return; if (busy) skip()
    const i = Number(r.dataset.deal), w = D[i]?.wheel, k = lifted && w !== null && legal.find((q) => q.card === lifted && q.to?.wheel === w)
    if (k) press(k.key); else if (touched) look3(gaze === i ? null : i)
  })
  let touched = false; root.addEventListener('pointerdown', (e) => { touched = e.pointerType === 'touch'; if (touched && gaze !== null && !e.target.closest('.deal')) look3(null) }, true)
  const sideAt = (x, y) => { let best = null, d = phone ? 24 : 36; for (const s of V.me.sides ?? []) for (const c of s.cells) { const [u, v] = sc.px(sc.flat(c), sc.UP), k = Math.hypot(u - x, v - y); if (k < d) { d = k; best = s.side } } return best }
  /** row: the one the pointer is in. The others are other futures, where that side means other foes. */
  let litRow = null; const warm = (side, row = null) => { if (side === hot && row === litRow) return; hot = side; litRow = row; left.querySelectorAll('[data-side]').forEach((e) => e.classList.toggle('lit', !!side && (!row || row.contains(e)) && e.dataset.side.split(',').some((n) => side.split(',').includes(n)))); about(); draw() }
  left.addEventListener('pointerover', (e) => { if (drag || e.pointerType === 'touch') return; const r = e.target.closest('.deal'), i = r && Number(r.dataset.deal), k = r && lifted && D[i] && D[i].wheel !== null && legal.find((q) => q.card === lifted && q.to?.wheel === D[i].wheel); if (k) look(k.key); else if (r || gaze !== null) { look(null); look3(i) } if (V.me.sides) warm(e.target.closest('[data-side]')?.dataset.side ?? null, r); if (r) return; const b = e.target.closest('[data-key]:not(:disabled)'); look(b?.dataset.key ?? null) })
  left.addEventListener('pointerleave', (e) => { if (drag || e.pointerType === 'touch') return; cool = false; warm(null); look(null); look3(null) })
  hand.addEventListener('pointerdown', (e) => {
    const c = e.target.closest('.card'); if (!c || c.classList.contains('fixed') || e.button > 0) return
    e.preventDefault(); whose = null; if (gaze !== null) look3(null)
    const r = c.getBoundingClientRect(); drag = { uid: c.dataset.uid, el: c, x: e.clientX, y: e.clientY, dx: e.clientX - r.x, dy: e.clientY - r.y, w: r.width, moved: false, was: lifted === c.dataset.uid, id: e.pointerId }; root.setPointerCapture(e.pointerId)
  })
  root.addEventListener('pointermove', (e) => {
    if (drag && e.pointerId === drag.id) {
      if (!drag.moved) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return; drag.moved = true; lifted = null; if (!drag.ship) { ghost.innerHTML = drag.el.outerHTML; ghost.style.width = `${drag.w}px`; ghost.classList.add('on'); drag.el.classList.add('away') } draw() }
      const t = under(e.clientX, e.clientY); if (drag.ship) { look(t?.key ?? null); return }
      ghost.style.transform = `translate(${e.clientX - drag.dx}px,${e.clientY - (phone ? drag.dy + 70 : drag.dy)}px)`; ghost.classList.toggle('over', !!(t?.key || t?.pick)); look(t?.key ?? null); tell(t); return
    }
    if (lifted && !busy && e.pointerType !== 'touch') { if (!e.target.closest('.tb-left')) { const t = under(e.clientX, e.clientY); look(t?.key ?? null); tell(t) } return }
    if (!busy && e.pointerType !== 'touch') { const k = e.target.closest?.('.tag [data-key]:not(:disabled)')?.dataset.key ?? null; if (k) { focus = null; look(k); return } if (peek && !e.target.closest('.tb-left')) look(null) }
    if (V.ships?.length && !busy && e.pointerType !== 'touch') root.style.cursor = e.target === canvas && sendable(ship(whoAt(e.clientX, e.clientY))) ? 'grab' : ''
    if (V.me.sides && !busy && e.pointerType !== 'touch') { const on = e.target === canvas ? sideAt(e.clientX, e.clientY) : null; if (on) focus = null; warm(on); root.style.cursor = on && legal.some((k) => k.to?.side === on && !k.card) ? 'pointer' : ''; if (on) return }
    if (e.pointerType === 'touch' || busy || (e.target !== canvas && !e.target.closest('.tag'))) { if (focus && !busy && e.target !== canvas) point(null); return }
    point(whoAt(e.clientX, e.clientY))
  })
  const partAt = (q) => { const [x, z] = sc.flat(V.me.at), f = sc.face(V.me.face), [a, c] = q.on; return [x + (Math.cos(f) * a - Math.sin(f) * c) * sc.S, z + (Math.sin(f) * a + Math.cos(f) * c) * sc.S] }
  const whoIs = (uid) => (ship(uid) ? uid : null)
  const whoAt = (x, y) => { const on = words.parts ? (V.me.parts ?? []).findIndex((q) => { const [u, v] = sc.px(partAt(q), sc.UP); return Math.hypot(u - x, v - y) < (phone ? 22 : 26) }) : -1; if (on >= 0) return `part:${on}`
    let best = null, d = phone ? 40 : 34; for (const b of [...bodies(V), ...(V.comes ?? []).filter((q) => q.id)]) for (const c of b.cells) { const [u, v] = sc.px(sc.flat(c), b.id === 'me' ? sc.UP : 0), k = Math.hypot(u - x, v - y) - (b.id === 'me' ? 0 : 6); if (k < d) { d = k; best = b.id } } return best }
  function point(id) { if (id === focus) return; focus = id; about(); draw() }
  const drop = (e) => {
    if (!drag || e.pointerId !== drag.id) return
    const d = drag, held = d.moved && e.type === 'pointerup', on = held ? under(e.clientX, e.clientY) : null, near = held && !on && e.clientY < hand.getBoundingClientRect().top - 10 ? under(e.clientX, e.clientY, 1e4) : null // dropped where no place is: the nearest one says why, or what the card goes on
    if (d.ship) { drag = null; if (on?.key) { peek = null; press(on.key); return } peek = null; lifted = d.moved || d.was ? null : d.uid; cost(); way(); draw(); return }
    const t = near?.pts ? { goes: true, why: cards[[...V.hand, ...(V.fleet ?? [])].find((c) => c.uid === d.uid)?.id]?.goes, at: near.cells?.[0] ?? V.me.at } : on ?? near; no = null; drag = null; ghost.classList.remove('on', 'over'); d.el.classList.remove('away')
    if (t?.why) stays(t)
    else if (t?.pick) return choose(t.pick, d.uid)
    else if (t?.key) { peek = null; gaze = null; press(t.key); return }
    if (gaze !== null) look3(null)
    peek = null; lifted = d.moved || d.was ? null : d.uid; hand.querySelectorAll('.card').forEach((c) => c.classList.toggle('up', c.dataset.uid === lifted)); cost(); way(); draw()
  }
  root.addEventListener('pointerup', drop); root.addEventListener('pointercancel', drop)
  canvas.addEventListener('pointerdown', (e) => {
    if (skip()) return
    if (!lifted) hurry()
    // The second press is the place of a lifted card. With none lifted, a press on a side that is ready tells it to fire, and the next one to hold.
    // A press on a ship of hers picks it up and sends nothing: it goes when it is let go over a place, or with a second press.
    const mine = ship(whoAt(e.clientX, e.clientY)); if (sendable(mine) && mine.id !== whoIs(lifted) && !(lifted && under(e.clientX, e.clientY)?.key)) { whose = null; hand.querySelectorAll('.up').forEach((c) => c.classList.remove('up')); lifted = null; drag = { uid: mine.id, ship: true, x: e.clientX, y: e.clientY, moved: false, was: false, id: e.pointerId }; focus = mine.id; root.setPointerCapture(e.pointerId); about(); draw(); return }
    if (lifted) { const t = under(e.clientX, e.clientY); if (t?.why) { if (!no) { stays(t); draw() } return } if (t?.pick) return choose(t.pick, lifted); if (t) { press(t.key); return } } // under a mouse the reason stands there already
    else if (V.me.sides) { const on = sideAt(e.clientX, e.clientY), k = on && legal.find((q) => q.to?.side === on && !q.card); if (e.pointerType === 'touch') { hot = on; about() } if (k) { press(k.key); return } if (on) { draw(); return } }
    if (lifted) { lifted = null; hand.querySelectorAll('.up').forEach((c) => c.classList.remove('up')); draw() } if (e.pointerType === 'touch') point(whoAt(e.clientX, e.clientY))
  })
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key.toUpperCase()
    if (k === 'ESCAPE') { if (!panel.hidden) { if (!rules.over(S)) panel.hidden = true } else if (lifted) { lifted = null; look(null); dress(); draw() } else menu(); return }
    if (!panel.hidden) return
    if (k === ' ') { e.preventDefault(); if (!skip()) hurry(); return } if (k === 'Z' || k === 'BACKSPACE') return undo(); if (k === 'M') return does.sound()
    const n = Number(k); if (n >= 1 && n <= row.length) { const uid = row[n - 1].uid; if (!V.hand.some((c) => c.uid === uid)) return; lifted = lifted === uid ? null : uid; peek = null; dress(); draw(); return }
    if (lifted && ['ARROWLEFT', 'ARROWRIGHT', 'TAB'].includes(k)) { e.preventDefault(); const all = spots().filter((t) => t.key), i = all.findIndex((t) => t.key === peek?.key); if (all.length) look(all[(i + (k === 'ARROWLEFT' ? all.length - 1 : 1) + (i < 0 && k === 'ARROWLEFT' ? 1 : 0)) % all.length].key); return }
    if (k === 'ENTER') { e.preventDefault(); if (lifted) { if (peek) press(peek.key); return } return does.end() }
    const o = standing.find((q) => keyOf(q) === k); if (o) press(o.key)
  })

  function layout() { const w = innerWidth, h = innerHeight; sc.resize(w, h, wide ? (phone ? [126, 36, w, h - 106] : [476, 62, w, h - 168]) : rules.OPEN ? (phone ? [118, 24, w - 118, h - 92] : [236, 40, w - 190, h - 202]) : phone ? [118, 30, w - 118, h - 92] : [236, 58, w - 236, h - 178]); for (const e of tags.children) place(e); if (S) draw() }
  addEventListener('resize', layout)
  const beat = pulse(); for (const e of ['pointermove', 'pointerdown', 'keydown']) addEventListener(e, beat.stir, true)
  const tick = async (t) => {
    requestAnimationFrame(tick); const steps = beat.steps(t, busy || plays > 0 || !sc.still || going || !!meter); if (!steps.length) return
    let moved = false; meter?.before(t); for (const [i, dt] of steps.entries()) { if (i) for (let k = 0; k < 9; k++) await null /* whoever waited for that step begins the next thing now, and not a picture later */; if (S && sc.tick(dt, i === steps.length - 1)) moved = true }
    shown = true
    if (moved) { for (const e of tags.children) place(e); if (V.me.sides && !busy) apart() /* with the picture, and not when it has come to rest */; going = true } else if (going) { going = false; options.rests?.(api); aside() } meter?.after()
  }
  const api = { draw, look: look3, begin, press, keys: () => (rules.over(S) ? [] : rules.legal(S).map((k) => k.key)), undo, skip, menu, open, get state() { return S }, get seen() { return V }, get sides() { return now }, get over() { return peek?.key ?? null }, get busy() { return busy }, get swings() { return swings }, get guided() { return !!guide }, get loud() { return loud }, get voyage() { return trip }, embark, opening, dawn: () => options.dawn?.(api), get road() { return road }, choice, scene: sc, spots, root, tag, fly, outline }
  const was = options.state ? null : paused(); if (was) { const { ship, ...rest } = was.choice; Object.assign(choice, rest); trip = was.trip ?? null }
  const meter = /speed/.test(location.hash) ? speed(root, canvas, sc, api) : null
  begin(options.state ?? was?.S); if (rules.ROAD && !options.state) { road = makeRoad(api, rules, words); road.open() } requestAnimationFrame(tick)
  const pic = ([id, w]) => w.pic ?? id, fine = Math.min(2, Math.max(1.5, devicePixelRatio)); let shown = false
  api.faces = faces({ draw: sc.cards.draw, size: [196 * fine, 172 * fine].map(Math.round), all: [...Object.entries(cards), ...Object.entries(words.parts ?? {})].map(pic), first: () => road?.pics() ?? [...(V.hand ?? []), ...(V.fleet ?? [])].map((c) => cards[c.id]?.pic ?? c.id), may: () => shown && !busy && !plays && sc.still })
  if (/wall/.test(location.hash)) options.dawn(api); else if (/look/.test(location.hash)) opening(true); return api
}
