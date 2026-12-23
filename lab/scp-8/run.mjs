// node hand.mjs <port>: keeps a phone page; POST js evaluated with everything below
import http from 'node:http'; import { chromium } from 'playwright'
import { film, listenIn } from '~/tools/film.mjs'
const D = '~/lab/scp-8/shots'
const browser = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] })
let W = 390, H = 844, context, page, cdp, R
const wrong = []
const fresh = async (w = 390, h = 844) => { if (context) await context.close(); W = w; H = h
  context = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }); page = await context.newPage(); cdp = await context.newCDPSession(page); await listenIn(page)
  page.on('pageerror', (e) => wrong.push(String(e).slice(0, 200))); page.on('console', (m) => m.type() === 'error' && wrong.push(m.text().slice(0, 200))) }
await fresh()
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const shot = async (n) => { await page.screenshot({ path: `${D}/${n}.png` }); return n }
const T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts })
const down = (x, y) => T('touchStart', [{ x, y, radiusX: 11, radiusY: 11 }]), move = (x, y) => T('touchMove', [{ x, y, radiusX: 11, radiusY: 11 }]), up = () => T('touchEnd', [])
const tap = async (x, y, ms = 60) => { await down(x, y); await wait(ms); await up() }
const slide = async (x1, y1, x2, y2, steps = 14, each = 18) => { for (let i = 1; i <= steps; i++) { await move(x1 + (x2 - x1) * i / steps, y1 + (y2 - y1) * i / steps); await wait(each) } }
const drag = async (x1, y1, x2, y2, { hold = 400, name, first = 60 } = {}) => { await down(x1, y1); await wait(first); await slide(x1, y1, x2, y2); await wait(hold); if (name) await shot(name); await up() }
const burst = async (name, n, ms) => { for (let i = 0; i < n; i++) { const t = Date.now(); await page.screenshot({ path: `${D}/b/${name}-${String(i).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 80 }); await wait(Math.max(0, ms - (Date.now() - t))) } }
const things = () => page.evaluate(() => [...document.querySelectorAll('[data-thing],[data-place],button,a,[role=button]')].map((e) => { const r = e.getBoundingClientRect(); return r.width ? `${e.dataset.thing ? 'T:' + e.dataset.thing : e.dataset.place ? 'P:' + e.dataset.place : e.tagName}.${String(e.className?.baseVal ?? e.className).split(' ')[0]} ${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}x${Math.round(r.height)} ${(e.getAttribute('aria-label') ?? e.textContent).trim().slice(0, 60).replace(/\s+/g, ' ')}${e.dataset.can ? ' [' + e.dataset.can + ']' : ''}` : null }).filter(Boolean).join('\n'))
// every text on the page smaller than 12 px as drawn (with transforms), or running over the edge
const small = (min = 12) => page.evaluate((min) => { const o = {}; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n
  while ((n = w.nextNode())) { const t = n.textContent.trim(); if (!t) continue; const e = n.parentElement, cs = getComputedStyle(e); if (cs.visibility === 'hidden' || +cs.opacity === 0) continue; const g = document.createRange(); g.selectNodeContents(n); const r = g.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue
    let s = 1; const b = e.getBoundingClientRect(); if (e.offsetHeight) s = Math.min(b.width / e.offsetWidth, b.height / e.offsetHeight) || 1; let hid = false; for (let p = e; p; p = p.parentElement) if (+getComputedStyle(p).opacity < 0.05) hid = true; if (hid) continue
    const px = parseFloat(cs.fontSize) * s; const edge = r.left < -1 || r.right > innerWidth + 1; if (px < min || edge) { const k = `${px.toFixed(1)}px ${String(e.className?.baseVal ?? e.className).split(' ')[0] || e.tagName}${edge ? ' OVER EDGE' : ''}`; (o[k] ??= []).push(`${t.slice(0, 50)}@${Math.round(r.left)},${Math.round(r.top)}`) } }
  return Object.entries(o).map(([k, v]) => `${k} x${v.length}: ${v.slice(0, 3).join(' | ')}`).join('\n') }, min)
const reel = async (n) => { R = await film(page, `${D}/reel/${n}`, { width: 780 }); R.mark(n) }, mark = (s) => R.mark(s), cut = async () => JSON.stringify(await R.end())
const state = () => page.evaluate(async () => { const id = location.pathname.split('/').pop(); const p = await (await fetch(`/api/table/${id}?since=999999`)).json(); return JSON.stringify({ last: p.last, turn: p.turn, over: p.over, moves: p.moves.map((m) => `${m.kind}|${m.label}|${m.source}|${m.placement}|${m.targets}|${m.why_not ?? ''}`) }, null, 0) })
const start = async (base, game, level = 'regular', seed = 7, deck, foe, turnOffIntro = true) => { await page.goto(`${base}/draft/${game}`); const id = await page.evaluate(async (m) => { if (m.off) localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); delete m.off; return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game, level, seed, ...(deck ? { deck } : {}), ...(foe ? { foe_deck: foe } : {}), off: turnOffIntro }); await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 20000 }); return id }
const size = async (w, h) => { await page.setViewportSize({ width: w, height: h }) }
const box = (sel) => page.evaluate((s) => { const all = [...document.querySelectorAll(s)].filter((e) => e.getBoundingClientRect().width); const r = all[0]?.getBoundingClientRect(); return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2, l: r.left, t: r.top, w: r.width, h: r.height } : null }, sel)
const thingAt = (id) => page.evaluate((id) => { const e = [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].find((x) => x.dataset.thing === id); if (!e) return null; const r = e.getBoundingClientRect(); for (const [u, v] of [[.5,.5],[.3,.5],[.15,.5],[.7,.5],[.85,.5],[.5,.2],[.2,.2],[.5,.8]]) { const x = r.left + r.width * u, y = r.top + r.height * v; if (document.elementFromPoint(x, y)?.closest('[data-thing]') === e) return { x, y, w: r.width, h: r.height, l: r.left, t: r.top } } return { x: r.left + r.width / 2, y: r.top + r.height / 2, covered: true, w: r.width, h: r.height, l: r.left, t: r.top } }, id)
const placeAt = async (n) => { let b = await box(`.t-board [data-place="${n}"]`); if (b) return b; const m = /^(.*?)(\d+)$/.exec(n); return m ? box(`.t-board [data-row="${m[1]}"]`) : null }
const st = async () => JSON.parse(await state())
const mouse = async (w = 1728, h = 934) => { if (context) await context.close(); W = w; H = h; context = await browser.newContext({ viewport: { width: w, height: h } }); page = await context.newPage(); cdp = await context.newCDPSession(page); await listenIn(page); page.on('pageerror', (e) => wrong.push(String(e).slice(0, 200))); page.on('console', (m) => m.type() === 'error' && wrong.push(m.text().slice(0, 200))) }
// plays a move whose label matches with a finger's drag (or a tap when it has no way), waits; returns the new list
const mv = async (re, { hold = 350, to, shotAt } = {}) => { const s = await st(), row = s.moves.map((m) => m.split('|')).find((m) => new RegExp(re, 'i').test(m[1]) && !m[5]); if (!row) return 'no such move: ' + s.moves.join('\n'); const [kind, label, src, pl, tg] = row
  const ends = [...(pl && pl !== 'null' ? [await placeAt(pl)] : []), ...(tg ? await Promise.all(tg.split(',').map(thingAt)) : [])]; if (R) R.mark('you: ' + label)
  if (!src || src === 'null') { const e = /end|pass|done|next|keep/i.test(kind) ? await box('.t-controls .t-end') : ends[0]; if (e) await tap(e.x, e.y) }
  else { const a = await thingAt(src); if (!a) return 'no source ' + label; const z = to ?? ends[0] ?? { x: W / 2, y: H * 0.5 }; await down(a.x, a.y); await wait(70); await slide(a.x, a.y, z.x, z.y); await wait(hold); if (shotAt) await shot(shotAt); await up(); await wait(350); for (const e of ends.slice(1)) if (e) { await tap(e.x, e.y); await wait(350) } }
  await wait(500); const n = await st(); return (n.last === s.last ? 'NOTHING HAPPENED ' : 'ok ') + label }
const mine = async (max = 25000) => { const t = Date.now(); while (Date.now() - t < max) { const s = await st(); if (s.over) return 'OVER ' + JSON.stringify(s.over); if (s.turn === 'you' && await page.evaluate(() => !document.querySelector('.t-play')?.hasAttribute('data-watching'))) return Date.now() - t; await wait(100) } return 'timeout' }
const mvs = async () => (await st()).moves.map((m) => m.split('|').slice(0, 2).concat(m.split('|')[5] ? 'NOT:' + m.split('|')[5] : []).join('|')).join('\n')
const problems = () => wrong.splice(0)
const A = Object.getPrototypeOf(async () => {}).constructor
const env = { mouse, page: () => page, shot, wait, burst, things, small, down, move, up, tap, slide, drag, reel, mark, cut, state, start, size, fresh, problems, mv, mine, mvs, st, thingAt, placeAt, box, B: process.env.BASE ?? 'http://127.0.0.1:8492' }
import fs from 'node:fs'
for (const f of process.argv.slice(2)) { try { const r = await new A(...Object.keys(env), fs.readFileSync(f, 'utf8'))(...Object.values(env)); console.log(typeof r === 'string' ? r : JSON.stringify(r ?? 'ok')) } catch (e) { console.log('ERR ' + (e.stack ?? e).slice(0, 700)) } }
console.log(problems().slice(0, 8).join('\n')); await browser.close(); process.exit(0)
