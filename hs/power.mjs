// power.mjs <port> <size> : a hero's power by a press, and a full turn's end panel
import { open } from '~/tools/browse.mjs'
const [, , port, size] = process.argv, base = `http://127.0.0.1:${port}`
const { page, shot, problems, close } = await open({ size, delay: 60 }), wait = (ms) => new Promise((r) => setTimeout(r, ms))
await page.goto(`${base}/draft/hearthstone`)
const id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'hearthstone', level: 'regular', seed: 3, deck: 'Paladin', foe_deck: 'Mage' })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(4000)
const press = async (sel, n = 0) => { const e = page.locator(sel).nth(n), r = await e.boundingBox(); if (!r) return 'none'; size === 'phone' ? await page.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2) : await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2) }
await press('.t-end'); await wait(5000)
for (let turn = 0; turn < 2; turn++) {
  const hand = await page.locator('.t-hand-card').first().boundingBox(), k = await page.locator('.hs-kiln').first().boundingBox()
  await page.mouse.move(hand.x + 20, hand.y + 30); await page.mouse.down(); for (let i = 1; i < 12; i++) { await page.mouse.move(hand.x + (k.x + k.width / 2 - hand.x) * i / 11, hand.y + (k.y + k.height / 2 - hand.y) * i / 11); await wait(20) } await wait(300); await page.mouse.up(); await wait(1500)
  const n = await page.locator('.hs-power').count(); await press('.hs-power', n - 1); await wait(900); await shot(`power-${size}-${turn}`)
  await page.keyboard.press('Escape'); await wait(300); await press('.t-end'); await wait(7000); await press('.t-end').catch(() => {}); await wait(3000)
}
await shot(`power-${size}-end`); console.log(await problems()); await close()
