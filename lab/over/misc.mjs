// node misc.mjs <port> <id> <desk|phone> <name>: a card held open, a line of the log, an open pile
import { open } from '~/tools/browse.mjs'
const [, , port, id, size, name] = process.argv
const GAMES = ['cats', 'clankers', 'depths', 'draft', 'finance', 'hearthstone', 'kindling', 'minecraft', 'mtg', 'pokemon', 'scp', 'yugioh']
const { page, shot, close, problems } = await open({ size, delay: 0, dir: '~/lab/over/shots' })
await page.addInitScript((games) => {
  try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(games)); localStorage.setItem('hyperdraft:table:pace', '"fast"') } catch {}
}, GAMES)
await page.goto(`http://127.0.0.1:${port}/play/${id}`)
await page.waitForSelector('.t-play', { timeout: 60000 })
const wait = (ms) => new Promise((done) => setTimeout(done, ms))
await page.waitForFunction(() => !document.querySelector('.t-covered') && !document.querySelector('.t-play')?.hasAttribute('data-watching'), null, { timeout: 90000 }).catch(() => console.log('still being told'))
await wait(2500)
const middle = (css, k) => page.evaluate(([css, k]) => {
  const all = [...document.querySelectorAll(css)].filter((x) => { const r = x.getBoundingClientRect(); return r.width && r.top > 70 && r.bottom < innerHeight })
  if (!all[k]) return null
  const r = all[k].getBoundingClientRect()
  return { x: r.left + Math.min(r.width / 2, 120), y: r.top + r.height / 2 }
}, [css, k])

const card = await middle('.t-hand-card', 1)
if (card) {
  await page.mouse.move(card.x, card.y)
  await wait(300)
  await page.mouse.click(card.x, card.y, { button: 'right' })
  await wait(500)
  await shot(`${name}-pinhand`)
  await page.keyboard.press('Escape')
  await wait(400)
}
const log = page.locator('.t-strip button').first()
await log.click()
await wait(800)
const line = await middle('.t-app [data-kind][data-look], [data-kind][data-look]', 2)
if (line) {
  await page.mouse.move(line.x, line.y, { steps: 3 })
  await wait(600)
  await shot(`${name}-log`)
} else {
  console.log('no line of the log')
  await shot(`${name}-nolog`)
}
await page.keyboard.press('Escape')
await wait(500)
const piles = await page.$$('.t-pile[data-look]')
if (piles.length) {
  await piles[piles.length - 1].click()
  await wait(700)
  const one = await middle('.t-sheet-card', 0)
  if (one) {
    await page.mouse.move(one.x, one.y, { steps: 3 })
    await wait(600)
    await shot(`${name}-pile`)
  } else console.log('no card in the pile')
}
for (const p of await problems()) console.log('!', p)
await close()
