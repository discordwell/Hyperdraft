// node drive.mjs <port> <base>: one page for critic 9b, driven one step at a time by hand. POST a js body.
import http from 'node:http'; import { mkdirSync, writeFileSync, rmSync } from 'node:fs'; import { execSync } from 'node:child_process'
import { createRequire } from 'node:module'; import { listenIn } from '~/tools/film.mjs'
const require = createRequire('~/tools/'); const { chromium } = require('playwright')
const [, , PORT, BASE, SIZE = 'phone'] = process.argv, phone = SIZE !== 'desk', VP = phone ? { width: 390, height: 844 } : { width: 1728, height: 934 }, D = '~/lab/critic14'
const context = await chromium.launchPersistentContext('/tmp/c14h/profile-' + SIZE, { hasTouch: phone, isMobile: phone, args: ['--disable-gpu', '--mute-audio', '--autoplay-policy=no-user-gesture-required'], viewport: VP, deviceScaleFactor: phone ? 2 : 1 })
const page = await context.newPage(), wrong = []; await listenIn(page)
page.on('pageerror', (e) => wrong.push('page: ' + String(e).slice(0, 300)))
page.on('console', (m) => m.type() === 'error' && wrong.push(m.text().slice(0, 200)))
page.on('response', (r) => r.status() >= 400 && wrong.push(`${r.status()} ${r.url()}`))
const line = await context.newCDPSession(page); await line.send('Network.enable'); await line.send('Network.emulateNetworkConditions', { offline: false, latency: 50, downloadThroughput: -1, uploadThroughput: -1 })
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
let G = 'x', ID = null
const dir = () => { mkdirSync(`${D}/${G}`, { recursive: true }); return `${D}/${G}` }
const shot = async (n, clip) => { const p = `${dir()}/${n}.jpg`; await page.screenshot({ path: p, type: 'jpeg', quality: 86, ...(clip ? { clip: { x: clip[0], y: clip[1], width: clip[2], height: clip[3] } } : {}) }); return p }
// film: a screencast in the background
let cam = null
const roll = async (name) => { const d = `/tmp/c14h/${G}/${name}`; rmSync(d, { recursive: true, force: true }); mkdirSync(d, { recursive: true }); const c = await context.newCDPSession(page), t0 = Date.now(); let n = 0
  await page.evaluate(() => { window.__film?.log.splice(0); window.__film?.touched.splice(0) }).catch(() => {})
  c.on('Page.screencastFrame', ({ data, metadata, sessionId }) => { n++; writeFileSync(`${d}/${String(Math.max(0, Math.round(metadata.timestamp * 1000 - t0))).padStart(6, '0')}.jpg`, Buffer.from(data, 'base64')); c.send('Page.screencastFrameAck', { sessionId }).catch(() => {}) })
  await c.send('Page.startScreencast', { format: 'jpeg', quality: 72, maxWidth: phone ? 780 : 1728, maxHeight: phone ? 1688 : 934, everyNthFrame: 1 })
  cam = { name, d, t0, c, n: () => n, line: [], last: '' }
  cam.timer = setInterval(async () => { try { const s = await page.evaluate(() => { const p = document.querySelector('.t-play'); const v = (q) => [...document.querySelectorAll(q)].some((e) => { const r = e.getBoundingClientRect(); return r.width > 2 && getComputedStyle(e).opacity > 0.1 }); return [p?.hasAttribute('data-watching') ? 'WATCH' : 'mine', v('.t-announce') ? 'HELD-CARD' : '', v('.t-choice') ? 'CHOICE' : '', v('.t-yourturn, .t-turn-word, .yg-turn') ? 'TURNSIGN' : '', document.querySelector('.t-strip-said')?.textContent ?? ''].filter(Boolean).join(' ') }); if (cam && s !== cam.last) { cam.last = s; cam.line.push([Date.now() - cam.t0, s]) } } catch {} }, 60) }
const cut = async () => { if (!cam) return ''; const k = cam; cam = null; clearInterval(k.timer); await k.c.send('Page.stopScreencast').catch(() => {}); const [log, tou] = await page.evaluate(() => [window.__film?.log.splice(0) ?? [], window.__film?.touched.splice(0) ?? []]).catch(() => [[], []])
  writeFileSync(`${k.d}/film.json`, JSON.stringify({ line: k.line, sounds: log.map((s) => ({ ...s, ms: Math.round(s.ms - k.t0) })), touched: tou.map((s) => ({ ...s, ms: Math.round(s.ms - k.t0) })) })); return `film ${k.name}: ${k.n()} pictures\n` + k.line.map(([t, s]) => `  ${t} ${s}`).join('\n') }
