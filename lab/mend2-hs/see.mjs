// far -w 1 -s ~/lab/mend2-hs node ~/lab/mend2-hs/see.mjs desk|phone <scene> <body.js>    plays a laid-out scene
import { open } from '~/tools/browse.mjs'
import fs from 'node:fs'
const [size, scene, file] = process.argv.slice(2), base = 'http://127.0.0.1:8391'
const { page, shot, problems, close } = await open({ size, delay: 60 })
const wait = (ms) => page.waitForTimeout(ms)
await page.goto(`${base}/draft/hearthstone`); await page.waitForSelector('.t-start, .t-door-ready', { timeout: 60000 })
const id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'hearthstone', level: 'regular', seed: 9000 + Number(scene) })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(4500)
const state = () => page.evaluate(async (i) => await (await fetch(`/api/table/${i}?since=-1`)).json(), id)
const board = async () => (await state()).steps.at(-1).board
const last = async () => { const s = await state(); return s.steps.slice(1).map((x) => x.label).join(' / ') }
const by = (b, zone, name) => zone.find((i) => b.cards[i]?.name === name)
const box = async (sel) => page.evaluate((s) => [...document.querySelectorAll(s)].map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height), (e.getAttribute('aria-label') ?? e.innerText ?? '').replace(/\n+/g, '/').slice(0, 60)].join(' ') }), sel)
const ctr = async (t) => { if (Array.isArray(t)) return t; const l = page.locator(/^\d+$/.test(t) ? `.t-board [data-thing="${t}"]:not([data-ghost])` : t).last(), b = await l.boundingBox(); if (/^\d+$/.test(t) && await l.evaluate((e) => e.classList.contains('t-hand-card'))) return [b.x + Math.min(28, b.width / 2), b.y + b.height * 0.45]; return [b.x + b.width / 2, b.y + b.height / 2] }
const click = async (t, w = 700) => { const [x, y] = await ctr(t); size === 'phone' ? await page.touchscreen.tap(x, y) : await page.mouse.click(x, y); await wait(w) }
const hover = async (t, w = 900) => { const [x, y] = await ctr(t); await page.mouse.move(x, y, { steps: 5 }); await wait(w) }
const cdp = size === 'phone' ? await page.context().newCDPSession(page) : null
const T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] })
const press = async (t, ms = 700) => { const [x, y] = await ctr(t); await T('touchStart', x, y); await wait(ms); await T('touchEnd', x, y); await wait(500) }
const drag = async (a, b, w = 1500) => { const [x, y] = await ctr(a), [X, Y] = await ctr(b)
  if (cdp) { await T('touchStart', x, y); await wait(80); for (let i = 1; i <= 10; i++) { await T('touchMove', x + (X - x) * i / 10, y + (Y - y) * i / 10); await wait(25) } await wait(500); await T('touchEnd'); await wait(w); return }
  await page.mouse.move(x, y, { steps: 3 }); await wait(100); await page.mouse.down(); await page.mouse.move(X, Y, { steps: 12 }); await wait(500); await page.mouse.up(); await wait(w) }
const FIRE = '.hs-kiln', FIELD = '.hs-half[data-who=you]'
const all0 = { scene }; const A = Object.getPrototypeOf(async () => {}).constructor, all = { page, shot: (n) => shot(`${scene}-${size}-${n}`), wait, state, board, last, by, box, click, hover, press, drag, FIRE, FIELD, size, id, scene: Number(scene) }
try { await new A(...Object.keys(all), fs.readFileSync(file, 'utf8'))(...Object.values(all)) } catch (e) { console.log('ERR', String(e).slice(0, 800)); await shot(`${scene}-${size}-err`) }
const p = await problems(); if (p.length) console.log('PROBLEMS', p); await close()
