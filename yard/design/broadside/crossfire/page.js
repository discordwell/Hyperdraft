// The hand on the board: dragging, previews, undo, the play-out of a turn, cards and buttons. Every rule is in rules.mjs.
import * as T from './rules.mjs'
import { V, init, fit, P, PC, sync, clear, read, aim, drop, spawn, thing, boom, pop, beam, frame, rgba } from './view.js'
import { HUE } from './ships.js'
import { GLYPH, ART } from './glyphs.js'
import { wreck } from './ships.js'
import { sfx, sound } from './sound.js'

const root = document.getElementById('root'), $ = (id) => document.getElementById(id)
init(root)
root.insertAdjacentHTML('beforeend', `<div id="stage"></div><div id="hp" class="lg"></div><div id="badges"></div><div id="turn" class="lg"></div>
<button id="menub" aria-label="Menu"><i></i></button><div id="menu"></div><div id="power"><div id="steps"></div><div id="orbs"></div></div><div id="hand"></div>
<div id="right"><button id="undo">Undo</button><button id="end"></button></div><div id="tip"></div><div id="fin"></div>`)
const stage = $('stage'), BUILD = { starter: '#4a5a8c', strings: '#c23b78', guns: '#c9812a', prow: '#1f86a8', bridge: '#6a4bc4' }
const G = { s: null, hist: [], fight: 'hard', deck: 'starter', seed: 1 + Math.floor(Math.random() * 9999), sel: null, prev: null, play: null, seen: 0 }
try { Object.assign(G, JSON.parse(localStorage.getItem('crossfire') || '{}')) } catch { /* private window */ }
{ const q = new URLSearchParams(location.hash.slice(1)); for (const k of ['fight', 'deck']) if (q.get(k)) G[k] = q.get(k); if (q.get('seed')) G.seed = +q.get('seed') }

// ---------------------------------------------------------------- a fight
function begin() {
  clear(); G.play = null; V.busy = false; V.flag = false
  try { localStorage.setItem('crossfire', JSON.stringify({ fight: G.fight, deck: G.deck })) } catch { /* private window */ }
  G.s = T.start({ seed: G.seed, fight: G.fight, deck: T.DECKS[G.deck] }); G.hist = []; G.sel = null; G.prev = null; G.fresh = true
  $('fin').className = ''; V.fade = 0
  refresh(true)
}
const canUndo = () => G.hist.length > 0 && !G.play && !T.over(G.s)
function undo() { if (!canUndo()) return; G.s = G.hist.pop(); G.sel = null; G.prev = null; sfx('undo'); refresh(true) }

