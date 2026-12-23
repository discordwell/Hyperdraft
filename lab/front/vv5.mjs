import { createRequire } from 'node:module'
const { chromium } = createRequire('~/tools/x.js')('playwright')
const b = await chromium.launch({ args: ['--mute-audio', '--disable-gpu'] })
const c = await b.newContext({ viewport: { width: 1200, height: 750 }, deviceScaleFactor: 1 })
await c.route(/runlog/, (r) => r.abort())
const p = await c.newPage(); p.on('pageerror', (e) => console.log('err', String(e).slice(0, 300)))
const t0 = Date.now(), T = () => ((Date.now() - t0) / 1000).toFixed(1)
await p.goto('https://hyperdraft.discordwell.com/roguelike/viviston/?hooks=1&seed=7'); await p.waitForFunction(() => '__yard' in window)
await p.evaluate(() => window.__yard.ready()); console.log(T(), 'ready')
await p.getByRole('button', { name: 'Regular' }).click(); await p.waitForTimeout(3000)
const see = () => p.evaluate(() => { const y = window.__yard; return { here: y.here(), legal: y.legal().slice(0, 30).map((l) => l.key + '=' + l.name), page: document.querySelector('[data-page]')?.dataset.page, layout: Object.keys(y.layout()).join(' ') } })
console.log(T(), JSON.stringify(await see()).slice(0, 1500))
await p.screenshot({ path: 'vv1.png', timeout: 40000 }); console.log(T(), 'shot')
for (let i = 0; i < 8; i++) {
  const s = await see(); if (!s.legal.length) break
  const k = s.legal[0].split('=')[0]; const r = await Promise.race([p.evaluate((k) => window.__yard.act(k), k), new Promise((r) => setTimeout(r, 15000, 'slow'))])
  await p.waitForTimeout(500); console.log(T(), k, JSON.stringify(r), JSON.stringify(await see()).slice(0, 700)); await p.screenshot({ path: `vva${i}.png`, timeout: 40000 })
}
await b.close()
