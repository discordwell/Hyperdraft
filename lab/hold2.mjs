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
for (let i = 0; i < 3; i++) {
  const end = page.locator('.t-controls .t-end').first(); if (await end.count()) await end.click({ timeout: 4000 }).catch((e) => say('end:', String(e).slice(0, 100)))
  await wait(6000); await page.screenshot({ path: `${folder}/moved-${i}.png` }); say('ended a turn', JSON.stringify(await last()), JSON.stringify(await seen())); await wait(9000)
}
await close()
