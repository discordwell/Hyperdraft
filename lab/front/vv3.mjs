import { createRequire } from 'node:module'
const { chromium } = createRequire('~/tools/x.js')('playwright')
const b = await chromium.launch({ args: ['--mute-audio', '--disable-gpu'] })
const c = await b.newContext({ viewport: { width: 1200, height: 750 }, deviceScaleFactor: 1.5 })
await c.route(/runlog/, (r) => r.abort())
const p = await c.newPage(); p.on('pageerror', (e) => console.log('err', String(e).slice(0, 300)))
await p.goto('https://hyperdraft.discordwell.com/roguelike/viviston/?hooks=1&frozen=1&seed=7'); await p.waitForTimeout(2000)
await p.evaluate(() => window.__yard.ready()); 
console.log(await p.evaluate(() => { const y = window.__yard; return { game: Object.keys(y.game), clock: Object.keys(y.clock), frames: String(y.frames), n: y.frames().length, layout: y.layout(), legal: y.legal().slice(0, 10), obs: JSON.stringify(y.observation())?.slice(0, 300), stage: JSON.stringify(y.stage())?.slice(0, 500) } }))
await p.getByRole('button', { name: 'Regular' }).click().catch((e) => console.log(String(e).slice(0, 300)))
await p.evaluate(() => window.__yard.clock.advance?.(8000)); await p.waitForTimeout(4000)
await p.screenshot({ path: 'vv1.png' })
console.log(JSON.stringify(await p.evaluate(() => { const y = window.__yard; return { here: y.here(), legal: y.legal().slice(0, 30), layout: y.layout(), obs: JSON.stringify(y.observation())?.slice(0, 1200) } })))
await b.close()
