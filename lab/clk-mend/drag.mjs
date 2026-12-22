import { open } from '~/tools/browse.mjs'
const [, , port, size] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms)), touch = size === 'phone'
const api = async (path, body) => (await fetch(base + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {})).json()
const { page, shot, close } = await open({ size, delay: 30 }), cdp = await page.context().newCDPSession(page)
await page.goto(`${base}/draft/clankers`); await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['clankers'])); localStorage.setItem('hyperdraft:table:pace', '"fast"') })
const { id } = await api('/api/table', { game: 'clankers', level: 'regular', deck: 'forge', foe_deck: 'mirth', seed: 5 })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(2500)
const at = (t) => page.evaluate((i) => { const e = [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].find((x) => x.dataset.thing === i); if (!e) return null; const q = e.getBoundingClientRect(); for (const [a, c] of [[.5, .55], [.3, .4], [.7, .4], [.5, .3], [.2, .5], [.5, .8]]) { const x = q.left + q.width * a, y = q.top + q.height * c; if (document.elementFromPoint(x, y)?.closest('[data-thing]') === e) return { x, y } } return null }, t)
const drag = async (f, t) => {
  if (touch) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [f] }); for (let i = 1; i <= 12; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: f.x + (t.x - f.x) * i / 12, y: f.y + (t.y - f.y) * i / 12 }] }); await wait(25) } await wait(200); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }) }
  else { await page.mouse.move(f.x, f.y); await page.mouse.down(); for (let i = 1; i <= 12; i++) { await page.mouse.move(f.x + (t.x - f.x) * i / 12, f.y + (t.y - f.y) * i / 12); await wait(20) } await wait(200); await page.mouse.up() }
  await wait(1200)
}
const now = async () => { const p = await api(`/api/table/${id}?since=-1`); return { p, b: p.steps.at(-1).board } }
const end = () => page.locator('.t-end').first().textContent()
const v = page.viewportSize(), mid = { x: v.width * 0.6, y: v.height * 0.5 }
let { b } = await now(); console.log('hand', b.you.hand.length, await end()); await drag(await at(b.you.hand[1]), mid)
b = (await now()).b; console.log('dragged out: hand', b.you.hand.length, await end())
const tap = async (p) => { if (touch) await page.touchscreen.tap(p.x, p.y); else await page.mouse.click(p.x, p.y); await wait(700) }
await tap(await at(b.you.hand[0])); console.log('one marked:', await end()); const other = await at(b.you.hand[2]); await drag(other, mid); b = (await now()).b; console.log('another dragged out: hand', b.you.hand.length, await end())
for (let n = 0; n < 200; n++) { const { p, b } = await now(); if (p.over) break; if (p.turn !== 'you') { await wait(60); continue } const ok = p.moves.filter((m) => !m.why_not)
  if (b.phase === 'building' && ok.some((m) => m.kind === 'send')) break
  const m = ['keep', 'build', 'weld', 'hold', 'pick', 'end'].flatMap((k) => ok.filter((o) => o.kind === k))[0] ?? ok[0]; await api(`/api/table/${id}/move`, { move: m.id, at: p.last }) }
await page.reload(); await page.waitForSelector('.t-play'); await wait(2500)
let s = await now(); const m = s.p.moves.find((o) => o.kind === 'send' && !o.why_not)
await drag(await at(m.source), { x: v.width * 0.25, y: v.height * 0.45 }); s = await now(); console.log('sent by drag', s.b.cards[m.source].sent); await wait(800)
await tap(await at(m.source)); console.log('taken up:', await end()); await tap({ x: v.width * 0.9, y: v.height * 0.62 }); await shot(`back-${size}`); if (touch) await tap({ x: v.width * 0.9, y: v.height * 0.62 }); s = await now(); console.log('called back by touches: sent', s.b.cards[m.source].sent)
if (s.b.cards[m.source].sent) { await page.keyboard.press('Escape'); await drag(await at(m.source), { x: v.width * 0.9, y: v.height * 0.62 }); s = await now(); console.log('called back by drag: sent', s.b.cards[m.source].sent) }
await close()
