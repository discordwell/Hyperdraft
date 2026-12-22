import { open } from '~/tools/browse.mjs'
import { writeFileSync } from 'node:fs'
const [, , size, gap, card, to] = process.argv, base = 'http://127.0.0.1:8311', wait = (ms) => new Promise((r) => setTimeout(r, ms))
writeFileSync('/tmp/finmend/scene', 'mine')
const post = async (u, b) => (await fetch(base + u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
const { page, shot, problems, close } = await open({ size, delay: 60 })
const id = (await post('/api/table', { game: 'finance', level: 'regular', seed: 8, deck: 'Vulture Fund', foe_deck: 'Bear Raid' })).id
await page.goto(base + '/draft'); await page.evaluate(() => localStorage.setItem('hyperdraft:table:intro', '["finance"]'))
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.fi-trader'); await page.waitForFunction(() => /End turn/.test(document.querySelector('.t-end')?.innerText ?? ''), null, { timeout: 15000 }); await wait(900)
await page.evaluate(() => { const L = window.__log = [], t0 = performance.now(), say = (...a) => L.push(Math.round(performance.now() - t0) + ' ' + a.join(' '))
  for (const k of ['pointerdown', 'pointerup', 'click']) window.addEventListener(k, (e) => say(k, 'on', (e.target.className?.baseVal ?? e.target.className) + '|' + e.target.innerText?.slice(0, 20), 'stopped', e.defaultPrevented, 'detail', e.detail, 'late', Math.round(performance.now() - e.timeStamp)), true)
  let was = ''; const look = () => { const b = document.querySelector('.t-end'), p = document.querySelector('.t-play'), now = [b?.innerText.replace(/\s+/g, ' '), b?.dataset.move, b?.getAttribute('aria-disabled'), 'watching', p?.hasAttribute('data-watching'), 'holding', p?.hasAttribute('data-holding'), document.querySelector('[role=status]')?.textContent].join(' ; '); if (now !== was || b !== window.__b) { say(b !== window.__b ? 'NEW BUTTON' : 'state', now); was = now; window.__b = b } }
  new MutationObserver(look).observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true }); look()
  const f = window.fetch; window.fetch = (...a) => { const u = String(a[0]?.url ?? a[0]); say('fetch', u.split('/').slice(-1)[0].slice(0, 30), (a[1]?.body ?? '').toString().slice(0, 60)); return f(...a).then((r) => { say('  came', u.split('/').slice(-1)[0].slice(0, 20), r.status); return r }) } })
const at = async (sel, y = .45) => { const r = await page.locator(sel).first().boundingBox(); return { x: r.x + r.width / 2, y: r.y + r.height * y } }
const a = await at(`.t-hand-card[aria-label^="${card}"]`), b = await at(to), end = await at('.t-end', .5)
await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2, { steps: 5 }); await page.mouse.move(b.x, b.y, { steps: 5 }); await wait(200); await page.mouse.up()
await wait(+gap); await page.mouse.click(end.x, end.y); await wait(2500)
console.log((await page.evaluate(() => window.__log)).join('\n')); await close()