// ---------------------------------------------------------------- what is on the board: the state, or what it would be
function refresh(hand) {
  const s = G.prev ? G.prev.state : G.s, done = T.over(s)
  V.state = s; V.shown = null; sync(s, !!G.prev)
  V.plan = done ? null : read(s); V.flag = done === 'won'
  V.quick = !!G.prev
  V.now = null; V.marks = null; V.arcs = null; V.from = null
  if (G.prev) {
    const all = new Map([['you', { c: G.s.you.c, h: G.s.you.h, k: 'you', way: [G.s.you.c] }], ...G.s.foes.map((f) => [f.i, { c: f.c, h: f.h, k: f.k, way: [f.c] }])]), moved = new Set()
    for (const e of G.prev.events) if (all.has(e.who) && (e.e === 'go' || e.e === 'turn')) { moved.add(e.who); if (e.e === 'go') all.get(e.who).way.push(e.c) } else if (e.e === 'trade') { moved.add('you'); moved.add(e.who) }
    V.from = [...moved].map((k) => all.get(k))
  }
  if (G.prev) { V.now = new Map(); for (const e of G.prev.events) if (e.e === 'hurt' && e.who !== 'you') { const o = V.now.get(e.who) || { n: 0 }; o.n += e.n; o.side = o.side == null ? e.side : o.side === e.side ? e.side : 1; V.now.set(e.who, o) } else if (e.e === 'die' && V.now.get(e.who)) V.now.get(e.who).dies = true }
  const k = G.sel?.card, gun = k && /broadside|both|snap|chain|ports|echo/.test(k), abeam = k && /abeam/.test(T.CARDS[k].text)
  if (G.sel?.ship || gun || abeam || V.hover?.id === 'you' || k && T.CARDS[k].moves) {
    const y = s.you; V.arcs = { c: y.c, h: y.h, r: k === 'snap' ? 1 : k === 'tow' ? 5 : T.reach(s) }
    V.marks = s.foes.filter((f) => T.FOES[f.k].hp > 1 && T.dist(y.c, f.c) <= V.arcs.r && (T.arcOf(y.c, y.h, f.c) & 1)).map((f) => ({ id: f.i, k: [0, 1, 2, 1][T.sideOf(f.c, f.h, y.c)] }))
  }
  V.sides = G.sel ? new Set(G.sel.ship || T.CARDS[k]?.moves ? ['you'] : gun ? s.foes.map((f) => f.i) : []) : null
  hud(s)
  if (hand) cards()
}
const heart = '<svg viewBox="0 0 40 40"><path d="M20 37 5 28V9l15-6 15 6v19Z" fill="#2fd3c0" stroke="#0a1238" stroke-width="3" stroke-linejoin="round"/><path d="M20 9v22M11 19h18" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>'
const free = () => T.STEPS + (G.s.arts.includes('wheel') ? 1 : 0)
function hud(s) {
  const now = Math.max(0, G.play ? G.play.hp : s.you.hp), to = V.plan ? V.plan.health : now
  $('hp').innerHTML = heart + `<span>${now}</span>` + (G.play || T.over(s) ? '' : to === now ? '<span class="same">✓</span>' : `<span class="to ${to > now ? 'up' : to <= 0 ? 'dead' : ''}"><span class="arr">▶</span>${to}</span>`)
  const E = $('end'); E.disabled = !!G.play || !!T.over(s); E.className = to >= now ? 'safe' : ''; E.innerHTML = `<span>End turn</span><small>${G.play ? '…' : T.over(s) ? '&nbsp;' : to === now ? 'no harm' : to <= 0 ? 'you die' : `${now} ▶ ${to}`}</small>`
  $('undo').disabled = !canUndo()
  $('turn').textContent = 'Turn ' + s.turn
  const e0 = G.s.en, e1 = s.en, st0 = G.s.steps, st1 = s.steps, max = Math.max(3, e0)
  $('orbs').innerHTML = Array.from({ length: max }, (_, i) => `<div class="orb ${i >= e0 ? 'off' : i >= e1 ? 'pay' : ''}"></div>`).join('')
  const chev = '<path d="M3 24 21 4 39 24 21 17Z"/>', base = free()
  $('steps').innerHTML = Array.from({ length: Math.max(base, st0) }, (_, i) => `<svg viewBox="0 0 42 28" class="stepi ${i >= st0 ? 'off' : i >= st1 ? 'pay' : ''}">${chev}</svg>`).join('')
  const u = s.up, on = []
  if (u.grudge) on.push(['blood', u.feud ? '+' + u.feud : '']); if (u.looters) on.push(['looters', '']); if (u.drill || u.gun) on.push(['drill', u.gun ? '+' + u.gun : '']); if (u.top) on.push(['top', u.top > 1 ? u.top : '']); if (u.keel) on.push(['keel', '']); if (u.echo) on.push(['echo', u.echo > 1 ? u.echo : ''])
  const html = s.arts.map((a) => `<div class="badge" data-art="${a}"><svg viewBox="0 0 32 32">${ART[a]}</svg></div>`).join('') + on.map(([c, n]) => `<div class="badge on" data-card="${c}"><svg viewBox="0 0 100 56">${GLYPH[c]}</svg>${n ? `<b class="lg">${n}</b>` : ''}</div>`).join('')
  if (G.badges !== html) $('badges').innerHTML = G.badges = html
}

