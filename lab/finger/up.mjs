// node up.mjs <game,game|all> <phone|small|side> [seed=7] [turns=4]: takes up the first, middle and last card of the hand with a tap and measures what it lies on that the move needs
import { chromium } from 'playwright'; import { mkdirSync } from 'node:fs'; import { ahead } from './ahead.mjs'
const [, , games, size = 'phone', seed = '7', turns = '4'] = process.argv, BASE = process.env.BASE ?? 'http://127.0.0.1:9772', API = process.env.API ?? 'http://127.0.0.1:9770', TAG = process.env.TAG ?? ''
const ALL = 'kindling pokemon hearthstone clankers cats scp mtg yugioh minecraft depths finance draft'.split(' '), list = games === 'all' ? ALL : games.split(',')
const [W, H] = { phone: [390, 844], small: [360, 640], side: [844, 390] }[size], OUT = '~/lab/finger/out'; mkdirSync(OUT, { recursive: true })
const browser = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] }), wait = (ms) => new Promise((r) => setTimeout(r, ms))
for (const game of list) {
  const context = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 }), page = await context.newPage(), cdp = await context.newCDPSession(page)
  const T = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1], radiusX: 11, radiusY: 11 }] : [] })
  try {
    let m; for (let t = +turns; t >= 1; t--) { m = await ahead(API, game, { seed: +seed, turns: t, moves: game === 'cats' ? t * 6 : 90 }); if (!m.said.includes('OVER')) break }
    await page.goto(`${BASE}/draft/${game}`); await page.evaluate((g) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([g])); localStorage.setItem('hyperdraft:table:lesson', JSON.stringify({ [g]: null })); localStorage.setItem('hyperdraft:table:pace', '"fast"') }, game)
    await page.goto(`${BASE}/play/${m.id}`); await page.waitForSelector('.t-play', { timeout: 40000 }); await wait(4500)
    for (let i = 0; i < 40 && await page.evaluate(() => document.querySelector('.t-play')?.hasAttribute('data-watching')); i++) await wait(400)
    const ids = await page.evaluate(() => [...document.querySelectorAll('.t-hand-card')].filter((e) => e.getBoundingClientRect().right > 0 && e.getBoundingClientRect().left < innerWidth).map((e) => e.dataset.thing)), n = ids.length
    console.log(`== ${game} ${size}: ${n} in the hand`)
    for (const i of [...new Set([0, 1, Math.floor(n / 2), n - 1])].filter((i) => i >= 0 && i < n)) {
      const at = await page.evaluate((id) => { const e = document.querySelector(`.t-hand-card[data-thing="${id}"]`), r = e.getBoundingClientRect(); for (const [a, b] of [[.12, .5], [.3, .5], [.5, .5], [.12, .2], [.88, .5], [.5, .15]]) { const x = r.left + r.width * a, y = Math.min(r.top + r.height * b, innerHeight - 4); const t = document.elementFromPoint(x, y); if (t && e.contains(t)) return [x, y] } return null }, ids[i])
      if (!at) { console.log(`  ${i}: cannot be touched`); continue }
      const rest = await page.evaluate((id) => { const r = document.querySelector(`.t-hand-card[data-thing="${id}"]`).getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round).join() }, ids[i])
      const look = () => page.evaluate((id) => {
        const e = document.querySelector(`.t-hand-card[data-thing="${id}"]`); if (!e) return null
        const c = e.getBoundingClientRect(), hit = []
        const small = (r) => r.width * r.height < 6000, name = (x) => (x.dataset.say ?? x.getAttribute('title') ?? x.getAttribute('aria-label') ?? x.textContent).trim().slice(0, 28) || String(x.className).slice(0, 28)
        const need = [...document.querySelectorAll('.t-board [data-can=spot], .t-controls > *, .t-board .t-stat, .t-board [title], .t-board [data-say]')].filter((x) => !x.closest('[data-hand]') && !x.contains(e))
        for (const x of need) { const spot = x.matches('[data-can=spot]'), r = x.getBoundingClientRect(); if (!r.width || (!spot && !small(r) && !x.closest('.t-controls')) || (!spot && x.closest('[data-thing]') && !/life|hero|player/.test(x.closest('[data-thing]').className))) continue
          const a = Math.max(0, Math.min(c.right, r.right) - Math.max(c.left, r.left)) * Math.max(0, Math.min(c.bottom, r.bottom) - Math.max(c.top, r.top)); if (a > r.width * r.height * 0.05) hit.push(`${spot ? 'SPOT ' : x.closest('.t-controls') ? 'BUTTON ' : ''}${name(x)} ${Math.round((100 * a) / r.width / r.height)}%`) }
        return { r: [c.left, c.top, c.width, c.height].map(Math.round).join(), held: e.dataset.held ?? '', raised: e.dataset.raised !== undefined, name: e.getAttribute('aria-label'), hit: [...new Set(hit)] }
      }, ids[i])
      await T('touchStart', at); await wait(280); const pressed = await look(); await page.screenshot({ path: `${OUT}/up-${game}-${size}-${i}-press${TAG}.jpg`, type: 'jpeg', quality: 70 }); await wait(20); await T('touchEnd'); await wait(650)
      const got = await look()
      console.log(`  ${i} pressed ${rest} -> ${pressed?.r} ${pressed?.raised ? 'raised' : 'not up'}: ${pressed?.hit.join(' | ') || 'clear'}`)
      console.log(`  ${i} ${got?.name} rest ${rest} -> ${got?.r} ${got?.held || (got?.raised ? 'raised' : 'not up')}: ${got?.hit.join(' | ') || 'clear'}`)
      await page.screenshot({ path: `${OUT}/up-${game}-${size}-${i}${TAG}.jpg`, type: 'jpeg', quality: 70 })
      await page.keyboard.press('Escape'); await wait(350); await page.keyboard.press('Escape'); await wait(350)
    }
  } catch (e) { console.log(game, 'ERR', e.message.slice(0, 200)) }
  await context.close()
}
await browser.close()
