// see.mjs name size moves seed [deck foe] : plays that many moves by the api, then opens the page and takes its picture
import { open } from '~/tools/browse.mjs'
const [,, name, size='desk', count='20', seed='7', deck='Bull Run', foe='Quick Money', port='8301'] = process.argv
const base = `http://127.0.0.1:${port}`
const { page, shot, problems, close } = await open({ size, delay: 0 })
const post = async (u, b) => (await fetch(base + u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
let m = await post('/api/table', { game: 'finance', level: 'regular', seed: +seed, deck, foe_deck: foe })
const id = m.id
const get = async () => (await fetch(`${base}/api/table/${id}?since=999999`)).json()
let rnd = +seed; const r = () => (rnd = (rnd * 1103515245 + 12345) % 2147483648) / 2147483648
for (let i = 0; i < +count; i++) {
  let s = await get(); for (let k = 0; k < 100 && s.turn !== 'you' && !s.over; k++) { await new Promise(q => setTimeout(q, 100)); s = await get() }
  if (s.over) break
  const ok = s.moves.filter(x => !x.why_not), of = (k) => ok.filter(x => x.kind === k)
  let pick = of('keep')[0] ?? of('pick')[0] ?? of('done')[0]
  if (!pick) { const plays = of('play'); pick = plays[Math.floor(r() * plays.length)] }
  if (!pick && r() < .45) pick = of('borrow')[0]
  if (!pick && r() < .3) pick = of('fight')[0] ?? of('send')[0]
  if (!pick) pick = of('fight')[0] ?? of('end')[0] ?? ok[0]
  await post(`/api/table/${id}/move`, { move: pick.id, at: s.last })
}
let s = await get(); for (let k = 0; k < 100 && s.turn !== 'you' && !s.over; k++) { await new Promise(q => setTimeout(q, 100)); s = await get() }
await page.goto(base + '/draft'); await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', '["finance"]'); localStorage.setItem('hyperdraft:table:pace', '"fast"') })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await page.waitForTimeout(1800)
await shot(name); console.log(id, (await problems()).slice(0, 8))
export { page, shot, id, get, base, problems, close }
if (!process.env.STAY) await close()
