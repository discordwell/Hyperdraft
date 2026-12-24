// door.mjs PORT TAG size[,size]   the door: at rest, its frames a second and cost, a deck picked, the match begun (film)
import { open } from '~/lab/fin19/browse.mjs'
import { film, listenIn } from './film2.mjs'
const [, , port, tag, sizes] = process.argv, base = `http://127.0.0.1:${port}`, SLOW = +(process.env.SLOW ?? 5), wait = (ms) => new Promise((r) => setTimeout(r, ms))
for (const size of sizes.split(',')) {
  { const { page, shot, problems, close } = await open({ size, delay: 0 }); page.setDefaultTimeout(60000)
    if (process.env.STILL) await page.emulateMedia({ reducedMotion: 'reduce' })
    const t = Date.now(); await page.goto(base + '/draft/finance'); await page.waitForSelector('.fi-door[data-there]'); console.log(size, 'stands after', Date.now() - t); await wait(1800); await shot(`${tag}-${size}-0`)
    console.log(size, JSON.stringify(await page.evaluate(() => ({ anims: document.getAnimations().map((a) => a.animationName ?? a.id), sw: document.documentElement.scrollWidth, words: [...document.querySelectorAll('.t-seat-words, .t-seat-face, .t-seat-decks, .t-door-foot')].map((e) => { const r = e.getBoundingClientRect(); return [e.className, ...[r.x, r.y, r.right, r.bottom].map(Math.round)].join(' ') }) }))))
    await page.locator('.t-seat').nth(0).locator('.t-seat-deck').nth(1).click(); await wait(1500); await page.locator('.t-seat').nth(1).locator('.t-seat-deck').nth(0).click(); await wait(1500); await page.mouse.move(5, 400); await wait(300); await shot(`${tag}-${size}-1`)
    if (/phone|small/.test(size)) { await page.evaluate(() => { const s = [...document.querySelectorAll('*')].find((e) => e.scrollHeight > e.clientHeight + 20 && /auto|scroll/.test(getComputedStyle(e).overflowY)); (s ?? document.scrollingElement).scrollTop = 9999 }); await wait(500); await shot(`${tag}-${size}-2`) }
    console.log(size, JSON.stringify(await problems())); await close() }
  if (!process.env.STILLS) { const { page, problems, close } = await open({ size, delay: 0 }); await listenIn(page); page.setDefaultTimeout(90000)
    await page.goto(base + '/draft'); await page.evaluate(() => localStorage.setItem('hyperdraft:table:intro', '["finance"]')); await page.goto(base + '/draft/finance'); await page.waitForSelector('.fi-door[data-there]'); await wait(2500 * SLOW)
    const reel = await film(page, `./shots/${tag}-${size}-film`, { width: size === 'desk' ? 864 : 390 })
    reel.mark('pick'); await page.locator('.t-seat').nth(0).locator('.t-seat-deck').nth(1).click(); await wait(1200 * SLOW)
    reel.mark('press'); await page.locator('.t-ways .t-start').first().click(); await page.waitForSelector('.fi-opening', { timeout: 60000 }); reel.mark('the match'); await wait(2600 * SLOW); reel.mark('end')
    console.log(size, JSON.stringify(await reel.end()), JSON.stringify(await problems())); await close() }
}
