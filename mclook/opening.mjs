import { open } from '~/tools/browse.mjs'
const base = 'http://127.0.0.1:8312', wait = (ms) => new Promise((r) => setTimeout(r, ms))
for (const size of (process.argv[2] ?? 'desk phone').split(' ')) {
  const { page, shot, problems, close } = await open({ size, delay: 40 })
  await page.goto(`${base}/draft/minecraft`); await wait(300)
  const id = await page.evaluate(async () => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['minecraft'])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'minecraft', level: 'regular', seed: 5, deck: 'builder', foe_deck: 'raider' }) })).json()).id })
  const t0 = Date.now(); await page.goto(`${base}/play/${id}`); await page.waitForSelector('.mc'); console.log(size, 'board', Date.now() - t0); await shot(`open-${size}-1`)
  await page.waitForSelector('.mc[data-standing]', { timeout: 90000 }); console.log('standing', Date.now() - t0); await wait(700); await shot(`open-${size}-2`)
  await page.waitForSelector('.mc[data-ready]', { timeout: 90000 }); console.log('ready', Date.now() - t0); await wait(1500); await shot(`open-${size}-3`)
  console.log(await problems()); await close()
}
