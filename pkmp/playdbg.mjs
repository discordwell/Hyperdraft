// Plays a whole match of one game through its page, with a real pointer (mouse at a desk, finger on a phone), and says what a person would trip over.
//   slot node ~/tools/play.mjs <game> [desk|phone] [port] [moves=60] [seed=7] [deck] [foe deck]
// It only touches what is on the board. Reported: errors in the page, what sticks out of the window, moves that could only be made
// in the frame's own "Choose one" panel, moves that could not be made at all, and how long a preview took. Pictures: ./shots/play-<game>-<size>-*.png.
import { open } from '~/tools/browse.mjs'
const [, , game, size = 'desk', port = '8101', count = '60', seed = '7', deck, foe] = process.argv
const base = /^\d+$/.test(port) ? `http://127.0.0.1:${port}` : port
const { page, shot, problems, close } = await open({ size, delay: 60 })
await page.addInitScript(() => { window.__ev = []; for (const k of ['pointerdown','pointerup','pointercancel','dragstart','blur']) window.addEventListener(k, (e) => window.__ev.push([k, Math.round(performance.now()), Math.round(e.clientX), Math.round(e.clientY), e.target?.closest?.('[data-thing]')?.dataset.thing ?? String(e.target?.className ?? ''), document.querySelector('.t-play')?.hasAttribute('data-watching'), document.querySelector('.t-play')?.className, document.querySelectorAll('.t-held-card').length]), true) })
await page.addInitScript(() => { window.__hd = []; window.addEventListener('pointerdown', (e) => { if (!e.target?.classList?.contains?.('t-hand')) return; const snap = () => [Math.round(performance.now()), [...document.querySelectorAll('.t-hand-card')].map((c) => { const r = c.getBoundingClientRect(), g = getComputedStyle(c); return [c.textContent.slice(0, 12), Math.round(r.left), Math.round(r.top), Math.round(r.width), g.translate, g.pointerEvents, c.getAnimations().map((a) => (a.transitionProperty ?? 'waapi') + ' ' + Math.round(a.currentTime) + ' ' + a.playState).join('/')] }), document.elementFromPoint(e.clientX, e.clientY)?.className]; window.__hd.push([e.clientX, e.clientY, snap()]); setTimeout(() => window.__hd.push(snap()), 0) }, true) })
const cdp = await page.context().newCDPSession(page); if (process.env.SLOW) await cdp.send('Emulation.setCPUThrottlingRate', { rate: Number(process.env.SLOW) })
const touch = size === 'phone', wait = (ms) => new Promise((r) => setTimeout(r, ms)), said = new Map(), looks = []
const tell = (what) => said.set(what, (said.get(what) ?? 0) + 1)
await page.goto(`${base}/draft/${game}`); await page.waitForSelector('.t-start', { timeout: 20000 }); await wait(500); await shot(`play-${game}-${size}-${seed}-door`)
for (const p of await problems()) if (!p.startsWith('off the side')) tell(`door: ${p}`) // its decks scroll sideways on a phone
const id = await page.evaluate(async (m) => {
  localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); localStorage.setItem('hyperdraft:table:pace', '"fast"')
  return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id
}, { game, level: 'regular', seed: Number(seed), ...(deck ? { deck } : {}), ...(foe ? { foe_deck: foe } : {}) })
page.on('requestfinished', (r) => { if (r.url().endsWith('/preview')) looks.push(r.timing().responseEnd) })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 20000 })
const now = () => page.evaluate(async (i) => { const p = await (await fetch(`/api/table/${i}?since=999999`)).json(); return { last: p.last, turn: p.turn, over: p.over, moves: p.moves.filter((m) => !m.why_not) } }, id)
const mine = async () => { for (let i = 0; i < 400; i++) { const s = await now(); if (s.over) return s; if (s.turn === 'you' && !(await page.evaluate(() => document.querySelector('.t-play').hasAttribute('data-watching')))) return s; await wait(150) } return null }
const at = async (sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2, l: r.left, w: r.width, h: r.height, t: r.top } : null }, sel)
const q = (s) => CSS_escape(s), CSS_escape = (s) => String(s).replace(/["\\]/g, '\\$&')
// Where a person would touch it: the middle, or else a part that no other card covers.
const thing = async (t) => { let was = null; for (let i = 0; i < 12; i++) { const is = await spotOf(t); if (!is || (was && Math.hypot(is.x - was.x, is.y - was.y) < 1)) return is; was = is; await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 60))))) } return was } // once it stands still
const spotOf = (t) => page.evaluate((id) => {
  const e = [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].find((x) => x.dataset.thing === id); if (!e) return null
  const r = e.getBoundingClientRect(); if (!r.width) return null
  const spots = [[0.5, 0.5], [0.3, 0.5], [0.7, 0.5], [0.15, 0.4], [0.5, 0.15], [0.15, 0.7], [0.85, 0.5], [0.1, 0.2], [0.5, 0.85], [0.3, 0.92], [0.12, 0.92], [0.7, 0.92]].map(([a, b]) => ({ x: r.left + r.width * a, y: r.top + r.height * b }))
  const p = spots.find((s) => document.elementFromPoint(s.x, s.y)?.closest('[data-thing]') === e) ?? spots[0]
  return { ...p, l: r.left, w: r.width, h: r.height, t: r.top }
}, t)
const place = async (name) => {
  const p = await at(`.t-board [data-place="${q(name)}"]`); if (p) return p
  const m = /^(.*?)(\d+)$/.exec(name); if (!m) return null
  return page.evaluate(([prefix, n]) => { const row = document.querySelector(`.t-board [data-row="${prefix}"]`); if (!row) return null; const r = row.getBoundingClientRect()
    const cards = [...row.querySelectorAll('[data-thing]:not([data-ghost])')].map((c) => c.getBoundingClientRect()); const y = r.top + r.height / 2
    if (!cards.length) return { x: r.left + r.width / 2, y }; if (n >= cards.length) return { x: Math.min(r.right - 2, cards[cards.length - 1].right + 8), y }; return { x: Math.max(r.left + 2, cards[n].left - 6), y } }, [m[1], Number(m[2])])
}
const spots = async (m) => [...(m.placement !== null ? [await place(m.placement)] : []), ...await Promise.all(m.targets.map(thing))]
const tap = async (p) => { if (touch) await page.touchscreen.tap(p.x, p.y); else await page.mouse.click(p.x, p.y) }
const free = async () => page.evaluate(() => { // an empty place on the table, near its middle
  const b = document.querySelector('.t-board').getBoundingClientRect(), spots = [0.52, 0.44, 0.6, 0.36, 0.66].flatMap((h) => [0.5, 0.3, 0.7, 0.12, 0.88, 0.04, 0.96].map((w) => ({ x: b.left + b.width * w, y: b.top + b.height * h })))
  return spots.find((s) => !document.elementFromPoint(s.x, s.y)?.closest('[data-thing], button, a')) ?? spots[0] })
