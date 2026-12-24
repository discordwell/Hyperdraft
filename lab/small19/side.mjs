// node side.mjs <tag> [size] : on a phone on its side, is every deck of the row, the name, the words and the buttons whole over the foot?
import { chromium } from '~/tools/node_modules/playwright/index.mjs'
const [tag, size = '844x390', only] = process.argv.slice(2), base = 'http://127.0.0.1:8519', [width, height] = size.split('x').map(Number)
const G = only ? only.split(',') : 'cats,hearthstone,pokemon,mtg,yugioh,depths,scp,clankers,finance,minecraft,kindling,draft'.split(',')
const last = [1,1,0,1,1,1,0,1,1,1].map((won, i) => ({ id: 'm' + i, at: 1.76e12 + i, won, lost: 1 - won }))
const list = await (await fetch(base + '/api/table/games')).json(), games = Array.isArray(list) ? list : list.games
const record = Object.fromEntries(G.map((g) => { const f = games.find((x) => x.id === g)?.first; return [g, { matches: { hard: { played: 10, won: 8, lost: 2, streak: 3, best: 4, last } }, ...(g === 'draft' ? { runs: { hard: { played: 4, won: 2, lost: 0, streak: 2, best: 2, top: [3, 0], last: [[1,2],[2,1],[0,3],[3,0]].map(([won, lost], i) => ({ id: 'd' + i, at: 1.76e12 + i, won, lost })) } } } : {}), decks: f ? { [f.you]: { hard: 2, regular: 1 } } : {}, ...(process.env.GUEST ? { guests: { Claude: { played: 5, won: 2, lost: 3, streak: 0, best: 1, last: [{ id: 'g', at: 1.76e12, won: 1, lost: 0 }] } } } : {}) }] }))
const b = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] }), c = await b.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true })
await c.addInitScript((s) => { for (const k in s) localStorage.setItem(k, s[k]) }, { 'hyperdraft:table:intro': JSON.stringify(G), 'hyperdraft:table:record': JSON.stringify(record) })
const p = await c.newPage()
for (const g of G) {
  await p.goto(`${base}/draft/${g}`); await p.waitForSelector('.t-ways', { timeout: 40000 }); await p.waitForTimeout(1800)
  if (process.env.READY && g === 'draft') { await p.getByRole('button', { name: 'Play a deck that is ready' }).click(); await p.waitForTimeout(900) }
  await p.screenshot({ path: `~/lab/small19/out/${tag}-${g}-${size}.png` })
  console.log(g.padEnd(12), JSON.stringify(await p.evaluate(() => { const t = document.querySelector('.t-table'), foot = document.querySelector('.t-door-foot')?.getBoundingClientRect().top ?? innerHeight, R = (e) => Math.round(e.getBoundingClientRect().bottom)
    const low = (s) => Math.max(0, ...[...document.querySelectorAll(s)].filter((e) => e.offsetWidth).map(R))
    return { foot: Math.round(foot), decks: low('.t-seat-deck'), words: low('.t-seat-words'), face: low('.t-seat-face'), head: low('.t-door-head p'), row: [...document.querySelectorAll('.t-seat-decks')].map((e) => e.offsetHeight).join(), buttons: low('.t-door-top button, .t-door-top a'), over: t.scrollHeight - t.clientHeight, wide: t.scrollWidth - t.clientWidth } })))
}
await b.close()
