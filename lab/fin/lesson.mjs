// lesson.mjs <port> <desk|phone> : the first match a newcomer presses, filmed from the door
import { open } from '../../tools/browse.mjs'
import { film, listenIn } from '../../tools/film.mjs'
const [, , port, size = 'desk'] = process.argv, { page, close } = await open({ size, delay: 60 }), wait = (ms) => new Promise((r) => setTimeout(r, ms))
await listenIn(page); await page.goto(`http://127.0.0.1:${port}/draft/finance`); await page.waitForSelector('.t-learn:not([disabled])', { timeout: 30000 }); await wait(1500)
const reel = await film(page, `./shots/${process.env.NAME}`); reel.mark?.('press First lesson')
await page.locator('.t-learn').click(); await wait(7000)
await reel.stop?.(); await reel.end?.(); await close()
