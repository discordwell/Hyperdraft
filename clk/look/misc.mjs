import { open } from '~/tools/browse.mjs'
const [, , size, what] = process.argv, base = 'http://127.0.0.1:8241', wait = (ms) => new Promise((r) => setTimeout(r, ms))
const api = async (path, body) => (await fetch(base + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {})).json()
const { page, shot, problems, close } = await open({ size, delay: 20 })
await page.goto(`${base}/draft/clankers`); await wait(2500); await shot(`m-${size}-door`)
const { id } = await api('/api/table', { game: 'clankers', level: 'regular', deck: 'forge', foe_deck: 'mirth', seed: 2 })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-table'); await wait(2500); await shot(`m-${size}-intro1`)
const next = page.locator('.t-intro button, [role=dialog] button').last(); if (await next.count()) { await next.click(); await wait(1500); await shot(`m-${size}-intro2`) }
await page.evaluate(() => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['clankers'])))
const war = ['weld', 'yard', 'build', 'run', 'set up', 'act', 'pick', 'climb', 'send_all', 'fight', 'block', 'hold', 'keep', 'end']; let last = -1, board
const play = async (stop) => { for (let n = 0; n < 300; n++) { const p = await api(`/api/table/${id}?since=${last}&wait=5`); last = p.last; if (p.steps?.length) board = p.steps.at(-1).board; if (p.over) return p; if (p.turn !== 'you') { await wait(40); continue } const ok = p.moves.filter((m) => !m.why_not); if (stop(board, ok)) return p; const m = war.flatMap((k) => ok.filter((o) => o.kind === k))[0] ?? ok[0]; await api(`/api/table/${id}/move`, { move: m.id, at: p.last }) } }
await play((b) => b.active === 'you' && b.you.robots.some((r) => b.cards[r].parts.length >= 2))
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(1500)
const at = (t) => page.evaluate((i) => { const e = document.querySelector(`.t-board [data-thing="${i}"]`)?.getBoundingClientRect(); return e && { x: e.left + e.width * .5, y: e.top + e.height * .6 } }, t)
for (const [k, t] of [['robot', board.you.robots.find((r) => board.cards[r].parts.length >= 2)], ['hand', board.you.hand[0]], ['foe', board.foe.robots[0]]]) { const p = t && await at(t); if (!p) continue
  if (size === 'phone') { const c = await page.context().newCDPSession(page); await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] }); await wait(900); await shot(`m-${size}-look-${k}`); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await wait(300); await page.keyboard.press('Escape') } else { await page.mouse.move(p.x, p.y); await wait(1100); await shot(`m-${size}-look-${k}`) } await wait(200) }
await play(() => false); await page.goto(`${base}/play/${id}`); await wait(3500); await shot(`m-${size}-end`)
console.log(await problems()); await close()