const api = (since = 999999) => page.evaluate(async ([i, s]) => (await fetch(`/api/table/${i}?since=${s}`)).json(), [ID, since])
const calmNow = () => page.evaluate(() => !document.querySelector('.t-play')?.hasAttribute('data-watching'))
// until something is asked of me again, or it is over
const settle = async (max = 90000) => { const t0 = Date.now(); let ok = 0, first = 0; while (Date.now() - t0 < max) { const s = await api(); if (s.over) { for (let i = 0; i < 150 && !(await page.evaluate(() => [...document.querySelectorAll("button,a")].some((b) => /Other decks/.test(b.textContent) && b.getBoundingClientRect().width > 4))); i++) await wait(200); await wait(1500); return `OVER after ${Date.now() - t0}` } if (s.turn === 'you' && await calmNow()) { if (!ok) first = Date.now() - t0; if (++ok >= 3) return `mine after ${first} ms` } else ok = 0; await wait(110) } return 'NOT SETTLED' }
const mid = (sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? [r.left + r.width / 2, r.top + r.height / 2] : null }, sel)
const at = (id) => page.evaluate((id) => { const e = [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].find((x) => x.dataset.thing === id); if (!e) return null; let r = e.getBoundingClientRect(); if (!r.width) r = e.querySelector('*')?.getBoundingClientRect() ?? r; if (!r.width) return null
  const spots = [[.5, .5], [.3, .5], [.7, .5], [.15, .4], [.5, .15], [.15, .7], [.85, .5], [.1, .2], [.5, .85]].map(([a, b]) => [r.left + r.width * a, r.top + r.height * b]); return spots.find((s) => s[1] < innerHeight && document.elementFromPoint(s[0], s[1])?.closest('[data-thing], [data-own-touch]') === e) ?? spots[0] }, id)
const placeAt = (name) => page.evaluate((name) => { const e = [...document.querySelectorAll('.t-board [data-place]')].filter((x) => x.dataset.place === name).sort((a, b) => b.getBoundingClientRect().width - a.getBoundingClientRect().width)[0]; if (e && e.getBoundingClientRect().width > 4) { const r = e.getBoundingClientRect(); const bare = (x, y) => { const h = document.elementFromPoint(x, y); return h && h.closest('[data-place]') === e && !h.closest('[data-thing], button') }; for (const v of [.5, .8, .35, .2, .92]) for (const u of [.5, .75, .25, .9, .1]) if (bare(r.left + r.width * u, r.top + r.height * v)) return [r.left + r.width * u, r.top + r.height * v]; return [r.left + r.width / 2, r.top + r.height / 2] }
  const m = /^(.*?)(\d+)$/.exec(name); if (!m) return null; const row = document.querySelector(`.t-board [data-row="${m[1]}"]`); if (!row) return null; const r = row.getBoundingClientRect(), n = +m[2], cards = [...row.querySelectorAll('[data-thing]:not([data-ghost])')].map((c) => c.getBoundingClientRect()), y = r.top + r.height / 2; if (!cards.length) return [r.left + r.width / 2, y]; return n >= cards.length ? [Math.min(r.right - 2, cards.at(-1).right + 8), y] : [Math.max(r.left + 2, cards[n].left - 6), y] }, name)

