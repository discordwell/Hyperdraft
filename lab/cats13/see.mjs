// see10.mjs <page.json> desk|phone <port> <out dir> [back=2]: opens a match that is over as somebody who has played, two moves before its end, lets the rest come, films it.
import { open, SIZES } from '~/tools/browse.mjs'
import { listenIn } from '~/tools/film.mjs'
import { mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs'
const [, , file, size, port, dir, backS] = process.argv, back = parseInt(backS ?? '2'), base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const P = JSON.parse(readFileSync(file, 'utf8')), id = P.id, game = P.game
rmSync(dir, { recursive: true, force: true }); mkdirSync(`${dir}/frames`, { recursive: true })
const { page, problems, close } = await open({ size, delay: 0 })
// The page's own clock can be slowed: its timers, its times, its animations and its sounds all run K times slower, so that a crowded machine still draws every part of a blow. All times written are the page's.
const K = Number(/k(\d)/.exec(backS ?? '')?.[1] ?? process.env.K ?? 4)
await page.addInitScript(() => {
  let k = 1, r0 = 0, f0 = 0; const real = performance.now.bind(performance), now = () => f0 + (real() - r0) / k, T = performance.timeOrigin
  performance.now = now; const D = Date.now.bind(Date), d0 = D() - real(); Date.now = () => Math.round(d0 + now())
  const st = window.setTimeout.bind(window), si = window.setInterval.bind(window), raf = window.requestAnimationFrame.bind(window)
  window.setTimeout = (f, ms = 0, ...a) => st(f, ms * k, ...a); window.setInterval = (f, ms = 0, ...a) => si(f, ms * k, ...a); window.requestAnimationFrame = (f) => raf(() => f(now()))
  const g = Object.getOwnPropertyDescriptor(BaseAudioContext.prototype, 'currentTime').get, at = new WeakMap()
  Object.defineProperty(BaseAudioContext.prototype, 'currentTime', { get() { const c = g.call(this); if (this instanceof OfflineAudioContext) return c; const p = at.get(this) ?? { k: 1, r: 0, f: 0 }; if (p.k !== k) { p.f += (c - p.r) / p.k; p.r = c; p.k = k; at.set(this, p) } return p.f + (c - p.r) / p.k } })
  window.__slow = (n) => { const f = now(); r0 = real(); f0 = f; k = n; return [T + f, T + r0] } // [the page's time, the real one] of the change
  window.__real = () => T + real()
})
if (process.env.RM) await page.emulateMedia({ reducedMotion: 'reduce' })
await listenIn(page)
await page.addInitScript(([g, names]) => { try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([g])) } catch { /* */ } }, [game])
// cut before the move that is `back` moves from the end; the turn steps between count for nothing
const moves = P.steps.filter((s) => s.by !== null && s.undoes === null).map((s) => s.n), n = Math.max(1, moves[Math.max(0, moves.length - back)] ?? 1)
let let_go; const held = new Promise((r) => { let_go = r }); let first = true
await page.route(`**/api/table/${id}**`, async (route) => {
  const u = route.request().url(); if (!u.includes('since=')) return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' })
  if (first) { first = false; return route.fulfill({ contentType: 'application/json', body: JSON.stringify({ ...P, steps: P.steps.slice(0, n), last: n - 1, over: null, turn: 'foe', moving: 'foe', moves: [], ask: null }) }) }
  await held; const since = Number(new URL(u).searchParams.get('since')); return route.fulfill({ contentType: 'application/json', body: JSON.stringify({ ...P, steps: P.steps.slice(since + 1) }) }).catch(() => {})
})
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 40000 }); await wait(5000)
await (size === 'phone' ? page.touchscreen.tap(3, SIZES[size].height - 3) : page.mouse.click(3, SIZES[size].height - 3)); await page.keyboard.press('Escape'); await wait(600)
await page.evaluate(() => {
  const now = () => performance.timeOrigin + performance.now(); window.__t = []; let was = {}
  const see = () => { // what stands on the page, and when it changes
    const e = document.querySelector('.t-ending, .t-over'), b = document.querySelector('.t-end-again'), is = { end: !!e, words: e?.querySelector('h2') ? (e.querySelector('h2').getAttribute('aria-label') ?? e.querySelector('h2').textContent) : '', said: document.querySelector('.t-strip-said')?.textContent ?? '', button: document.querySelector('.t-controls .t-end')?.textContent ?? '', plate: [...document.querySelectorAll('[class*=turn-plate],[class*=yourturn],.t-turn-says')].map((x) => x.textContent).join('|') }
    for (const k in is) if (is[k] !== was[k]) window.__t.push([now(), k, String(is[k])]); was = is }
  new MutationObserver(see).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true }); see() })
await page.evaluate(() => { const w = document.querySelector('.mc-world'); if (!w) return; window.__scale = []; const f = () => { window.__scale.push([performance.timeOrigin + performance.now(), new DOMMatrix(getComputedStyle(w).transform).a]); requestAnimationFrame(f) }; f() })
const cdp = await page.context().newCDPSession(page), frames = []
cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => { const f = `frames/${String(frames.length).padStart(5, '0')}.jpg`; frames.push([metadata.timestamp * 1000, f]); writeFileSync(`${dir}/${f}`, Buffer.from(data, 'base64')); cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {}) })
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 72, maxWidth: size === 'phone' ? 390 : 1152, maxHeight: 844, everyNthFrame: 1 })
await cdp.send('Animation.enable'); await cdp.send('Animation.setPlaybackRate', { playbackRate: 1 / K })
const [go, goReal] = await page.evaluate((k) => window.__slow(k), K); let_go()
let missing = ''; await page.waitForSelector('.t-ending, .t-over', { timeout: 25000 * K }).catch(() => { missing = 'THE END NEVER CAME' }); await wait(3600 * K)
await cdp.send('Page.stopScreencast')
const got = await page.evaluate(() => ({ log: window.__film?.log ?? [], touched: window.__film?.touched ?? [], t: window.__t }))
await page.screenshot({ path: `${dir}/end.png` })
const endAt = got.t.find(([, k, v]) => k === 'end' && v === 'true')?.[0] ?? go
const r = (t) => Math.round(t - endAt)
const sc = await page.evaluate(() => window.__scale ?? null); if (sc) writeFileSync(`${dir}/scale.json`, JSON.stringify(sc.map(([t, a]) => [r(t), +a.toFixed(3)])))
writeFileSync(`${dir}/film.json`, JSON.stringify({ file, size, over: P.over, steps: P.steps.slice(n).map((s) => ({ by: s.by, kind: s.kind, label: s.label, beats: s.beats.map((b) => b.kind) })), frames: frames.map(([t, f]) => [r(go + (t - goReal) / (t < goReal ? 1 : K)), f]), go: r(go),
  sounds: got.log.filter((s) => s.ms >= go - 100).map((s) => ({ ...s, ms: r(s.ms) })).sort((a, b) => a.ms - b.ms), touched: got.touched.filter((s) => s.ms >= go - 100).map((s) => ({ ...s, ms: r(s.ms) })), t: got.t.map(([t, k, v]) => [r(t), k, v]) }))
console.log(`${dir}: ${missing} frames ${frames.length}, from ${r(go)} ms; ${(await problems()).join(' | ')}`); await close()
