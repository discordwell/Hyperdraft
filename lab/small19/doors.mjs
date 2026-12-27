// node doors.mjs <tag> <sizes> [games] : every door after eight matches, some lost, one on Regular, one drawn, and a deck won with
import { chromium } from '~/tools/node_modules/playwright/index.mjs'
const [tag, sizes, only, few] = process.argv.slice(2), base = process.env.SERVER ?? 'http://127.0.0.1:8519'
const G = (only && only !== '-' ? only : 'cats,hearthstone,pokemon,mtg,yugioh,depths,scp,clankers,finance,minecraft,kindling,draft').split(',')
const list = await (await fetch(base + '/api/table/games')).json(), games = Array.isArray(list) ? list : list.games
const how = few ? [[1,0]] : [[1,0],[0,1],[1,0],[0,0],[0,1],[1,0],[1,0],[1,0]]
const last = how.map(([won, lost], i) => ({ id: 'm' + i, at: 1.76e12 + i * 10, won, lost }))
const reg = { played: 2, won: 1, lost: 1, streak: 0, best: 1, last: [{ id: 'r1', at: 1.76e12 + 15, won: 1, lost: 0 }, { id: 'r2', at: 1.76e12 + 45, won: 0, lost: 1 }] }
const hard = { played: 8, won: 5, lost: 2, streak: few ? 1 : 3, best: 4, last }
const runs = { hard: { played: 4, won: 1, lost: 0, streak: few ? 0 : 1, best: 2, top: [3, 0], last: [[1,2],[2,1],[0,3],[3,0]].map(([won, lost], i) => ({ id: 'd' + i, at: 1.76e12 + i, won, lost })) } }
const ALL = 'cats,hearthstone,pokemon,mtg,yugioh,depths,scp,clankers,finance,minecraft,kindling,draft'.split(',')
const record = Object.fromEntries(ALL.map((g) => { const f = games.find((x) => x.id === g)?.first; return [g, { matches: few ? { hard } : { hard, regular: reg }, ...(g === 'draft' ? { runs } : {}), decks: f ? { [f.you]: { hard: 2, regular: 1 }, [f.foe]: { hard: 1 } } : {}, ...(process.env.GUEST ? { guests: { Claude: { played: 5, won: 2, lost: 3, streak: 0, best: 1, last: [{ id: 'g', at: 1.76e12, won: 1, lost: 0 }] } } } : {}) }] }))
const b = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] })
for (const size of sizes.split(',')) {
  const [W, H] = size.split('x').map(Number), phone = W < 900
  const c = await b.newContext({ viewport: { width: W, height: H }, hasTouch: phone, isMobile: phone, deviceScaleFactor: Number(process.env.DSF ?? 1) })
  await c.addInitScript((s) => { for (const k in s) localStorage.setItem(k, s[k]) }, { 'hyperdraft:table:intro': JSON.stringify(G), 'hyperdraft:table:record': JSON.stringify(record) })
  const p = await c.newPage(); p.on('pageerror', (e) => console.log('ERR', String(e).slice(0, 200)))
  for (const g of G) {
    try {
      await p.goto(`${base}${g === 'shelf' ? '/' : g === 'cards' ? '/draft' : '/draft/' + g}`)
      if (!/shelf|cards/.test(g)) await p.waitForSelector('.t-ways', { timeout: 40000 }); await p.waitForTimeout(Number(process.env.WAIT ?? 2500))
      if (process.env.ACT) await p.evaluate(process.env.ACT)
      await p.screenshot({ path: `~/lab/small19/out/${tag}-${g}-${size}.png` })
      const r = await p.evaluate(() => { const t = document.querySelector('.t-table') ?? document.documentElement; const R = (e) => { const q = e.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom].map(Math.round).join(' ') }
        return { rec: [...document.querySelectorAll('.t-door .t-record')].filter((e) => e.offsetWidth).map(R).join(' | '), low: [...document.querySelectorAll('.t-door button, .t-door a')].filter((e) => e.offsetWidth && e.getBoundingClientRect().bottom > innerHeight + 1).map((e) => e.textContent.trim().slice(0, 14)).join(','), scrolls: t.scrollHeight - t.clientHeight } })
      console.log(size, g, JSON.stringify(r))
    } catch (e) { console.log(size, g, 'FAIL', String(e).slice(0, 160)) }
  }
  await c.close()
}
await b.close()
