// hold.mjs <site> <match id> <folder> <minutes>   Keeps one page of a match open over a deploy and says when anything on it changes.
import { open } from '~/tools/browse.mjs'
const [, , base, id, folder, minutes] = process.argv, wait = (ms) => new Promise((r) => setTimeout(r, ms)), t0 = Date.now()
const { page, close } = await open({ size: 'desk', delay: 60 })
page.on('pageerror', (e) => console.log(new Date().toISOString().slice(11, 19), 'page error', String(e).slice(0, 200)))
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 60000 }); await wait(6000)
let was = '', n = 0
while (Date.now() - t0 < minutes * 60000) {
  const is = await page.evaluate(() => { const p = document.querySelector('.t-play'); return JSON.stringify({ play: !!p, things: document.querySelectorAll('.t-board [data-thing]').length, watching: p?.hasAttribute('data-watching'), script: document.querySelector('script[src*="index-"]')?.src.split('/').pop(), said: [...document.querySelectorAll('.t-toast, .t-line, [role=status], [role=alert]')].map((e) => e.textContent.trim()).filter(Boolean).join(' | ').slice(0, 160) }) }).catch((e) => String(e).slice(0, 120))
  if (is !== was) { console.log(new Date().toISOString().slice(11, 19), is); await page.screenshot({ path: `${folder}/hold-${String(n++).padStart(2, '0')}.png` }).catch(() => {}); was = is }
  await wait(1500)
}
await close()
