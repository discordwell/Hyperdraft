// the desk with a mouse: rest, pointer on the attack, on the Ability, pressed; the pile; a second look at what moves
import { chromium } from 'playwright'
const B = 'http://127.0.0.1:9692', D = '~/lab/pk8', b = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] }), page = await (await b.newContext({ viewport: { width: 1728, height: 934 } })).newPage(), wait = (ms) => new Promise((r) => setTimeout(r, ms))
await page.goto(`${B}/draft/pokemon`); const id = await page.evaluate(async () => { localStorage.setItem('hyperdraft:table:intro', '["pokemon"]'); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'pokemon', level: 'regular', seed: 35, deck: 'Miraidon', foe_deck: 'Gardevoir' }) })).json()).id })
const S = () => page.evaluate(async (id) => (await (await fetch(`/api/table/${id}?since=999999`)).json()), id)
const put = async (re) => { for (let i = 0; i < 40; i++) { const s = await S(); if (s.turn !== 'you') { await wait(400); continue } const m = s.moves.find((m) => m.why_not === null && re.test(`${m.kind}|${m.label}`)); if (!m) return 'none'; await page.evaluate(async ({ id, move, at }) => fetch(`/api/table/${id}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move, at }) }), { id, move: m.id, at: s.last }); return m.label } }
await put(/Start with Miraidon/); await put(/^stop|Ready/); await wait(1200); await put(/zzz/); if (process.argv[2] === 'ready') { }
await page.goto(`${B}/play/${id}`); await page.waitForSelector('.pk-field'); await wait(2500)
const F = '.pk-front[data-who=you] ', box = (s) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map((n) => Math.round(n * 10) / 10) }, s)
const all = async (n) => console.log(n.padEnd(10), JSON.stringify([await box(F + '.pk-power'), await box(F + '.pk-strike'), await box('.t-undo'), await box('.pk-use') ?? await box('.t-end'), await box('.pk-once > span:last-child')]))
const at = async (s) => { const [x, y, w, h] = await box(s); await page.mouse.move(x + w / 2, y + h / 2, { steps: 6 }); await wait(450) }
await at('.pk-prizes[data-who=foe]'); await all('rest'); await page.screenshot({ path: `${D}/d0.png` })
await at(F + '.pk-strike'); await all('on attack'); await page.screenshot({ path: `${D}/d1.png` })
await page.mouse.down(); await page.mouse.up(); await wait(300); await all('refused'); await page.screenshot({ path: `${D}/d2.png` })
await at(F + '.pk-power'); await all('on ability'); await page.mouse.down(); await page.mouse.up(); await wait(400); await all('pressed'); await page.screenshot({ path: `${D}/d3.png` })
await page.click('.pk-use'); await wait(1600); await at('.pk-spread-card[data-can=spot]'); await page.mouse.down(); await page.mouse.up(); await wait(400); await page.screenshot({ path: `${D}/d4.png` })
await b.close()
