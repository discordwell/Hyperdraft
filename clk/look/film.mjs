// film.mjs <desk|phone> <scene[:seed]> <act> <ms> : records what follows the act; frames land in shots/film-*.jpg through screencast
import { open } from '~/tools/browse.mjs'
import { writeFileSync, mkdirSync } from 'node:fs'
const [, , size, name, act, ms = '3000', every = '110'] = process.argv, base = 'http://127.0.0.1:8241', wait = (ms) => new Promise((r) => setTimeout(r, ms))
const api = async (path, body) => (await fetch(base + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {})).json()
const war = ['weld', 'yard', 'build', 'run', 'set up', 'act', 'pick', 'climb', 'send_all', 'fight', 'block', 'hold', 'keep', 'end'], me = (b) => b.active === 'you'
const S = {
  hit: { deck: 'forge', foe: 'bulwark', order: war, want: (b, m) => m.some((x) => x.kind === 'fight') && b.foe.robots.some((r) => b.cards[r].ready) && b.attack.lanes.some((l) => b.cards[l.attacker].parts.length), },
  gun: { deck: 'mirth', foe: 'forge', order: war, want: (b, m) => m.some((x) => x.kind === 'fight') && b.foe.robots.some((r) => b.cards[r].ready) && b.attack.lanes.length >= 3 },
  held: { deck: 'forge', foe: 'mirth', order: ['build', 'weld', 'yard', 'keep', 'block', 'hold', 'end'], want: (b, m) => m.some((x) => x.kind === 'hold') && b.attack?.lanes.some((l) => l.blocker) },
  end: { deck: 'forge', foe: 'mirth', order: war, want: (b, m) => me(b) && b.turn >= 6 && m.some((x) => x.kind === 'end') && !m.some((x) => ['weld', 'build', 'yard'].includes(x.kind)) },
}
const [key, seed0 = '1'] = name.split(':'), c = S[key]; let found = null
for (let seed = Number(seed0); seed < Number(seed0) + 14 && !found; seed++) {
  const { id } = await api('/api/table', { game: 'clankers', level: 'regular', deck: c.deck, foe_deck: c.foe, seed }); let last = -1, board = null
  for (let n = 0; n < 260; n++) {
    const p = await api(`/api/table/${id}?since=${last}&wait=5`); last = p.last; if (p.steps?.length) board = p.steps.at(-1).board
    if (p.over) break; if (p.turn !== 'you') { await wait(40); continue }
    const ok = p.moves.filter((m) => !m.why_not); if (c.want(board, ok)) { found = { id, seed, p, board }; break }
    const m = c.order.flatMap((k) => ok.filter((o) => o.kind === k))[0] ?? ok[0]; await api(`/api/table/${id}/move`, { move: m.id, at: p.last })
  }
}
if (!found) { console.log('not found'); process.exit() }
const { page, close } = await open({ size, delay: 30 })
await page.goto(`${base}/draft/clankers`); await page.evaluate(() => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['clankers'])))
await page.goto(`${base}/play/${found.id}`); await page.waitForSelector('.t-play'); await wait(2000); mkdirSync('shots', { recursive: true })
const cdp = await page.context().newCDPSession(page)
const step = (ms) => new Promise((r) => { cdp.once('Emulation.virtualTimeBudgetExpired', r); cdp.send('Emulation.setVirtualTimePolicy', { policy: 'advance', budget: ms }) })
await cdp.send('Emulation.setVirtualTimePolicy', { policy: 'pause' })
const box = await page.locator('.t-end').first().boundingBox(); await page.mouse.move(box.x + 30, box.y + 30)
page.mouse.down().then(() => page.mouse.up()).catch(() => {}); await step(40); await wait(900); await step(20); await wait(700)
let k = 0
for (let t = 0; t < Number(ms); t += Number(every)) { await step(Number(every)); if (t < 5000) await wait(35); if (process.env.LOG) console.log(k, t, await page.evaluate(() => JSON.stringify([[...document.querySelectorAll('.clk-robot[data-style]')].map((e) => [e.dataset.style, getComputedStyle(e.querySelector('.clk-fig')).translate]), [...document.querySelectorAll('.clk-robot[data-hit]')].length, document.querySelector('.clk-smash')?.width ?? null, document.getAnimations().length, Math.round(performance.now())]))); const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 80 }); writeFileSync(`shots/film-${size}-${key}-${String(k++).padStart(3, '0')}.jpg`, Buffer.from(data, 'base64')) }
console.log('seed', found.seed, 'kept', k); await close()
