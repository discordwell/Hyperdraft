// node hand.mjs <port> <games> [size]: sends the mouse to the middle of every card of the hand as it lies at rest, from four places at three speeds, and says how often another one opens.
import { open } from '~/tools/browse.mjs'
const [, , PORT, GAMES] = process.argv
for (const game of GAMES.split(',')) {
  const { page, shot, close } = await open({ size: 'desk', delay: 0, dir: '~/lab/lines57/hand' })
  try {
    await page.goto(`http://127.0.0.1:${PORT}/draft/${game}`); await page.locator('.t-start').first().click({ timeout: 20000 })
    await page.waitForSelector('[data-hand] [data-thing]', { timeout: 30000 }); await page.waitForTimeout(6000)
    const skip = page.locator('.t-lesson button').last(); if (await skip.count()) await skip.click().catch(() => {}); await page.waitForTimeout(1200)
    await page.mouse.move(860, 300); await page.waitForTimeout(500)
    // the middle of what is seen of each card while nothing is up
    const cards = await page.evaluate(() => { const all = [...document.querySelectorAll('[data-hand] [data-thing]')].filter((e) => !e.dataset.ghost); const of = (e) => e.closest('[data-thing]')?.dataset.thing
      return all.map((e) => { const r = e.getBoundingClientRect(), y = Math.min(innerHeight - 12, r.top + r.height * 0.55), xs = []; for (let x = r.left + 1; x < r.right; x += 2) { const t = document.elementFromPoint(x, y); if (t && of(t) === e.dataset.thing) xs.push(x) } return { id: e.dataset.thing, x: xs.length ? xs[xs.length >> 1] : null, y, wide: xs.length * 2 } }) })
    let bad = 0, n = 0; const gaps = []; const wrong = []
    for (const ms of [120, 350, 700]) for (const from of [[1106, 330], [620, 330], [1625, 850], [66, 860]]) for (const c of cards) { if (c.x === null) continue
      await page.mouse.move(...from); await page.waitForTimeout(350)
      const t0 = Date.now(); let last = t0; for (let t = 0; t < 1;) { t = Math.min(1, (Date.now() - t0) / ms); const k = 1 - (1 - t) ** 2; await page.mouse.move(from[0] + (c.x - from[0]) * k, from[1] + (c.y - from[1]) * k); gaps.push(Date.now() - last); last = Date.now(); await page.waitForTimeout(6) }
      await page.waitForTimeout(260)
      const got = await page.evaluate(() => document.querySelector('[data-hand] [data-read]')?.dataset.thing ?? document.querySelector('[data-hand] [data-raised]')?.dataset.thing ?? null)
      n++; if (got !== c.id) { bad++; wrong.push(`${ms}ms from ${from} to ${c.id}: ${got}`) } }
    console.log(`${game}: ${bad} of ${n} wrong; ${cards.length} cards, ${cards.map((c) => c.wide).join(' ')} px seen of each; between two moves ${gaps.sort((a, b) => a - b)[gaps.length >> 1]} ms, 9 of 10 under ${gaps[Math.floor(gaps.length * .9)]}`, wrong.slice(0, 12).join(' | ')); await shot(game)
  } catch (e) { console.log(`${game}: ${String(e).slice(0, 200)}`); await shot(game + '-fault') }
  await close()
}
