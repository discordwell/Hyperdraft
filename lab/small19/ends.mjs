// node ends.mjs <tag> <sizes> [games] : the last page after a match given up at once, with a record behind it
import { chromium } from '~/tools/node_modules/playwright/index.mjs'
const [tag, sizes, only] = process.argv.slice(2), base = process.env.SERVER ?? 'http://127.0.0.1:8519'
const ALL = 'cats,hearthstone,pokemon,mtg,yugioh,depths,scp,clankers,finance,minecraft,kindling'.split(','), G = only && only !== '-' ? only.split(',') : ALL
const last = [[1,0],[0,1],[1,0],[0,0],[0,1],[1,0],[1,0],[1,0]].map(([won, lost], i) => ({ id: 'm' + i, at: 1.76e12 + i * 10, won, lost }))
const reg = { played: 2, won: 1, lost: 1, streak: 0, best: 1, last: [{ id: 'r1', at: 1.76e12 + 15, won: 1, lost: 0 }, { id: 'r2', at: 1.76e12 + 45, won: 0, lost: 1 }] }
const hard = { played: 8, won: 5, lost: 2, streak: 3, best: 4, last }
const record = Object.fromEntries(ALL.map((g) => [g, { matches: { hard, regular: reg } }]))
const b = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] })
for (const size of sizes.split(',')) {
  const [W, H] = size.split('x').map(Number), phone = W < 900
  for (const g of G) {
    const c = await b.newContext({ viewport: { width: W, height: H }, hasTouch: phone, isMobile: phone })
    await c.addInitScript((s) => { for (const k in s) if (!localStorage.getItem(k)) localStorage.setItem(k, s[k]) }, { 'hyperdraft:table:intro': JSON.stringify(ALL), 'hyperdraft:table:record': JSON.stringify(record) })
    const p = await c.newPage(); p.on('pageerror', (e) => console.log('ERR', g, String(e).slice(0, 200)))
    const press = (name) => p.getByRole('button', { name, exact: true }).first().click({ timeout: 45000 })
    try {
      await p.goto(`${base}/draft/${g}`); await press('Hard'); await press('Menu'); await press('Give up'); await press('Yes, give up')
      await p.waitForSelector('[aria-label="The match is over"]', { timeout: 30000 }); await p.waitForTimeout(4500)
      await p.screenshot({ path: `~/lab/small19/out/${tag}-end-${g}-${size}.png` })
      console.log(size, g, await p.evaluate(() => [...document.querySelectorAll('.t-record')].map((e) => { const q = e.getBoundingClientRect(); let o = 1; for (let n = e; n; n = n.parentElement) o *= Number(getComputedStyle(n).opacity); return `${[q.left, q.top, q.right, q.bottom].map(Math.round).join(' ')} seen ${o.toFixed(2)}` }).join(' | ')))
    } catch (e) { console.log(size, g, 'FAIL', String(e).slice(0, 200)); await p.screenshot({ path: `~/lab/small19/out/${tag}-end-${g}-${size}.png` }).catch(() => {}) }
    await c.close()
  }
}
await b.close()
