import { open } from '~/tools/browse.mjs'
import { find } from './look.mjs'
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const base = 'http://127.0.0.1:8251'
const { page, shot, problems, close } = await open({ size: 'phone', delay: 60 })
await page.goto(`${base}/draft/yugioh`)
const { id } = await find((b, own) => own.some((m) => m.kind === 'summon' && !m.targets.length), { deck: 'monarch', foe: 'dragon', seed: 12 })
await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', '["yugioh"]') })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.yg-court'); await wait(1800)
const p = await (await fetch(`${base}/api/table/${id}?since=9999`)).json()
const m = p.moves.find((o) => o.kind === 'summon' && !o.targets.length && !o.why_not); console.log(m?.label)
const where = () => page.evaluate((i) => { const e = [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].find((x) => x.dataset.thing === i); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, held: e.dataset.held, raised: e.dataset.raised } }, m.source)
const state = async (n) => console.log(n, JSON.stringify(await where()))
for (let k = 0; k < 2; k++) {
  let q = await where(); await state('rest'); await page.touchscreen.tap(q.x, q.y); await wait(90); await state('tap1'); q = await where(); await page.touchscreen.tap(q.x, q.y); await wait(90); await state('tap2'); await page.keyboard.press('Escape'); await wait(50); await state('esc')
  q = await where(); await page.touchscreen.tap(q.x, q.y); await wait(300); await state('tap3'); await page.keyboard.press('Escape'); await wait(300)
}
await close()
