// node turns.mjs <game> [ends] : End turn again and again; how long each "Your turn" stands, and in full or as a breath
import { chromium } from '~/tools/node_modules/playwright/index.mjs'
const [g = 'hearthstone', ends = '6'] = process.argv.slice(2), base = 'http://127.0.0.1:8519'
const b = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] }), p = await (await b.newContext({ viewport: { width: 1728, height: 934 } })).newPage()
await p.addInitScript((g) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([g])); window.stood = []; const at = new Map()
  new MutationObserver((all) => { for (const m of all) { for (const n of m.addedNodes) if (n.classList?.contains('t-banner')) at.set(n, [performance.now(), getComputedStyle(n).animationDuration]); for (const n of m.removedNodes) if (at.has(n)) stood.push(`${n.textContent} ${'brief' in n.dataset ? 'breath' : 'full'} ${Math.round(performance.now() - at.get(n)[0])} ms, ${at.get(n)[1]}`) } }).observe(document, { childList: true, subtree: true }) }, g)
await p.goto(`${base}/draft/${g}`); await p.getByRole('button', { name: 'Regular', exact: true }).first().click({ timeout: 45000 }); await p.waitForSelector('.t-controls', { timeout: 60000 })
const until = Date.now() + 100000
let shot = false
while (Date.now() < until && await p.evaluate(() => stood.length) < Number(ends)) {
  const over = await p.locator('[aria-label="The match is over"]').count(); if (over) break
  await p.evaluate(() => { const b = [...document.querySelectorAll('.t-controls button')].filter((x) => !x.disabled && x.offsetWidth && !/undo/i.test(x.textContent + x.ariaLabel)).pop(); b?.click() })
  if (!shot && await p.locator('.t-banner[data-brief]').count()) { shot = true; await p.screenshot({ path: `~/lab/small19/out/breath-${g}.png` }) }
  await p.waitForTimeout(120)
}
console.log(g, JSON.stringify(await p.evaluate(() => stood), null, 1)); await b.close()
