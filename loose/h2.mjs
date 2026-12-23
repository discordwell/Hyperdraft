import { serveBuild } from '~/wt/frame/scripts/shelf/build-site.mjs'
import { chromium } from '~/tools/node_modules/playwright/index.mjs'
const own = await serveBuild('~/lab/front-pub/m/four-dollars', 'four-dollars'), b = await chromium.launch({ args: ['--disable-gpu'] })
await Promise.all([['own', own.url], ['live', 'https://hyperdraft.discordwell.com']].map(async ([n, base]) => {
  const c = await b.newContext({ viewport: { width: 1200, height: 750 }, reducedMotion: 'reduce' }), p = await c.newPage(); await p.route(/runlog/, (r) => r.abort())
  const bad = []; p.on('response', (r) => r.status() >= 400 && bad.push(r.url().split('/').slice(-3).join('/')))
  await p.goto(`${base}/roguelike/four-dollars/?hooks=1&frozen=1&seed=7`); await p.waitForFunction(() => '__yard' in window, null, { timeout: 60000 })
  await p.evaluate(async () => { await window.__yard.ready?.(); await window.__yard.load({ reference: 'v2-elite' }); await window.__yard.settled() })
  const t0 = Date.now(), sizes = []
  for (const at of [0, 1200, 2400, 3600, 5000, 7000]) { await p.waitForTimeout(Math.max(0, at - (Date.now() - t0))); sizes.push(`${at}:${(await p.screenshot({ path: `~/lab/front-pub/t/${n}.png` })).length}`) }
  console.log(n, sizes.join(' '), bad.slice(0, 5), await p.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src).slice(0, 5)))
}))
await b.close(); own.close()
