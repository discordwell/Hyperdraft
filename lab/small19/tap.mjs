import { chromium } from '~/tools/node_modules/playwright/index.mjs'
const [which = 'cats', at = '6'] = process.argv.slice(2), base = 'http://127.0.0.1:8519'
const last = [[1,0],[0,1],[1,0],[0,0],[0,1],[1,0],[1,0],[1,0]].map(([won, lost], i) => ({ id: 'm' + i, at: 1.76e12 + i * 10, won, lost }))
const b = await chromium.launch({ args: ['--disable-gpu'] })
const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 })
await c.addInitScript((s) => { for (const k in s) localStorage.setItem(k, s[k]) }, { 'hyperdraft:table:intro': JSON.stringify([which]), 'hyperdraft:table:record': JSON.stringify({ [which]: { matches: { hard: { played: 8, won: 5, lost: 2, streak: 3, best: 4, last } }, decks: {}, runs: {} , guests: { Claude: { played: 5, won: 2, lost: 3, streak: 0, best: 1, last: [{ id: 'g', at: 1.76e12, won: 1, lost: 0 }] } } } }) })
const p = await c.newPage(); await p.goto(`${base}/draft/${which}`); await p.waitForSelector('.t-record-last > i'); await p.waitForTimeout(1500)
await (at === 'n' ? p.locator('.t-record-now') : p.locator('.t-record-last > i').nth(Number(at))).tap(); await p.waitForTimeout(300)
console.log(await p.evaluate(() => { const e = document.querySelector('.t-record-told'); if (!e) return 'nothing told'; const q = e.getBoundingClientRect(); return [e.textContent, Math.round(q.left), Math.round(q.top), Math.round(q.right), Math.round(q.bottom), document.elementFromPoint(q.left + 9, q.top + 9)?.className].join(' | ') }))
await p.screenshot({ path: `~/lab/small19/out/tap-${which}-${at}.png`, clip: { x: 0, y: 100, width: 390, height: 300 } })
await b.close()
