import { createRequire } from 'node:module'
const { chromium } = createRequire('~/tools/x.js')('playwright')
const b = await chromium.launch({ args: ['--mute-audio', '--disable-gpu'] }), c = await b.newContext({ viewport: { width: 1200, height: 750 } })
await c.route(/runlog/, (r) => r.abort()); const p = await c.newPage()
await p.goto('https://hyperdraft.discordwell.com/roguelike/only-skating/?hooks=1&seed=7&frozen=1'); await p.waitForFunction(() => '__yard' in window); await p.evaluate(() => window.__yard.ready())
await p.evaluate(async (n) => { const y = window.__yard; await y.loadSave(y.frames().find((f) => f.id === n).save); await y.settled() }, 'encounter-a1_statue'); await p.waitForTimeout(3000)
console.log(JSON.stringify(await p.evaluate(() => Object.fromEntries(Object.entries(window.__yard.layout()).map(([k, r]) => [k, [r.x, r.y, r.w, r.h].map(Math.round).join(',')])))))
console.log(await p.evaluate(() => [...document.querySelectorAll('body *')].filter((e) => { const r = e.getBoundingClientRect(); return r.left <= 260 && r.right >= 260 && r.top <= 80 && r.bottom >= 80 }).map((e) => `${e.tagName}.${e.getAttribute('class')} ${JSON.stringify({ ...e.dataset })}`).join('\n')))
await b.close()
