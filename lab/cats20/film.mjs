// film.mjs <port> <desk|phone> <hold ms> <name> [slow] [press ms]: from the ready door to the first hand; the server's answer to "open a match" held back
import { open } from '~/tools/browse.mjs'
import { film, listenIn } from '~/tools/film.mjs'
const [, , port, size, hold, name, slow, press] = process.argv, wait = (ms) => new Promise((r) => setTimeout(r, ms))
if (slow && slow !== '1') process.env.SLOW = slow
const { page, close, problems } = await open({ size, delay: 40 })
await listenIn(page)
await page.addInitScript((hold) => {
  const was = window.fetch
  window.fetch = async (...a) => { const opens = /\/api\/table\/?(\?|$)/.test(String(a[0]?.url ?? a[0])) && (a[1]?.method ?? '').toUpperCase() === 'POST'; const got = await was(...a); if (opens && hold) await new Promise((r) => setTimeout(r, hold)); return got }
}, Number(hold))
await page.goto(`http://127.0.0.1:${port}/draft/cats`); await page.waitForSelector('.t-start'); await wait(3500)
const reel = await film(page, `./shots/${name}`, { width: size === 'phone' ? 390 : 864 }); await wait(300)
reel.mark('press Regular')
await page.locator('.t-ways').getByRole('button', { name: 'Regular', exact: true })[size === 'phone' ? 'tap' : 'click']()
if (press) { await wait(Number(press)); reel.mark('press on the way'); await (size === 'phone' ? page.touchscreen.tap(200, 500) : page.mouse.click(800, 500)) }
await wait(Number(hold) + 5000)
console.log(name, JSON.stringify(await reel.end()), (await problems()).slice(0, 4).join(' | ')); await close()
