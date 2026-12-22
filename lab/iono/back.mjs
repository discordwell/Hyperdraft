import { open } from '~/tools/browse.mjs'
const base = `http://127.0.0.1:${process.argv[2] ?? 8830}`
const { page, shot, close } = await open({ size: 'phone', delay: 40 }), wait = (ms) => new Promise((r) => setTimeout(r, ms))
const id = await page.evaluate(async () => 1).catch(() => 0)
await page.goto(`${base}/draft/clankers`)
const mid = await page.evaluate(async () => { localStorage.setItem('hyperdraft:table:intro', '["clankers"]'); localStorage.setItem('hyperdraft:table:pace', '"fast"'); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"game":"clankers","level":"regular","seed":71}' })).json()).id })
const now = () => page.evaluate(async (i) => (await (await fetch(`/api/table/${i}`)).json()), mid)
const go = (m, at) => page.evaluate(async ([i, move, at]) => { await fetch(`/api/table/${i}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move, at }) }) }, [mid, m, at])
let back = null
for (let n = 0; n < 60; n++) { let s = await now(); while (!s.over && s.turn !== 'you') { await wait(150); s = await now() } if (s.over) break
  const ms = s.moves.filter((m) => !m.why_not); back = ms.find((m) => m.kind === 'back'); if (back) break
  const m = ms.find((m) => m.kind === 'send') ?? ms.find((m) => m.kind === 'build') ?? ms.find((m) => /done|end|pass|keep/.test(m.kind)) ?? ms.at(-1); await go(m.id, s.last) }
console.log('back:', back?.label)
await page.goto(`${base}/play/${mid}`); await page.waitForSelector('.t-play'); await wait(1500)
const box = (sel) => page.evaluate((s) => { const r = document.querySelector(s)?.getBoundingClientRect(); return r && [r.left, r.top, r.width, r.height].map(Math.round) }, sel)
const robot = `.t-board [data-thing="${back.source}"]:not([data-ghost])`
const [x, y, w, h] = await box(robot); console.log('robot', x, y, w, h, 'floor', await box('[data-place="floor"]'), 'your half', await box('.clk-half[data-side="you"]'))
await shot('back-0'); const last = (await now()).last
await page.touchscreen.tap(x + w / 2, y + h / 2); await wait(600); await shot('back-1-tapped')
const half = await box('.clk-half[data-side="you"]')
for (const [px, py] of [[half[0] + half[2] * .2, half[1] + half[3] * .8], [half[0] + half[2] * .2, half[1] + half[3] * .8]]) { console.log('tap', Math.round(px), Math.round(py), await page.evaluate(([a, b]) => document.elementsFromPoint(a, b).slice(0, 4).map((e) => e.className?.baseVal ?? e.className).join(' < '), [px, py])); await page.touchscreen.tap(px, py); await wait(700); await shot(`back-2-${(await now()).last}`); console.log('made', (await now()).last !== last) ; if ((await now()).last !== last) break }
await close()
