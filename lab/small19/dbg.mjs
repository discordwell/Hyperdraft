import { chromium } from '~/tools/node_modules/playwright/index.mjs'
const [g, js, size='844x390'] = process.argv.slice(2), [width,height]=size.split('x').map(Number)
const last = [1,1,0,1,1,1,0,1,1,1].map((won, i) => ({ id: 'm' + i, at: 1.76e12 + i, won, lost: 1 - won }))
const b = await chromium.launch({ args: ['--disable-gpu'] }), c = await b.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true })
await c.addInitScript((s) => { for (const k in s) localStorage.setItem(k, s[k]) }, { 'hyperdraft:table:intro': JSON.stringify([g]), 'hyperdraft:table:record': JSON.stringify({ [g]: { matches: { hard: { played: 10, won: 8, lost: 2, streak: 3, best: 4, last } } } }) })
const p = await c.newPage(); await p.goto('http://127.0.0.1:8519/draft/' + g); await p.waitForSelector('.t-ways'); await p.waitForTimeout(1500)
console.log(await p.evaluate(js)); await b.close()