// ---------------------------------------------------------------- cards in hand
let els = []
function cards() {
  const s = G.s, ok = new Set(T.legal(s, true).map((a) => a.card)), n = s.hand.length, phone = V.phone
  const L = phone ? 78 : 256, R = phone ? 96 : 250, avail = innerWidth - L - R, gap = phone ? 5 : 12, w = Math.min(phone ? 112 : 160, avail / Math.max(1, n) - gap)
  const st = $('hand').style; st.setProperty('--w', w + 'px'); st.setProperty('--ch', (phone ? 106 : 196) + 'px'); st.setProperty('--th', (phone ? 19 : 34) + 'px'); st.setProperty('--gh', (phone ? 30 : Math.min(78, w * 0.54)) + 'px'); st.setProperty('--cs', (phone ? 22 : 36) + 'px')
  st.setProperty('--nf', (phone ? Math.min(16, w * 0.16) : Math.min(25, w * 0.165)) + 'px'); st.setProperty('--tf', (phone ? Math.max(8.4, Math.min(10.8, w * 0.108)) : Math.max(12, Math.min(15.5, w * 0.1))) + 'px')
  const old = els; els = []
  s.hand.forEach((id, i) => {
    const C = T.CARDS[id], j = old.findIndex((e) => e && e.dataset.id === id); let d = old[j]
    if (d) old[j] = null; else {
      d = document.createElement('div'); d.dataset.id = id; d.style.setProperty('--c', BUILD[C.build])
      d.innerHTML = `<div class="cost ${C.cost ? '' : 'free'}">${C.cost}</div><div class="top"><span>${C.name}</span></div><span class="key lg"></span><svg viewBox="0 0 100 56">${GLYPH[id]}</svg><p>${C.text}</p>${C.lasting || C.once ? `<span class="tag">${C.lasting ? 'Lasting' : 'Once'}</span>` : ''}`
      d.style.left = L + (avail - n * (w + gap) + gap) / 2 + i * (w + gap) + 'px'; d.style.transform = 'translateY(150px)'; d.style.opacity = 0; $('hand').append(d); d.addEventListener('pointerdown', (e) => cardDown(e, d)); d.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !G.sel) d.classList.add('up') }); d.addEventListener('pointerleave', () => d.classList.remove('up'))
      d.getBoundingClientRect()
    }
    d.querySelector('.key').textContent = (i + 1) % 10; d.dataset.i = i
    d.className = 'card' + (ok.has(id) ? '' : ' no'); d.style.opacity = 1; d.style.transform = ''; d.style.left = L + (avail - n * (w + gap) + gap) / 2 + i * (w + gap) + 'px'; d.style.zIndex = ''
    els.push(d)
  })
  for (const d of old) if (d) { d.style.opacity = 0; d.style.transform = 'translateY(-60px) scale(.7)'; d.style.pointerEvents = 'none'; setTimeout(() => d.remove(), 220) }
}

// ---------------------------------------------------------------- choosing: a card or the ship is held, and each choice has a place on the board
// sel: { card, i } or { ship: true }, with list: every choice, each with its spot on the screen.
function choose(sel) {
  if (G.play) hurry()
  if (T.over(G.s)) return
  drop_()
  const list = T.legal(G.s, true).filter((a) => sel.ship ? a.kind === 'move' : a.card === sel.card)
  if (!list.length) { els[sel.i]?.classList.add('nope'); setTimeout(() => els[sel.i]?.classList.remove('nope'), 320); sfx('no'); return }
  for (const a of list) if (a.t.side != null) a.side = a.t.side
  G.sel = { ...sel, list }; V.snap = null; marks(); V.hover = null; tip()
  if (sel.card) els[sel.i]?.classList.add('sel')
  sfx('take'); refresh()
  if (list.length === 1 && !sel.ship) snap(list[0])
}
// At most about 15 marks: what is free or costs 1 power, or one for each hex, and every heading in the hex under the hand.
// All that can be reached is one quiet outline.
function marks() {
  const S = G.sel; if (!S || S.list.length === 1 && !S.ship) { V.anchors = V.zone = null; return }
  const ends = S.list[0].h != null, spots = S.list[0].t.c != null, sn = V.snap
  V.zone = ends ? [...new Set(S.list.filter((a) => a.ram == null).map((a) => a.c))] : spots ? S.list.map((a) => a.t.c) : null
  if (!ends) { V.anchors = spots ? (sn ? [sn] : []) : S.list; return }
  const seen = new Set(), few = S.list.filter((a) => S.ship ? a.t.order.length <= (G.s.steps > 1 ? G.s.steps : G.s.steps + 1) : a.ram != null || !seen.has(a.c) && seen.add(a.c))
  V.anchors = sn ? [...few.filter((a) => a.c !== sn.c || a.ram != null), ...S.list.filter((a) => a.c === sn.c && a.ram == null), ...(sn.ram != null && !few.includes(sn) ? [sn] : [])] : few
}
function drop_() { for (const e of els) e.classList.remove('sel', 'up'); G.sel = null; G.prev = null; V.anchors = V.snap = V.tether = V.zone = null }
function cancel() { if (!G.sel) return; drop_(); refresh() }
const near = (x, y) => {
  const S = G.sel; if (!S) return null
  if (S.list.length === 1 && !S.ship) return S.list[0]
  let best = null, bd = 1e9
  for (const a of S.list) { const [p, q] = P(...a.at), d = Math.hypot(p - x, (q - y) * 1.25); if (d < bd) { bd = d; best = a } }
  const C = S.card && T.CARDS[S.card], lim = best.side != null || best.t.d != null && best.t.foe == null ? 1e9 : best.t.foe != null ? 1.5 : 1.15
  if (S.ship) { const [p, q] = PC(G.s.you.c); if (Math.hypot(p - x, q - y) < V.unit * 0.2) return null; return bd < V.unit * 2.6 ? best : null }
  return bd < V.unit * lim + (V.phone ? 26 : 0) ? best : null
}
function snap(a) {
  if (V.snap === a && (a == null) === (G.prev == null)) return
  V.snap = a; G.prev = a ? T.step(G.s, a) : null; marks()
  if (a) sfx('tick')
  refresh()
}
function commit(a) {
  const { state, events } = T.step(G.s, a), was = G.s
  if (events.some((e) => e.e === 'draw')) G.hist = []; else G.hist.push(was)
  G.fresh = false; drop_(); G.s = state; act(events, was)
  refresh(true)
  if (T.over(state)) setTimeout(finish, 900)
}

