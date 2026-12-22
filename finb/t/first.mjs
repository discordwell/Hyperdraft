// Is a person's first press on "Keep all" ever lost? One click, as soon as it is there.
import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const b = await chromium.launch(), base = 'http://127.0.0.1:8301', wait = (ms) => new Promise((r) => setTimeout(r, ms))
for (const size of ['desk', 'phone']) for (const hold of [0, 300, 2000]) {
  const c = await b.newContext(size === 'phone' ? { viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } }), p = await c.newPage()
  await p.goto(`${base}/draft/finance`)
  const id = await p.evaluate(async () => (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'finance', level: 'regular', seed: 5 }) })).json()).id)
  await p.goto(`${base}/play/${id}`); const end = p.locator('.t-controls .t-end'); await end.waitFor(); await wait(hold)
  const r = await end.boundingBox(), x = r.x + r.width / 2, y = r.y + r.height / 2
  const top = await p.evaluate(([x, y]) => document.elementsFromPoint(x, y).slice(0, 3).map((e) => e.className).join(' < '), [x, y])
  if (size === 'phone') await p.touchscreen.tap(x, y); else await p.mouse.click(x, y)
  await wait(1500)
  const s = await p.evaluate(async (i) => JSON.stringify((await (await fetch(`/api/table/${i}?since=999999`)).json()).last), id)
  console.log(size, hold, top, '->', s, await end.innerText().catch(() => '-')); if (hold === 2000) await p.screenshot({ path: `shots/first-${size}.png` }); await c.close()
}
await b.close()
