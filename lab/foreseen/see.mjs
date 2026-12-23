// Plays a whole match of one game through its page, with a real pointer (mouse at a desk, finger on a phone), and says what a person would trip over.
//   slot node ~/tools/play.mjs <game> [desk|phone] [port] [moves=60] [seed=7] [deck] [foe deck]
// It only touches what is on the board. Reported: errors in the page, what sticks out of the window, moves that could only be made
// in the frame's own "Choose one" panel, moves that could not be made at all, whether pressing cards without moving them ever
// played one (`pressed`, and `wrong` when it did), and how long a preview took. Pictures: ./shots/play-<game>-<size>-*.png.
import { open } from '~/tools/browse.mjs'
import { film, listenIn } from '~/tools/film.mjs' // FILM=1: a film of the whole match with every sound in it, at the pace a person has; `sheet.py` lays it out
const [, , game, size = 'desk', port = '8101', count = '60', seed = '7', deck, foe] = process.argv
const base = /^\d+$/.test(port) ? `http://127.0.0.1:${port}` : port
const { page, shot, problems, close } = await open({ size, delay: 60 })
const touch = size === 'phone', wait = (ms) => new Promise((r) => setTimeout(r, ms)), said = new Map(), looks = []
let reel = null; if (process.env.FILM) await listenIn(page)

await page.addInitScript(() => {
  const log = (window.__nums = []), last = new Map(); let mark = 0; window.__mark = (w) => log.push({ t: Math.round(performance.now()), mark: w })
  const look = () => { const seen = new Set(), t = Math.round(performance.now())
    for (const e of document.querySelectorAll('.t-play [aria-label]')) { const m = /^(.*?)(-?\d+)(.*?)(?:, would be (\S+))?$/.exec(e.getAttribute('aria-label')); if (!m || e.closest('.t-controls, .t-hand, [data-ghost], .t-moving')) continue
      const key = `${e.closest('[data-thing]')?.dataset.thing ?? ''} ${m[1].trim()}${m[3].slice(0, 12)}`, is = m[4] === undefined ? m[2] : `${m[2]}(${m[4]})`; if (seen.has(key)) continue; seen.add(key)
      if (last.get(key) !== is) { last.set(key, is); log.push({ t, key, is }) } }
    for (const e of document.querySelectorAll('.t-play [data-thing]:not([data-ghost])')) { if (e.closest('.t-hand')) continue; const key = `${e.dataset.thing} skull`, is = e.dataset.fate === 'dies' ? 'dies' : 'stands'; if (seen.has(key)) continue; seen.add(key); if ((last.get(key) ?? 'stands') !== is) { last.set(key, is); log.push({ t, key, is }) } }
    for (const [k, v] of last) if (!seen.has(k) && v !== 'gone') { last.set(k, 'gone'); log.push({ t, key: k, is: 'gone' }) }
    requestAnimationFrame(look) }
  requestAnimationFrame(look)
})
const tell = (what) => said.set(what, (said.get(what) ?? 0) + 1)
await page.goto(`${base}/draft/${game}`); await page.waitForSelector('.t-start, .t-door-ready', { timeout: 30000 }); if (!(await page.locator('.t-start').count())) await page.locator('.t-door-ready .t-button').first().click(); await wait(500); await shot(`play-${game}-${size}-door`)
for (const p of await problems()) if (!p.startsWith('off the side')) tell(`door: ${p}`) // its decks scroll sideways on a phone
const id = await page.evaluate(async (m) => {
  localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); if (!m.film) localStorage.setItem('hyperdraft:table:pace', '"fast"')
  return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...m, film: undefined }) })).json()).id
}, { film: !!process.env.FILM, game, level: process.env.LEVEL ?? 'regular', seed: Number(seed), ...(deck ? { deck } : {}), ...(foe ? { foe_deck: foe } : {}) })
{ // SKIP=n: up to so many moves are made without the page, until one that strikes is there
  const strikes = new RegExp(process.env.BLOWS ?? '^(attack|fire|strike|hit|swing)'), api = `${base}/api/table/${id}`; let made = []
  for (let k = 0; k < Number(process.env.SKIP ?? 0); k++) {
    let p = null; for (let i = 0; i < 200; i++) { p = await (await fetch(`${api}?since=999999`)).json(); if (!p.moves && i % 20 === 0) console.log(JSON.stringify(p).slice(0, 200)); if (p.over || (p.moves && p.turn === 'you')) break; await new Promise((r) => setTimeout(r, p.moves ? 100 : 1000)) }
    if (p.over || !p.moves) break; const all = p.moves.filter((m) => !m.why_not)
    if (process.env.LAST) { let done = null; for (const m of all.filter((m) => strikes.test(m.kind)).slice(0, 14)) { const v = await (await fetch(`${api}/preview`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move: m.id, at: p.last }) })).json(), f = v.board?.foe; const left = f && (f.life ?? f.health ?? f.workshop ?? f.capital ?? f.candles); if (typeof left === 'number') { if (left <= 0) { globalThis.lastOne = m.id; break } done = !done || left < done.left ? { left, m } : done } } if (globalThis.lastOne) break; if (done && k % 9) { made.push(done.m.kind); await fetch(`${api}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move: done.m.id, at: p.last }) }); continue } }
    else if (k >= Number(process.env.LEAST ?? 0) && all.some((m) => strikes.test(m.kind))) break
    const rank = (m) => (/^toss|^stop|^hold|^swap|put_back|mulligan|concede/.test(m.kind) ? 10 : /end|pass|done|keep/.test(m.kind) ? 9 : 2) + ((k * 7 + m.id.length * 3) % 5) / 5
    const m = [...all].sort((x, y) => rank(x) - rank(y))[0]; made.push(m.kind); await fetch(`${api}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move: m.id, at: p.last }) })
  }
  if (made.length) console.log('made without the page:', made.join(' ')) }