// ---- the finger ---- every touch is counted, with where and what lay under it
let T = [], fx = 0, fy = 0, down = false
const cdp = line, name = (x, y) => page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y), t = e?.closest('[data-thing],button,[role=button],[data-place]'); return t ? (t.getAttribute('aria-label') ?? t.dataset.place ?? t.textContent).trim().slice(0, 40) : (e?.className?.toString() ?? '-').slice(0, 30) }, [x, y]).catch(() => '?')
const tev = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, radiusX: 11, radiusY: 13, force: .6 }] })
const thumb = async (on) => page.evaluate(([on, x, y]) => { document.getElementById('c14-thumb')?.remove(); if (!on) return; const d = document.createElement('div'); d.id = 'c14-thumb'; d.style.cssText = `position:fixed;left:${x - 24}px;top:${y - 16}px;width:52px;height:150px;border-radius:26px 26px 0 0;background:#e8b48c99;border:1.5px solid #7a4a2a;transform:rotate(${x > innerWidth / 2 ? -24 : 24}deg);transform-origin:50% 16px;z-index:2147483647;pointer-events:none`; document.documentElement.append(d) }, [on, fx, fy])
const td = async (x, y) => { T.push([Math.round(x), Math.round(y), await name(x, y)]); fx = x; fy = y; down = true; await tev('touchStart', x, y) }
const tm = async (x, y, steps = 12) => { const x0 = fx, y0 = fy; for (let i = 1; i <= steps; i++) { fx = x0 + (x - x0) * i / steps; fy = y0 + (y - y0) * i / steps; await tev('touchMove', fx, fy); await wait(16) } }
const tu = async () => { down = false; await tev('touchEnd', fx, fy) }
const tap = async (x, y) => { if (Array.isArray(x)) [x, y] = x; await td(x, y); await wait(70); await tu() }
const held = async (n) => { await thumb(true); const p = await shot(n); await thumb(false); return p }
const hold = async (x, y, pic, ms = 700) => { if (Array.isArray(x)) [x, y, pic, ms = 700] = [x[0], x[1], y, pic]; await td(x, y); await wait(ms); if (pic) await held(pic); const t = await page.evaluate(() => [...document.querySelectorAll('.t-read,.t-tip,[role=tooltip],.t-note,.t-sheet,[role=dialog]')].map((e) => e.innerText.replace(/\n+/g, ' / ')).join(' || ')); await tu(); return t }
const swipe = async (x, y, dx, dy, ms = 260) => { await td(x, y); await tm(x + dx, y + dy, Math.round(ms / 16)); await tu(); await wait(500) }
const touches = (reset) => { const o = T; if (reset) T = []; return `${o.length} touches: ` + o.map((t) => `${t[0]},${t[1]} ${t[2]}`).join(' | ') }
const move = (x, y, steps = 14) => phone ? (down ? tm(x, y, steps) : null) : page.mouse.move(x, y, { steps })
const click = async (x, y) => { if (Array.isArray(x)) [x, y] = x; if (phone) return tap(x, y); T.push([x, y, 'click']); await move(x, y); await wait(140); await page.mouse.down(); await wait(60); await page.mouse.up() }
const lift = async (a) => { if (phone) { await td(...a); await wait(60); await tm(a[0], a[1] - 34, 5); await wait(140); return } T.push([a[0], a[1], 'press']); await page.mouse.move(a[0], 440, { steps: 8 }); await wait(260); await move(a[0], a[1], 8); await wait(160); await page.mouse.down(); await page.mouse.move(a[0], a[1] - 30, { steps: 4 }); await wait(140) }
const over = async (b) => { if (phone) await tm(b[0], b[1], 16); else await page.mouse.move(b[0], b[1], { steps: 14 }); await wait(420) }
const drop = async () => { if (phone) await tu(); else await page.mouse.up() }
const drag = async (a, b, pic) => { await lift(a); await over(b); if (pic) await (phone ? held(pic) : shot(pic)); await drop() }
const free = () => page.evaluate(() => { const b = document.querySelector('.t-board').getBoundingClientRect(); const bare = (x, y) => !document.elementFromPoint(x, y)?.closest('[data-thing], button, a'); for (const h of [.52, .46, .58, .4]) for (const w of [.5, .4, .6, .3, .7]) { const x = b.left + b.width * w, y = b.top + b.height * h; if (bare(x, y)) return [x, y] } return [b.left + b.width / 2, b.top + b.height / 2] })
const button = async (re) => { const p = await page.evaluate((s) => { const re = new RegExp(s, 'i'); const e = [...document.querySelectorAll('button, [role=button], a')].filter((b) => re.test((b.getAttribute('aria-label') ?? '') + ' ' + b.textContent.trim())).find((b) => { const r = b.getBoundingClientRect(); return r.width && getComputedStyle(b).visibility !== 'hidden' }); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }, re instanceof RegExp ? re.source : re); if (!p) return 'no button ' + re; await click(...p); return 'pressed ' + re }
const chain = async (...list) => { const o = []; for (const [w, opt] of list.map((x) => Array.isArray(x) ? x : [x])) { const r = await go(w, opt); o.push(r); if (/NO MOVE|NOT MADE|OVER|NOT SETTLED/.test(r)) break; await wait(250) } return o.join('\n') }
const moves = async () => (await api()).moves
/** One move of mine by its label or id, with the pointer; `pic`: a picture while it hangs over its goal. */
const go = async (what, { pic, film: f, stay } = {}) => {
  const all = (await moves()).filter((m) => !m.why_not), re = what instanceof RegExp ? what : null
  const m = re ? all.find((m) => re.test(m.label)) : all.find((m) => m.id === what || m.label === what) ?? all.find((m) => m.label.toLowerCase().includes(String(what).toLowerCase())); if (!m) return 'NO MOVE ' + what
  if (f) await roll(f)
  const before = (await api()).last, out = [`> ${m.label}`]
  const goals = async () => { const o = []; if (m.placement !== null) o.push(await placeAt(m.placement)); for (const t of m.targets) o.push(await at(t) ?? (t === 'foe' || t === 'you' || t === 'face' ? await mid(`[data-thing="${t}"]`) : null)); return o }
  const a = m.source ? await at(m.source) : null
  if (a) { await lift(a); let g = await goals(); if (!g.length) g = [await free()]; for (let i = 0; i < 6 && g.includes(null); i++) { await wait(150); g = await goals(); if (!g.length) g = [await free()] } if (g.includes(null)) out.push(`goal not found ${JSON.stringify([m.placement, m.targets])}`)
    if (g[0]) { await over(g[0]); if (pic) await (phone ? held(pic) : shot(pic)); await drop(); await wait(260); for (let i = 1; i < g.length; i++) { const n = (await goals())[i]; if (n) { await click(...n); await wait(300) } } }
  } else if (m.targets.length || m.placement !== null) { for (const g of await goals()) if (g) { await click(...g); await wait(350); if (pic) await shot(pic) } if ((await api()).last === before) for (const g of await goals()) if (g) await click(...g) }
  else { if (pic) await shot(pic); const e = await mid('.t-controls .t-end:not([aria-disabled])'); if (/^(end|pass|done|stop|keep)/i.test(m.kind) && e) await click(...e); else if (await mid(`[data-move="${m.id}"]`)) { await click(...await mid(`[data-move="${m.id}"]`)); await wait(420); if ((await api()).last === before && await mid(`[data-move="${m.id}"]`)) await click(...await mid(`[data-move="${m.id}"]`)) } else out.push(await button(m.label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))) }
  await wait(200); if ((await api()).last === before) { const c = await page.evaluate((l) => { let b = [...document.querySelectorAll('.t-choice button')].filter((e) => !e.disabled && e.getBoundingClientRect().width && e.getAttribute('aria-disabled') !== 'true'); if (b.length > 1) { const n = b.filter((e) => e.innerText.replace(/\s+/g, ' ').startsWith(l)); if (n.length) b = n.slice(0, 1) } if (b.length !== 1) return b.length ? b.map((e) => e.innerText.replace(/\s+/g, ' ')) : null; const r = b[0].getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }, m.label); if (c && typeof c[0] === 'number') { if (pic) await shot(pic); await wait(350); await click(...c) } else if (c) out.push('CHOICES ' + c.join(' / ')) }
  for (let i = 0; i < 25 && (await api()).last === before; i++) await wait(100)
  if ((await api()).last === before) { await shot(`stuck-${Date.now() % 100000}`); out.push(`NOT MADE (kind ${m.kind}, source ${m.source}, place ${m.placement}, targets ${m.targets})`); if (f) out.push(await cut()); return out.join('\n') }
  if (!stay) { out.push(await settle()); if (f) { await wait(700); out.push(await cut()) } }
  return out.join('\n')
}
/** where a thing with this name lies: 'you' hand/board first; n: which of them */
const on = async (nm, n = 0) => { const ids = await page.evaluate((nm) => { const re = new RegExp(nm, 'i'); return [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].filter((e) => re.test(e.getAttribute('aria-label') ?? '') && e.getBoundingClientRect().width > 4).sort((a, b) => b.getBoundingClientRect().top - a.getBoundingClientRect().top).map((e) => e.dataset.thing) }, nm); if (!ids[n]) throw new Error('not there: ' + nm); return at(ids[n]) }
const tapOn = async (nm, n = 0) => { const p = await on(nm, n); await click(...p); return p }
const dragOn = async (a, b, pic) => { const p = await on(a); await lift(p); const g = typeof b === 'string' ? await on(b) : b; await over(g); if (pic) await (phone ? held(pic) : shot(pic)); await drop() }
const src = async (re) => at((await moves()).find((m) => re.test(m.label)).source)
const text = () => page.evaluate(() => document.body.innerText.replace(/\s*\n\s*/g, ' | ').slice(0, 5000))
const buttons = () => page.evaluate(() => [...document.querySelectorAll('button,a,[role=button]')].map((e) => { const r = e.getBoundingClientRect(); return r.width && getComputedStyle(e).visibility !== 'hidden' ? `${Math.round(r.left + r.width / 2)},${Math.round(r.top + r.height / 2)} ${(e.getAttribute('aria-label') ?? e.textContent).trim().replace(/\s+/g, ' ').slice(0, 90)}` : null }).filter(Boolean).join('\n'))
const tip = async (x, y, pic) => { if (Array.isArray(x)) [x, y, pic] = [x[0], x[1], y]; await move(864, 420, 4); await wait(250); await move(x, y); await wait(800); if (pic) await shot(pic); return page.evaluate(() => [...document.querySelectorAll('.t-read,.t-tip,[role=tooltip],.t-note')].map((e) => e.innerText.replace(/\n+/g, ' / ')).join(' || ')) }
/** Somebody who has played: intros and lessons seen, the cards of the game read. */
const seasoned = async () => { await page.goto(`${BASE}/draft`); await page.evaluate(async () => { const all = ['cats', 'clankers', 'depths', 'draft', 'finance', 'hearthstone', 'kindling', 'minecraft', 'mtg', 'pokemon', 'scp', 'yugioh']; const w = (k, v) => localStorage.setItem('hyperdraft:table:' + k, JSON.stringify(v)); w('intro', all); w('lesson', Object.fromEntries(all.map((g) => [g, null]))) }) }
const known = (game, cards) => page.evaluate(([game, cards]) => { const mark = (t) => { let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 0x01000193); return (h >>> 0).toString(36) }; const k = 'hyperdraft:table:read:' + game, was = JSON.parse(localStorage.getItem(k) ?? '[]'), names = new Set(was.map((c) => c[0])); localStorage.setItem(k, JSON.stringify([...was, ...cards.filter((c) => c.text && !names.has(c.name)).map((c) => [c.name, mark(c.text)])].slice(-400))); return cards.length }, [game, cards])
const problems = () => wrong.splice(0)
const kids = () => { try { return execSync(`ps -eo pid,ppid --no-headers`).toString().trim().split('\n').map((l) => l.trim().split(/\s+/).map(Number)) } catch { return [] } }
const tree = () => { const all = kids(), out = []; const walk = (p) => { for (const [a, b] of all) if (b === p) { out.push(a); walk(a) } }; walk(process.pid); return out }
const sig = () => {}
const A = Object.getPrototypeOf(async () => {}).constructor
let busy = Promise.resolve()
http.createServer(async (q, s) => { let b = ''; for await (const c of q) b += c; const go1 = async () => {
  sig('SIGCONT'); if (b.trim() === 'QUIT') { s.end('bye\n'); await context.close(); process.exit(0) }
  const env = { on, tapOn, dragOn, src, tap, hold, held, swipe, touches, td, tm, tu, thumb, mid, page, context, BASE, wait, shot, roll, cut, api, settle, at, placeAt, move, click, lift, over, drop, drag, free, button, moves, go, chain, text, buttons, tip, seasoned, known, problems, game: (g) => { G = g; dir() }, match: (i) => { if (i !== undefined) ID = i; return ID } }
  let r; try { r = await new A(...Object.keys(env), b)(...Object.values(env)) } catch (e) { r = 'ERR ' + String(e.stack ?? e).slice(0, 700) }
  if (cam) { try { r = `${typeof r === 'string' ? r : JSON.stringify(r)}\n${await cut()}` } catch {} } const w = problems(); s.end((typeof r === 'string' ? r : JSON.stringify(r ?? 'ok')) + (w.length ? '\n!! ' + w.join('\n!! ') : '') + '\n'); sig('SIGSTOP') }
  busy = busy.then(go1, go1) }).listen(+PORT, '127.0.0.1', () => { sig('SIGSTOP'); console.log('ready') })
