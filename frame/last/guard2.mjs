import { open } from '~/tools/browse.mjs'
import { readdirSync, statSync, readFileSync } from 'node:fs'
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), base = `http://127.0.0.1:8101`, dir = '/tmp/hd-table-8101/'
const files = readdirSync(dir).filter((f) => /^[0-9a-f]{16}\.json$/.test(f) && readFileSync(dir + f, 'utf8').includes('unguard')).sort((a, b) => statSync(dir + b).mtimeMs - statSync(dir + a).mtimeMs); const id = files[0].slice(0, 16)
const { page, shot, close } = await open({ size: 'desk', delay: 0 })
page.on('request', (r) => { if (r.method() === 'POST' && /\/(move|preview)$/.test(r.url())) console.log(r.url().slice(-8), r.postData()) })
await page.goto(base + '/draft'); const st = await page.evaluate(async (id) => { localStorage.setItem('hyperdraft:table:intro', '["mtg"]')
  let p = await (await fetch(`/api/table/${id}?since=9999`)).json(); if (!p.moves.some((m) => m.kind === 'unguard')) { const g = p.moves.find((m) => m.kind === 'guard'); if (g) p = await (await fetch(`/api/table/${id}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move: g.id, at: p.last }) })).json() }
  return p.moves.map((m) => [m.id, m.placement, m.why_not]) }, id); console.log(id, JSON.stringify(st).slice(0, 700))
const u = st.find((m) => m[0].startsWith('unguard')); if (!u) { await close(); process.exit() }
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(4000)
const src = u[0].slice(8), s = await page.evaluate((id) => { const r = document.querySelector(`.t-play [data-thing="${id}"]`).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, src), h = { x: 864, y: 727 }
const see = (w) => page.evaluate(([w, h]) => w + ' ' + JSON.stringify([document.querySelector('[data-held]')?.dataset.held, [...document.querySelectorAll('[data-aimed]')].map((e) => e.dataset.thing ?? e.dataset.place ?? String(e.className)), [...document.querySelectorAll('[data-can=spot]')].map((e) => e.dataset.thing ?? e.dataset.place), document.elementsFromPoint(h.x, h.y).slice(0, 8).map((e) => `${e.tagName}.${e.getAttribute('class')}#${e.dataset?.thing ?? ''}${e.dataset?.ghost ?? '-'}`), document.querySelector('.t-note')?.textContent]), [w, h])
for (const ms of [0, 380, 1500]) { await page.mouse.move(s.x, s.y); await page.mouse.down(); for (let i = 1; i <= 8; i++) { await page.mouse.move(s.x + (h.x - s.x) * i / 8, s.y + (h.y - s.y) * i / 8); await wait(14) }
  await wait(ms); console.log(await see(`before ${ms}`)); await page.mouse.up(); await wait(1200); console.log(await see('after')) }
await close()
