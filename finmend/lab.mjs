import { open } from '~/tools/browse.mjs'
import { writeFileSync } from 'node:fs'
const base = 'http://127.0.0.1:8311', wait = (ms) => new Promise((r) => setTimeout(r, ms)); writeFileSync('/tmp/finmend/scene', 'mine')
const { page, shot, close } = await open({ size: 'phone', delay: 60 })
const id = (await (await fetch(base + '/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'finance', level: 'regular', seed: 8, deck: 'Vulture Fund', foe_deck: 'Bear Raid' }) })).json()).id
await page.goto(base + '/draft'); await page.evaluate(() => localStorage.setItem('hyperdraft:table:intro', '["finance"]'))
await page.goto(`${base}/play/${id}`); await page.waitForFunction(() => /End turn/.test(document.querySelector('.t-end')?.innerText ?? ''), null, { timeout: 40000 }); await wait(1500)
const r = await page.locator('.fi-trader[aria-label^="Zombie Company,"]').boundingBox(); await page.touchscreen.tap(r.x + r.width / 2, r.y + r.height * .45); await wait(900); await shot('lifted')
console.log(await page.evaluate(() => [...document.querySelectorAll('.fi-cash small, .fi-pump small')].map((s) => { const r = s.getBoundingClientRect(); return `${s.innerText} ${Math.round(r.left)}..${Math.round(r.right)}` }).join(' | ')))
await close()
