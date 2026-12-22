// finger.mjs seed deck foe card : with a real touch on a phone, keep the opening hand, then send <card> to attack: by dragging, and by two taps
import { open } from '~/tools/browse.mjs'
const [, , seed = '7', deck = 'Bear Raid', foe = 'Quick Money', who = 'Bear Cub'] = process.argv, base = 'http://127.0.0.1:8301', wait = (ms) => new Promise((r) => setTimeout(r, ms))
const post = async (u, b) => (await fetch(base + u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
for (const way of ['drag', 'taps', 'pin']) {
  const { page, problems, close } = await open({ size: 'phone', delay: 60 }), id = (await post('/api/table', { game: 'finance', level: 'regular', seed: +seed, deck, foe_deck: foe })).id
  const get = async () => { let s; for (let k = 0; k < 300; k++) { s = await (await fetch(`${base}/api/table/${id}?since=999999`)).json(); if (s.turn === 'you' || s.over) break; await wait(100) } return s }
  await page.goto(base + '/draft'); await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', '["finance"]'); localStorage.setItem('hyperdraft:table:pace', '"fast"') })
  await page.goto(`${base}/play/${id}`); const end = page.locator('.t-controls .t-end').filter({ hasText: 'Keep' }); await end.waitFor({ timeout: 20000 }); await wait(400)
  const before = (await get()).last, r = await end.boundingBox(); await page.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2); await wait(900)
  console.log(way, 'Keep all with one tap:', (await get()).last > before)
  let s = await get(), send = null
  for (let n = 0; n < 60 && !s.over; n++) {
    const ok = s.moves.filter((m) => !m.why_not); send = ok.find((m) => m.kind === 'send' && m.label.includes(who)); if (send) break
    const m = ok.find((x) => x.kind === 'play' && x.label.includes(who)) ?? ok.find((x) => x.kind === 'pick') ?? ok.find((x) => x.kind === 'done') ?? ok.find((x) => x.kind === 'end') ?? ok[0]
    await post(`/api/table/${id}/move`, { move: m.id, at: s.last }); s = await get() }
  if (!send) { console.log(way, who, 'never could attack'); await close(); continue }
  await page.reload(); await page.waitForSelector('.fi-trader'); await wait(2500)
  const box = async (sel) => page.locator(sel).first().boundingBox(), cub = await box(`[data-thing="${send.source}"]`), half = await box('.fi-half[data-who=foe]')
  const a = { x: cub.x + cub.width / 2, y: cub.y + cub.height * .45 }, b = { x: half.x + half.width / 2, y: half.y + half.height * .4 }, cdp = await page.context().newCDPSession(page)
  if (way === 'drag') { const t = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [p] : [] }); await t('touchStart', a); await wait(60); for (let i = 1; i <= 14; i++) { await t('touchMove', { x: a.x + (b.x - a.x) * i / 14, y: a.y + (b.y - a.y) * i / 14 }); await wait(16) } await wait(300); await page.screenshot({ path: `shots/finger-${way}.png` }); await t('touchEnd') }
  else if (way === 'taps') { await page.touchscreen.tap(a.x, a.y); await wait(500); await page.touchscreen.tap(b.x, b.y); await wait(500); await page.screenshot({ path: `shots/finger-${way}.png` }); if ((await get()).last === s.last) await page.touchscreen.tap(b.x, b.y) }
  else { const p = await box(`[data-thing="${send.source}"] .fi-pin`); await page.touchscreen.tap(p.x + p.width / 2, p.y + p.height / 2); await wait(500); await page.screenshot({ path: `shots/finger-${way}.png` }) }
  await wait(1200); const after = await get(); console.log(way, send.label, 'sent:', after.last > s.last, 'taps count:', way, await problems()); await close()
}
