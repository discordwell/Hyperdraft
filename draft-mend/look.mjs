import { open } from '~/tools/browse.mjs'
const B = 'http://127.0.0.1:8271'
for (const size of ['desk', 'phone']) {
  const { page, shot, problems, close } = await open({ size, delay: 30, dir: '~/wt/draft/shots' })
  await page.addInitScript(() => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['draft'])); localStorage.setItem('hyperdraft:table:pace', '"fast"') })
  const start = async (seed) => { const r = await fetch(B + '/api/table', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ game: 'draft', deck: 'UB', foe_deck: 'WU', level: 'regular', seed }) }); const id = (await r.json()).id; await page.goto(`${B}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 20000 }); await page.waitForTimeout(2500) }
  const end = () => page.evaluate(() => { const b = document.querySelector('.t-end'); return b ? `${b.innerText.replace(/\n/g, ' ')} ${b.scrollHeight}>${b.clientHeight}` : null })
  await start(990000)
  for (let k = 0; k < 40; k++) { if (/^(No answer|Let|No blocks)/i.test(await end() ?? '')) break; await page.waitForTimeout(500) }
  await page.waitForTimeout(1500); console.log(size, 'first stop:', await end()); await shot('mend-asked-' + size)
  await page.locator('.t-end').click(); await page.waitForTimeout(6000); console.log(size, 'then:', await end()); await shot('mend-then-' + size)
  await start(990002)
  const all = page.locator('button', { hasText: 'All attack' }); await all.first().click().catch((e) => console.log(String(e).slice(0, 80))); await page.waitForTimeout(1200)
  await page.locator('.t-end').click(); await page.waitForTimeout(7000); await shot('mend-over-' + size)
  console.log(size, await page.evaluate(() => document.querySelector('.t-over-cause')?.innerText)); console.log(await problems()); await close()
}
