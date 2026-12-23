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
const tell = (what) => said.set(what, (said.get(what) ?? 0) + 1)
await page.addInitScript(() => { window.__L = []; const add = EventTarget.prototype.addEventListener; EventTarget.prototype.addEventListener = function (t, f, o) { if (['click','mousedown','mouseup','mouseover','pointerover','focusin','scroll'].includes(t)) window.__L.push([t, this, f, o]); return add.call(this, t, f, o) } });
await page.route('**/assets/Match-*.js', async (r) => { const a = await r.fetch(); let t = await a.text(); const note = (k) => `(window.__R??=[]).push([Math.round(performance.now()),${k},new Error().stack.split("\\n").slice(1,9).map((x)=>x.trim().slice(0,150)).join(" | ")])`;
  const n0 = t.length; t = t.replaceAll('Te(null)', `(${note('"null"')},Te(null))`).replace('Te(m=>l&&m!==l?m:n)', `(${note('["rest",n&&n.id,l&&l.id]')},Te(m=>l&&m!==l?m:n))`); console.log('patched', n0, t.length); await r.fulfill({ response: a, body: t }) });
await page.goto(`${base}/draft/${game}`); await page.waitForSelector('.t-start, .t-door-ready', { timeout: 30000 }); if (!(await page.locator('.t-start').count())) await page.locator('.t-door-ready .t-button').first().click(); await wait(500); await shot(`play-${game}-${size}-door`)
for (const p of await problems()) if (!p.startsWith('off the side')) tell(`door: ${p}`) // its decks scroll sideways on a phone
const id = await page.evaluate(async (m) => {
  localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); if (!m.film) localStorage.setItem('hyperdraft:table:pace', '"fast"')
  return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...m, film: undefined }) })).json()).id
}, { film: !!process.env.FILM, game, level: process.env.LEVEL ?? 'regular', seed: Number(seed), ...(deck ? { deck } : {}), ...(foe ? { foe_deck: foe } : {}) })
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
let pressed = 0, last = null
const press = async (ids, last) => {
  for (const id of ids) {
    const p = await thing(id); if (!p) continue
    await tap(p); await wait(90); const q = (await spotOf(id)) ?? p; pressed++; if (s.moves.some((m) => m.source === id && !/^(pick|choose|open|promote|drop)$/.test(m.kind))) { await tap(q); await wait(90); pressed++ } // what is asked for is given by a second
    if ((await now()).last !== last) { if (process.env.WHY) console.log('pressed', id, JSON.stringify([p, q]), await page.evaluate(async ([i, l]) => JSON.stringify((await (await fetch(`/api/table/${i}?since=${l}`)).json()).steps.map((s) => [s.kind, s.label])), [game_id, last]), JSON.stringify(s.moves.filter((m) => m.source === id || m.targets.includes(id)).map((m) => m.label)), await page.evaluate((p) => document.elementsFromPoint(p.x, p.y).map((e) => e.className).slice(0, 4).join(' < '), q)); tell(`a press alone played ${await page.evaluate((i) => document.querySelector(`[data-thing="${CSS.escape(i)}"]`)?.getAttribute('aria-label') ?? i, id)}`); return true }
    await page.keyboard.press('Escape'); if (touch) await page.evaluate(() => document.activeElement?.blur())
  }
  return false
}
let n = 0, s = null, kinds = new Set()
for (; n < Number(count); n++) {
  s = await mine(); if (!s) { tell('the turn never came back'); break } if (s.over) break
  await wait(420)
  const rank = (m) => (m.kind === 'attack' ? 0 : /^toss|^stop|^hold|^swap|put_back|mulligan/.test(m.kind) ? 10 : /end|pass|done|keep/.test(m.kind) ? 9 : 2) + ((n * 7 + m.id.length * 3) % 5) / 5
  const m = [...s.moves].sort((a, b) => rank(a) - rank(b))[0]; const fresh = !kinds.has(m.kind + m.targets.length); kinds.add(m.kind + m.targets.length)
  if (!reel && (fresh || n % 8 === 3)) { const ids = [...new Set(s.moves.filter((o) => !/^(toss|mark|stop|swap)$/.test(o.kind)).map((o) => o.source ?? (o.targets.length === 1 && !o.placement ? o.targets[0] : null)).filter(Boolean))].filter((i) => !s.moves.some((o) => o.kind === 'mana' && o.source === i)).slice(0, 12); if (await press(ids, s.last)) continue; if (!touch) await page.mouse.move(4, 400); await wait(250) }
  const name = `play-${game}-${size}-${String(n).padStart(2, '0')}-${m.kind}`
  let way = 'board'; reel?.mark(`you: ${m.label}`)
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
  else if (await page.locator('.t-controls .t-end:not([data-quiet])').count() && /end|pass|done/.test(m.kind)) { await page.locator('.t-controls .t-end').click({ timeout: 4000 }).catch(async () => { tell('something lies over the end button'); await shot(name + '-covered'); await page.locator('.t-controls .t-end').click({ force: true }) }); way = 'end' }
  else { const known = page.locator(`[data-move="${q(m.id)}"], [data-own-touch][aria-label="${q(m.label)}"]`), own = await known.count() ? known : page.locator('.t-board .t-button:not(.t-undo):not(.t-end)').filter({ hasText: m.label }), asked = page.locator('.t-asked .t-choice-one'); way = await own.count() ? 'button' : 'panel'
    const b = way === 'button' ? own.first() : asked.first(); if (fresh) await shot(name + '-panel'); if (await b.count()) { const hit = async () => { const r = await b.boundingBox().catch(() => null); if (r) await tap({ x: r.x + r.width / 2, y: r.y + r.height / 2 }) }; await hit(); await wait(400); if ((await now()).last === s.last) await hit() } } // a finger, not the tool's click: that one refuses a button on a card that has nothing else to do
  if (way === 'panel') tell(`only in the frame's panel: ${m.kind}`)
  for (let i = 0; i < 20 && (await now()).last === s.last; i++) await wait(100)
  const laid = page.locator('.t-controls .t-end[data-lays]:not([aria-disabled])'); if ((await now()).last === s.last && await laid.count()) { await laid.click(); await wait(900) } // laid out first, and the big button makes it
  if ((await now()).last === s.last) { if (way === 'button') { console.log('EXP', JSON.stringify(await page.evaluate(async (label) => {
      const out = {}, wait = (ms) => new Promise((r) => setTimeout(r, ms)), plate = () => [...document.querySelectorAll('[data-own-touch]')].find((x) => x.getAttribute('aria-label') === label);
      const log = []; let t0 = performance.now(); const at = () => Math.round(performance.now() - t0);
      const mo = new MutationObserver((l) => l.forEach((x) => { if (x.type === 'attributes') { if (['data-aimed','data-watching','data-turn','hidden','aria-disabled'].includes(x.attributeName)) log.push([at(), x.attributeName, String(x.target.className).slice(0, 40), x.target.getAttribute(x.attributeName)]) } else for (const [k, list] of [['+', x.addedNodes], ['-', x.removedNodes]]) for (const n of list) log.push([at(), k, String(n.className ?? n.nodeName + ':' + n.textContent).slice(0, 60)]) }));
      mo.observe(document.body, { attributes: true, childList: true, subtree: true });
      out.listeners = window.__L.filter((l) => l[0] === 'click').map(([t, on, f, o]) => [on === window ? 'window' : on === document ? 'document' : String(on.className || on.id || on.nodeName), typeof o === 'object' ? JSON.stringify(o) : String(o), String(f).slice(0, 160)]);
      const all = window.__L.filter((l) => l[0] === 'click' && !(l[1] instanceof Node && !l[1].isConnected)), tries = ['a', 'b', 'c', 'd']; const orig = window.fetch;
      for (const how of tries) { const k = /^without (\d+)/.exec(how), L = k && all[Number(k[1])]; if (L) L[1].removeEventListener(L[0], L[2], L[3]); if (how.startsWith('preview off')) window.fetch = (...a) => String(a[0]).includes('/preview') ? new Promise(() => {}) : orig(...a);
        log.length = 0; t0 = performance.now(); window.__R = []; const e = plate(), r = e.getBoundingClientRect(), i = { bubbles: true, cancelable: true, pointerId: 77, pointerType: 'touch', isPrimary: true, clientX: r.left + 30, clientY: r.top + 40, button: 0 };
        e.setPointerCapture = () => {}; e.dispatchEvent(new PointerEvent('pointerdown', i)); e.dispatchEvent(new PointerEvent('pointerup', i));
        if (how.endsWith('click')) { await wait(30); e.dispatchEvent(new MouseEvent('click', i)) } if (how.endsWith('focus')) { await wait(30); e.focus() }
        await wait(900); out[how] = { aimed: plate()?.dataset.aimed ?? null, same: plate() === e, log: log.slice(0, 9), R: window.__R.map((x) => [Math.round(x[0] - t0), ...x.slice(1)]) };
        document.querySelector('.pk-scan').dispatchEvent(new PointerEvent('pointerdown', { ...i, clientX: 5, clientY: 5 })); document.querySelector('.pk-scan').dispatchEvent(new PointerEvent('pointercancel', i)); await wait(500); if (L) L[1].addEventListener(L[0], L[2], L[3]); window.fetch = orig;
      } mo.disconnect(); return out }, m.label))) }
    if (way === 'button') { const u = page.locator('[data-own-touch][aria-label="' + q(m.label) + '"]').first(), r = await u.boundingBox();
      await page.evaluate(() => { window.__ev = []; const t0 = performance.now(); window.__ev0 = t0; for (const k of ['pointerdown', 'pointerup', 'pointercancel', 'touchstart', 'click', 'keydown']) window.addEventListener(k, (e) => window.__ev.push([Math.round(performance.now() - t0), k, e.target.className?.baseVal ?? e.target.className, e.pointerType, Math.round(e.clientX), Math.round(e.clientY), Math.round(performance.now() - e.timeStamp)]), true);
        new MutationObserver((l) => l.forEach((x) => window.__ev.push([Math.round(performance.now() - t0), x.attributeName, x.target.className, x.target.getAttribute(x.attributeName)]))).observe(document.querySelector('.t-play'), { attributes: true, subtree: true, attributeFilter: ['data-aimed', 'data-raised', 'data-watching'] }) });
      console.log('BOX', JSON.stringify(r)); await tap({ x: r.x + r.width / 2, y: r.y + r.height / 2 }); await wait(500); await tap({ x: r.x + r.width / 2, y: r.y + r.height / 2 }); await wait(700); console.log('TRACE', JSON.stringify(await page.evaluate(() => window.__ev)), (await now()).last, s.last); await shot(name + '-traced') }
    console.log('STUCK', n, m.label, JSON.stringify(m), JSON.stringify({way, from}), JSON.stringify(await page.evaluate((src) => ({ same: [...document.querySelectorAll('[data-thing]')].filter((x) => x.dataset.thing === src).map((x) => [x.className, x.dataset.ghost ?? null, x.getBoundingClientRect().width, x.parentElement?.className]), all: [...document.querySelectorAll('.t-board [data-thing]')].map((x) => x.dataset.thing + ':' + (x.getAttribute('aria-label') ?? '')), uses: [...document.querySelectorAll('[data-own-touch]')].map((x) => x.getAttribute('aria-label') + '|' + x.dataset.can + '|' + x.dataset.aimed + '|' + x.getAttribute('aria-disabled')) }), m.source))); console.log('MOVES', JSON.stringify((await now()).moves.map((o) => [o.id, o.label, o.source])));
    tell(`could not be made on the board: ${m.kind} (${m.label})${from === null && m.source ? ', its card is not on the board' : ''}${to.includes(null) ? ', its place or target is not on the board' : ''}`); await shot(name + '-stuck'); if (process.env.WHY) console.log(m.label, JSON.stringify({ from, to, last }), last && await page.evaluate((p) => document.elementsFromPoint(p.x, p.y).map((e) => e.className).slice(0, 5).join(' < '), last))
    await page.keyboard.press('Escape'); await page.evaluate(async ([i, move, last]) => { await fetch(`/api/table/${i}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move, at: last }) }) }, [id, m.id, s.last]); await page.reload(); await page.waitForSelector('.t-play') }
  await wait(120); if (n % 10 === 5) await shot(name + '-after')
  for (const p of await problems()) tell(p)
}
s = await now(); if (s.over) { reel?.mark('the end'); await wait(reel ? 5000 : 2600); await shot(`play-${game}-${size}-end`) }
if (reel) console.log('film', JSON.stringify(await reel.end()))
for (const p of await problems()) tell(p)
looks.sort((a, b) => a - b)
console.log(JSON.stringify({ game, size, moves: n, over: s.over, pressed, previews: looks.length, preview_ms: { median: Math.round(looks[looks.length >> 1] ?? 0), worst: Math.round(looks.at(-1) ?? 0) }, wrong: Object.fromEntries(said) }, null, 1))
await close()