// ---------------------------------------------------------------- hands: mouse, finger, keys
let press = null
const shipAt = (x, y) => { let best = null, bd = Math.max(V.unit * 0.85, 26); for (const e of V.ents.values()) { if (e.gone || e.lost) continue; const [p, q] = P(...T.px(e.c), 0.15), d = Math.hypot(p - x, q - y) - (e.id === 'you' ? 4 : 0); if (d < bd) { bd = d; best = e } } return best }
const eye = (e) => e.pointerType === 'mouse' ? [e.clientX, e.clientY] : [e.clientX, e.clientY - 34]
function cardDown(e, d) {
  e.preventDefault(); e.stopPropagation(); sound()
  if (G.play) { hurry(); return }
  const id = d.dataset.id, i = +d.dataset.i, again = G.sel?.i === i && G.sel.card
  if (!again) choose({ card: id, i })
  if (!G.sel) return
  press = { card: true, again, x: e.clientX, y: e.clientY, moved: false }
}
stage.addEventListener('pointerdown', (e) => {
  e.preventDefault(); sound(); $('menu').classList.remove('open')
  if (G.play) { hurry(); return }
  if (T.over(G.s)) return
  const x = e.clientX, y = e.clientY, who = shipAt(x, y)
  if (G.sel) { const a = near(x, y); press = { aim: true, x, y, moved: false }; if (a) snap(a); else if (who?.id === 'you' && !G.sel.ship) { choose({ ship: true }); press = { ship: true, x, y } } return }
  if (who?.id === 'you') { choose({ ship: true }); press = { ship: true, x, y, moved: false }; stage.className = 'hold'; return }
  look(who, x, y); press = null
})
addEventListener('pointermove', (e) => {
  const x = e.clientX, y = e.clientY
  if (press) {
    if (Math.hypot(x - press.x, y - press.y) > 7) press.moved = true
    if (!press.moved || !G.sel) return
    if (press.ship) { const [p, q] = PC(G.s.you.c), k = e.pointerType === 'mouse' ? 1 : 1.35; snap(near(p + (x - press.x) * k, q + (y - press.y) * k)); return }
    const [a, b] = eye(e), top = innerHeight - (V.phone ? 112 : 214)
    if (press.card) { V.tether = null; if (y < top) { const c = near(a, b); snap(c); const r = els[G.sel.i].getBoundingClientRect(), t = c ? P(...c.at) : [a, b]; V.tether = [[r.x + r.width / 2, r.y], t] } else snap(null); return }
    snap(near(a, b)); return
  }
  if (e.pointerType !== 'mouse' || G.play) return
  if (e.target !== stage) { if (V.hover) look(null); badge(e); return }
  if (tipEl.dataset.b) { delete tipEl.dataset.b; tip() }
  if (G.sel) { snap(near(x, y)); if (G.sel.card) { const r = els[G.sel.i].getBoundingClientRect(); V.tether = [[r.x + r.width / 2, r.y], V.snap ? P(...V.snap.at) : [x, y]] } return }
  look(shipAt(x, y), x, y)
})
addEventListener('pointerup', (e) => {
  const p = press; press = null; stage.className = ''
  if (!p || !G.sel) return
  if (p.moved || p.aim) { if (V.snap) commit(V.snap); else cancel(); return }
  if (p.card && p.again) { if (V.snap && G.sel.list.length === 1) commit(V.snap); else cancel() }     // a second tap on the same card
})
addEventListener('pointercancel', () => { press = null; cancel() })
addEventListener('keydown', (e) => {
  if (e.repeat || e.ctrlKey || e.metaKey) return
  sound()
  const k = e.key.toLowerCase()
  if (G.play) { hurry(); return }
  if (k === 'escape') { $('menu').classList.remove('open'); cancel() } else if (k === 'z' || k === 'u' || k === 'backspace') { cancel(); undo() } else if (k === 'e' || k === ' ' || k === 'enter') { e.preventDefault(); if (G.sel && V.snap) commit(V.snap); else if (!T.over(G.s)) end(); else if ($('fin').className) begin() } else if (k === 's') choose({ ship: true })
  else if (/^\d$/.test(k)) { const i = (+k + 9) % 10; if (i < G.s.hand.length) { if (G.sel?.i === i && V.snap) commit(V.snap); else if (G.sel?.i === i) cancel(); else choose({ card: G.s.hand[i], i }) } }
})
$('end').onclick = () => { sound(); if (G.play) hurry(); else end() }
$('undo').onclick = () => { sound(); cancel(); undo() }

