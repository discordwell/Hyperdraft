// film.mjs name size moves seed deck foe [turns=1] : plays N moves by the api, opens the page at its normal pace, ends the turn by hand and takes a frame every 260 ms until it is your turn again
process.env.STAY = '1'
const [,, name, , , , , , , turns = '1'] = process.argv
const { page, id, get, base, problems, close } = await import('/tmp/finb/t/see.mjs')
import { mkdirSync } from 'node:fs'
mkdirSync('./shots/film', { recursive: true })
await page.evaluate(() => localStorage.setItem('hyperdraft:table:pace', '"normal"')); await page.reload(); await page.waitForSelector('.t-play'); await page.waitForTimeout(1500)
let k = 0
for (let t = 0; t < +turns; t++) {
  const s = await get(); if (s.over) break
  await page.locator('.t-controls .t-end').click(); await page.waitForTimeout(80)
  if (await page.locator('.t-choice-one').count()) await page.locator('.t-choice-one').first().click()
  for (let i = 0; i < 70; i++) {
    await page.screenshot({ path: `./shots/film/${name}-${String(k++).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 70 })
    await page.waitForTimeout(160)
    const live = await page.evaluate(() => document.querySelector('.t-play')?.hasAttribute('data-watching')); const s = await get()
    if (!live && (s.turn === 'you' || s.over) && i > 5) break
  }
  await page.screenshot({ path: `./shots/film/${name}-${String(k++).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 70 })
}
const log = (await (await fetch(`${base}/api/table/${id}?since=0`)).json()).beats?.slice(-14).map(b => `${b.kind}: ${b.words ?? b.text ?? ''}`)
console.log(k, 'frames', log, await problems()); await close()
