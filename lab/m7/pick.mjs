// pick.mjs <name> [desk|phone] [turns] : a draft's packs, taken from by hand with an empty cache; every picture the browser draws. LINE="300 250": the pictures' line.
import { open } from '~/tools/browse.mjs'; import { film, listenIn } from '~/tools/film.mjs'; import { writeFileSync } from 'node:fs'
const [, , name, size = 'desk', turns = '2'] = process.argv, base = `http://127.0.0.1:${process.env.PORT ?? 5195}`, wait = (ms) => new Promise((r) => setTimeout(r, ms)), phone = size === 'phone'
writeFileSync('/tmp/m7-line', process.env.LINE ?? '')
const run = await (await fetch(`${base}/api/draft`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ level: 'regular', guest: false, seed: +(process.env.SEED ?? 7) }) })).json()
const { page, problems, close } = await open({ size, delay: 0 }); await listenIn(page)
if (process.env.RM) await page.emulateMedia({ reducedMotion: 'reduce' })
await page.addInitScript(() => { localStorage.setItem('hyperdraft:table:intro', '["draft"]') })
await page.goto(`${base}/draft/draft/run/${run.id}`); await page.waitForSelector('.dr-wrap', { timeout: 90000 }); await wait(+(process.env.LOOK ?? 900))
const reel = await film(page, `./shots/${name}`, { width: phone ? 390 : 1152 }); await wait(200)
const mid = async (sel, n) => { const b = await page.locator(sel).nth(n).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2] }
const press = async (sel, n = 0) => { const [x, y] = await mid(sel, n); await page.mouse.move(x, y, { steps: 3 }); await wait(180); await page.mouse.click(x, y) }
reel.mark('tear'); await press('.dr-wrap'); await page.waitForSelector('.dr-pack-card'); await wait(+(process.env.OPENED ?? 700))
for (let t = 0; t < +turns; t++) {
  const n = phone ? 0 : 5
  reel.mark(`take ${t}a`); await press('.dr-pack-card', n); await wait(900)
  if (process.env.DRAG && !phone) { reel.mark(`drag ${t}b`); const [x, y] = await mid('.dr-pack-card', 3), [u, v] = await mid('.dr-mine', 0); await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move((x + u) / 2, (y + v) / 2, { steps: 10 }); await page.mouse.move(u, v, { steps: 10 }); await wait(400); reel.mark(`let go ${t}b`); await page.mouse.up() }
  else { reel.mark(`take ${t}b`); await press('.dr-pack-card', phone ? 0 : 8) }
  await wait(900); reel.mark(`pass ${t}`); await press('.dr-mine .dr-go'); await wait(1700)
}
console.log(JSON.stringify(await reel.end()), JSON.stringify(await problems())); await close(); writeFileSync('/tmp/m7-line', '')