// ---------------------------------------------------------------- looking: hover or press a thing
const SIDE = ['bow ×½', '', 'stern ×2', '']
const says = { lane: 'Hits the first thing ahead of it.', sides: 'Hits everything on both its sides.', ring: 'Hits everything two hexes away. Beside it is safe.', blast: 'Hits everything in a patch ahead of it.', track: 'Its line follows you. It hits the first thing in the way.', wide: 'Hits everything in a broad band ahead.', launch: 'Sets two torpedoes loose.', mend: 'Mends 5 on whatever is beside it, you too.' }
const nameOf = (i) => i === 'you' ? 'You' : i == null ? 'Crash' : (G.s.foes.find((f) => f.i === i) ? T.FOES[G.s.foes.find((f) => f.i === i).k].name : 'Torpedo')
const work = (hits) => hits.map((h) => `<div class="n"><span>${nameOf(h.by)}${h.how === 'bump' ? ' crash' : ''} ${h.base}${SIDE[h.side] ? ', ' + SIDE[h.side] : ''}${h.stopped ? `, shield ${h.stopped}` : ''}</span><i>−${h.n}</i></div>`).join('')
function look(e, x, y) {
  const id = e && e.id
  if ((V.hover?.id ?? null) === (id ?? null)) { if (e) place(x, y); return }
  V.hover = e ? { id, foe: id === 'you' ? null : id } : null
  stage.className = id === 'you' ? 'grab' : ''
  refresh()
  if (!e) return tip()
  if (id === 'you') { const w = V.plan?.you.hits.length ? '<hr>' + work(V.plan.you.hits) : ''; return tip(`<b style="color:${HUE.you}">Your ship</b>Drag it. ${free() > 1 ? 'Two steps are' : 'One step is'} free, each step more costs 1 power.<br>Abeam: on either side of you, up to ${T.reach(G.s)} away.${w}`, x, y) }
  const f = G.s.foes.find((q) => q.i === id); if (!f) return tip()
  const K = T.FOES[f.k], o = V.plan?.foes.get(id), row = (n, s) => `<div>${n ? `<b style="display:inline;font-size:21px">${n}</b> ` : ''}${s}</div>`
  tip(`<b style="color:${HUE[f.k]}">${K.name}</b>${T.gunsOf(f).map((g) => row(g.t === 'mend' || g.t === 'launch' ? 0 : g.d + (f.z || 0), says[g.t])).join('')}${K.ram ? row(K.ram, 'Runs into whatever is in its way.') : ''}${f.z ? `<br>Hot: ${f.z} more, until it hits a ship.` : ''}${o?.hits.length ? '<hr>' + work(o.hits) : ''}`, x, y)
}
const tipEl = $('tip')
function tip(html, x, y) { if (!html) { tipEl.style.display = 'none'; return } tipEl.innerHTML = html; tipEl.style.display = 'block'; place(x, y) }
function place(x, y) { const w = tipEl.offsetWidth, h = tipEl.offsetHeight, u = V.unit; tipEl.style.left = (x + u * 1.1 + w > innerWidth ? Math.max(6, x - u * 1.1 - w) : x + u * 1.1) + 'px'; tipEl.style.top = Math.max(6, Math.min(innerHeight - h - 6, y - h / 2)) + 'px' }
function badge(e) {
  const b = e.target.closest?.('.badge,#hp,#power'); if (!b) { if (tipEl.dataset.b) { delete tipEl.dataset.b; tip() } return }
  tipEl.dataset.b = 1; const r = b.getBoundingClientRect(), x = r.right - V.unit + 8, y = r.y + r.height / 2
  if (b.dataset.art) { const a = T.ARTIFACTS[b.dataset.art]; tip(`<b>${a.name}</b>${a.text}`, x, y) } else if (b.dataset.card) { const c = T.CARDS[b.dataset.card]; tip(`<b>${c.name}</b>${c.text}`, x, y) } else if (b.id === 'power') tip(`<b>${free() > 1 ? 'Two free steps' : 'One free step'}, 3 power</b>A step is one hex ahead or one point of turn. Each step more costs 1 power.`, x, y)
  else tip(`<b>If you end the turn now</b>${V.plan?.you.hits.length ? work(V.plan.you.hits) : 'Nothing hits you.'}`, x, y + 60)
}
$('badges').addEventListener('pointerdown', (e) => { badge(e); setTimeout(() => { delete tipEl.dataset.b; tip() }, 2600) }); $('hp').addEventListener('pointerdown', (e) => { badge(e); setTimeout(() => { delete tipEl.dataset.b; tip() }, 2600) })

