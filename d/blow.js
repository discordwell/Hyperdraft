await page.addInitScript(() => { const st = window.setTimeout; window.__q = []; window.setTimeout = (f, ms = 0, ...a) => st(() => (window.__hold ? window.__q.push(() => f(...a)) : f(...a)), ms) })
await page.goto('http://localhost:8272/play/ID'); await page.waitForSelector('.t-play'); await wait(3500)
const key = page.locator('.t-controls button').last()
const seen = page.evaluate(() => new Promise((ok) => {
  const o = new MutationObserver(() => { if (document.querySelector('.mx-blow')) { o.disconnect(); requestAnimationFrame(() => { window.__hold = true; window.__a = document.getAnimations(); window.__a.forEach((a) => a.pause()); ok(window.__a.length) }) } })
  o.observe(document.body, { childList: true, subtree: true }); setTimeout(() => ok(0), 25000)
}))
await key.click()
const many = await seen
let n = 1
if (many) for (const t of TIMES) { await page.evaluate((t) => window.__a.forEach((a) => { a.currentTime = t }), t); await wait(80); await shot('blow' + n++ + '-' + size) }
await page.evaluate(() => { window.__hold = false; window.__a.forEach((a) => a.play()); window.__q.splice(0).forEach((f) => f()) })
return many
