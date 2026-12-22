import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const b = await chromium.launch()
for (const [name, w, h] of [['desk', 1728, 934], ['phone', 390, 844]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } })
  await p.goto('http://127.0.0.1:8139/draft'); await p.waitForTimeout(4000)
  console.log(name, await p.evaluate(() => [document.documentElement.scrollHeight, ...[...document.querySelectorAll('article')].map((a) => a.dataset.testid + ':' + Math.round(a.getBoundingClientRect().bottom))].join(' ')))
  await p.screenshot({ path: `/tmp/shelf2-${name}.png` })
}
await b.close()
