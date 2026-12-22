import { open } from '/tmp/record/hearing.mjs'
const [, , port] = process.argv, base = `http://127.0.0.1:${port}`
for (const size of ['desk', 'phone']) {
  const { page, shot, problems, close, heard } = await open({ size, delay: 20 })
  await page.goto(`${base}/draft`)
  for (const g of ['hearthstone', 'cats', 'pokemon', 'minecraft', 'draft', 'mtg']) {
    const id = await page.evaluate(async (m) => { localStorage.clear(); localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); localStorage.setItem('hyperdraft:table:pace', '"fast"'); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: g, level: 'regular', seed: 7 })
    await page.goto(`${base}/play/${id}`); if (!(await page.waitForSelector('.t-play', { timeout: 8000 }).catch(() => null))) { console.log(g, 'not served', id); continue }
    await page.waitForTimeout(2500); const before = heard.length
    await shot(`head-${g}-${size}`)
    const strip = await page.evaluate(() => { const s = document.querySelector('.t-strip').getBoundingClientRect(); return [s.width, s.height, document.querySelector('.t-strip').scrollWidth, ...[...document.querySelectorAll('.t-strip .t-icon')].map((b) => { const r = b.getBoundingClientRect(); return `${b.ariaLabel}:${Math.round(r.left)}-${Math.round(r.right)}x${Math.round(r.height)}` })].join(' ') })
    await page.click('.t-strip [aria-label=Sound]'); await page.waitForTimeout(250); await shot(`head-${g}-${size}-off`)
    const off = await page.getAttribute('[aria-label=Sound]', 'aria-checked'); await page.reload(); await page.waitForSelector('.t-play')
    console.log(g, size, 'heard before a press', before, '| off', off, 'after reload', await page.getAttribute('[aria-label=Sound]', 'aria-checked'), '|', strip, (await problems()).join('; '))
  }
  await close()
}
