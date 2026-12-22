// A page to try the crew on: give orders, let turns go by, read the Order Book.
import words from './orders.json'
import book from './book.json'
import { makeSound } from './sound.js'
import { makeCommand, COLORS } from './command.js'
import { fromRules } from './from-rules.mjs'
import { give as order, due } from '../rules/orders.mjs'

const el = (tag, cls, ...kids) => { const n = document.createElement(tag); if (cls) n.className = cls; n.append(...kids.filter((k) => k != null)); return n }
const button = (cls, text, on, title) => { const b = el('button', cls, text); b.type = 'button'; if (title) b.title = title; b.onclick = () => { stopFight(); on() }; return b }
const root = document.getElementById('root'), kept = (() => { try { return JSON.parse(localStorage.getItem('orders.crew')) ?? undefined } catch { return undefined } })()
const SIDED = ['wheel', 'load', 'open', 'fire'], ROW = ['wheel', 'load', 'open', 'fire', 'ahead', 'stop', 'send', 'back', 'hold']

const sound = makeSound({ level: 0.9 }), sea = el('div', 'sea'), strip = el('div', 'strip')
let crew, wide = true, turn = 1, state = { delay: 9, orders: [] }, next = 0, fight = null, mute = false

function mount() {
  const memory = crew?.memory() ?? kept; crew?.dispose()
  sea.classList.toggle('small', !wide); crew = makeCommand(wide ? sea : strip, { words, book, sound, memory, size: wide ? 'large' : 'strip' })
}
const orderOf = (id) => words.orders[id] ?? book.pages.find((p) => p.id === id)
const plateOf = (o) => orderOf(o.id).plate.replace('{side}', o.side ?? '')

function give(id, side) {
  const o = orderOf(id), events = []
  order(state, { id, side, key: `o${next++}` }, o.takes ?? Math.max(1, o.turns), events)
  crew.take(fromRules(events)); list()
}
function nextTurn(more = []) {
  turn++
  const events = [], idle = !state.orders.length; due(state, events)
  crew.take([...fromRules(events), ...more, ...(idle && !more.length ? [{ e: 'report', id: 'quiet' }] : [])]); list(); keep()
}
function keep() { try { localStorage.setItem('orders.crew', JSON.stringify(crew.memory())) } catch { /* a page opened from a disk may have nowhere to keep things */ } }

// --- what is under way
const way = el('ol', 'way'), count = el('span', 'count')
function list() {
  count.textContent = `Turn ${turn}`
  way.replaceChildren(...state.orders.map((o) => { const n = o.in, li = el('li', o.side ?? '', el('span', '', plateOf(o)), el('em', '', o.begun ? 'under way' : 'given')); const pips = el('i', 'pips'); pips.append(...Array.from({ length: n }, () => el('u'))); li.append(pips); return li }))
  if (!state.orders.length) way.append(el('li', 'none', 'Nothing under way. Give an order: the bell goes down now, and it begins next turn.'))
}

// --- the plates
const plates = el('div', 'plates')
for (const id of ROW) {
  const o = words.orders[id]
  if (!SIDED.includes(id)) { plates.append(button('plate', o.plate, () => give(id))); continue }
  const [a, z] = o.plate.split('{side}'), pair = el('div', 'pair'), name = (a + z).replace(/ to $| the {2}|, $/g, (m) => (m.includes('the') ? ' ' : '')).trim()
  pair.append(el('span', '', id === 'fire' ? 'All the stops' : name), ...['port', 'starboard'].map((s) => button(`plate ${s}`, s === 'port' ? 'Port' : 'Starboard', () => give(id, s), o.plate.replace('{side}', s)))); plates.append(pair)
}
const district = () => words.places[(turn * 7 + next * 5) % words.places.length]
let aboard = 0
const REPORTS = [
  ['She is hit', () => ({ id: 'dark', place: district() })], ['Lights back', () => ({ id: 'lit', place: district() })], ['She runs something down', () => ({ id: 'bump' })],
  ['They are picked up', () => { const n = 11 + ((turn * 37) % 190); aboard += n; return { id: 'aboard', n, total: 40000000 + aboard } }], ['A lamp is lit', () => ({ id: 'lamp' })], ['Her last light goes', () => ({ id: 'stopped' })],
]
const happens = el('div', 'happens', el('span', '', 'What happens to her'))
for (const [text, make] of REPORTS) happens.append(button('plain', text, () => crew.take([{ e: 'report', ...make() }])))

