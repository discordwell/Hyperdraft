import { chromium } from '~/tools/node_modules/playwright/index.mjs'
const LIVE = 'https://hyperdraft.discordwell.com', b = await chromium.launch({ args: ['--disable-gpu'] })
await Promise.all([[1440, 900, '/'], [1920, 1080, '/'], [1100, 800, '/'], [820, 1100, '/'], [1728, 934, '/draft']].map(async ([w, h, at]) => {
  const p = await b.newPage({ viewport: { width: w, height: h } })
  await p.route('**/roguelike/**', async (r) => { const u = new URL(r.request().url()); const a = await fetch(LIVE + u.pathname + u.search); await r.fulfill({ status: a.status, contentType: a.headers.get('content-type') ?? '', body: Buffer.from(await a.arrayBuffer()) }) })
  await p.addInitScript(() => localStorage.setItem('hyperdraft:shelf:opened', JSON.stringify({ gone: 1 })))
  await p.goto(`http://127.0.0.1:8879${at}`); await p.waitForTimeout(4000); await p.screenshot({ path: `s-${w}${at === '/' ? '' : '-draft'}.png` })
  console.log(w, at, await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight]))
}))
await b.close()
