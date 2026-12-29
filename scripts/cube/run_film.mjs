// Films the draft's own pages with a person's pointer: the packs, the deck, the card one wins, the end. `run_films.sh` lays the drafts down, serves and calls it.
//   node scripts/cube/run_film.mjs WHAT desk|side|phone PORT OUT [ID]
//   door: the door, the press on Regular, a pack torn, three picks · pick, build, spoils, over: that page of the draft ID (`lay.py`)          STILL=1: with less motion
import { open } from '../table/lead/browse.mjs'
import { film, listenIn } from '../table/lead/film.mjs'

const [, , what, size, port, out, id] = process.argv
const base = `http://127.0.0.1:${port}`
const { page, touch, problems, close } = await open({ size })
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
await listenIn(page)
await page.goto(`${base}/draft/draft`)
await page.evaluate(() => {
  localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['draft'])); localStorage.setItem('hyperdraft:table:lesson', JSON.stringify({ draft: null }))
  localStorage.setItem('hyperdraft:table:seasoned', '["mtg","draft"]')
})
if (process.env.STILL) await page.emulateMedia({ reducedMotion: 'reduce' })
let reel
const mark = (say) => { reel.mark(say); console.log(say) }
const spot = async (l) => { const b = await l.first().boundingBox(); return b && { x: b.x + b.width / 2, y: b.y + b.height / 2 } }
const go = async (l, steps = 14) => { const p = await spot(l); if (!p) { console.log('nothing there', String(l)); return null } if (!touch) await page.mouse.move(p.x, p.y, { steps }); return p }
const press = async (l) => { const p = await go(l); if (!p) return; if (touch) await page.touchscreen.tap(p.x, p.y); else { await wait(250); await page.mouse.down(); await wait(60); await page.mouse.up() } }
const drag = async (l, to) => {
  const a = await go(l), b = await spot(to); if (!a || !b) return
  await page.mouse.down(); for (let i = 1; i <= 14; i++) { await page.mouse.move(a.x + (b.x - a.x) * i / 14, a.y + (b.y - a.y) * i / 14); await wait(18) } await wait(300); await page.mouse.up()
}
const pick = async (n) => {
  const cards = page.locator('[data-pack-card]'), there = await cards.count(); if (there < 5) return console.log(`pick ${n}: only ${there} cards are left`)
  if (size === 'side' || size === 'phone') {
    mark(`pick ${n}: the first taken by a tap`); await press(cards.nth(1)); await wait(900); await press(cards.nth(1)); await wait(1000)
    mark(`pick ${n}: the second`); await press(cards.nth(0)); await wait(900); const h = page.locator('.t-read, .dr-read').first(); if (await h.count()) await press(h); await wait(900)
  } else {
    mark(`pick ${n}: the pointer goes over the pack`); for (const i of [0, 2, 4]) { await go(cards.nth(i)); await wait(600) }
    mark(`pick ${n}: one taken by a press`); await press(cards.nth(1)); await wait(900)
    mark(`pick ${n}: one dragged down`); await drag(cards.nth(2), page.locator('.dr-mine')); await wait(900)
  }
  mark(`pick ${n}: the press on Pass`); await press(page.locator('.dr-mine .dr-go')); await wait(2000)
}

if (what === 'door') {
  reel = await film(page, out)
  mark('the door opens'); await page.reload(); await page.waitForSelector('.t-start'); await wait(4000)
  mark('the press on Regular'); await press(page.locator('.t-start').first()); await page.waitForURL(/run\//, { timeout: 30000 }); await page.waitForSelector('.dr-wrap', { timeout: 20000 }); await wait(2000)
  mark('the pack is torn'); await press(page.locator('.dr-wrap')); await wait(2200)
  for (let n = 1; n <= 3; n++) await pick(n)
} else {
  await page.goto(`${base}/draft/draft/run/${id}`); await page.waitForSelector('.dr-car', { timeout: 30000 }); await wait(500)
  reel = await film(page, out)
  mark('it opens'); await page.reload(); await page.waitForSelector('.dr-car', { timeout: 30000 }); await wait(2500)
}
if (what === 'pick') { if (await page.locator('.dr-wrap').count()) { mark('torn'); await press(page.locator('.dr-wrap')); await wait(2000) } for (let n = 1; n <= 3; n++) await pick(n) }
if (what === 'build') {
  const deck = page.locator('[data-drop=deck] [data-card]'), rest = page.locator('[data-drop=rest] [data-card]')
  if (!touch) { mark('the pointer goes over the deck'); for (const i of [0, 3, 8]) { await go(deck.nth(i)); await wait(700) } }
  mark('one out of the deck'); await press(deck.nth(4)); await wait(1200)
  mark('one into it'); await press(rest.nth(3)); await wait(1200)
  mark('one more land'); await press(page.locator('.dr-land-is button').nth(1)); await wait(1200)
  mark('Undo'); for (let i = 0; i < 3 && await page.locator('.dr-undo').count(); i++) { await press(page.locator('.dr-undo')); await wait(500) } await wait(500)
  mark('the press on Play'); await press(page.locator('.dr-foe .dr-go')); await page.waitForURL(/\/play\//, { timeout: 30000 }); await page.waitForSelector('.t-play'); await wait(5000)
}
if (what === 'spoils') {
  const cards = page.locator('.dr-pack-card')
  if (!touch) { mark('the pointer rests on the sign'); await go(page.locator('.dr-first .dr-sign')); await wait(1200); mark('the pointer goes over the cards'); for (const i of [0, 5, 9]) { await go(cards.nth(i)); await wait(700) } }
  mark('one taken up'); await press(cards.nth(3)); await wait(1200); if (touch) { const h = page.locator('.dr-pack-card').nth(3); await press(h); await wait(900) }
  mark('another'); await press(cards.nth(1)); await wait(1200); if (touch) { await press(cards.nth(1)); await wait(900) }
  mark('the press on Take it'); await press(page.locator('.dr-mine .dr-go').last()); await wait(3500)
}
if (what === 'over') {
  await wait(3200); mark('all four decks'); await press(page.getByRole('button', { name: 'All four decks' })); await wait(1200); mark('another deck'); await press(page.locator('.dr-over-heads button').nth(1)); await wait(1500)
  mark('Draft again'); await press(page.locator('header .dr-go')); await wait(4000)
}
mark('the end')
await page.screenshot({ path: `${out}/last.png` })
console.log(JSON.stringify(await reel.end())); console.log(await problems())
await close()