const people = el('div', 'people')
const HEAR = { hale: "I've oiled this wheel for forty years. Go on.", marsh: "It'll be cold in the galleries. That's the wind.", orr: "To everyone. This will be loud. It will be over soon.", kit: "I've been flying for ten minutes and it's still you." }
for (const id of Object.keys(HEAR)) { const p = words.people[id]; people.append(el('div', '', el('h3', '', p.name), el('p', '', `${p.post[0].toUpperCase()}${p.post.slice(1)}. Wants ${p.wants}.`), button('plain', 'Hear them', () => { sound.unlock(); sound.voice(p.voice, HEAR[id]) }, HEAR[id]))) }

// --- a fight that plays itself: about a minute, orders given as he gives them, fast and out of turn
const g = (id, side) => ['give', id, side], w = (ms) => ['wait', ms], t = (...reports) => ['turn', reports]
const FIGHT = [g('ahead'), w(2600), g('load', 'port'), w(500), g('wheel', 'starboard'), w(2400), t(), w(3900), g('send'), w(1900), g('open', 'port'), w(1500), t({ id: 'bump' }), w(6200), g('wheel', 'starboard'), w(700), g('fire', 'port'), w(2600), t(), w(8800),
  g('load', 'starboard'), w(1800), t({ id: 'dark', place: 'Rope Walk' }), w(4400), g('hold'), w(700), g('open', 'starboard'), w(1500), t({ id: 'dark', place: 'Lantern Hill' }), w(5600), g('fire', 'starboard'), w(1900), t(), w(8600), g('back'), w(600), g('stop'), w(1900), t(), w(5600), t({ id: 'aboard', n: 212, total: 40000223 }), w(4600), t(), w(3600), ['report', { id: 'lamp' }], w(6500)]
function playFight() {
  if (fight) return stopFight()
  crew.newFight(); state.orders = []; turn = 1; list(); play.textContent = 'Stop the fight'
  const go = (i) => {
    if (i >= FIGHT.length) return stopFight()
    const [kind, a, b] = FIGHT[i]
    if (kind === 'wait') { fight = { timer: setTimeout(() => go(i + 1), a), next: () => { clearTimeout(fight.timer); go(i + 1) } }; return }
    if (kind === 'give') give(a, b); else if (kind === 'turn') nextTurn(a.map((r) => ({ e: 'report', ...r }))); else crew.take([{ e: 'report', ...a }])
    go(i + 1)
  }
  fight = {}; go(0)
}
function stopFight() { if (!fight) return; clearTimeout(fight.timer); fight = null; play.textContent = 'Play a fight' }
const play = el('button', 'plain', 'Play a fight'); play.type = 'button'; play.onclick = playFight
function skip() { crew.skip(); fight?.next?.() }

const voices = el('select', 'plain'); voices.setAttribute('aria-label', 'Voices'); voices.append(...[['all', 'Everybody speaks'], ['few', 'Only what matters'], ['off', 'Words, no voices']].map(([v, text]) => Object.assign(el('option', '', text), { value: v }))); voices.onchange = () => crew.set({ voices: voices.value })
const quiet = button('plain', 'Sound on', () => { mute = !mute; sound.set({ level: mute ? 0 : 0.9 }); quiet.textContent = mute ? 'Sound off' : 'Sound on' }, 'M')
const sizes = button('plain', 'Show it as a strip', () => { wide = !wide; sizes.textContent = wide ? 'Show it as a strip' : 'Show it large'; mount(); crew.set({ voices: voices.value }) }, 'As it would sit in a toy')
const fresh = button('plain', 'New run', () => { crew.newRun(); state.orders = []; turn = 1; list(); keep() }, 'Another captain. Everything may be said again.')

