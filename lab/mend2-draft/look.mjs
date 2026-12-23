// look.mjs PORT SIZES WHAT:NAME[:wait][:back] ...    WHAT: a seed of scenes.py, a match id, or lay=<file.json>
import { open } from '~/tools/browse.mjs'
import { readFileSync } from 'node:fs'
const [port, sizes, ...scenes] = process.argv.slice(2)
const B = `http://127.0.0.1:${port}`
const post = async (path, body) => (await fetch(B + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })).json()
const said = (page) => page.evaluate(() => JSON.stringify({ end: document.querySelector('.t-end')?.innerText, strip: document.querySelector('.t-strip')?.innerText?.slice(0, 120), lines: [...document.querySelectorAll('.t-line[data-quiet]')].map((l) => { const c = l.querySelector('circle').getBoundingClientRect(); const x = c.x + c.width / 2, y = c.y + c.height / 2; const near = [...document.querySelectorAll('[data-thing]')].map((e) => [e.getAttribute('aria-label'), e.getBoundingClientRect()]).filter(([, q]) => x > q.left - 12 && x < q.right + 12 && y > q.top - 12 && y < q.bottom + 12).map(([n]) => n); return { x: Math.round(x), y: Math.round(y), vis: getComputedStyle(l).visibility, near } }) }))
for (const size of sizes.split(',')) {
  const { page, shot, problems, close } = await open({ size, delay: 20 })
  await page.addInitScript(() => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['draft', 'mtg'])); localStorage.setItem('hyperdraft:table:pace', '"fast"') })
  for (const s of scenes) {
    const [what, name, wait = 3500, back] = s.split(':')
    const id = what.startsWith('lay=') ? await post('/api/lay', JSON.parse(readFileSync(what.slice(4), 'utf8')))
      : /^\d{1,3}$/.test(what) ? (await post('/api/table', { game: 'draft', deck: 'UB', foe_deck: 'BR', level: 'hard', seed: 2 * (990000 + Number(what)) })).id : what
    await page.goto(`${B}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 20000 }); await page.waitForTimeout(Number(wait))
    console.log(size, name, id, await said(page)); await shot(`${name}-${size}`)
    if (back) { // look back at the step where it was cast
      await page.locator('.t-strip button').nth(-4).click(); await page.waitForTimeout(500); await page.locator('.t-log li button').first().click(); await page.waitForTimeout(500); await page.keyboard.press('ArrowRight'); await page.waitForTimeout(900)
      const at = await page.evaluate(() => document.querySelector('.t-play')?.dataset.back)
      console.log(size, name, 'back', at, await said(page)); await shot(`${name}-back-${size}`)
    }
  }
  console.log(await problems()); await close()
}
