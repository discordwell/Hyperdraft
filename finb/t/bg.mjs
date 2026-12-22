import { open } from '~/tools/browse.mjs'
const { page, close } = await open({ size: 'desk', delay: 0, dir: '/tmp/finb/shots' })
for (const g of ['finance', 'hearthstone']) { await page.goto('http://127.0.0.1:8301/draft/' + g); await page.waitForTimeout(3000)
console.log(g, JSON.stringify(await page.evaluate(() => { const r = (q) => { const e = document.querySelector(q); if (!e) return null; const b = e.getBoundingClientRect(); return [q, b.top, b.height, getComputedStyle(e).position, getComputedStyle(e).animationName] }; return [innerHeight, document.documentElement.scrollHeight, r('.t-door-picture'), r('.t-door-picture > *'), r('.t-door'), r('.t-door-foot'), r('.t-start')] }))) }
await close()