// --- the Order Book
const board = el('canvas', 'board'), page = el('article', 'page'), index = el('nav', 'index'), says = el('p', 'step')
let open = book.pages[0], started = 0
for (const p of book.pages) index.append(Object.assign(button('entry', p.name, () => turnTo(p)), { id: `p-${p.id}` }))
function turnTo(p) {
  open = p; started = performance.now()
  for (const b of index.children) b.classList.toggle('on', b.id === `p-${p.id}`)
  const row = (k, v) => el('p', '', el('b', '', k), ' ' + v)
  const side = p.plate.includes('{side}') ? 'starboard' : undefined
  page.replaceChildren(el('header', '', el('h2', '', p.name), button('plate', p.plate.replace('{side}', side ?? ''), () => give(p.id, side), 'Give this order')), el('p', 'does', p.does), row('How.', p.how), row('Who lives in it.', p.lives), row('What it costs.', p.costs.says), row('Why not always.', p.why), el('blockquote', '', el('span', '', `${words.people[p.first.who].name}, the first time it works`), p.first.says))
}
function drawBoard(now) {
  requestAnimationFrame(drawBoard)
  const S = board.clientWidth; if (!S) return
  const dpr = Math.min(2, devicePixelRatio || 1); if (board.height !== Math.round(S * dpr)) board.width = board.height = Math.round(S * dpr)
  const c = board.getContext('2d'), q = S / 13, F = open.board.frames, MOVE = 1100, REST = 1500, span = F.length * (MOVE + REST) + 700, at = (now - started) % span
  const i = Math.min(F.length - 1, Math.floor(at / (MOVE + REST))), into = Math.min(1, (at - i * (MOVE + REST)) / MOVE), k = i ? into * into * (3 - 2 * into) : 1, a = F[Math.max(0, i - 1)], z = F[i], mix = (u, v) => u + (v - u) * k
  if (says.textContent !== z.says) says.textContent = z.says
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, S, S); c.strokeStyle = '#28525d'; c.lineWidth = 1; c.beginPath()
  for (let n = 0; n <= 13; n++) { c.moveTo(n * q, 0); c.lineTo(n * q, S); c.moveTo(0, n * q); c.lineTo(S, n * q) } c.stroke()
  const mid = (p) => [(p[0] + 0.5) * q, (p[1] + 0.5) * q]
  if (z.anchor && k < 1) { const [mx, my] = mid(z.anchor); c.strokeStyle = COLORS.brass; c.setLineDash([5, 4]); c.beginPath(); c.arc(mx, my, Math.hypot(3, 3) * q, Math.PI * 0.75, Math.PI * (0.75 + 0.5 * k)); c.stroke(); c.setLineDash([]) }
  if (z.signal) { c.fillStyle = 'rgba(255,212,138,.22)'; c.fillRect(5 * q, q, 3 * q, 7 * q) }
  for (const th of open.board.things) {
    const p0 = th.at[Math.max(0, i - 1)], p1 = th.at[i]; if (!p1) continue
    const [x, y] = mid(p0 ? [mix(p0[0], p1[0]), mix(p0[1], p1[1])] : p1), over = th.ends === 'crashed' && i === F.length - 1 ? 1 - 0.75 * k : 1
    c.globalAlpha = over
    if (th.is === 'moon') { c.fillStyle = '#8fa8a8'; c.beginPath(); c.arc(x, y, q * 0.92, 0, 7); c.fill(); c.fillStyle = '#6d898b'; c.beginPath(); c.arc(x + q * 0.3, y - q * 0.2, q * 0.24, 0, 7); c.arc(x - q * 0.35, y + q * 0.35, q * 0.16, 0, 7); c.fill() }
    else if (th.is === 'aim') { c.strokeStyle = COLORS.port; c.lineWidth = 2; c.strokeRect(x - q * 0.32, y - q * 0.32, q * 0.64, q * 0.64) }
    else if (th.is === 'mile') { c.fillStyle = '#4c7f8b'; c.fillRect(x - q * 1.45, y - q * 0.45, q * 2.9, q * 0.9) }
    else { const l = th.is === 'longfoe' ? 1.45 : 0.4; c.fillStyle = '#dfe9e6'; c.beginPath(); c.moveTo(x, y - q * l); c.quadraticCurveTo(x + q * 0.4, y, x + q * 0.24, y + q * l); c.lineTo(x - q * 0.24, y + q * l); c.quadraticCurveTo(x - q * 0.4, y, x, y - q * l); c.fill() }
    c.globalAlpha = 1
  }
  let [x, y] = mid([mix(a.at[0], z.at[0]), mix(a.at[1], z.at[1])])
  if (z.about && i) { const [mx, my] = mid(z.about), [sx, sy] = mid(a.at), ang = (k * Math.PI) / 2; x = mx + (sx - mx) * Math.cos(ang) - (sy - my) * Math.sin(ang); y = my + (sx - mx) * Math.sin(ang) + (sy - my) * Math.cos(ang) }
  c.save(); c.translate(x, y); c.rotate((mix(a.turn, z.turn) * Math.PI) / 180)
  const L = (z.long ?? 7) * q, B = 3 * q, tip = z.roll ? 0.35 + 0.65 * Math.abs(1 - 2 * Math.min(1, z.roll * k)) : a.roll ? 0.35 + 0.65 * k : 1; c.scale(tip, 1)
  if (z.thrust) for (let n = 0; n < 9; n++) { c.fillStyle = `rgba(223,238,233,${0.7 * (1 - into)})`; c.fillRect((z.thrust === 'right' ? 1 : -1) * (B * 0.5 + q * 0.4) - q * 0.4, -L * 0.4 + (n * L) / 10, q * 0.8 * (0.5 + into), 3) }
  c.fillStyle = '#2b5f6d'; c.beginPath(); c.moveTo(-B * 0.46, L * 0.47); c.lineTo(-B * 0.46, -L * 0.2); c.bezierCurveTo(-B * 0.46, -L * 0.42, -B * 0.2, -L * 0.49, 0, -L * 0.49); c.bezierCurveTo(B * 0.2, -L * 0.49, B * 0.46, -L * 0.42, B * 0.46, -L * 0.2); c.lineTo(B * 0.46, L * 0.47); c.closePath(); c.fill()
  c.fillStyle = COLORS.lamp; for (let n = 0; n < 150; n++) { const u = ((n * 61) % 97) / 97, v = ((n * 37) % 89) / 89; c.globalAlpha = 0.35 + 0.6 * ((n % 7) / 7); c.fillRect((u - 0.5) * B * 0.7, (v - 0.42) * L * 0.8, 1.6, 1.6) }
  c.globalAlpha = 1; if (z.full) for (const s of [-1, 1]) { c.fillStyle = (z.full === 'left') === (s < 0) ? COLORS.lamp : '#173b45'; c.fillRect(s * B * 0.46 - 2.5, -L * 0.22, 5, L * 0.64) }
  c.restore()
  if (z.tugs) for (const s of [-1, 1]) for (let n = 0; n < 4; n++) { const ang = ((mix(a.turn, z.turn) + (s < 0 ? 0 : 180)) * Math.PI) / 180, along = 2.1 + n * 0.45, off = -1.8; const tx = x + (Math.cos(ang) * off - Math.sin(ang) * -along) * q, ty = y + (Math.sin(ang) * off + Math.cos(ang) * -along) * q; c.fillStyle = COLORS.brass; c.beginPath(); c.arc(tx, ty, q * 0.16, 0, 7); c.fill() }
  if (z.spill) { c.fillStyle = `rgba(255,212,138,${1 - into * 0.7})`; for (let n = 0; n < 9; n++) c.fillRect(x + ((n % 3) - 1) * q * 0.7, y - L * 0.5 - into * q * (1 + (n % 4)), 3, q * 0.5) }
  if (z.flags) { c.fillStyle = '#f3f7f4'; c.fillRect(x - B * 0.5 - q * 0.8 * into, y - L * 0.1, q * 0.8 * into, q * 1.6) }
}

