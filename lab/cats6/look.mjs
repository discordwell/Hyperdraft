// look.mjs desk|phone <port> <id> <name> [seconds=6]: opens a match of Cats as it was before its last move, lets that come, and films it. STILL=1, FAST=1 (another card is taken up while it is told)
import { open, SIZES } from '~/tools/browse.mjs'
import { film, listenIn } from '~/tools/film.mjs'
const [, , size, port, id, name, secs = '6'] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
if (process.env.HIGH) SIZES[size].height = Number(process.env.HIGH); const { page, problems, close } = await open({ size, delay: 0 }); await listenIn(page); if (process.env.STILL) await page.emulateMedia({ reducedMotion: 'reduce' })
await page.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['cats'])) } catch { /* */ } })
let let_go; const held = new Promise((r) => { let_go = r }); let first = true
await page.route(`**/api/table/${id}?since=*`, async (route) => {
  if (!first) { await held; return route.continue().catch(() => {}) }
  first = false; const answer = await route.fetch(), p = await answer.json(), n = p.steps.map((s) => s.by !== null && s.undoes === null).lastIndexOf(true), by = p.steps[n].by
  console.log(name, 'step', p.steps[n].n, 'by', by, p.steps[n].beats.map((b) => b.kind).join(' '))
  await route.fulfill({ response: answer, json: { ...p, steps: p.steps.slice(0, n), last: p.steps[n - 1].n, over: null, turn: 'foe', moving: 'foe', moves: [] } })
})
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 30000 }); await wait(4500)
await (size === 'phone' ? page.touchscreen.tap(3, SIZES[size].height - 3) : page.mouse.click(3, SIZES[size].height - 3)); await page.keyboard.press('Escape')
const f = await film(page, `shots/${name}`, { width: size === 'phone' ? 390 : Number(process.env.WIDE ?? 1100) })
await page.evaluate(() => { window.__beats = []; let was = ''; const look = () => { const s = document.querySelector('.cats-score[data-who=you] .cats-plate')?.getAttribute('aria-label') + ' | ' + document.querySelector('.cats-score[data-who=foe] .cats-plate')?.getAttribute('aria-label'); if (s !== was) { was = s; window.__beats.push([Math.round(performance.timeOrigin + performance.now()), s]) } requestAnimationFrame(look) }; look() })
f.mark('comes'); let_go()
if (process.env.FAST) { // a card is taken up as soon as the first of them is counted
  const was = await page.evaluate(() => document.querySelector('.cats-score[data-who=you] .cats-plate').textContent + document.querySelector('.cats-score[data-who=you] .cats-plate').getAttribute('aria-label'))
  await page.waitForFunction(() => document.querySelector('.cats-brings'), null, { polling: 16, timeout: 9000 }); const b = await page.locator('.cats-thing[data-where=hand]').nth(1).boundingBox()
  f.mark('takes'); await page.mouse.move(b.x + b.width / 2, b.y + 50); await page.mouse.down(); await page.mouse.move(b.x + b.width / 2 + 10, b.y - 60, { steps: 4 }); await page.evaluate(() => window.__beats.push([Math.round(performance.timeOrigin + performance.now()), 'TAKEN chips ' + document.querySelectorAll('.cats-brings').length])); await wait(120)
  await page.evaluate(() => window.__beats.push([Math.round(performance.timeOrigin + performance.now()), 'then chips ' + document.querySelectorAll('.cats-brings').length + ' sits ' + document.querySelectorAll('.cats-thing[data-where=house]').length + ' held ' + !!document.querySelector('.t-held-card')]))
}
await wait(Number(secs) * 1000)
const t0 = (await page.evaluate(() => window.__beats)); const out = await f.end(); console.log(JSON.stringify(out)); console.log(t0.map(([t, s]) => `${t - t0[0][0]} ${s}`).join('\n'))
if (process.env.TAP) { await wait(1500); const b = await page.locator('.cats-thing[data-where=hand]').nth(1).boundingBox(); const [x, y] = [b.x + b.width / 2, b.y + 60]; await (size === 'phone' ? page.touchscreen.tap(x, y) : page.mouse.click(x, y)); await wait(300); if (size !== 'phone') await page.mouse.move(x, y - 40); await wait(400) }
if (process.env.DRAG) { await wait(1500); const b = await page.locator('.cats-thing[data-where=hand]').nth(1).boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + 60); await page.mouse.down(); await page.mouse.move(800, 620, { steps: 12 }); await wait(500) }
await page.screenshot({ path: `shots/${name}.png` })
for (const p of await problems()) console.log(p); await close()