if (process.env.STILL) await page.emulateMedia({ reducedMotion: 'reduce' })
if (process.env.SLOW) await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: Number(process.env.SLOW) })
page.on('requestfinished', (r) => { if (r.url().endsWith('/preview')) looks.push(r.timing().responseEnd) })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 20000 })
const game_id = id
if (process.env.FILM) reel = await film(page, `./shots/film-${game}-${size}`)
const now = () => page.evaluate(async (i) => { const p = await (await fetch(`/api/table/${i}?since=999999`)).json(); return { last: p.last, turn: p.turn, over: p.over, moves: p.moves.filter((m) => !m.why_not) } }, id)
const still = () => page.evaluate(() => !document.querySelector('.t-play')?.hasAttribute('data-watching'))
const mine = async () => { for (let i = 0; i < 400; i++) { const s = await now(); if (s.over) return s; if (s.turn === 'you' && await still()) { await wait(260); if (await still()) return s } await wait(150) } return null } // twice: the page can be a step behind the server and not know it yet
const at = async (sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; let r = e.getBoundingClientRect(); if (!r.width) r = e.querySelector('[data-thing]')?.getBoundingClientRect() ?? r; return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2, l: r.left, w: r.width, h: r.height, t: r.top } : null }, sel)
const q = (s) => CSS_escape(s), CSS_escape = (s) => String(s).replace(/["\\]/g, '\\$&')
// Where a person would touch it: the middle, or else a part that no other card covers.
const thing = async (t) => { let was = null; for (let i = 0; i < 12; i++) { const is = await spotOf(t); if (!is && i > 8) return null; if (is && was && Math.hypot(is.x - was.x, is.y - was.y) < 1) return is; was = is; await wait(170) } return was } // once it stands still (a figure waits a moment in the lane before it walks home)
const spotOf = (t) => page.evaluate((id) => {
  const e = [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].find((x) => x.dataset.thing === id); if (!e) return null
  const r = e.getBoundingClientRect(); if (!r.width) return null
  const spots = [[0.5, 0.5], [0.3, 0.5], [0.7, 0.5], [0.15, 0.4], [0.5, 0.15], [0.15, 0.7], [0.85, 0.5], [0.1, 0.2], [0.5, 0.85], [0.3, 0.92], [0.12, 0.92], [0.7, 0.92]].map(([a, b]) => ({ x: r.left + r.width * a, y: r.top + r.height * b }))
  const p = spots.find((s) => document.elementFromPoint(s.x, s.y)?.closest('[data-thing], [data-own-touch]') === e) ?? spots[0] // a box on it that takes its own touch (an Ability, an attack) is not the card
  return { ...p, l: r.left, w: r.width, h: r.height, t: r.top }
}, t)
const place = async (name) => {
  const p = await at(`.t-board [data-place="${q(name)}"]`); if (p) return page.evaluate(([name, p]) => { // its middle, unless something else lies there (another place inside it, a figure): then the first bare spot of it
    const e = [...document.querySelectorAll('.t-board [data-place]')].find((x) => x.dataset.place === name), bare = (x, y) => { const h = document.elementFromPoint(x, y); return h && h.closest('[data-place]') === e && !h.closest('[data-thing], button') }
    if (!e || bare(p.x, p.y)) return p
    for (const v of [0.5, 0.8, 0.65, 0.35, 0.2, 0.92]) for (const u of [0.5, 0.75, 0.6, 0.9, 0.25, 0.4, 0.1]) if (bare(p.l + p.w * u, p.t + p.h * v)) return { ...p, x: p.l + p.w * u, y: p.t + p.h * v }
    return p }, [name, p])
  const m = /^(.*?)(\d+)$/.exec(name); if (!m) return null
  return page.evaluate(([prefix, n]) => { const row = document.querySelector(`.t-board [data-row="${prefix}"]`); if (!row) return null; const r = row.getBoundingClientRect()
    const cards = [...row.querySelectorAll('[data-thing]:not([data-ghost])')].map((c) => c.getBoundingClientRect()); const y = r.top + r.height / 2
    if (!cards.length) return { x: r.left + r.width / 2, y }; if (n >= cards.length) return { x: Math.min(r.right - 2, cards[cards.length - 1].right + 8), y }; return { x: Math.max(r.left + 2, cards[n].left - 6), y } }, [m[1], Number(m[2])])
}
let swipe = null
const spots = async (m) => [...(m.placement !== null && m.kind !== 'mana' ? [await place(m.placement)] : []), ...await Promise.all(m.targets.map(thing))]
const tap = async (p) => { if (touch) await page.touchscreen.tap(p.x, p.y); else await page.mouse.click(p.x, p.y) }
const free = async () => page.evaluate(() => { // an empty place on the table, near its middle
  const b = document.querySelector('.t-board').getBoundingClientRect(), spots = [0.52, 0.44, 0.6, 0.36, 0.66, 0.28].flatMap((h) => [0.5, 0.3, 0.7, 0.12, 0.88, 0.04, 0.96].map((w) => ({ x: b.left + b.width * w, y: b.top + b.height * h })))
  const up = document.querySelector('.t-hand-card[data-held]')?.getBoundingClientRect(), clear = (s) => !up || s.y < up.top - 8 || s.x < up.left - 70 || s.x > up.right + 70 // well beside the lifted card: a tap on it, or where it lay, plays nothing
  const bare = (s, not) => clear(s) && !document.elementFromPoint(s.x, s.y)?.closest(not); return spots.find((s) => bare(s, '[data-thing], [data-place][data-can="spot"], button, a')) ?? spots.find((s) => bare(s, '[data-thing], button, a')) ?? spots[0] })
// Presses each thing that has a move twice where it stands, and puts it back: that must never make a move.
let pressed = 0, last = null; const sent = []; page.on('request', (r) => { if (/\/move$/.test(r.url())) sent.push(r.postData()) })
const press = async (ids, last) => {
  for (const id of ids) {
    const p = await thing(id), before = sent.length; if (!p) continue
    await tap(p); await wait(90); const q = (await spotOf(id)) ?? p; pressed++; if (s.moves.some((m) => m.source === id && !/^(pick|choose|open|promote|drop)$/.test(m.kind))) { await tap(q); await wait(90); pressed++ } // what is asked for is given by a second
    if ((await now()).last !== last && sent.length === before) return true // the page sent nothing: a move made earlier only came through now, on a slow machine (2026-12-23)
    if (sent.length > before) { if (process.env.WHY) console.log('sent', sent.slice(before).join(' ')); if (process.env.WHY) console.log('pressed', id, JSON.stringify([p, q]), await page.evaluate(async ([i, l]) => JSON.stringify((await (await fetch(`/api/table/${i}?since=${l}`)).json()).steps.map((s) => [s.kind, s.label])), [game_id, last]), JSON.stringify(s.moves.filter((m) => m.source === id || m.targets.includes(id)).map((m) => m.label)), await page.evaluate((p) => document.elementsFromPoint(p.x, p.y).map((e) => e.className).slice(0, 4).join(' < '), q)); tell(`a press alone played ${await page.evaluate((i) => document.querySelector(`[data-thing="${CSS.escape(i)}"]`)?.getAttribute('aria-label') ?? i, id)}`); return true }
    await page.keyboard.press('Escape'); if (touch) await page.evaluate(() => document.activeElement?.blur())
  }
  return false
}
let n = 0, s = null, kinds = new Set()
for (; n < Number(count); n++) {
  s = await mine(); if (!s) { tell('the turn never came back'); break } if (s.over) break
  await wait(420)
  const rank = (m) => (new RegExp(process.env.BLOWS ?? '^(attack|fire|strike|hit|swing)').test(m.kind) ? 0 : /^toss|^stop|^hold|^swap|put_back|mulligan/.test(m.kind) ? 10 : /end|pass|done|keep/.test(m.kind) ? 9 : 2) + ((n * 7 + m.id.length * 3) % 5) / 5
  const m = s.moves.find((o) => o.id === globalThis.lastOne) ?? [...s.moves].sort((a, b) => rank(a) - rank(b))[0]; const fresh = !kinds.has(m.kind + m.targets.length); kinds.add(m.kind + m.targets.length)
  if (!reel && (fresh || n % 8 === 3)) { const ids = [...new Set(s.moves.filter((o) => !/^(toss|mark|stop|swap)$/.test(o.kind)).map((o) => o.source ?? (o.targets.length === 1 && !o.placement ? o.targets[0] : null)).filter(Boolean))].filter((i) => !s.moves.some((o) => o.kind === 'mana' && o.source === i)).slice(0, 12); if (await press(ids, s.last)) continue; if (!touch) await page.mouse.move(4, 400); await wait(250) }
  const name = `play-${game}-${size}-${String(n).padStart(2, '0')}-${m.kind}`
  let way = 'board'; reel?.mark(`you: ${m.label}`); await page.evaluate((w) => window.__mark(w), `you: ${m.label}`)
  if (m.source) await page.evaluate((id) => { const e = [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].find((x) => x.dataset.thing === id), r = e?.getBoundingClientRect(); if (r?.width && (r.left + r.width / 2 < 0 || r.left + r.width / 2 > innerWidth)) e.scrollIntoView({ inline: 'center', block: 'nearest' }) }, m.source) // a hand that slides is slid, as a person would
  if (m.source && touch) for (let i = 0; i < 4; i++) { // a hand that has no scroll bar of its own (Minecraft) is swiped with the finger
    const c = await page.evaluate((id) => { const e = [...document.querySelectorAll('.t-board .t-hand-card[data-thing]:not([data-ghost])')].find((x) => x.dataset.thing === id), r = e?.getBoundingClientRect(); return r?.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2, w: innerWidth } : null }, m.source)
    if (!c || (c.x > 24 && c.x < c.w - 24)) break
    swipe ??= await page.context().newCDPSession(page); await swipe.send('Input.synthesizeScrollGesture', { x: Math.round(c.w * (c.x < 24 ? 0.35 : 0.65)), y: Math.round(c.y), xDistance: c.x < 24 ? 110 : -110, yDistance: 0, gestureSourceType: 'touch', speed: 700 }); await wait(500)
  }
  const from = m.source ? await thing(m.source) : null, to = await spots(m)
  if (m.source && from && to.includes(null)) { await tap(from); await wait(400); if (fresh) await shot(name + '-ways') // some places come up only once it is lifted
    if (!(await spots(m)).includes(null)) for (let i = 0; i < to.length; i++) { const g = (await spots(m))[i]; if (!g) break; await tap(g); await wait(420); if (touch && (await now()).last === s.last) await tap(g); await wait(200) }
    if ((await now()).last !== s.last) { await wait(120); continue }
    const own = page.locator(`.t-choice-one[data-move="${q(m.id)}"]`), b = await own.count() ? own : page.locator('.t-choice-one').filter({ hasText: m.label }), any = page.locator('.t-choice-one'); const c = await b.count() ? b.first() : any.first(); if (await c.count()) { await c.click(); await wait(200); if ((await now()).last === s.last) await c.click().catch(() => {}) } }
  else if (m.source && from) {
    const goals = to.length ? to : [await free()]; last = goals[0]
    if (m.kind === 'back under') { await tap(from); await wait(420); if (fresh) await shot(name + '-held'); const b = page.locator('.t-controls button').filter({ hasText: 'Put back' }).first(), r = await b.boundingBox().catch(() => null); if (r) await tap({ x: r.x + r.width / 2, y: r.y + r.height / 2 }) } // marked, then all marked ones by the button
    else if (touch && !to.length && /^(pick|choose|promote|drop)$/.test(m.kind)) { await tap(from); await wait(420); if (fresh) await shot(name + '-held'); if ((await now()).last === s.last) await tap((await thing(m.source)) ?? from) } // it is only marked; the same again takes it
    else if (touch) { // tap it, then each spot twice: the first shows, the second does
      await tap(from); await wait(260); if (fresh) await shot(name + '-held')
      if (to.length || !(await page.locator('.t-choice').count())) for (const [i, g0] of goals.entries()) { const g = last = to.length ? (await spots(m))[i] ?? g0 : await free(); await tap(g); await wait(to.length ? 420 : 0); if (fresh && to.length) await shot(name + '-aim'); if (to.length && (await now()).last === s.last && !(await page.locator('.t-choice-one').count())) await tap(g); await wait(150) }
    } else {
      let g = goals[0]; await page.mouse.move(from.x, from.y); await page.mouse.down(); if (!to.length) { await page.mouse.move(from.x, from.y - 40, { steps: 3 }); await wait(120); g = last = await free() } // places come up once it is lifted ("Face-down"): none of them is the open table
      for (let i = 1; i <= 8; i++) { await page.mouse.move(from.x + (g.x - from.x) * i / 8, from.y + (g.y - from.y) * i / 8); await wait(14) }
      await wait(380); if (fresh) await shot(name + '-aim'); await page.mouse.up(); await wait(200)
      for (let i = 1; i < goals.length; i++) { const t = (await spots(m))[i]; if (t) { await page.mouse.move(t.x, t.y); await wait(330); await tap(t); await wait(200) } }
    }
    if (await page.locator('.t-choice').count() && (await now()).last === s.last) { if (fresh) await shot(name + '-ways'); const b = page.locator('.t-choice-one').first(); await b.click(); await wait(150); if ((await now()).last === s.last) await b.click().catch(() => {}) }
  } else if (!m.source && to.length && !to.includes(null)) { for (const g of to) { await tap(g); await wait(420); if (fresh) await shot(name + '-aim'); if ((await now()).last === s.last) await tap(g); await wait(150) } }
  else if (await page.locator('.t-controls .t-end:not([data-quiet])').count() && /end|pass|done/.test(m.kind)) { await page.locator('.t-controls .t-end').click({ timeout: 4000 }).catch(async () => { if (await page.evaluate(() => { const e = document.querySelector('.t-controls .t-end:not([aria-disabled]):not([disabled])'), r = e?.getBoundingClientRect(); return !!r && !e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)) })) tell('something lies over the end button'); /* a button that only moves, or waits, is not covered */ await shot(name + '-covered'); await page.locator('.t-controls .t-end').click({ force: true }) }); way = 'end' }
  else { const known = page.locator(`[data-move="${q(m.id)}"], [data-own-touch][aria-label="${q(m.label)}"]`), own = await known.count() ? known : page.locator('.t-board .t-button:not(.t-undo):not(.t-end)').filter({ hasText: m.label }), asked = page.locator('.t-asked .t-choice-one'); way = await own.count() ? 'button' : 'panel'
    const b = way === 'button' ? own.first() : asked.first(); if (fresh) await shot(name + '-panel'); if (await b.count()) { const hit = async () => { const r = await b.boundingBox().catch(() => null); if (r) await tap({ x: r.x + r.width / 2, y: r.y + r.height / 2 }) }; await hit(); await wait(400); if ((await now()).last === s.last) await hit() } } // a finger, not the tool's click: that one refuses a button on a card that has nothing else to do
  if (way === 'panel') tell(`only in the frame's panel: ${m.kind}`)
  for (let i = 0; i < 20 && (await now()).last === s.last; i++) await wait(100)
  const laid = page.locator('.t-controls .t-end[data-lays]:not([aria-disabled])'); if ((await now()).last === s.last && await laid.count()) { await laid.click(); await wait(900) } // laid out first, and the big button makes it
  if ((await now()).last === s.last) { tell(`could not be made on the board: ${m.kind} (${m.label})${from === null && m.source ? ', its card is not on the board' : ''}${to.includes(null) ? ', its place or target is not on the board' : ''}`); await shot(name + '-stuck'); if (process.env.WHY) console.log(m.label, JSON.stringify({ from, to, last }), last && await page.evaluate((p) => document.elementsFromPoint(p.x, p.y).map((e) => e.className).slice(0, 5).join(' < '), last))
    await page.keyboard.press('Escape'); await page.evaluate(async ([i, move, last]) => { await fetch(`/api/table/${i}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move, at: last }) }) }, [id, m.id, s.last]); await page.reload(); await page.waitForSelector('.t-play') }
  if (process.env.UNDO && n % 2 === 0) { await wait(Number(process.env.UNDO)); const u = page.locator('.t-undo:not([disabled]):not([aria-disabled=true])'); if (await u.count()) { await page.evaluate(() => window.__mark('UNDO')); await u.first().click({ timeout: 1500 }).catch(() => {}); await wait(1200) } }
  await wait(120); if (n % 10 === 5) await shot(name + '-after')
  for (const p of await problems()) tell(p)
}
{ await wait(900); const log = await page.evaluate(() => window.__nums), by = new Map(); let mark = ''
  for (const l of log) { if (l.mark) { mark = l.mark; continue } if (!by.has(l.key)) by.set(l.key, []); by.get(l.key).push({ ...l, mark }) }
  for (const [k, all] of by) { if (!all.some((l) => /\(|dies/.test(l.is))) continue
    const gaps = []; all.forEach((l, i) => { const m = /^(.*)\((.*)\)$/.exec(l.is), f = m?.[2] ?? (l.is === 'dies' ? 'gone' : null), was = m?.[1] ?? 'stands', n1 = all[i + 1], n2 = all[i + 2]; if (f && n1 && n2 && n1.is === was && n2.is !== was && n2.t - n1.t > 20 && n2.t - n1.t < 4000 && !n2.is.startsWith(`${was}(`) && n2.is !== 'dies') gaps.push(`${l.is} ${n1.is} ${n2.is} after ${n2.t - n1.t} (${n1.mark})`) })
    console.log(`${gaps.length ? 'BACK ' + gaps.join('; ') + ' | ' : ''}${k}: ${all.map((l) => `${l.is}@${l.t}`).join(' ')}`) } }
s = await now(); if (s.over) { reel?.mark('the end'); await wait(reel ? 5000 : 2600); await shot(`play-${game}-${size}-end`) }
if (reel) console.log('film', JSON.stringify(await reel.end()))
for (const p of await problems()) tell(p)
looks.sort((a, b) => a - b)
console.log(JSON.stringify({ game, size, moves: n, over: s.over, pressed, previews: looks.length, preview_ms: { median: Math.round(looks[looks.length >> 1] ?? 0), worst: Math.round(looks.at(-1) ?? 0) }, wrong: Object.fromEntries(said) }, null, 1))
await close()
