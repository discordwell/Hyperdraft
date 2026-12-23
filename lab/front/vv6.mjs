import { createRequire } from 'node:module'
const { chromium } = createRequire('~/tools/x.js')('playwright')
const b = await chromium.launch({ args: ['--mute-audio', '--disable-gpu'] })
const c = await b.newContext({ viewport: { width: 1200, height: 750 }, deviceScaleFactor: 1 })
await c.route(/runlog/, (r) => r.abort())
const p = await c.newPage(); const t0 = Date.now(), T = () => ((Date.now() - t0) / 1000).toFixed(1)
await p.goto('https://hyperdraft.discordwell.com/roguelike/viviston/?hooks=1&seed=7'); await p.waitForFunction(() => '__yard' in window)
await p.evaluate(() => window.__yard.ready())
await p.getByRole('button', { name: 'Regular' }).click(); await p.waitForFunction(() => window.__yard.legal().length, null, { timeout: 30000 })
for (const [i, want] of [' and ', 'Palm: take hold of Snatcher', 'Great Arm: take hold of Raider'].entries()) {
  const k = await p.evaluate((w) => window.__yard.legal().find((l) => l.name.includes(w))?.key, want)
  console.log(T(), want, k, JSON.stringify(await p.evaluate((k) => window.__yard.act(k), k)))
  await p.waitForTimeout(1500)
  if (!i) console.log(await p.evaluate(() => { const e = [...document.querySelectorAll('*')].filter((x) => x.children.length === 0 && /^(This rib|A container|Hers now|End the turn)/.test(x.textContent)); return e.map((x) => { const o = []; for (let y = x; y && y !== document.body; y = y.parentElement) o.push(y.className + JSON.stringify({ ...y.dataset })); return x.textContent.slice(0, 20) + ' : ' + o.join(' < ') }).join('\n') }), JSON.stringify(await p.evaluate(() => window.__yard.layout())))
}
await p.screenshot({ path: 'vw.png', timeout: 60000 }); console.log(T(), 'shot'); await b.close()
