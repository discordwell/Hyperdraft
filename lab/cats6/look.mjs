// look.mjs desk|phone <port> <id> <name> [seconds=6]: opens a match of Cats as it was before its last move, lets that come, and films it. STILL=1, FAST=1 (another card is taken up while it is told)
import { open, SIZES } from '~/tools/browse.mjs'
import { film, listenIn } from '~/tools/film.mjs'
const [, , size, port, id, name, secs = '6'] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const { page, problems, close } = await open({ size, delay: 0 }); await listenIn(page); if (process.env.STILL) await page.emulateMedia({ reducedMotion: 'reduce' })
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
f.mark('comes'); let_go(); await wait(Number(secs) * 1000)
const t0 = (await page.evaluate(() => window.__beats)); const out = await f.end(); console.log(JSON.stringify(out)); console.log(t0.map(([t, s]) => `${t - t0[0][0]} ${s}`).join('\n'))
await page.screenshot({ path: `shots/${name}.png` })
for (const p of await problems()) console.log(p); await close()
