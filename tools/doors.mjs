// The doors of all the games: a picture of each, and from its door to the first hand with one press. node ~/tools/doors.mjs <port> <out dir> [desk|phone] [game ...]   PRESS=0: pictures only. WAY=Regular|Hard|Tutorial
import { open } from './browse.mjs'
const [, , port, out, size = 'desk', ...only] = process.argv
const games = only.length ? only : ['cats', 'hearthstone', 'pokemon', 'mtg', 'yugioh', 'depths', 'scp', 'clankers', 'finance', 'minecraft', 'draft', 'kindling']
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), way = process.env.WAY ?? 'Regular'
const { page, close } = await open({ size })
for (const game of games) {
  await page.goto(`http://127.0.0.1:${port}/draft/${game}`); await page.waitForSelector('.t-start', { timeout: 40000 }); await wait(1800)
  await page.screenshot({ path: `${out}/door-${game}-${size}.png` })
  const seen = await page.evaluate(() => { const r = (e) => { const b = e.getBoundingClientRect(); return `${e.textContent.trim().slice(0, 18)} ${Math.round(b.width)}x${Math.round(b.height)}@${Math.round(b.left)},${Math.round(b.top)}${b.right > innerWidth || b.bottom > innerHeight || b.left < 0 ? ' OUT' : ''}` }; return { scroll: document.querySelector('.t-table')?.scrollHeight - innerHeight, buttons: [...document.querySelectorAll('.t-ways .t-button, .t-door-ai > *')].map(r) } })
  let hand = ''
  if (process.env.PRESS !== '0') { const at = Date.now(); const b = page.locator('.t-ways').first().getByRole('button', { name: way, exact: true }); await (size === 'phone' ? b.tap() : b.click()); await page.waitForSelector(way === 'Tutorial' ? '.t-lesson, .t-intro' : '.t-play, [data-page=run]', { timeout: 40000 }).catch(() => { hand = 'NO TABLE ' }); await wait(3500); hand += `${Date.now() - at} ms; pages in the way: ${await page.locator('.t-intro').count()}; lesson: ${await page.locator('.t-lesson').count()}`; await page.screenshot({ path: `${out}/after-${game}-${size}.png` }) }
  console.log(game, JSON.stringify(seen), hand)
}
await close()
