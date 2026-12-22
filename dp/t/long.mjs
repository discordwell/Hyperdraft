import { open } from '~/tools/browse.mjs'
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
for (const size of ['desk', 'phone']) {
  const { page, close } = await open({ size })
  await page.addInitScript(() => { window.LT = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.LT.push([Math.round(e.startTime), Math.round(e.duration)]) }).observe({ entryTypes: ['longtask'] }) })
  await page.goto('http://127.0.0.1:8221/draft/depths'); await page.waitForSelector('.dp-door canvas'); await wait(1500); console.log(size, 'door', JSON.stringify(await page.evaluate(() => LT)))
  const id = await page.evaluate(async () => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['depths'])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'depths', level: 'regular', seed: 3 }) })).json()).id })
  await page.goto(`http://127.0.0.1:8221/play/${id}`); await page.waitForSelector('.t-play'); await wait(9000); console.log(size, 'match', JSON.stringify(await page.evaluate(() => LT)))
  await close()
}
