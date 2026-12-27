// node hand.mjs <port> <base>: keeps a page; POST js body evaluated with page, shot, wait
import http from 'node:http'; import { open } from '~/tools/browse.mjs'
const o = await open({ size: process.env.SIZE ?? 'desk', delay: 0, dir: '~/lab/critic4' }); const { page, shot } = o
import { film, listenIn } from '~/lab/critic4/tools/film.mjs'
await listenIn(page); let R = null
const reel = async (n) => { R = await film(page, `~/lab/critic4/reel/${n}`, { width: 1200 }); R.mark(n) }, cut = async () => JSON.stringify(await R.end())
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
// burst: n pictures every ms while something goes on
const burst = async (name, n, ms) => { for (let i = 0; i < n; i++) { const t = Date.now(); await page.screenshot({ path: `~/lab/critic4/b/${name}-${String(i).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 80 }); await wait(Math.max(0, ms - (Date.now() - t))) } }
const things = () => page.evaluate(() => [...document.querySelectorAll('[data-thing],[data-place],button,a')].map((e) => { const r = e.getBoundingClientRect(); return r.width ? `${e.dataset.thing ? 'T:' + e.dataset.thing : e.dataset.place ? 'P:' + e.dataset.place : e.tagName} ${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}x${Math.round(r.height)} ${(e.getAttribute('aria-label') ?? e.textContent).trim().slice(0, 70).replace(/\s+/g, ' ')}${e.dataset.can ? ' [' + e.dataset.can + ']' : ''}` : null }).filter(Boolean).join('\n'))
const drag = async (x1, y1, x2, y2, hold = 400) => { await page.mouse.move(x1, y1, { steps: 6 }); await wait(250); await page.mouse.down(); await page.mouse.move((x1 + x2) / 2, (y1 + y2) / 2, { steps: 8 }); await page.mouse.move(x2, y2, { steps: 8 }); await wait(hold); await page.mouse.up() }
http.createServer(async (q, s) => { let b = ''; for await (const c of q) b += c; try { const f = new (Object.getPrototypeOf(async () => {}).constructor)('page', 'shot', 'wait', 'burst', 'things', 'drag', 'reel', 'cut', b); const r = await f(page, shot, wait, burst, things, drag, reel, cut); s.end(typeof r === 'string' ? r : JSON.stringify(r ?? 'ok')) } catch (e) { s.end('ERR ' + e.message.slice(0, 400)) } }).listen(+process.argv[2])
