// blank.mjs PORT size: their card held up while its painting is still on its way
import { open } from '~/tools/browse.mjs'
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const [, , port, size] = process.argv
const { page, shot, problems, close } = await open({ size, delay: 60 })
const base = `http://127.0.0.1:${port}`
await page.goto(`${base}/draft/depths`)
const id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['depths'])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'depths', level: 'regular', seed: 77, deck: 'deep', foe_deck: 'carrier' })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(6000)
let slow = 0
await page.route('**/api/pic/**', async (route) => { slow++; await wait(5000); await route.continue().catch(() => {}) })
const end = async () => { const b = await page.$('.t-end:not([data-quiet])'); if (b) await b.click().catch(() => {}) }
let got = 0
for (let t = 0; t < 160 && got < 4; t++) {
  const up = await page.evaluate(() => { const c = document.querySelector('.t-announce-card'); if (!c) return null; const i = c.querySelector('img.t-painting'); return { id: c.dataset.card, there: !!i?.complete && i.naturalWidth > 0, hull: !!c.querySelector('.dp-face-behind img')?.naturalWidth } })
  if (up && !up.there) { console.log(JSON.stringify(up)); await shot(`blank-${size}-${++got}`); await wait(900) } else { await end(); await wait(150) }
}
console.log('slow pictures', slow); for (const p of await problems()) console.log('PROBLEM', p)
await close()