// --- put together
const tabs = el('div', 'tabs'), panes = {}
function tab(id) { for (const [k, p] of Object.entries(panes)) p.classList.toggle('on', k === id); for (const b of tabs.children) b.classList.toggle('on', b.dataset.id === id) }
panes.orders = el('section', 'pane orders', plates, el('div', 'side', el('div', 'turnrow', count, button('go', 'Next turn', () => nextTurn(), 'N')), way), happens, people)
panes.book = el('section', 'pane book', index, el('div', 'boardbox', board, says), page)
for (const [id, text] of [['orders', 'Orders'], ['book', 'The Order Book']]) { const b = button('plain', text, () => tab(id)); b.dataset.id = id; tabs.append(b) }
root.append(sea, el('div', 'bar', tabs, el('h1', '', 'The Lamplighter, and who answers when you give an order'), el('div', 'tools', play, sizes, voices, quiet, fresh)), panes.orders, panes.book)
sea.append(strip); sea.onclick = skip
addEventListener('keydown', (e) => {
  if (e.key === ' ') { e.preventDefault(); skip() } else if (e.key === 'n' || e.key === 'N') { stopFight(); nextTurn() } else if (e.key === 'm' || e.key === 'M') quiet.click()
})
mount(); list(); turnTo(book.pages[0]); tab('orders'); requestAnimationFrame(drawBoard)
globalThis.page = { crew: () => crew, give, nextTurn, under: () => state.orders, turnTo: (id) => turnTo(book.pages.find((p) => p.id === id)), tab, playFight }
