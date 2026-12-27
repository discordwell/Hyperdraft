import { chromium } from '~/tools/node_modules/playwright/index.mjs'
const b = await chromium.launch({ args: ['--disable-gpu'] })
await Promise.all([['no-preference', 'a'], ['reduce', 'b']].map(async ([reducedMotion, n]) => {
  const c = await b.newContext({ viewport: { width: 1200, height: 750 }, reducedMotion }), p = await c.newPage(); await p.route(/runlog/, (r) => r.abort())
  await p.goto('https://hyperdraft.discordwell.com/roguelike/four-dollars/?hooks=1&frozen=1&seed=7'); await p.waitForFunction(() => '__yard' in window, null, { timeout: 60000 })
  await p.evaluate(async () => { await window.__yard.ready?.(); await window.__yard.load({ reference: 'v2-elite' }); await window.__yard.settled() }); await p.waitForTimeout(3000); await p.screenshot({ path: `~/lab/front-pub/t/h-${n}.png` })
}))
await b.close()
