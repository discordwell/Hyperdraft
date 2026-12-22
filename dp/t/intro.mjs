import { open } from '~/tools/browse.mjs'
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
for (const size of ['desk', 'phone']) {
  const { page, shot, close, problems } = await open({ size })
  await page.goto('http://127.0.0.1:8221/draft/depths'); await page.waitForSelector('.t-start, .t-door-ready'); await wait(800)
  const id = await page.evaluate(async () => (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'depths', level: 'regular', seed: 3 }) })).json()).id)
  await page.goto(`http://127.0.0.1:8221/play/${id}`); await wait(3000); await shot(`intro-${size}-1`)
  const next = page.locator('button', { hasText: /next|go on|begin|play|start/i }).last(); console.log(await page.locator('button').allInnerTexts()); await next.click(); await wait(900); await shot(`intro-${size}-2`)
  console.log(await problems()); await close()
}