// ---------------------------------------------------------------- playing it out
const xz = (c) => T.px(c)
// Your own act: the ships already stand where the preview put them, so only the blows are played, quickly.
function act(ev, was) {
  const pos = new Map([['you', was.you.c], ...was.foes.map((f) => [f.i, f.c])]), kind = new Map(was.foes.map((f) => [f.i, f.k])); let t = 0
  const at = (d, fn) => setTimeout(fn, (t + d) * 1000)
  for (const e of ev) {
    if (e.e === 'go') pos.set(e.who, e.c)
    else if (e.e === 'trade') { pos.set(e.who, e.c); pos.set('you', e.you); at(0, () => { boom(...xz(e.c), '#c9a2ff', 0.6); boom(...xz(e.you), '#c9a2ff', 0.6); sfx('swap') }) } else if (e.e === 'gun') { const a = xz(pos.get('you')), b = xz(e.to); at(0, () => { beam(a, b, '#5ff5df', e.how === 'prow' ? 2 : 1); sfx('gun') }); t += 0.05 } else if (e.e === 'back') { const a = xz(pos.get('you')), b = xz(pos.get(e.who)); at(0, () => beam(a, b, '#6fe3ff', 1)) } else if (e.e === 'fire') { const f = { ...e }, k = kind.get(e.who); at(0, () => shotOf(f, k)); t += 0.12 } else hit(e, pos, kind, (fn) => at(0, fn)), e.e === 'hurt' && (t += 0.09)
  }
}
function hit(e, pos, kind, at) {
  if (e.e === 'hurt') { const [x, z] = xz(pos.get(e.who)); at(() => { const m = V.ents.get(e.who); if (m) { m.flash = 1; m.hp = e.hp } if (e.n) pop({ x, z }, '-' + e.n, e.who === 'you' ? '#ff5a74' : e.cross ? '#ffd76a' : '#ffffff', e.side === 2 ? 1.35 : 1); if (e.stopped) pop({ x, z }, '▣' + e.stopped, '#7fe6ff', 0.8); boom(x, z, e.who === 'you' ? '#ff6a7c' : '#ffb25e', e.n > 14 ? 1 : 0.55); V.shake = Math.min(1, V.shake + (e.who === 'you' ? 0.7 : e.n > 14 ? 0.45 : 0.2)); if (e.who === 'you') { if (G.play) { G.play.hp = Math.max(0, e.hp); hud(G.s) } if (V.shown) V.shown.you.sh[e.side] = e.sh } sfx(e.n ? (e.n > 14 ? 'big' : 'hit') : 'shield') }) } else if (e.e === 'die') { const [x, z] = xz(e.c), k = kind.get(e.who); at(() => { boom(x, z, HUE[k] || '#ff7a4a', k === 'dread' ? 3 : 1.6); V.shake = Math.min(1.2, V.shake + 0.5); const m = V.ents.get(e.who); if (m) m.lost = true; if (G.play && e.wreck) thing('w' + e.c, () => wreck(e.c), e.c); sfx('die') }) } else if (e.e === 'bump') { const [x, z] = xz(pos.get(e.who)); at(() => { boom(x + T.DIRV[e.d][0] * 0.85, z + T.DIRV[e.d][1] * 0.85, '#ffe2a0', 0.8); V.shake = Math.min(1, V.shake + 0.35); sfx('bump') }) } else if (e.e === 'shield') at(() => sfx('shield')); else if (e.e === 'flare') { const [x, z] = xz(e.c); at(() => { boom(x, z, '#ffe27a', 2.4); sfx('flare') }) } else if (e.e === 'mine') { const [x, z] = xz(e.c); at(() => boom(x, z, '#7ff7ff', 1.6)) } else if (e.e === 'mend') at(() => { const m = V.ents.get(e.who); if (m) { m.hp = e.hp; pop(m, '+' + e.n, '#8affc9') } }); else if (e.e === 'grow') at(() => sfx('grow'))
}
function shotOf(e, k) {
  const col = HUE[k] || '#fff', a = xz(e.c), cells = e.cells
  V.firing.push({ cells, col, t: 0, life: 0.42 }); sfx('fire')
  if (!cells.length) return
  if (e.t === 'lane' || e.t === 'track') beam(a, xz(cells.at(-1)), col, 1.5)
  else if (e.t === 'wide') { beam(a, xz(cells[Math.min(8, cells.length - 1)]), col, 5) } else if (e.t === 'sides') for (const c of cells) if (T.dist(e.c, c) >= 2) beam(a, xz(c), col, 0.6)
  if (e.t === 'blast') { const [x, z] = cells.reduce((p, c) => [p[0] + xz(c)[0] / cells.length, p[1] + xz(c)[1] / cells.length], [0, 0]); boom(x, z, col, 2) }
  if (e.t === 'ring') V.sparks.push({ x: P(...a)[0], y: P(...a)[1], vx: 0, vy: 0, t: 0, life: 0.5, ring: 3.6, col })
}
// The end of the turn: everyone's course, nearly together; then the guns, one after another, so that each hit is seen where and why.
function end() {
  if (G.play || T.over(G.s)) return
  cancel(); look(null)
  const was = G.s, { state, events } = T.step(was, { key: 'end', kind: 'end' }), cues = [], pos = new Map([['you', was.you.c], ...was.foes.map((f) => [f.i, f.c])]), kind = new Map(was.foes.map((f) => [f.i, f.k]))
  let t = 0.05, who = null, start = 0, bumped = false, guns = false
  const cue = (at, fn) => cues.push({ at, fn })
  for (const e of events) {
    if (e.e === 'go' || e.e === 'turn') {
      if (e.who !== who && !e.pushed) { t = bumped ? t + 0.1 : who == null ? t : Math.max(start + 0.16, 0); start = t; who = e.who; bumped = false } else t += 0.15
      if (e.e === 'go') pos.set(e.who, e.c)
      const { who: w, c, h } = e; cue(t, () => { const m = V.ents.get(w); if (m) aim(m, c ?? m.c, h); if (e.e === 'go' && Math.random() < 0.5) sfx('sail') })
      last = Math.max(last, t)
    } else if (e.e === 'bump') { t += 0.12; bumped = true; hit(e, pos, kind, (fn) => cue(t, fn)); last = Math.max(last, t) } else if (e.e === 'fire') {
      if (!guns) { t = Math.max(t, last) + 0.42; guns = true } else t += 0.3
      const f = e, k = kind.get(e.who); cue(t, () => shotOf(f, k)); t += 0.06; last = t
    } else if (e.e === 'arrive') { kind.set(e.who, e.k); pos.set(e.who, e.c); cue(t + 0.1, () => { const m = spawn(e.who, e.k, e.c, e.h); m.hp = T.FOES[e.k].hp; boom(...xz(e.c), HUE[e.k], 0.8) }) } else if (e.e === 'back') { const a = xz(pos.get('you')), b = xz(pos.get(e.who)); t += 0.08; cue(t, () => beam(a, b, '#6fe3ff', 1.4)) } else if (e.e === 'orders') break
    else { if (e.e === 'hurt' && guns) t += 0.05; hit(e, pos, kind, (fn) => cue(t, fn)); if (e.e === 'hurt') t += 0.05; last = Math.max(last, t) }
  }
  last = Math.max(last, t) + 0.55
  G.play = { cues, t: 0, n: 0, end: last, state, fast: 1, hp: was.you.hp }
  V.busy = true; V.quick = false; V.anchors = null; V.shown = T.copy(was); G.hist = []; sync(was); hud(was); sfx('end')
  last = 0
}
let last = 0
function hurry() { if (G.play) G.play.fast = 6 }
function tick(dt) {
  const p = G.play; if (!p) return
  p.t += dt * p.fast
  while (p.n < p.cues.length && p.cues[p.n].at <= p.t) p.cues[p.n++].fn()
  if (p.n >= p.cues.length && p.t >= p.end) {
    for (const [id, e] of V.ents) if (e.lost) drop(id)
    G.play = null; V.busy = false; G.s = p.state; V.fade = 0
    refresh(true); if (T.over(G.s)) finish()
  }
}
function finish() {
  if (!T.over(G.s)) return
  const won = T.over(G.s) === 'won', f = $('fin'); V.flag = won; refresh(true)
  sfx(won ? 'won' : 'lost')
  f.innerHTML = `<h1>${won ? 'Won' : 'Lost'}</h1>${won && G.fight !== 'boss' ? '<div>The last one strikes its flag.</div>' : ''}<div class="nums"><div><b>${G.s.turn}</b>turns</div><div><b>${Math.max(0, G.s.you.max - Math.max(0, G.s.you.hp))}</b>health lost</div></div><div class="row"><button class="alt" id="again">Again</button><button id="next">New fight</button></div>`
  f.className = 'open ' + (won ? '' : 'lost'); $('again').onclick = begin; $('next').onclick = () => { G.seed = 1 + Math.floor(Math.random() * 9999); begin() }
}

