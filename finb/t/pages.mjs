import { open } from '~/tools/browse.mjs'
const base = 'http://127.0.0.1:8301'
for (const size of ['desk', 'phone']) {
  const { page, shot, problems, close } = await open({ size, delay: 40 })
  await page.goto(`${base}/draft/finance`); await page.waitForSelector('.t-start'); await page.waitForTimeout(1200); await shot(`pg-door-${size}`)
  const m = await (await fetch(base + '/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'finance', level: 'regular', seed: 3, deck: 'Bear Raid', foe_deck: 'Quick Money' }) })).json()
  await page.goto(`${base}/play/${m.id}`); await page.waitForTimeout(2500); await shot(`pg-intro1-${size}`)
  const next = page.locator('dialog button, [role=dialog] button').last(); console.log(await page.locator('dialog, [role=dialog]').first().innerText().catch(() => 'no dialog'))
  await next.click(); await page.waitForTimeout(700); await shot(`pg-intro2-${size}`); console.log(await page.locator('dialog, [role=dialog]').first().innerText().catch(() => 'none'))
  await page.goto(`${base}/draft/finance/wiki`); await page.waitForTimeout(2500); await shot(`pg-wiki-${size}`)
  await page.evaluate(() => window.scrollTo(0, 5200)); await page.waitForTimeout(1500); await shot(`pg-wiki2-${size}`)
  console.log(await problems()); await close()
}
