// hold2.mjs <site> <match id> <folder> <minutes>   Keeps a match's page open until the site is another build, then ends the turn in that page with the mouse and says what came of it.
import { open } from '~/tools/browse.mjs'
const [, , base, id, folder, minutes] = process.argv, wait = (ms) => new Promise((r) => setTimeout(r, ms)), t0 = Date.now(), say = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a)
const { page, close } = await open({ size: 'desk', delay: 60 })
page.on('pageerror', (e) => say('page error', String(e).slice(0, 200)))
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 60000 }); await wait(5000)
const build = () => fetch(base).then((r) => r.text()).then((t) => /index-[\w-]+\.js/.exec(t)?.[0] ?? null, () => null), was = await build()
const last = () => fetch(`${base}/api/table/${id}?since=999999`).then((r) => r.json()).then((p) => [p.last, p.turn, !!p.over], (e) => String(e).slice(0, 60))
const seen = () => page.evaluate(() => ({ things: [...document.querySelectorAll('.t-board [data-thing]')].map((e) => e.dataset.thing).join(' ').slice(0, 200), watching: document.querySelector('.t-play')?.hasAttribute('data-watching'), strip: document.querySelector('.t-strip, header')?.textContent.trim().slice(0, 120), own: document.querySelector('script[src*="index-"]')?.src.split('/').pop() }))
say('held', was, JSON.stringify(await last()), JSON.stringify(await seen())); await page.screenshot({ path: `${folder}/before.png` })
let now = was; while (Date.now() - t0 < minutes * 60000) { const b = await build(); if (b && b !== was) { now = b; break } await wait(5000) }
if (now === was) { say('no new build came'); await close(); process.exit() }
say('new build', now); await wait(4000); await page.screenshot({ path: `${folder}/after.png` }); say(JSON.stringify(await last()), JSON.stringify(await seen()))
// A real move in the old page: a thing that has a move is dragged to its target, its place or the middle of the board, as a person does it.
const page_ = () => fetch(`${base}/api/table/${id}?since=999999`).then((r) => r.json())
const spot = (sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null }, sel)
for (let i = 0; i < 3; i++) {
  const p = await page_(); let made = null
  for (const m of p.moves.filter((m) => !m.why_not && m.source).slice(0, 8)) {
    const from = await spot(`.t-board [data-thing="${m.source}"]:not([data-ghost])`), to = m.targets[0] ? await spot(`.t-board [data-thing="${m.targets[0]}"]:not([data-ghost])`) : m.placement ? await spot(`.t-board [data-place="${m.placement}"]`) : { x: 864, y: 420 }
    if (!from || !to) continue
    await page.mouse.move(from.x, from.y); await page.mouse.down(); for (let k = 1; k <= 8; k++) { await page.mouse.move(from.x + (to.x - from.x) * k / 8, from.y + (to.y - from.y) * k / 8); await wait(20) } await wait(400); await page.mouse.up(); await wait(1500)
    if ((await page_()).last !== p.last) { made = m.label; break } await page.keyboard.press('Escape'); await wait(200)
  }
  await wait(5000); await page.screenshot({ path: `${folder}/moved-${i}.png` }); say(made ? `made in the page: ${made}` : 'nothing could be made in the page', JSON.stringify(await last()), JSON.stringify(await seen())); if (made) break; await wait(5000)
}
await close()