// ---------------------------------------------------------------- the corner
function menu() {
  const m = $('menu'), b = (k, id, name) => `<button data-k="${k}" data-v="${id}" class="${String(G[k]) === String(id) ? 'on' : ''}">${name}</button>`
  m.innerHTML = `<h4>Fight</h4><div class="row">${T.FIGHTS.map((f) => b('fight', f.id, f.name)).join('')}</div><h4>Deck</h4><div class="row">${Object.keys(T.DECKS).map((d) => b('deck', d, d[0].toUpperCase() + d.slice(1))).join('')}</div><h4>Seed ${G.seed}</h4><div class="row"><button data-k="seed">New seed</button><button data-k="same">Start over</button><button data-k="mute">Sound ${sfx.off ? 'off' : 'on'}</button></div>`
}
$('menub').onclick = () => { sound(); menu(); $('menu').classList.toggle('open') }
$('menu').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; const { k, v } = b.dataset; if (k === 'mute') { sfx.off = !sfx.off; menu(); return } if (k === 'seed') G.seed = 1 + Math.floor(Math.random() * 9999); else if (k !== 'same') G[k] = v; $('menu').classList.remove('open'); begin() }

function layout() {
  V.phone = innerHeight < 520; document.body.className = V.phone ? 'phone' : ''
  fit(V.phone ? { l: 74, r: innerWidth - 94, t: 6, b: innerHeight - 116 } : { l: 56, r: innerWidth - 56, t: 50, b: innerHeight - 226 })
  if (G.s) refresh(true)
}
addEventListener('resize', layout)
V.firing = []
layout(); begin()
document.fonts?.load('20px "League Gothic"').then(() => refresh(true))
let then_ = performance.now()
// The play-out keeps real time however slowly the machine draws; only the easing is capped.
function loop(now) { const dt = (now - then_) / 1000; then_ = now; tick(Math.min(0.6, dt)); frame(Math.min(0.05, dt)); requestAnimationFrame(loop) }
requestAnimationFrame(loop)
Object.assign(window, { G, T, V, P, PC })
