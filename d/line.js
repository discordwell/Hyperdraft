const T = Date.now(), rows = []; let was = ''
await page.evaluate(() => { window.__f = 0; const f = () => { window.__f++; requestAnimationFrame(f) }; f() })
const b = page.locator('.t-controls .t-end:not([data-quiet])').first(); await b.click()
let seenWatch = false
for (;;) {
  const s = await page.evaluate(() => ({ w: document.querySelector('.t-play').hasAttribute('data-watching'), s: (document.querySelector('.t-strip')?.innerText || '').replace(/\s+/g, ' ').slice(0, 90), up: !!document.querySelector('.t-held, .t-shown, .t-show'), f: window.__f }))
  const k = s.w + s.s; if (k !== was) { rows.push(`${((Date.now() - T) / 1000).toFixed(2)} ${s.w ? 'watch' : 'FREE '} f${s.f} ${s.s}`); was = k }
  if (s.w) seenWatch = true
  if (seenWatch && !s.w && Date.now() - T > 1500 || Date.now() - T > 60000) break
  await wait(40)
}
return rows
