import { open } from '~/tools/browse.mjs'
import { writeFileSync } from 'node:fs'
const base = 'http://127.0.0.1:8311', wait = (ms) => new Promise((r) => setTimeout(r, ms)); writeFileSync('/tmp/finmend/scene', 'mine')
const post = async (u, b) => (await fetch(base + u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
const { page, shot, close } = await open({ size: 'phone', delay: 60 })
const id = (await post('/api/table', { game: 'finance', level: 'regular', seed: 8, deck: 'Vulture Fund', foe_deck: 'Bear Raid' })).id
await page.goto(base + '/draft'); await page.evaluate(() => localStorage.setItem('hyperdraft:table:intro', '["finance"]'))
await page.goto(`${base}/play/${id}`); await page.waitForFunction(() => /End turn/.test(document.querySelector('.t-end')?.innerText ?? ''), null, { timeout: 40000 }); await wait(1500)
const at = async (sel, y = .45) => { const r = await page.locator(sel).first().boundingBox(); return { x: r.x + r.width / 2, y: r.y + r.height * y } }
const kinds = async () => (await (await fetch(`${base}/api/table/${id}?since=0`)).json()).steps.map((s) => s.label).join(' / ')
for (const who of ['Zombie Company', 'Lone Wolf']) {
  const a = await at(`.fi-trader[aria-label^="${who},"]`), p = await at('.fi-pump', .6)
  await page.touchscreen.tap(a.x, a.y); await wait(700); await page.touchscreen.tap(p.x, p.y); await wait(900); await shot('pump-' + who.slice(0, 4))
  const n = await page.locator('.t-choice-one').count(); console.log(who, 'choices', n, await kinds())
  if (n) { const c = page.locator('.t-choice-one').last(); await c.tap(); await wait(700); await shot('pump-once'); await c.tap() } else await page.touchscreen.tap(p.x, p.y)
  await wait(2500); console.log(who, await kinds())
}
await close()