let n = 0, s = null, kinds = new Set()
for (; n < Number(count); n++) {
  s = await mine(); if (!s) { tell('the turn never came back'); break } if (s.over) break
  await wait(420)
  const rank = (m) => (m.kind === 'attack' ? 0 : /^toss|put_back|mulligan/.test(m.kind) ? 10 : /end|pass|done|keep/.test(m.kind) ? 9 : 2) + ((n * 7 + m.id.length * 3) % 5) / 5
  const m = [...s.moves].sort((a, b) => rank(a) - rank(b))[0]; const fresh = !kinds.has(m.kind + m.targets.length); kinds.add(m.kind + m.targets.length)
  const name = `play-${game}-${size}-${seed}-${String(n).padStart(2, '0')}-${m.kind}`
  let way = 'board'
  const from = m.source ? await thing(m.source) : null, to = await spots(m)
  if (m.kind === 'attack') { const b = page.locator('.pk-strike[role=button]').filter({ hasText: m.label.split(':')[0] }).first(); const r = await b.boundingBox()
    if (r) { const f = { x: r.x + r.width / 2, y: r.y + r.height / 2 }; await tap(f); await wait(400); if (fresh) await shot(name + '-aim'); await tap(f); await wait(200) } way = 'attack' }
  else if (m.kind === 'stop' && await page.locator('.pk-spread .t-main, .t-controls .t-end').count()) { await page.locator((await page.locator('.pk-spread .t-main').count()) ? '.pk-spread .t-main' : '.t-controls .t-end').first().click(); way = 'end' }
  else if (m.source && from && !to.includes(null)) {
    const goals = to.length ? to : [await free()]
    if (touch) { // tap it, then each spot twice: the first shows, the second does
      await tap(from); await wait(260); if (fresh) await shot(name + '-held')
      for (const [i, g0] of goals.entries()) { const g = to.length ? (await spots(m))[i] ?? g0 : g0; await tap(g); await wait(to.length ? 420 : 0); if (fresh && to.length) await shot(name + '-aim'); if (to.length && (await now()).last === s.last) await tap(g); await wait(150) }
    } else {
      const g = goals[0]; await page.mouse.move(from.x, from.y); await page.mouse.down()
      for (let i = 1; i <= 8; i++) { await page.mouse.move(from.x + (g.x - from.x) * i / 8, from.y + (g.y - from.y) * i / 8); await wait(14) }
      await wait(380); if (fresh) await shot(name + '-aim'); await page.mouse.up(); await wait(200)
      for (let i = 1; i < goals.length; i++) { const t = (await spots(m))[i]; if (t) { await page.mouse.move(t.x, t.y); await wait(330); await tap(t); await wait(200) } }
    }
    if (await page.locator('.t-choice').count() && (await now()).last === s.last) { if (fresh) await shot(name + '-ways'); const b = page.locator('.t-choice-one').first(); await b.click(); await wait(150); if ((await now()).last === s.last) await b.click().catch(() => {}) }
  } else if (!m.source && to.length && !to.includes(null)) { for (const g of to) { await tap(g); await wait(420); if (fresh) await shot(name + '-aim'); if ((await now()).last === s.last) await tap(g); await wait(150) } }
  else if (await page.locator('.t-controls .t-end:not([data-quiet])').count() && /end|pass|done/.test(m.kind)) { await page.locator('.t-controls .t-end').click(); way = 'end' }
  else { const own = page.locator('.t-board .t-button:not(.t-undo):not(.t-end)').filter({ hasText: m.label }), asked = page.locator('.t-asked .t-choice-one'); way = await own.count() ? 'button' : 'panel'
    const b = way === 'button' ? own.first() : asked.first(); if (fresh) await shot(name + '-panel'); if (await b.count()) { await b.click(); await wait(300); if ((await now()).last === s.last) await b.click().catch(() => {}) } }
  if (way === 'panel') tell(`only in the frame's panel: ${m.kind}`)
  for (let i = 0; i < 20 && (await now()).last === s.last; i++) await wait(100)
  if ((await now()).last === s.last) { console.log('HAND', JSON.stringify(await page.evaluate(() => window.__hd))); console.log('STUCK', m.label, JSON.stringify(await page.evaluate(() => [performance.now(), window.__ev.slice(-8)])), JSON.stringify([from, to])); tell(`could not be made on the board: ${m.kind} (${m.label})${from === null && m.source ? ', its card is not on the board' : ''}${to.includes(null) ? ', its place or target is not on the board' : ''}`); await shot(name + '-stuck')
    await page.keyboard.press('Escape'); await page.evaluate(async ([i, move, last]) => { await fetch(`/api/table/${i}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move, at: last }) }) }, [id, m.id, s.last]); await page.reload(); await page.waitForSelector('.t-play') }
  await wait(120); if (n % 10 === 5) await shot(name + '-after')
  const ill = await problems(); for (const p of ill) tell(p)
  if (ill.length) { await shot(name + '-ill'); console.log(n, m.label, await page.evaluate(() => [...document.querySelectorAll('.t-hand-card, .t-held-card')].map((e) => [e.textContent.slice(0, 18), Math.round(e.getBoundingClientRect().left), e.className, e.getAttribute('style')]))) }
}
s = await now(); if (s.over) { await wait(2600); await shot(`play-${game}-${size}-${seed}-end`) }
for (const p of await problems()) tell(p)
looks.sort((a, b) => a - b)
console.log(JSON.stringify({ game, size, moves: n, over: s.over, previews: looks.length, preview_ms: { median: Math.round(looks[looks.length >> 1] ?? 0), worst: Math.round(looks.at(-1) ?? 0) }, wrong: Object.fromEntries(said) }, null, 1))
await close()
