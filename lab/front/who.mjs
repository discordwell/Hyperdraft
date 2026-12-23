import { createRequire } from 'node:module'
const { chromium } = createRequire('~/tools/x.js')('playwright')
const [, , id, text, frame] = process.argv
const b = await chromium.launch({ args: ['--mute-audio', '--disable-gpu'] }), c = await b.newContext({ viewport: { width: 1200, height: 750 } })
await c.route(/runlog/, (r) => r.abort()); const p = await c.newPage()
await p.goto(`https://hyperdraft.discordwell.com/roguelike/${id}/?hooks=1&seed=7${frame ? '&frozen=1' : ''}`); await p.waitForFunction(() => '__yard' in window); await p.evaluate(() => window.__yard.ready())
if (frame) await p.evaluate(async (n) => { const y = window.__yard; await y.loadSave(y.frames().find((f) => f.id === n).save); await y.settled() }, frame)
else { await p.getByRole('button', { name: 'Regular', exact: true }).click(); await p.waitForFunction(() => window.__yard.legal().length); await p.evaluate(() => window.__yard.act(window.__yard.legal().find((m) => / and /.test(m.name)).key)); await p.waitForTimeout(3000) }
const [x, y] = text.split(',').map(Number)
console.log(await p.evaluate(([x, y]) => [...document.querySelectorAll('body *')].filter((e) => { const r = e.getBoundingClientRect(); return r.left <= x && r.right >= x && r.top <= y && r.bottom >= y && r.width < 700 }).map((e) => { const r = e.getBoundingClientRect(); return `${e.tagName}.${e.getAttribute('class')} ${JSON.stringify({ ...e.dataset })} ${Math.round(r.width)}x${Math.round(r.height)} ${e.textContent.slice(0, 40)}` }).join('\n'), [x, y]))
await p.screenshot({ path: `who-${id}.jpg`, type: 'jpeg', timeout: 60000 })
await b.close()
