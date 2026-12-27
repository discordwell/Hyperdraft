// first.mjs <port> <desk|phone> <name> [slow] [direct]: from the shelf (or by its address) to the door, nothing in the cache
import { open } from '~/tools/browse.mjs'
import { film, listenIn } from '~/tools/film.mjs'
const [, , port, size, name, slow, direct] = process.argv, wait = (ms) => new Promise((r) => setTimeout(r, ms))
if (slow && slow !== '1') process.env.SLOW = slow
const { page, close, problems } = await open({ size, delay: 40 }); await listenIn(page)
if (!direct) { await page.goto(`http://127.0.0.1:${port}/`); await wait(2500) }
const reel = await film(page, `./shots/${name}`, { width: size === 'phone' ? 390 : 864 }); await wait(200)
reel.mark('press Cats')
if (direct) await page.goto(`http://127.0.0.1:${port}/draft/cats`); else await page.locator('a[href*="/draft/cats"]:not([href*="guest"])').first()[size === 'phone' ? 'tap' : 'click']()
await wait(5000 * Math.sqrt(Number(slow || 1)))
console.log(name, JSON.stringify(await reel.end()), (await problems()).slice(0, 4).join(' | ')); await close()
