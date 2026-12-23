// what stands on the page every 5 s while a lost Kindling match is passed through
import { chromium } from '~/tools/node_modules/playwright/index.mjs'
const base = 'http://127.0.0.1:8676', b = await chromium.launch({ args: ['--mute-audio'] }), c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), p = await c.newPage()
p.on('pageerror', (e) => console.log('ERR', String(e).slice(0, 200)))
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), post = async (u, m) => (await fetch(`${base}/api/table${u}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()
await p.addInitScript(() => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['kindling'])))
const id = (await post('', { game: 'kindling', level: 'regular', seed: 3 })).id
await p.goto(`${base}/play/${id}`); await p.waitForSelector('.t-play')
for (let i = 0; i < 14; i++) { await wait(5000)
  const q = await (await fetch(`${base}/api/table/${id}?since=999999`)).json(), m = q.moves.filter((x) => !x.why_not)
  console.log(i, 'over', !!q.over, 'turn', q.turn, m.map((x) => x.kind).join(' ').slice(0, 60), '|', await p.evaluate(() => [...document.querySelectorAll('.t-controls button')].map((e) => e.textContent + (e.disabled ? '(off)' : '')).join(' / ') + ' | ' + (document.querySelector('.t-strip')?.textContent ?? '').slice(0, 60) + ' | end ' + !!document.querySelector('.t-ending, .t-over')))
  if (q.over) continue
  const l = p.locator('.t-controls .t-end').first(); if (await l.count()) await l.click({ timeout: 900 }).catch((e) => console.log('no click', String(e).slice(0, 80))); else if (q.turn === 'you' && m[0]) await post(`/${id}/move`, { move: (m.find((x) => /^(end|pass|done|keep)/.test(x.kind)) ?? m[0]).id, at: q.last }) }
await b.close()
